import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  BUSINESS_INFO,
  HAKASI_BRAND,
  HERO_SLIDES as DEFAULT_HERO_SLIDES,
  INITIAL_MEDIA_LIBRARY,
  PRODUCTS as BASE_PRODUCTS,
} from '../data/catalog.ts';
import { ARTICLES as BASE_ARTICLES } from '../data/content.ts';
import { trackEvent } from '../lib/analytics.ts';
import { BOOTSTRAP_ADMIN_EMAIL, auth, db, googleProvider, testFirestoreConnection } from '../lib/firebase.ts';
import { deleteMediaBlob, getMediaBlob, saveMediaBlob } from '../lib/mediaDb.ts';
import {
  checkIsStaffAdmin,
  fetchPublicApprovedReviews,
  fetchPublicProductOverrides,
  fetchPublicSiteConfig,
  fetchPublishedCmsArticles,
  syncUserProfileFavorites,
} from '../services/firestoreService.ts';
import type {
  Article,
  BannerSettings,
  CartItem,
  HeroSlide,
  MediaAssetItem,
  Product,
  ReviewRecord,
  SiteConfig,
  ToastMessage,
} from '../types/hakasi.ts';

interface QuoteModalState {
  open: boolean;
  productCode?: string;
  productName?: string;
  initialMessage?: string;
  source?: string;
}

interface AccessibilityState {
  fontScale: number;
  highContrast: boolean;
  reducedMotion: boolean;
}

interface AppContextValue {
  products: Product[];
  articles: Article[];
  approvedReviews: ReviewRecord[];
  siteConfig: SiteConfig;
  brandLogoUrl: string;
  brandLogoThumbUrl: string;
  refreshPublicData: () => Promise<void>;

  // Media library & Banner manager (synced across site)
  mediaItems: MediaAssetItem[];
  updateMediaItem: (id: string, patch: Partial<MediaAssetItem>) => void;
  addUploadedMedia: (item: MediaAssetItem, blob: Blob) => Promise<void>;
  replaceMediaFile: (id: string, blob: Blob, meta: { width: number; height: number; sizeBytes: number; originalFilename: string; format: string }) => Promise<void>;
  assignMediaToModel: (mediaId: string, modelSlug: string, role: 'product_primary' | 'catalogue') => void;
  reorderMedia: (orderedIds: string[]) => void;
  toggleHideMedia: (id: string) => void;
  deleteMediaItem: (id: string) => Promise<void>;
  resetMediaLibrary: () => Promise<void>;

  bannerSlides: HeroSlide[];
  bannerAutoplayMs: number;
  saveBannerSettings: (settings: BannerSettings) => void;
  resetBannerSettings: () => void;

  // Auth
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  // Compare (max 4)
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;

  // Favorites
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, variantId?: string, qty?: number) => boolean;
  updateCartQty: (productSlug: string, variantId: string, qty: number) => void;
  removeFromCart: (productSlug: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Modals & UI
  quoteModal: QuoteModalState;
  openQuoteModal: (opts?: {
    productCode?: string;
    productName?: string;
    initialMessage?: string;
    source?: string;
  }) => void;
  closeQuoteModal: () => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Accessibility
  a11y: AccessibilityState;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
}

const DEFAULT_SITE_CONFIG: SiteConfig = {
  verifiedAddress: BUSINESS_INFO.defaultAddress,
  taxCode: '',
  officialZaloUrl: '',
  hiddenSections: [],
};

const DEFAULT_A11Y: AccessibilityState = {
  fontScale: 1,
  highContrast: false,
  reducedMotion: false,
};

const MEDIA_STORAGE_KEY = 'hakasi_media_library_v1';
const BANNER_STORAGE_KEY = 'hakasi_banner_settings_v1';
const DEFAULT_BANNER_AUTOPLAY_MS = 7500;

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function hydrateInitialMediaMeta(): MediaAssetItem[] {
  const stored = readStoredJson<MediaAssetItem[] | null>(MEDIA_STORAGE_KEY, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) return INITIAL_MEDIA_LIBRARY;
  const byId = new Map<string, MediaAssetItem>();
  for (const base of INITIAL_MEDIA_LIBRARY) byId.set(base.id, base);
  for (const item of stored) {
    if (!item || typeof item.id !== 'string') continue;
    const base = byId.get(item.id);
    if (base) {
      byId.set(item.id, {
        ...base,
        ...item,
        optimizedPath: item.indexedDbKey ? base.optimizedPath : item.optimizedPath || base.optimizedPath,
        thumbPath: item.indexedDbKey ? base.thumbPath : item.thumbPath || base.thumbPath,
      });
    } else if (item.indexedDbKey || item.optimizedPath) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) => a.order - b.order);
}

function hydrateInitialBanners(): BannerSettings {
  const stored = readStoredJson<BannerSettings | null>(BANNER_STORAGE_KEY, null);
  if (stored && Array.isArray(stored.slides) && stored.slides.length > 0) {
    return {
      autoplayMs:
        typeof stored.autoplayMs === 'number' && stored.autoplayMs >= 3000 && stored.autoplayMs <= 20000
          ? stored.autoplayMs
          : DEFAULT_BANNER_AUTOPLAY_MS,
      slides: stored.slides,
    };
  }
  return { autoplayMs: DEFAULT_BANNER_AUTOPLAY_MS, slides: DEFAULT_HERO_SLIDES };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [overrides, setOverrides] = useState<
    Record<string, { price?: number; hasPrice: boolean; stockStatus: string; shortDescription?: string; visible: boolean }>
  >({});
  const [cmsArticles, setCmsArticles] = useState<Article[]>([]);
  const [approvedReviews, setApprovedReviews] = useState<ReviewRecord[]>([]);

  const [rawMediaItems, setRawMediaItems] = useState<MediaAssetItem[]>(hydrateInitialMediaMeta);
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const blobUrlsRef = useRef<Record<string, string>>({});

  const [bannerSettings, setBannerSettings] = useState<BannerSettings>(hydrateInitialBanners);

  const [compareSlugs, setCompareSlugs] = useState<string[]>(() =>
    readStoredJson<string[]>('hakasi_compare_slugs', []).slice(0, 4),
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredJson<string[]>('hakasi_favorite_ids', []).slice(0, 30),
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStoredJson<CartItem[]>('hakasi_cart_items', []));
  const [a11y, setA11y] = useState<AccessibilityState>(() => readStoredJson<AccessibilityState>('hakasi_a11y', DEFAULT_A11Y));

  const [quoteModal, setQuoteModal] = useState<QuoteModalState>({ open: false });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Hydrate persisted IndexedDB blobs for custom or replaced media items
  useEffect(() => {
    let active = true;
    const keysToLoad = rawMediaItems
      .map((m) => m.indexedDbKey)
      .filter((k): k is string => typeof k === 'string' && k.length > 0 && !blobUrlsRef.current[k]);

    if (keysToLoad.length === 0) return;

    Promise.all(
      keysToLoad.map(async (key) => {
        const blob = await getMediaBlob(key);
        return blob ? ([key, URL.createObjectURL(blob)] as const) : null;
      }),
    ).then((entries) => {
      if (!active) {
        entries.forEach((e) => {
          if (e) URL.revokeObjectURL(e[1]);
        });
        return;
      }
      const next: Record<string, string> = {};
      for (const e of entries) {
        if (e) next[e[0]] = e[1];
      }
      if (Object.keys(next).length > 0) {
        blobUrlsRef.current = { ...blobUrlsRef.current, ...next };
        setBlobUrls((prev) => ({ ...prev, ...next }));
      }
    });

    return () => {
      active = false;
    };
  }, [rawMediaItems]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(blobUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
      blobUrlsRef.current = {};
    };
  }, []);

  useEffect(() => {
    try {
      const serializable = rawMediaItems.map((m) =>
        m.indexedDbKey
          ? {
              ...m,
              optimizedPath: m.optimizedPath.startsWith('blob:') ? '' : m.optimizedPath,
              thumbPath: m.thumbPath.startsWith('blob:') ? '' : m.thumbPath,
              originalDownloadPath: m.originalDownloadPath.startsWith('blob:') ? '' : m.originalDownloadPath,
            }
          : m,
      );
      window.localStorage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // ignore storage quota errors
    }
  }, [rawMediaItems]);

  const mediaItems = useMemo<MediaAssetItem[]>(() => {
    return rawMediaItems
      .map((m) => {
        const liveUrl = m.indexedDbKey ? blobUrls[m.indexedDbKey] : undefined;
        if (!liveUrl) return m;
        return {
          ...m,
          optimizedPath: liveUrl,
          thumbPath: liveUrl,
          originalDownloadPath: liveUrl,
        };
      })
      .sort((a, b) => a.order - b.order);
  }, [rawMediaItems, blobUrls]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  const updateMediaItem = useCallback((id: string, patch: Partial<MediaAssetItem>) => {
    setRawMediaItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const addUploadedMedia = useCallback(async (item: MediaAssetItem, blob: Blob) => {
    const key = item.indexedDbKey || `blob-${item.id}`;
    await saveMediaBlob(key, blob);
    const objectUrl = URL.createObjectURL(blob);
    blobUrlsRef.current[key] = objectUrl;
    setBlobUrls((prev) => ({ ...prev, [key]: objectUrl }));
    setRawMediaItems((prev) => [...prev, { ...item, indexedDbKey: key, isCustomUpload: true }]);
  }, []);

  const replaceMediaFile = useCallback(
    async (
      id: string,
      blob: Blob,
      meta: { width: number; height: number; sizeBytes: number; originalFilename: string; format: string },
    ) => {
      const key = `blob-replace-${id}-${Date.now()}`;
      await saveMediaBlob(key, blob);
      const objectUrl = URL.createObjectURL(blob);
      blobUrlsRef.current[key] = objectUrl;
      setBlobUrls((prev) => ({ ...prev, [key]: objectUrl }));
      setRawMediaItems((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          if (m.indexedDbKey) {
            deleteMediaBlob(m.indexedDbKey).catch(() => {});
            const oldUrl = blobUrlsRef.current[m.indexedDbKey];
            if (oldUrl) {
              URL.revokeObjectURL(oldUrl);
              delete blobUrlsRef.current[m.indexedDbKey];
            }
          }
          return {
            ...m,
            ...meta,
            indexedDbKey: key,
            sourceLabel: 'Đã thay thế qua Quản trị Media',
            uploadedAt: new Date().toISOString().slice(0, 10),
          };
        }),
      );
    },
    [],
  );

  const assignMediaToModel = useCallback(
    (mediaId: string, modelSlug: string, role: 'product_primary' | 'catalogue') => {
      const targetModel = BASE_PRODUCTS.find((p) => p.slug === modelSlug);
      setRawMediaItems((prev) =>
        prev.map((m) => {
          if (m.id === mediaId) {
            return {
              ...m,
              linkedModelSlug: modelSlug,
              linkedModelCode: targetModel?.code ?? null,
              role,
              inUse: true,
              hidden: false,
            };
          }
          if (m.linkedModelSlug === modelSlug && m.role === role) {
            return { ...m, role: 'custom', inUse: false };
          }
          return m;
        }),
      );
    },
    [],
  );

  const reorderMedia = useCallback((orderedIds: string[]) => {
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    setRawMediaItems((prev) =>
      prev.map((m) => ({ ...m, order: orderMap.get(m.id) ?? m.order })).sort((a, b) => a.order - b.order),
    );
  }, []);

  const toggleHideMedia = useCallback((id: string) => {
    setRawMediaItems((prev) => prev.map((m) => (m.id === id ? { ...m, hidden: !m.hidden } : m)));
  }, []);

  const deleteMediaItem = useCallback(async (id: string) => {
    let keyToDelete: string | undefined;
    setRawMediaItems((prev) => {
      const target = prev.find((m) => m.id === id);
      keyToDelete = target?.indexedDbKey;
      return prev.filter((m) => m.id !== id);
    });
    if (keyToDelete) {
      await deleteMediaBlob(keyToDelete);
      const oldUrl = blobUrlsRef.current[keyToDelete];
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        delete blobUrlsRef.current[keyToDelete];
      }
    }
  }, []);

  const resetMediaLibrary = useCallback(async () => {
    const keys = rawMediaItems.map((m) => m.indexedDbKey).filter((k): k is string => Boolean(k));
    await Promise.all(keys.map((k) => deleteMediaBlob(k)));
    Object.values(blobUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    blobUrlsRef.current = {};
    setBlobUrls({});
    setRawMediaItems(INITIAL_MEDIA_LIBRARY);
    try {
      window.localStorage.removeItem(MEDIA_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [rawMediaItems]);

  const saveBannerSettings = useCallback((settings: BannerSettings) => {
    setBannerSettings(settings);
    try {
      window.localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, []);

  const resetBannerSettings = useCallback(() => {
    const fresh: BannerSettings = { autoplayMs: DEFAULT_BANNER_AUTOPLAY_MS, slides: DEFAULT_HERO_SLIDES };
    setBannerSettings(fresh);
    try {
      window.localStorage.removeItem(BANNER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const refreshPublicData = useCallback(async () => {
    const [cfg, ovr, cms, revs] = await Promise.all([
      fetchPublicSiteConfig(),
      fetchPublicProductOverrides(),
      fetchPublishedCmsArticles(),
      fetchPublicApprovedReviews(),
    ]);
    if (cfg) setSiteConfig(cfg);
    setOverrides(ovr);
    setCmsArticles(cms);
    setApprovedReviews(revs);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const isBoot = nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
        const isStaff = isBoot ? true : await checkIsStaffAdmin(nextUser.uid);
        setIsAdmin(isStaff);
        try {
          const snap = await getDoc(doc(db, 'users', nextUser.uid));
          if (snap.exists() && Array.isArray(snap.data().favoriteIds)) {
            setFavoriteIds((prev) => Array.from(new Set([...prev, ...snap.data().favoriteIds])).slice(0, 30));
          }
        } catch {
          // Non-blocking private favorite hydration
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('hakasi_compare_slugs', JSON.stringify(compareSlugs));
    } catch {
      // ignore
    }
  }, [compareSlugs]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hakasi_favorite_ids', JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hakasi_cart_items', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--hakasi-font-scale', String(a11y.fontScale));
    root.classList.toggle('hakasi-high-contrast', a11y.highContrast);
    root.classList.toggle('hakasi-reduced-motion', a11y.reducedMotion);
    try {
      window.localStorage.setItem('hakasi_a11y', JSON.stringify(a11y));
    } catch {
      // ignore
    }
  }, [a11y]);

  const logoAsset = useMemo(
    () => mediaItems.find((m) => m.role === 'logo' && !m.hidden),
    [mediaItems],
  );
  const brandLogoUrl = logoAsset?.optimizedPath || HAKASI_BRAND.logoUrl;
  const brandLogoThumbUrl = logoAsset?.thumbPath || HAKASI_BRAND.logoThumbUrl;

  const products = useMemo<Product[]>(() => {
    const primaryBySlug = new Map<string, MediaAssetItem>();
    const catalogueBySlug = new Map<string, MediaAssetItem>();
    for (const m of mediaItems) {
      if (m.hidden || !m.linkedModelSlug) continue;
      if (m.role === 'product_primary' && m.optimizedPath) primaryBySlug.set(m.linkedModelSlug, m);
      if (m.role === 'catalogue' && m.optimizedPath) catalogueBySlug.set(m.linkedModelSlug, m);
    }

    return BASE_PRODUCTS.map((p) => {
      const ovr = overrides[p.slug];
      const primaryMedia = primaryBySlug.get(p.slug);
      const catalogueMedia = catalogueBySlug.get(p.slug);

      let nextGallery = p.gallery;
      if (!p.isDemo && (primaryMedia || catalogueMedia)) {
        nextGallery = p.gallery.map((img, idx) => {
          if (idx === 0 && primaryMedia) {
            const isReplaced = primaryMedia.optimizedPath !== img.url;
            return {
              ...img,
              url: primaryMedia.optimizedPath,
              thumbUrl: primaryMedia.thumbPath || primaryMedia.optimizedPath,
              originalUrl: primaryMedia.originalDownloadPath || primaryMedia.optimizedPath,
              srcSet: isReplaced ? undefined : img.srcSet,
              alt: primaryMedia.altText || img.alt,
            };
          }
          if (idx === 1 && catalogueMedia) {
            return {
              ...img,
              url: catalogueMedia.optimizedPath,
              thumbUrl: catalogueMedia.thumbPath || catalogueMedia.optimizedPath,
              originalUrl: catalogueMedia.originalDownloadPath || catalogueMedia.optimizedPath,
              alt: catalogueMedia.altText || img.alt,
            };
          }
          return img;
        });
      }

      const nextCatalogue =
        p.catalogueImage && catalogueMedia
          ? {
              ...p.catalogueImage,
              url: catalogueMedia.optimizedPath,
              thumbUrl: catalogueMedia.thumbPath || catalogueMedia.optimizedPath,
              originalUrl: catalogueMedia.originalDownloadPath || catalogueMedia.optimizedPath,
              alt: catalogueMedia.altText || p.catalogueImage.alt,
            }
          : p.catalogueImage;

      const updatedPrice =
        ovr && ovr.hasPrice && typeof ovr.price === 'number' && ovr.price > 0 ? ovr.price : p.price;

      return {
        ...p,
        price: updatedPrice,
        stockStatus: ovr?.stockStatus || p.stockStatus,
        shortDescription: ovr?.shortDescription || p.shortDescription,
        inStockForCart: ovr
          ? updatedPrice !== null && ovr.stockStatus.toLowerCase().includes('có sẵn')
          : p.inStockForCart,
        gallery: nextGallery,
        catalogueImage: nextCatalogue,
      };
    });
  }, [overrides, mediaItems]);

  const articles = useMemo<Article[]>(() => {
    const bySlug = new Map<string, Article>();
    for (const a of BASE_ARTICLES) bySlug.set(a.slug, a);
    for (const c of cmsArticles) bySlug.set(c.slug, c);
    return Array.from(bySlug.values());
  }, [cmsArticles]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast({ title: 'Đăng nhập thành công', tone: 'success' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể đăng nhập Google.';
      pushToast({ title: 'Đăng nhập chưa hoàn tất', description: msg.slice(0, 120), tone: 'error' });
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    pushToast({ title: 'Đã đăng xuất tài khoản', tone: 'info' });
  }, [pushToast]);

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompareSlugs((prev) => {
        if (prev.includes(slug)) {
          pushToast({ title: 'Đã bỏ khỏi danh sách so sánh', tone: 'info' });
          return prev.filter((s) => s !== slug);
        }
        if (prev.length >= 4) {
          pushToast({
            title: 'Chỉ so sánh tối đa 4 mẫu xe',
            description: 'Vui lòng bỏ bớt 1 mẫu trước khi thêm mẫu mới.',
            tone: 'warning',
            actionLabel: 'So sánh ngay',
            actionHref: '/so-sanh-xe-lan-dien',
          });
          return prev;
        }
        trackEvent('compare_product', { product_slug: slug });
        pushToast({
          title: 'Đã thêm vào bảng so sánh',
          description: `Hiện có ${prev.length + 1}/4 mẫu đang chọn.`,
          tone: 'success',
          actionLabel: 'Mở bảng so sánh',
          actionHref: '/so-sanh-xe-lan-dien',
        });
        return [...prev, slug];
      });
    },
    [pushToast],
  );

  const removeCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => prev.filter((s) => s !== slug));
  }, []);

  const clearCompare = useCallback(() => setCompareSlugs([]), []);

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 30);
        if (user && user.emailVerified) {
          syncUserProfileFavorites(user.uid, user.displayName || 'Khách hàng', user.email || '', next).catch(() => {});
        }
        pushToast({
          title: exists ? 'Đã bỏ khỏi mục yêu thích' : 'Đã lưu vào mục yêu thích',
          tone: 'info',
        });
        return next;
      });
    },
    [user, pushToast],
  );

  const addToCart = useCallback(
    (product: Product, variantId?: string, qty = 1): boolean => {
      const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      const unitPrice = variant?.price ?? product.promoPrice ?? product.price;
      if (unitPrice === null || !product.inStockForCart) {
        setQuoteModal({
          open: true,
          productCode: product.code,
          productName: product.name,
          initialMessage: variant ? `Tôi muốn nhận báo giá mẫu ${product.name} – cấu hình ${variant.name}.` : undefined,
          source: 'Nút thêm giỏ hàng (chưa có giá)',
        });
        pushToast({
          title: 'Sản phẩm cần liên hệ báo giá',
          description: `${product.name} chưa niêm yết giá trực tuyến. Biểu mẫu báo giá đã điền sẵn mã xe.`,
          tone: 'info',
        });
        return false;
      }

      setCart((prev) => {
        const idx = prev.findIndex((item) => item.productSlug === product.slug && item.variantId === variant.id);
        if (idx >= 0) {
          const clone = [...prev];
          clone[idx] = { ...clone[idx], quantity: Math.min(20, clone[idx].quantity + qty) };
          return clone;
        }
        return [
          ...prev,
          {
            productSlug: product.slug,
            productCode: product.code,
            productName: product.name,
            variantId: variant.id,
            variantName: variant.name,
            unitPrice,
            quantity: Math.max(1, Math.min(20, qty)),
            image: product.gallery[0]?.url || '',
            isDemo: product.isDemo,
          },
        ];
      });
      trackEvent('add_to_cart', { product_code: product.code, quantity: qty, is_demo: product.isDemo });
      pushToast({
        title: 'Đã thêm vào giỏ hàng',
        description: `${product.name} (${variant.name})`,
        tone: 'success',
        actionLabel: 'Xem giỏ hàng',
        actionHref: '/gio-hang',
      });
      return true;
    },
    [pushToast],
  );

  const updateCartQty = useCallback((productSlug: string, variantId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.productSlug === productSlug && i.variantId === variantId))
        : prev.map((i) =>
            i.productSlug === productSlug && i.variantId === variantId
              ? { ...i, quantity: Math.min(20, qty) }
              : i,
          ),
    );
  }, []);

  const removeFromCart = useCallback((productSlug: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productSlug === productSlug && i.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0), [cart]);

  const openQuoteModal = useCallback(
    (opts?: { productCode?: string; productName?: string; initialMessage?: string; source?: string }) => {
      trackEvent('start_quote_form', { product_code: opts?.productCode, source: opts?.source });
      setQuoteModal({ open: true, ...opts });
    },
    [],
  );

  const closeQuoteModal = useCallback(() => setQuoteModal({ open: false }), []);

  const value: AppContextValue = {
    products,
    articles,
    approvedReviews,
    siteConfig,
    brandLogoUrl,
    brandLogoThumbUrl,
    refreshPublicData,
    mediaItems,
    updateMediaItem,
    addUploadedMedia,
    replaceMediaFile,
    assignMediaToModel,
    reorderMedia,
    toggleHideMedia,
    deleteMediaItem,
    resetMediaLibrary,
    bannerSlides: bannerSettings.slides,
    bannerAutoplayMs: bannerSettings.autoplayMs,
    saveBannerSettings,
    resetBannerSettings,
    authReady,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    compareSlugs,
    toggleCompare,
    removeCompare,
    clearCompare,
    favoriteIds,
    toggleFavorite,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    quoteModal,
    openQuoteModal,
    closeQuoteModal,
    quickViewProduct,
    setQuickViewProduct,
    chatOpen,
    setChatOpen,
    toasts,
    pushToast,
    dismissToast,
    a11y,
    increaseFont: () => setA11y((s) => ({ ...s, fontScale: Math.min(1.25, Number((s.fontScale + 0.08).toFixed(2))) })),
    decreaseFont: () => setA11y((s) => ({ ...s, fontScale: Math.max(0.88, Number((s.fontScale - 0.08).toFixed(2))) })),
    resetFont: () => setA11y((s) => ({ ...s, fontScale: 1 })),
    toggleHighContrast: () => setA11y((s) => ({ ...s, highContrast: !s.highContrast })),
    toggleReducedMotion: () => setA11y((s) => ({ ...s, reducedMotion: !s.reducedMotion })),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp phải được sử dụng bên trong AppProvider');
  return ctx;
}
