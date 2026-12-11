import React, { useEffect, useMemo, useState } from 'react';
import {
  Armchair,
  BatteryCharging,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  GitCompareArrows,
  Heart,
  Phone,
  PlayCircle,
  Ruler,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BUSINESS_INFO, CATEGORIES, VIDEO_GUIDES } from '../data/catalog.ts';
import { FAQS } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd, isSafeExternalUrl } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { submitProductReview } from '../services/firestoreService.ts';
import type { PowerOption, VideoGuide } from '../types/hakasi.ts';
import { FAQAccordion } from '../components/FAQAccordion.tsx';
import { VideoGuideModal } from '../components/GlobalModals.tsx';
import { PowerConfigSelector } from '../components/PowerConfigSelector.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductGallery } from '../components/ProductGallery.tsx';
import { ProductHotspots } from '../components/ProductHotspots.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TechnicalSpecifications } from '../components/TechnicalSpecifications.tsx';
import { CatalogPage } from './CatalogPage.tsx';
import { NotFoundPage } from './UtilityPages.tsx';

const TABS = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'features', label: 'Tính năng nổi bật' },
  { id: 'specs', label: 'Thông số kỹ thuật' },
  { id: 'media', label: 'Hình ảnh & Video' },
  { id: 'usage', label: 'Hướng dẫn sử dụng' },
  { id: 'warranty', label: 'Bảo hành' },
  { id: 'faq', label: 'Câu hỏi thường gặp' },
  { id: 'reviews', label: 'Đánh giá khách hàng' },
] as const;

export function ProductDetail() {
  const { slug = '' } = useParams();
  const isCategory = CATEGORIES.some((c) => c.slug === slug);
  if (isCategory) {
    return <CatalogPage forcedCategorySlug={slug} />;
  }
  return <ProductDetailContent slug={slug} />;
}

function ProductDetailContent({ slug }: { slug: string }) {
  const {
    products,
    approvedReviews,
    siteConfig,
    compareSlugs,
    toggleCompare,
    favoriteIds,
    toggleFavorite,
    addToCart,
    openQuoteModal,
    pushToast,
    a11y,
  } = useApp();
  const navigate = useNavigate();

  const product = products.find((p) => p.slug === slug);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('specs');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoGuide | null>(null);

  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (!product) return;
    setVariantId(product.variants[0]?.id ?? '');
    trackEvent('view_item', { product_code: product.code, is_demo: product.isDemo });
  }, [product]);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const productReviews = useMemo(
    () => approvedReviews.filter((r) => r.productSlug === slug),
    [approvedReviews, slug],
  );

  const selectedPower: PowerOption | undefined = useMemo(() => {
    if (!product?.powerOptions?.length) return undefined;
    return product.powerOptions.find((o) => o.id === variantId) ?? product.powerOptions[0];
  }, [product, variantId]);

  const selectedVariant = product?.variants.find((v) => v.id === variantId) ?? product?.variants[0];
  const displayPrice =
    selectedPower?.price ?? selectedVariant?.price ?? product?.promoPrice ?? product?.price ?? null;

  const quotePrefill = selectedPower && product
    ? `Tôi muốn nhận báo giá ${product.name} – cấu hình ${selectedPower.label} (${selectedPower.rangeKm} km theo Catalogue).`
    : undefined;

  const dynamicHighlights = useMemo(() => {
    if (!product) return [];
    const base = product.highlights.map((h) => ({ ...h }));
    if (selectedPower) {
      return base.map((h) => {
        const lower = h.label.toLowerCase();
        if (lower.includes('nguồn điện') || lower.includes('pin') || lower.includes('ắc quy')) {
          return {
            ...h,
            value: `${selectedPower.type} ${selectedPower.voltageV}V${selectedPower.capacityAh}Ah`,
            tooltip: `Dung lượng quy đổi danh định ~${selectedPower.capacityWh} Wh (đang chọn cấu hình ${selectedPower.label}).`,
          };
        }
        if (lower.includes('quãng đường')) {
          return {
            ...h,
            value: `${selectedPower.rangeKm} km / lần sạc`,
            tooltip: 'Quãng đường công bố theo Catalogue đối tác; thực tế phụ thuộc tải trọng, địa hình và tốc độ.',
          };
        }
        if (lower.includes('thời gian sạc') || lower.includes('sạc')) {
          return {
            ...h,
            value: selectedPower.chargeTimeLabel,
            tooltip: `Áp dụng cho cấu hình ${selectedPower.label} theo Catalogue đối tác.`,
          };
        }
        return h;
      });
    }
    return base;
  }, [product, selectedPower]);

  const productJsonLd = useMemo(() => {
    if (!product) return undefined;
    const base: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: selectedVariant?.sku || product.code,
      brand: { '@type': 'Brand', name: product.brand },
      description: product.shortDescription,
      image: product.gallery.map((g) => window.location.origin + g.url),
    };
    if (displayPrice !== null && !product.isDemo) {
      base.offers = {
        '@type': 'Offer',
        priceCurrency: 'VND',
        price: displayPrice,
        availability: product.inStockForCart
          ? 'https://schema.org/InStock'
          : 'https://schema.org/PreOrder',
      };
    }
    if (productReviews.length > 0) {
      const avg =
        productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
      base.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: avg.toFixed(1),
        reviewCount: productReviews.length,
      };
    }
    return [
      base,
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: window.location.origin + '/' },
          { '@type': 'ListItem', position: 2, name: 'Xe lăn điện', item: window.location.origin + '/xe-lan-dien' },
          { '@type': 'ListItem', position: 3, name: product.name, item: window.location.origin + `/xe-lan-dien/${product.slug}` },
        ],
      },
    ];
  }, [product, selectedVariant, displayPrice, productReviews]);

  usePageSeo({
    title: product ? `${product.name} – Thông số & Tư vấn báo giá` : 'Không tìm thấy sản phẩm',
    description: product?.shortDescription || 'Sản phẩm không tồn tại trên hệ thống HAKASI.',
    canonicalPath: product ? `/xe-lan-dien/${product.slug}` : '/xe-lan-dien',
    ogType: 'product',
    ogImage: product?.gallery[0]?.url,
    noIndex: !product || product.isDemo,
    jsonLd: productJsonLd,
  });

  if (!product) {
    return <NotFoundPage />;
  }

  const inCompare = compareSlugs.includes(product.slug);
  const isFav = favoriteIds.includes(product.id);
  const hasOfficialZalo = isSafeExternalUrl(siteConfig.officialZaloUrl);
  const related = products.filter((p) => p.slug !== product.slug && !p.isDemo).slice(0, 3);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authorName.trim().length < 2 || comment.trim().length < 5) {
      pushToast({ title: 'Vui lòng nhập đầy đủ tên và nhận xét', tone: 'warning' });
      return;
    }
    setSubmittingRev(true);
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      await submitProductReview({
        productSlug: product.slug,
        authorName: authorName.trim(),
        rating,
        comment: comment.trim(),
      });
      setAuthorName('');
      setComment('');
      pushToast({
        title: 'Đã tiếp nhận đánh giá',
        description: 'Đánh giá sẽ hiển thị sau khi quản trị viên kiểm duyệt.',
        tone: 'success',
      });
    } catch {
      pushToast({ title: 'Không thể gửi đánh giá lúc này', tone: 'error' });
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="bg-[#F5F8FA] pb-16">
      {showStickyBar && (
        <div className="hidden md:block fixed top-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-b border-[#D8E6F3] shadow-sm">
          <div className="max-w-[1320px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
            <div className="min-w-0 flex items-center gap-3">
              <span className="font-bold text-sm text-[#142D49] truncate">{product.name}</span>
              {selectedPower && (
                <span className="text-xs text-[#4B6478] hidden lg:inline truncate">
                  {selectedPower.shortLabel} · {selectedPower.rangeKm} km
                </span>
              )}
              <span className="text-sm font-bold text-[#073A9B] tabular-nums whitespace-nowrap">
                {formatVnd(displayPrice)}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={BUSINESS_INFO.telHref}
                onClick={() => trackEvent('click_call', { source: 'pdp_sticky_bar', product_code: product.code })}
                className="h-9 px-3.5 rounded-lg border border-[#D8E6F3] text-xs font-semibold text-[#142D49] inline-flex items-center gap-1.5 whitespace-nowrap hover:border-[#008CE5]"
              >
                <Phone className="w-3.5 h-3.5 text-[#389500]" />
                <span>{BUSINESS_INFO.hotlineDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  openQuoteModal({
                    productCode: product.code,
                    productName: product.name,
                    initialMessage: quotePrefill,
                    source: 'PDP Sticky Bar',
                  })
                }
                className="h-9 px-4 rounded-lg bg-[#073A9B] text-white text-xs font-semibold hover:bg-[#005BCB] whitespace-nowrap cursor-pointer"
              >
                Nhận báo giá
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-6 space-y-8">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A] flex-wrap">
          <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/xe-lan-dien" className="hover:text-[#005B96]">Xe lăn điện</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#082B49] font-medium">{product.name}</span>
        </nav>

        {/* Main 2-column product frame */}
        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <ProductGallery images={product.gallery} productName={product.name} />
          </div>

          <div className="lg:col-span-6 space-y-5 lg:sticky lg:top-24">
            {product.isDemo && (
              <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/40 text-xs text-[#92400E]">
                <strong>Bản ghi Demo kiểm thử ({product.code}):</strong> Thông số và giá bán giả lập dùng để kiểm tra bộ lọc, so sánh và giỏ hàng — không phải model thương mại của HAKASI.
              </div>
            )}

            <div>
              <p className="text-xs text-[#4B6478]">
                Thương hiệu: <strong className="text-[#005B96]">{product.brand}</strong> · Mã:{' '}
                <strong className="font-mono-tabular text-[#082B49]">{selectedVariant?.sku || product.code}</strong>
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1 leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#385166] mt-2 leading-relaxed">{product.shortDescription}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#D8E6F3]">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl sm:text-3xl font-bold text-[#073A9B] tabular-nums">
                  {formatVnd(displayPrice)}
                </span>
                <span className="text-xs text-[#4B6478]">({product.priceUpdatedAt})</span>
              </div>
              <p className="text-xs font-medium text-[#142D49] mt-1.5">
                Tình trạng: {product.stockStatus}
              </p>
            </div>

            {product.powerOptions && product.powerOptions.length > 0 && selectedPower ? (
              <PowerConfigSelector
                options={product.powerOptions}
                selectedId={selectedPower.id}
                onSelect={(opt) => setVariantId(opt.id)}
                reducedMotion={a11y.reducedMotion}
              />
            ) : (
              product.variants.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#142D49]">Phiên bản</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVariantId(v.id)}
                        aria-pressed={v.id === selectedVariant?.id}
                        className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                          v.id === selectedVariant?.id
                            ? 'bg-[#DDF3FF] border-[#073A9B] text-[#142D49]'
                            : 'bg-white border-[#D8E6F3] text-[#385166] hover:border-[#008CE5]'
                        }`}
                      >
                        <span className="block">{v.name}</span>
                        <span className="text-[11px] font-mono-tabular text-[#073A9B]">
                          {formatVnd(v.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}

            {/* Technical Highlights 2×4 icon cards */}
            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              {dynamicHighlights.map((h) => {
                const lower = h.label.toLowerCase();
                const Icon = lower.includes('động cơ') || lower.includes('công suất')
                  ? Cpu
                  : lower.includes('pin') || lower.includes('ắc quy') || lower.includes('nguồn')
                    ? BatteryCharging
                    : lower.includes('trọng lượng') || lower.includes('tải trọng')
                      ? Scale
                      : lower.includes('bánh')
                        ? CircleDot
                        : lower.includes('ghế') || lower.includes('tựa')
                          ? Armchair
                          : lower.includes('kích thước') || lower.includes('quãng đường') || lower.includes('quay')
                            ? Ruler
                            : lower.includes('sạc') || lower.includes('tốc độ')
                              ? Clock
                              : ShieldCheck;
                return (
                  <div
                    key={h.label}
                    title={h.tooltip}
                    tabIndex={h.tooltip ? 0 : undefined}
                    className="group relative p-3 rounded-xl bg-white border border-[#D8E6F3] hover:border-[#008CE5] transition-colors flex items-start gap-2.5"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#DDF3FF]/80 text-[#073A9B] inline-flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-150 group-hover:scale-110">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] text-[#5E768A] leading-tight">{h.label}</dt>
                      <dd className="font-bold text-[#142D49] mt-0.5 font-mono-tabular text-xs leading-snug">
                        {h.value}
                      </dd>
                    </div>
                    {h.tooltip && (
                      <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity absolute left-2 right-2 -top-2 -translate-y-full z-20 p-2 rounded-lg bg-[#142D49] text-white text-[11px] leading-snug shadow-lg">
                        {h.tooltip}
                      </span>
                    )}
                  </div>
                );
              })}
            </dl>

            {/* Primary CTAs */}
            <div className="space-y-2.5 pt-1">
              {displayPrice !== null && product.inStockForCart ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => addToCart(product, selectedVariant?.id, 1)}
                    className="min-h-[48px] px-5 py-3 rounded-lg bg-[#389500] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#2B7300] cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Thêm vào giỏ hàng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ok = addToCart(product, selectedVariant?.id, 1);
                      if (ok) navigate('/thanh-toan');
                    }}
                    className="min-h-[48px] px-5 py-3 rounded-lg bg-[#073A9B] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#005BCB] cursor-pointer"
                  >
                    Đặt mua ngay (Demo)
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      openQuoteModal({
                        productCode: product.code,
                        productName: product.name,
                        initialMessage: quotePrefill,
                        source: 'Trang chi tiết sản phẩm',
                      })
                    }
                    className="min-h-[48px] px-5 py-3 rounded-lg bg-[#073A9B] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#005BCB] transition-colors cursor-pointer"
                  >
                    Nhận báo giá chính thức
                  </button>
                  <a
                    href={BUSINESS_INFO.telHref}
                    onClick={() => trackEvent('click_call', { source: 'pdp_primary', product_code: product.code })}
                    className="min-h-[48px] px-5 py-3 rounded-lg bg-[#389500] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#2B7300] transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Gọi {BUSINESS_INFO.hotlineDisplay}</span>
                  </a>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(product.slug)}
                  className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    inCompare
                      ? 'bg-[#EAF5FC] border-[#005B96] text-[#005B96]'
                      : 'bg-white border-[#DCE8F0] text-[#082B49] hover:border-[#007BC4]'
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4" />
                  <span>{inCompare ? 'Đang trong so sánh' : 'So sánh mẫu này'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isFav
                      ? 'bg-[#E7F5ED] border-[#008F59] text-[#008F59]'
                      : 'bg-white border-[#DCE8F0] text-[#082B49] hover:border-[#008F59]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  <span>{isFav ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}</span>
                </button>
                {hasOfficialZalo && (
                  <a
                    href={siteConfig.officialZaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('click_zalo', { source: 'pdp', product_code: product.code })}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg border border-[#007BC4] text-[#007BC4] text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <span>Zalo chính thức</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="border-t border-[#EAF5FC] pt-4 space-y-2.5 text-xs text-[#385166]">
              <p className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#008F59] shrink-0 mt-0.5" />
                <span><strong>Bảo hành:</strong> {product.warrantySummary}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#005B96] shrink-0 mt-0.5" />
                <span><strong>Giao hàng:</strong> {product.shippingSummary}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Per-model interactive hotspot diagram for official models */}
        {!product.isDemo && (
          <ProductHotspots
            productSlug={product.slug}
            onOpenVideo={(vidId) => {
              const found = VIDEO_GUIDES.find((v) => v.id === vidId);
              if (found) setActiveVideo(found);
            }}
          />
        )}

        {/* 8-tab Detail Navigation */}
        <div className="bg-white border border-[#D8E6F3] rounded-2xl overflow-hidden">
          <div
            role="tablist"
            aria-label="Mục thông tin chi tiết sản phẩm"
            className="flex items-center gap-1 overflow-x-auto border-b border-[#DCE8F0] bg-[#F5F8FA] px-3 pt-2"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'specs') {
                      trackEvent('view_technical_specs', { product_code: product.code });
                    }
                  }}
                  className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#005B96] text-[#005B96] bg-white rounded-t-lg'
                      : 'border-transparent text-[#4B6478] hover:text-[#082B49]'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'reviews' ? ` (${productReviews.length})` : ''}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-8">
            <section hidden={activeTab !== 'overview'} className="space-y-4 max-w-3xl">
              <h2 className="text-xl font-bold text-[#082B49]">Tổng quan {product.name}</h2>
              <p className="text-sm text-[#172B3A] leading-relaxed">{product.overview}</p>
              <p className="text-xs text-[#4B6478] p-4 rounded-xl bg-[#EAF5FC]">
                Lưu ý: Xe lăn điện là thiết bị hỗ trợ di chuyển trong sinh hoạt hằng ngày, không phải thiết bị chẩn đoán hay điều trị bệnh lý. Vui lòng trao đổi với bác sĩ hoặc chuyên viên phục hồi chức năng khi lựa chọn cho người sau tai biến, chấn thương cột sống hoặc phẫu thuật.
              </p>
            </section>

            <section hidden={activeTab !== 'features'} className="space-y-4">
              <h2 className="text-xl font-bold text-[#082B49]">Tính năng &amp; điểm cần lưu ý</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {product.features.map((f) => (
                  <div key={f.title} className="p-5 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] space-y-2">
                    <h3 className="text-sm font-bold text-[#082B49]">{f.title}</h3>
                    <p className="text-xs text-[#385166] leading-relaxed">{f.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section hidden={activeTab !== 'specs'}>
              <TechnicalSpecifications
                specs={product.specs}
                modelName={product.name}
                pdfDocUrl={product.pdfDocUrl}
              />
            </section>

            <section hidden={activeTab !== 'media'} className="space-y-6">
              {product.catalogueImage && (
                <div className="rounded-xl border border-[#D8E6F3] bg-[#F5F8FC] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-5 bg-white rounded-xl border border-[#D8E6F3] p-2">
                    <SafeImage
                      src={product.catalogueImage.thumbUrl || product.catalogueImage.url}
                      alt={product.catalogueImage.alt}
                      className="w-full h-auto max-h-80 object-contain mx-auto"
                      fallbackLabel={`Catalogue ${product.name}`}
                    />
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                      CATALOGUE KỸ THUẬT GỐC
                    </p>
                    <h3 className="text-lg font-bold text-[#142D49]">
                      Bảng thông số gốc {product.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4B6478] leading-relaxed">
                      Hiển thị nguyên tỉ lệ không cắt chữ ({product.catalogueImage.width} × {product.catalogueImage.height} px). Bạn có thể mở trình xem phóng to tới 350% hoặc tải về bản gốc định dạng JPG.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <Link
                        to={`/catalogue-xe-lan-dien-hakasi?model=${product.slug}`}
                        className="h-10 px-4 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Xem toàn bộ Catalogue</span>
                      </Link>
                      <a
                        href={product.catalogueImage.originalUrl}
                        download
                        className="h-10 px-4 rounded-lg border border-[#D8E6F3] bg-white hover:border-[#008CE5] text-[#073A9B] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        <span>Tải Catalogue gốc</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h2 className="text-xl font-bold text-[#142D49]">Hướng dẫn trực quan liên quan</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {VIDEO_GUIDES.slice(0, 3).map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => setActiveVideo(vid)}
                      className="text-left p-4 rounded-xl border border-[#D8E6F3] hover:border-[#008CE5] bg-[#F5F8FC] space-y-2 cursor-pointer"
                    >
                      <PlayCircle className="w-6 h-6 text-[#073A9B]" />
                      <p className="text-sm font-bold text-[#142D49]">{vid.title}</p>
                      <p className="text-xs text-[#4B6478]">{vid.durationLabel}</p>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section hidden={activeTab !== 'usage'} className="space-y-3 max-w-3xl">
              <h2 className="text-xl font-bold text-[#082B49]">Nguyên tắc sử dụng an toàn</h2>
              <ul className="space-y-2.5 text-sm text-[#172B3A]">
                {product.usageNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#008F59] shrink-0 mt-1" />
                    <span className="leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section hidden={activeTab !== 'warranty'} className="space-y-3 max-w-3xl text-sm text-[#172B3A]">
              <h2 className="text-xl font-bold text-[#082B49]">Bảo hành &amp; hỗ trợ kỹ thuật</h2>
              <p>{product.warrantySummary}</p>
              <p className="text-xs text-[#4B6478] leading-relaxed">
                Thời hạn bảo hành cụ thể theo từng linh kiện (khung, động cơ, Joystick, pin/ắc quy) sẽ được ghi rõ trong hồ sơ mua hàng khi xác nhận báo giá.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/tra-cuu-bao-hanh"
                  className="px-4 py-2.5 rounded-lg bg-[#005B96] text-white text-xs font-semibold"
                >
                  Tra cứu bảo hành
                </Link>
                <Link
                  to="/bao-hanh-ky-thuat"
                  className="px-4 py-2.5 rounded-lg border border-[#DCE8F0] text-[#082B49] text-xs font-semibold"
                >
                  Đặt lịch kiểm tra kỹ thuật
                </Link>
              </div>
            </section>

            <section hidden={activeTab !== 'faq'}>
              <FAQAccordion items={FAQS.slice(0, 8)} showCategories={false} compact />
            </section>

            <section hidden={activeTab !== 'reviews'} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <h2 className="text-xl font-bold text-[#082B49]">Đánh giá về {product.name}</h2>
                {productReviews.length === 0 ? (
                  <p className="text-sm text-[#4B6478] p-5 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0]">
                    Chưa có đánh giá nào được phê duyệt cho {product.name}.
                  </p>
                ) : (
                  productReviews.map((r) => (
                    <article key={r.id} className="p-4 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-[#082B49]">{r.authorName}</strong>
                        <span className="inline-flex text-[#F97316]">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      <p className="text-xs text-[#172B3A] leading-relaxed">{r.comment}</p>
                      {r.adminReply && (
                        <p className="text-xs text-[#005B96] pt-1">
                          <strong>HAKASI phản hồi:</strong> {r.adminReply}
                        </p>
                      )}
                    </article>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 p-5 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] space-y-3">
                <h3 className="text-sm font-bold text-[#082B49]">Viết đánh giá mới</h3>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Tên hiển thị của bạn"
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCE8F0] text-xs"
                />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      aria-label={`${s} sao`}
                      className={`w-8 h-8 rounded border inline-flex items-center justify-center bg-white ${
                        s <= rating ? 'border-[#F97316] text-[#F97316]' : 'border-[#DCE8F0] text-[#94A3B8]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${s <= rating ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Nhận xét của bạn (hiển thị sau khi kiểm duyệt)..."
                  className="w-full p-3 rounded-lg bg-white border border-[#DCE8F0] text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingRev}
                  className="w-full min-h-[42px] rounded-lg bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49] disabled:opacity-60"
                >
                  {submittingRev ? 'Đang gửi...' : 'Gửi đánh giá chờ duyệt'}
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* Related Official Models */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#082B49]">Các dòng xe lăn điện HAKASI khác</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} listName="pdp_related" />
            ))}
          </div>
        </section>
      </div>

      <VideoGuideModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
