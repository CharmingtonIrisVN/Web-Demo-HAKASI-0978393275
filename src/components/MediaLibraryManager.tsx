import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  detectModelFromFilename,
  formatBytes,
  readImageDimensions,
} from '../lib/mediaDb.ts';
import type { MediaAssetCategory, MediaAssetItem } from '../types/hakasi.ts';
import { SafeImage } from './SafeImage.tsx';

const MEDIA_CATEGORIES: MediaAssetCategory[] = [
  'Logo thương hiệu',
  'Ảnh sản phẩm nền trắng',
  'Catalogue kỹ thuật',
  'Banner trang chủ',
  'Banner danh mục',
  'Banner quảng cáo ngang',
  'Ảnh chi tiết bộ phận',
  'Ảnh hướng dẫn sử dụng',
];

export function MediaLibraryManager() {
  const {
    mediaItems,
    updateMediaItem,
    addUploadedMedia,
    replaceMediaFile,
    assignMediaToModel,
    reorderMedia,
    toggleHideMedia,
    deleteMediaItem,
    resetMediaLibrary,
    products,
    pushToast,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<'Tất cả' | MediaAssetCategory>('Tất cả');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(mediaItems[0]?.id ?? null);
  const [previewItem, setPreviewItem] = useState<MediaAssetItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<MediaAssetItem | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [assignSlug, setAssignSlug] = useState('hakasi-hks-06');
  const [assignRole, setAssignRole] = useState<'product_primary' | 'catalogue'>('product_primary');
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const officialModels = useMemo(
    () =>
      products
        .filter((p) => !p.isDemo)
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)),
    [products],
  );

  const sortedItems = useMemo(
    () => [...mediaItems].sort((a, b) => a.order - b.order),
    [mediaItems],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedItems.filter((item) => {
      if (categoryFilter !== 'Tất cả' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.originalFilename.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q) ||
        (item.linkedModelCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [sortedItems, categoryFilter, query]);

  const selected = sortedItems.find((i) => i.id === selectedId) ?? filteredItems[0] ?? null;

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let added = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        pushToast({ title: `Bỏ qua "${file.name}" — không phải tệp hình ảnh`, tone: 'warning' });
        continue;
      }
      const hint = detectModelFromFilename(file.name);
      if (hint.isBlockedReference) {
        pushToast({
          title: `Chặn tệp tham khảo "${file.name}"`,
          description: 'Ảnh chụp màn hình thư mục tham khảo không được phép đưa vào thư viện Media công khai.',
          tone: 'error',
        });
        continue;
      }
      const dims = await readImageDimensions(file);
      const id = `media-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const key = `blob_${id}`;
      const objectUrl = URL.createObjectURL(file);
      const ext = (file.name.split('.').pop() || 'IMG').toUpperCase();
      const newItem: MediaAssetItem = {
        id,
        title: hint.modelCode
          ? `HAKASI ${hint.modelCode} – ${hint.category === 'Catalogue kỹ thuật' ? 'Catalogue mới' : 'Ảnh mới'}`
          : file.name.replace(/\.[^.]+$/, ''),
        originalFilename: file.name,
        optimizedPath: objectUrl,
        thumbPath: objectUrl,
        originalDownloadPath: objectUrl,
        width: dims.width,
        height: dims.height,
        sizeBytes: file.size,
        originalSizeBytes: file.size,
        format: ext,
        category: hint.category,
        linkedModelSlug: hint.modelSlug,
        linkedModelCode: hint.modelCode,
        role:
          hint.category === 'Logo thương hiệu'
            ? 'logo'
            : hint.category === 'Catalogue kỹ thuật'
              ? 'catalogue'
              : 'custom',
        sourceLabel: 'Tải lên từ quản trị (IndexedDB)',
        inUse: false,
        altText: hint.suggestedAlt,
        caption: hint.modelCode
          ? `Tự động nhận diện model ${hint.modelCode} từ tên tệp ${file.name}.`
          : `Tệp tải lên trong trình duyệt (${file.name}).`,
        order: sortedItems.length + added + 1,
        uploadedAt: new Date().toISOString().slice(0, 10),
        indexedDbKey: key,
        isCustomUpload: true,
      };
      await addUploadedMedia(newItem, file);
      setSelectedId(id);
      if (hint.modelSlug) setAssignSlug(hint.modelSlug);
      added += 1;
    }
    if (added > 0) {
      pushToast({
        title: `Đã thêm ${added} hình ảnh vào thư viện Media`,
        description: 'Tệp được lưu tạm trên trình duyệt (IndexedDB) và có thể gắn ngay cho sản phẩm.',
        tone: 'success',
      });
    }
    if (uploadInputRef.current) uploadInputRef.current.value = '';
  };

  const handleReplaceFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !selected) return;
    const hint = detectModelFromFilename(file.name);
    if (hint.isBlockedReference) {
      pushToast({ title: `Từ chối tệp tham khảo "${file.name}"`, tone: 'error' });
      return;
    }
    const dims = await readImageDimensions(file);
    const ext = (file.name.split('.').pop() || 'IMG').toUpperCase();
    await replaceMediaFile(selected.id, file, {
      width: dims.width,
      height: dims.height,
      sizeBytes: file.size,
      originalFilename: file.name,
      format: ext,
    });
    pushToast({ title: `Đã thay thế tệp ảnh cho "${selected.title}"`, tone: 'success' });
    if (replaceInputRef.current) replaceInputRef.current.value = '';
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    const ids = sortedItems.map((i) => i.id);
    const idx = ids.indexOf(id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= ids.length) return;
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    reorderMedia(ids);
  };

  const handleDropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const ids = sortedItems.map((i) => i.id).filter((id) => id !== dragId);
    const targetIdx = ids.indexOf(targetId);
    ids.splice(targetIdx < 0 ? ids.length : targetIdx, 0, dragId);
    reorderMedia(ids);
    setDragId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#142D49]">
            Thư viện Media chính thức ({mediaItems.length} tệp)
          </h2>
          <p className="text-xs text-[#4B6478]">
            Quản lý 13 ảnh gốc HAKASI, tự động nhận diện model theo tiền tố số khi tải lên, chặn tệp ảnh màn hình tham khảo và gắn trực tiếp ra website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUploadFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="h-9 px-3.5 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            <span>Tải ảnh lên</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await resetMediaLibrary();
              setSelectedId('media-logo-hakasi');
              pushToast({ title: 'Đã khôi phục 13 hình ảnh HAKASI gốc', tone: 'info' });
            }}
            className="h-9 px-3 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] bg-white text-xs font-semibold text-[#142D49] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục 13 ảnh gốc</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 bg-[#F5F8FC] border border-[#D8E6F3] rounded-xl p-3.5">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#5E768A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo mã HKS, tên file gốc hoặc alt..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-[#D8E6F3] text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Tất cả', ...MEDIA_CATEGORIES] as const).map((cat) => {
            const count =
              cat === 'Tất cả'
                ? mediaItems.length
                : mediaItems.filter((i) => i.category === cat).length;
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#073A9B] border-[#073A9B] text-white'
                    : 'bg-white border-[#D8E6F3] text-[#385166] hover:border-[#008CE5]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Media Grid */}
        <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {filteredItems.map((item) => {
            const isSelected = selected?.id === item.id;
            return (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOn(item.id)}
                onClick={() => {
                  setSelectedId(item.id);
                  if (item.linkedModelSlug) setAssignSlug(item.linkedModelSlug);
                }}
                className={`rounded-xl bg-white border p-2.5 cursor-pointer transition-all space-y-2 ${
                  isSelected
                    ? 'border-2 border-[#073A9B] shadow-sm'
                    : 'border-[#D8E6F3] hover:border-[#008CE5]'
                } ${item.hidden ? 'opacity-55' : ''}`}
              >
                <div className="relative aspect-square rounded-lg bg-white border border-[#E5EEF6] p-1.5 overflow-hidden">
                  <SafeImage
                    src={item.thumbPath || item.optimizedPath}
                    alt={item.altText}
                    className="w-full h-full object-contain"
                  />
                  {item.inUse && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#EAF7DF] text-[#2B7300] text-[10px] font-bold">
                      Đang dùng
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewItem(item);
                    }}
                    aria-label={`Xem nhanh ${item.title}`}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-white/90 border border-[#D8E6F3] text-[#142D49] hover:text-[#073A9B] inline-flex items-center justify-center"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#142D49] truncate">{item.title}</p>
                  <p className="text-[10px] font-mono-tabular text-[#5E768A] truncate">
                    {item.width}×{item.height} · {formatBytes(item.sizeBytes)} · {item.format}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[#F0F5FA]">
                  <span className="text-[10px] text-[#005BCB] font-semibold truncate">
                    #{item.order} {item.linkedModelCode || 'Thương hiệu'}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(item.id, -1);
                      }}
                      aria-label="Di chuyển lên"
                      className="w-6 h-6 rounded hover:bg-[#F0F5FA] inline-flex items-center justify-center text-[#4B6478]"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(item.id, 1);
                      }}
                      aria-label="Di chuyển xuống"
                      className="w-6 h-6 rounded hover:bg-[#F0F5FA] inline-flex items-center justify-center text-[#4B6478]"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Inspector */}
        {selected && (
          <div className="xl:col-span-4 bg-white border border-[#D8E6F3] rounded-2xl p-4 space-y-4 sticky top-6 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-[#142D49] truncate">Chi tiết tệp</h3>
              <span className="px-2 py-0.5 rounded bg-[#DDF3FF] text-[#073A9B] text-[10px] font-bold">
                {selected.format}
              </span>
            </div>

            <div className="aspect-square max-h-52 mx-auto rounded-xl bg-white border border-[#E5EEF6] p-2">
              <SafeImage
                src={selected.optimizedPath}
                alt={selected.altText}
                className="w-full h-full object-contain"
              />
            </div>

            <dl className="grid grid-cols-2 gap-2 text-[11px] bg-[#F5F8FC] rounded-lg p-2.5 border border-[#E5EEF6]">
              <div>
                <dt className="text-[#5E768A]">Kích thước</dt>
                <dd className="font-mono-tabular font-semibold text-[#142D49]">
                  {selected.width} × {selected.height} px
                </dd>
              </div>
              <div>
                <dt className="text-[#5E768A]">WebP / Gốc</dt>
                <dd className="font-mono-tabular font-semibold text-[#142D49]">
                  {formatBytes(selected.sizeBytes)}
                  {selected.originalSizeBytes ? ` / ${formatBytes(selected.originalSizeBytes)}` : ''}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#5E768A]">Tên file gốc</dt>
                <dd className="font-mono-tabular text-[#142D49] break-all">{selected.originalFilename}</dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <div>
                <label className="block font-semibold text-[#142D49] mb-1">Danh mục</label>
                <select
                  value={selected.category}
                  onChange={(e) =>
                    updateMediaItem(selected.id, { category: e.target.value as MediaAssetCategory })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] bg-white text-xs"
                >
                  {MEDIA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#142D49] mb-1">Văn bản thay thế (Alt SEO)</label>
                <input
                  type="text"
                  value={selected.altText}
                  onChange={(e) => updateMediaItem(selected.id, { altText: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#142D49] mb-1">Chú thích</label>
                <textarea
                  rows={2}
                  value={selected.caption}
                  onChange={(e) => updateMediaItem(selected.id, { caption: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#D8E6F3] text-xs"
                />
              </div>
            </div>

            {/* Assign directly to official model */}
            <div className="pt-3 border-t border-[#E5EEF6] space-y-2">
              <p className="font-bold text-[#073A9B]">Gắn trực tiếp cho Model</p>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={assignSlug}
                  onChange={(e) => setAssignSlug(e.target.value)}
                  className="h-9 px-2 rounded-lg border border-[#D8E6F3] bg-white text-xs"
                >
                  {officialModels.map((m) => (
                    <option key={m.slug} value={m.slug}>{m.code}</option>
                  ))}
                </select>
                <select
                  value={assignRole}
                  onChange={(e) => setAssignRole(e.target.value as 'product_primary' | 'catalogue')}
                  className="h-9 px-2 rounded-lg border border-[#D8E6F3] bg-white text-xs"
                >
                  <option value="product_primary">Ảnh chính</option>
                  <option value="catalogue">Catalogue</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  assignMediaToModel(selected.id, assignSlug, assignRole);
                  const target = officialModels.find((m) => m.slug === assignSlug);
                  pushToast({
                    title: `Đã gắn "${selected.title}" cho ${target?.code ?? assignSlug}`,
                    description: 'Thay đổi đồng bộ trực tiếp trên trang chủ, danh mục và chi tiết sản phẩm.',
                    tone: 'success',
                  });
                }}
                className="w-full h-9 rounded-lg bg-[#389500] hover:bg-[#2B7300] text-white font-semibold cursor-pointer"
              >
                Áp dụng ra website
              </button>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#E5EEF6] grid grid-cols-2 gap-2">
              <input
                ref={replaceInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleReplaceFile(e.target.files)}
              />
              <button
                type="button"
                onClick={() => replaceInputRef.current?.click()}
                className="h-9 px-2.5 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-[#142D49] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Thay ảnh</span>
              </button>
              <a
                href={selected.originalDownloadPath}
                download
                className="h-9 px-2.5 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-[#073A9B] font-semibold inline-flex items-center justify-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải gốc</span>
              </a>
              <button
                type="button"
                onClick={() => toggleHideMedia(selected.id)}
                className="h-9 px-2.5 rounded-lg border border-[#D8E6F3] text-[#4B6478] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                {selected.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{selected.hidden ? 'Hiện lại' : 'Ẩn tệp'}</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(selected)}
                className="h-9 px-2.5 rounded-lg border border-[#DC2626]/35 text-[#DC2626] hover:bg-[#FEF2F2] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tệp</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full p-4 sm:p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-[#142D49] truncate">{previewItem.title}</h4>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Đóng xem trước"
                className="w-8 h-8 rounded-lg hover:bg-[#F5F8FC] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewItem.optimizedPath}
              alt={previewItem.altText}
              className="max-h-[70vh] mx-auto object-contain rounded-lg border border-[#E5EEF6]"
            />
            <p className="text-xs text-[#4B6478]">
              {previewItem.originalFilename} · {previewItem.width} × {previewItem.height} px ·{' '}
              {formatBytes(previewItem.sizeBytes)}
            </p>
          </div>
        </div>
      )}

      {/* Delete confirmation warning when inUse */}
      {confirmDelete && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-[#142D49]">
                  Xác nhận xóa &ldquo;{confirmDelete.title}&rdquo;?
                </h4>
                <p className="text-xs text-[#4B6478] leading-relaxed">
                  {confirmDelete.inUse
                    ? 'Cảnh báo: Tệp này hiện đang được gắn sử dụng trực tiếp trên website (Logo, sản phẩm hoặc Catalogue). Bạn nên dùng chức năng "Thay ảnh" hoặc có thể bấm "Khôi phục 13 ảnh gốc" bất cứ lúc nào.'
                    : 'Thao tác sẽ xóa tệp khỏi danh sách thư viện Media trên trình duyệt hiện tại.'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-9 px-3.5 rounded-lg border border-[#D8E6F3] text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteMediaItem(confirmDelete.id);
                  setConfirmDelete(null);
                  pushToast({ title: 'Đã xóa tệp khỏi thư viện Media', tone: 'info' });
                }}
                className="h-9 px-3.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
