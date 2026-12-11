import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Maximize2,
  Phone,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BUSINESS_INFO,
  CATALOGUE_SOURCE_DISCLAIMER,
  CATALOGUE_VERIFICATION_ITEMS,
  HAKASI_BRAND,
} from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { usePageSeo } from '../lib/seo.ts';
import { HakasiWave } from '../components/HakasiWave.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

export function CataloguePage() {
  const { products, openQuoteModal } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const modelsWithCatalogue = useMemo(
    () =>
      products
        .filter((p) => !p.isDemo && Boolean(p.catalogueImage))
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)),
    [products],
  );

  const [viewerIdx, setViewerIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  usePageSeo({
    title: 'Catalogue & Thông số kỹ thuật 6 dòng xe lăn điện HAKASI',
    description:
      'Xem phóng to và tải trực tiếp 6 bảng Catalogue kỹ thuật gốc xe lăn điện HAKASI: HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02 và HKS 01.',
    canonicalPath: '/catalogue-xe-lan-dien-hakasi',
    ogImage: modelsWithCatalogue[0]?.catalogueImage?.url || HAKASI_BRAND.logoUrl,
  });

  // Open specific model automatically if ?model=hakasi-hks-xx is provided
  useEffect(() => {
    const slugParam = searchParams.get('model');
    if (!slugParam || modelsWithCatalogue.length === 0) return;
    const foundIdx = modelsWithCatalogue.findIndex((m) => m.slug === slugParam);
    if (foundIdx >= 0) {
      setViewerIdx(foundIdx);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  }, [searchParams, modelsWithCatalogue]);

  const closeViewer = useCallback(() => {
    setViewerIdx(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (searchParams.has('model')) {
      const next = new URLSearchParams(searchParams);
      next.delete('model');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openViewer = (idx: number, initialZoom = 1) => {
    setViewerIdx(idx);
    setZoom(initialZoom);
    setPan({ x: 0, y: 0 });
  };

  const resetTransform = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const stepZoom = useCallback((delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3.5, +(prev + delta).toFixed(2)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const goPrev = useCallback(() => {
    if (modelsWithCatalogue.length === 0) return;
    setViewerIdx((i) =>
      i === null ? 0 : (i - 1 + modelsWithCatalogue.length) % modelsWithCatalogue.length,
    );
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [modelsWithCatalogue.length]);

  const goNext = useCallback(() => {
    if (modelsWithCatalogue.length === 0) return;
    setViewerIdx((i) => (i === null ? 0 : (i + 1) % modelsWithCatalogue.length));
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [modelsWithCatalogue.length]);

  useEffect(() => {
    if (viewerIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === '+' || e.key === '=') stepZoom(0.35);
      else if (e.key === '-') stepZoom(-0.35);
      else if (e.key === '0') resetTransform();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [viewerIdx, closeViewer, goPrev, goNext, stepZoom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOrigin.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || zoom <= 1) return;
    setPan({
      x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
      y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    stepZoom(e.deltaY < 0 ? 0.25 : -0.25);
  };

  const activeModel = viewerIdx !== null ? modelsWithCatalogue[viewerIdx] : null;
  const activeCat = activeModel?.catalogueImage;

  return (
    <div className="bg-[#F5F8FC] min-h-[75vh] pb-16">
      {/* Header Band with HakasiWave */}
      <section className="relative bg-gradient-to-br from-[#073A9B] via-[#005BCB] to-[#008CE5] text-white overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pb-20 space-y-4">
          <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-white/80">
            <Link to="/" className="hover:text-white">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold">Catalogue kỹ thuật</span>
          </nav>
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#DDF3FF]">
              THƯ VIỆN TÀI LIỆU KỸ THUẬT CHÍNH THỨC · 6 MODEL
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
              CATALOGUE &amp; THÔNG SỐ KỸ THUẬT XE LĂN ĐIỆN HAKASI
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">
              Hiển thị nguyên tỉ lệ toàn bộ 6 bảng Catalogue kỹ thuật (không cắt chữ). Hỗ trợ phóng to 100% – 350%, kéo di chuyển để đọc rõ từng dòng thông số và tải trực tiếp tệp ảnh gốc.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              to="/so-sanh-xe-lan-dien"
              className="h-10 px-4 rounded-lg bg-white text-[#073A9B] hover:bg-[#DDF3FF] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>So sánh bảng thông số 6 mẫu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={BUSINESS_INFO.telHref}
              className="h-10 px-4 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#65C900]" />
              <span>Tư vấn kỹ thuật: {BUSINESS_INFO.hotlineDisplay}</span>
            </a>
          </div>
        </div>
        <HakasiWave variant="bottom" fill="#F5F8FC" />
      </section>

      {/* 3 / 2 / 1 Catalogue Grid */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 -mt-4 space-y-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modelsWithCatalogue.map((model, idx) => {
            const cat = model.catalogueImage!;
            return (
              <article
                key={model.id}
                className="bg-white border border-[#D8E6F3] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => openViewer(idx, 1)}
                  aria-label={`Mở trình xem Catalogue ${model.name}`}
                  className="relative bg-white p-3 border-b border-[#E5EEF6] group cursor-zoom-in block w-full text-left"
                >
                  <div className="aspect-[1224/1285] w-full bg-white overflow-hidden rounded-lg flex items-center justify-center">
                    <SafeImage
                      src={cat.thumbUrl || cat.url}
                      alt={cat.alt}
                      width={cat.width}
                      height={cat.height}
                      className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                      fallbackLabel={`Catalogue ${model.name}`}
                    />
                  </div>
                  <span className="absolute top-5 right-5 w-9 h-9 rounded-lg bg-[#073A9B]/90 text-white opacity-90 group-hover:opacity-100 inline-flex items-center justify-center shadow-md transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#008CE5]">
                        Catalogue 0{idx + 1} / 0{modelsWithCatalogue.length}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-[#5E768A]">
                        {cat.width} × {cat.height} px
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-[#142D49]">{model.name}</h2>
                    <p className="text-xs text-[#4B6478]">
                      {model.structured.frameMaterial} · {model.structured.totalPowerW}W ·{' '}
                      {model.structured.weightKg} kg · Bánh sau {model.structured.rearWheelInch}&Prime;
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openViewer(idx, 1)}
                        className="h-9 px-3 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem Catalogue</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openViewer(idx, 1.8)}
                        className="h-9 px-3 rounded-lg bg-[#DDF3FF] hover:bg-[#c5e9fc] text-[#073A9B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Phóng to</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      <a
                        href={cat.originalUrl}
                        download
                        className="h-8 px-2 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-[#142D49] font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <Download className="w-3 h-3 text-[#073A9B]" />
                        <span>Tải ảnh</span>
                      </a>
                      <Link
                        to={`/xe-lan-dien/${model.slug}`}
                        className="h-8 px-2 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-[#142D49] font-semibold inline-flex items-center justify-center"
                      >
                        Sản phẩm
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          openQuoteModal({
                            productCode: model.code,
                            productName: model.name,
                            initialMessage: `Tôi vừa xem Catalogue ${model.name} và muốn nhận báo giá chính thức.`,
                            source: 'Trang Catalogue HAKASI',
                          })
                        }
                        className="h-8 px-2 rounded-lg bg-[#389500] hover:bg-[#2B7300] text-white font-semibold inline-flex items-center justify-center cursor-pointer"
                      >
                        Báo giá
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Source disclaimer + collapsible 13-item verification notice */}
        <div className="bg-white border border-[#D8E6F3] rounded-2xl p-5 sm:p-6 space-y-4">
          <p className="text-xs sm:text-sm text-[#385166] leading-relaxed">
            <strong className="text-[#073A9B]">Nguồn tài liệu:</strong> {CATALOGUE_SOURCE_DISCLAIMER}
          </p>

          <details className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] overflow-hidden group">
            <summary className="px-4 py-3 text-xs sm:text-sm font-bold text-[#92400E] flex items-center justify-between gap-2 cursor-pointer select-none list-none">
              <span className="inline-flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Xem {CATALOGUE_VERIFICATION_ITEMS.length} thông số trên Catalogue đang chờ HAKASI xác nhận thực tế
              </span>
              <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 pt-2 border-t border-[#F59E0B]/25 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CATALOGUE_VERIFICATION_ITEMS.map((item) => (
                <div key={item.id} className="p-3 rounded-lg bg-white border border-[#F59E0B]/30 text-xs space-y-1">
                  <p className="font-bold text-[#142D49]">
                    <span className="font-mono-tabular text-[#92400E] mr-1">{item.code}</span>
                    {item.field}
                  </p>
                  <p className="text-[11px] text-[#4B6478]">
                    {item.models} · <em>{item.catalogueValue}</em>
                  </p>
                  <p className="text-[11px] text-[#385166] leading-relaxed">{item.reason}</p>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>

      {/* Interactive Fullscreen Catalogue Viewer (Zoom 100-350% + Pointer-drag Pan) */}
      {viewerIdx !== null && activeModel && activeCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Trình xem Catalogue ${activeModel.name}`}
          className="fixed inset-0 z-50 bg-black/92 flex flex-col select-none"
        >
          {/* Top toolbar */}
          <div className="h-14 px-3 sm:px-6 border-b border-white/15 flex items-center justify-between gap-2 text-white shrink-0">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded bg-white/15 text-xs font-mono-tabular shrink-0">
                {viewerIdx + 1}/{modelsWithCatalogue.length}
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">
                Catalogue {activeModel.name}
              </span>
              <span className="hidden lg:inline text-[11px] text-white/65">
                {zoom > 1 ? 'Giữ và kéo ảnh để di chuyển' : 'Cuộn chuột hoặc nhấn + để phóng to'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => stepZoom(-0.35)}
                disabled={zoom <= 1}
                aria-label="Thu nhỏ"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono-tabular w-12 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => stepZoom(0.35)}
                disabled={zoom >= 3.5}
                aria-label="Phóng to"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetTransform}
                aria-label="Vừa màn hình"
                title="Vừa màn hình (0)"
                className="h-9 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Vừa màn hình</span>
              </button>
              <a
                href={activeCat.originalUrl}
                download
                className="h-9 px-3 rounded-lg bg-[#005BCB] hover:bg-[#008CE5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tải JPG gốc</span>
              </a>
              <button
                type="button"
                onClick={closeViewer}
                aria-label="Đóng trình xem"
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Pannable Viewport */}
          <div
            className={`relative flex-1 overflow-hidden flex items-center justify-center touch-none ${
              zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onDoubleClick={() => (zoom > 1 ? resetTransform() : setZoom(2))}
          >
            <img
              src={activeCat.url}
              alt={activeCat.alt}
              draggable={false}
              className="max-h-[84vh] max-w-[92vw] w-auto h-auto object-contain bg-white rounded-lg shadow-2xl pointer-events-none"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: dragging ? 'none' : 'transform 160ms ease-out',
              }}
            />

            <button
              type="button"
              onClick={goPrev}
              aria-label="Catalogue trước"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#142D49] inline-flex items-center justify-center shadow-lg cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Catalogue tiếp theo"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#142D49] inline-flex items-center justify-center shadow-lg cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom quick model switcher */}
          <div className="px-4 py-2.5 border-t border-white/15 flex items-center justify-center gap-1.5 overflow-x-auto shrink-0">
            {modelsWithCatalogue.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => openViewer(i, 1)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  i === viewerIdx
                    ? 'bg-[#65C900] text-[#0b2600]'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {m.code}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
