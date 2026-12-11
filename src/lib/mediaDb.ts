import type { MediaAssetCategory } from '../types/hakasi';

const DB_NAME = 'hakasi_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'blobs';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveMediaBlob(key: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to write blob'));
  });
  db.close();
}

export async function getMediaBlob(key: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    const result = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to read blob'));
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(key: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete blob'));
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors in restricted browser contexts
  }
}

export function readImageDimensions(file: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth || 0, height: img.naturalHeight || 0 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}

export interface DetectedAssetHint {
  modelSlug: string | null;
  modelCode: string | null;
  category: MediaAssetCategory;
  suggestedAlt: string;
  isBlockedReference: boolean;
}

const PREFIX_MAP: {
  prefix: string;
  modelSlug: string;
  modelCode: string;
  category: MediaAssetCategory;
  suggestedAlt: string;
}[] = [
  {
    prefix: '1796979655257',
    modelSlug: 'hakasi-hks-01',
    modelCode: 'HKS 01',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 01 ghế đỏ đen bánh sau 22 inch',
  },
  {
    prefix: '1796979631541',
    modelSlug: 'hakasi-hks-01',
    modelCode: 'HKS 01',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 01',
  },
  {
    prefix: '1796979659917',
    modelSlug: 'hakasi-hks-01-plus',
    modelCode: 'HKS 01 Plus',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 01 Plus pin Lithium bánh sau hợp kim nhôm 22 inch',
  },
  {
    prefix: '1796979632434',
    modelSlug: 'hakasi-hks-01-plus',
    modelCode: 'HKS 01 Plus',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 01 Plus',
  },
  {
    prefix: '1796979654444',
    modelSlug: 'hakasi-hks-02',
    modelCode: 'HKS 02',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 02 bánh sau 24 inch pin Lithium',
  },
  {
    prefix: '1796979630527',
    modelSlug: 'hakasi-hks-02',
    modelCode: 'HKS 02',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 02',
  },
  {
    prefix: '1796979658127',
    modelSlug: 'hakasi-hks-02-plus',
    modelCode: 'HKS 02 Plus',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 02 Plus động cơ 350W x 2 bánh sau 24 inch hợp kim nhôm',
  },
  {
    prefix: '1796979634118',
    modelSlug: 'hakasi-hks-02-plus',
    modelCode: 'HKS 02 Plus',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 02 Plus',
  },
  {
    prefix: '1796979657120',
    modelSlug: 'hakasi-hks-03',
    modelCode: 'HKS 03',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 03 tựa lưng cao có tựa đầu và đệm đỡ bắp chân',
  },
  {
    prefix: '1796979629618',
    modelSlug: 'hakasi-hks-03',
    modelCode: 'HKS 03',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 03',
  },
  {
    prefix: '1796979656373',
    modelSlug: 'hakasi-hks-06',
    modelCode: 'HKS 06',
    category: 'Ảnh sản phẩm nền trắng',
    suggestedAlt: 'Xe lăn điện HAKASI HKS 06 khung hợp kim nhôm trọng lượng tịnh 27 kg',
  },
  {
    prefix: '1796979635844',
    modelSlug: 'hakasi-hks-06',
    modelCode: 'HKS 06',
    category: 'Catalogue kỹ thuật',
    suggestedAlt: 'Catalogue thông số kỹ thuật xe lăn điện HAKASI HKS 06',
  },
];

export function detectModelFromFilename(filename: string): DetectedAssetHint {
  const normalized = filename.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const isBlockedReference =
    normalized.includes('tham khao') || normalized.includes('tham-khao') || normalized.includes('tham_khao');

  if (normalized.includes('logo')) {
    return {
      modelSlug: null,
      modelCode: null,
      category: 'Logo thương hiệu',
      suggestedAlt: 'Logo chính thức thương hiệu xe lăn điện HAKASI',
      isBlockedReference,
    };
  }

  const matchedPrefix = PREFIX_MAP.find((item) => filename.trim().startsWith(item.prefix));
  if (matchedPrefix) {
    return {
      modelSlug: matchedPrefix.modelSlug,
      modelCode: matchedPrefix.modelCode,
      category: matchedPrefix.category,
      suggestedAlt: matchedPrefix.suggestedAlt,
      isBlockedReference,
    };
  }

  const isCat = normalized.includes('catalogue') || normalized.includes('catalog');
  const modelMatchers: { regex: RegExp; slug: string; code: string }[] = [
    { regex: /hks[\s_-]*0?1[\s_-]*plus/, slug: 'hakasi-hks-01-plus', code: 'HKS 01 Plus' },
    { regex: /hks[\s_-]*0?2[\s_-]*plus/, slug: 'hakasi-hks-02-plus', code: 'HKS 02 Plus' },
    { regex: /hks[\s_-]*0?1\b/, slug: 'hakasi-hks-01', code: 'HKS 01' },
    { regex: /hks[\s_-]*0?2\b/, slug: 'hakasi-hks-02', code: 'HKS 02' },
    { regex: /hks[\s_-]*0?3\b/, slug: 'hakasi-hks-03', code: 'HKS 03' },
    { regex: /hks[\s_-]*0?6\b/, slug: 'hakasi-hks-06', code: 'HKS 06' },
  ];

  const foundModel = modelMatchers.find((m) => m.regex.test(normalized));
  if (foundModel) {
    return {
      modelSlug: foundModel.slug,
      modelCode: foundModel.code,
      category: isCat ? 'Catalogue kỹ thuật' : 'Ảnh sản phẩm nền trắng',
      suggestedAlt: isCat
        ? `Catalogue thông số kỹ thuật xe lăn điện HAKASI ${foundModel.code}`
        : `Xe lăn điện HAKASI ${foundModel.code}`,
      isBlockedReference,
    };
  }

  return {
    modelSlug: null,
    modelCode: null,
    category: isCat ? 'Catalogue kỹ thuật' : 'Ảnh chi tiết bộ phận',
    suggestedAlt: `Hình ảnh xe lăn điện HAKASI – ${filename.replace(/\.[^.]+$/, '')}`,
    isBlockedReference,
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
