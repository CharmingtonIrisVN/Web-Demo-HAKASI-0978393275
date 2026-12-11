import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ProductGalleryImage } from '../types/hakasi.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProductGalleryProps {
  images: ProductGalleryImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lbZoom, setLbZoom] = useState(1);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveIdx(0);
    setHoverZoom(false);
    setLbZoom(1);
  }, [productName]);

  const current = safeImages[activeIdx] ?? safeImages[0];

  const goPrev = useCallback(() => {
    if (safeImages.length <= 1) return;
    setActiveIdx((i) => (i - 1 + safeImages.length) % safeImages.length);
    setLbZoom(1);
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    if (safeImages.length <= 1) return;
    setActiveIdx((i) => (i + 1) % safeImages.length);
    setLbZoom(1);
  }, [safeImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === '+' || e.key === '=') setLbZoom((z) => Math.min(3, +(z + 0.5).toFixed(2)));
      else if (e.key === '-') setLbZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, goPrev, goNext]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  if (!current) {
    return (
      <div className="aspect-square rounded-2xl bg-[#F5F8FC] border border-[#D8E6F3] flex items-center justify-center text-xs text-[#5E768A]">
        Đang cập nhật hình ảnh {productName}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Main Studio Frame */}
      <div
        className="relative aspect-square w-full rounded-2xl bg-white border border-[#D8E6F3] overflow-hidden select-none group cursor-zoom-in"
        onMouseEnter={() => setHoverZoom(true)}
        onMouseLeave={() => setHoverZoom(false)}
        onMouseMove={handleMouseMove}
        onClick={() => {
          setLbZoom(1);
          setLightboxOpen(true);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="button"
        tabIndex={0}
        aria-label={`Phóng to ${current.label} của ${productName}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setLbZoom(1);
            setLightboxOpen(true);
          }
        }}
      >
        <div
          key={`${current.url}-${activeIdx}`}
          className="w-full h-full flex items-center justify-center p-2 sm:p-4 animate-crossfade"
        >
          <SafeImage
            src={current.url}
            srcSet={current.srcSet}
            sizes={current.sizes || '(max-width: 1024px) 100vw, 560px'}
            alt={current.alt}
            width={current.width}
            height={current.height}
            decoding="async"
            loading="eager"
            className="w-full h-full object-contain transition-transform duration-200 ease-out will-change-transform"
            style={
              hoverZoom
                ? { transform: 'scale(1.65)', transformOrigin: `${origin.x}% ${origin.y}%` }
                : { transform: 'scale(1)', transformOrigin: '50% 50%' }
            }
            fallbackLabel={current.alt}
          />
        </div>

        {/* Minimal corner index & zoom cue */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/92 border border-[#D8E6F3] text-[11px] font-semibold text-[#142D49] pointer-events-none">
          {current.kind === 'catalogue' ? 'Catalogue kỹ thuật gốc' : current.label}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLbZoom(1);
            setLightboxOpen(true);
          }}
          aria-label="Mở chế độ xem toàn màn hình"
          className="absolute bottom-3 right-3 h-9 px-3 rounded-lg bg-white/95 border border-[#D8E6F3] text-[#073A9B] text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#DDF3FF] transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Phóng to</span>
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Ảnh trước"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/92 border border-[#D8E6F3] text-[#142D49] hover:text-[#073A9B] hover:border-[#073A9B] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/92 border border-[#D8E6F3] text-[#142D49] hover:text-[#073A9B] hover:border-[#073A9B] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Caption & helper */}
      <div className="flex items-center justify-between gap-2 text-xs text-[#4B6478] px-0.5">
        <span className="truncate">{current.alt}</span>
        <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-[#073A9B]">
          {activeIdx + 1}/{safeImages.length}
        </span>
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-pressed={active}
                className={`shrink-0 w-24 sm:w-28 rounded-xl bg-white p-1.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-2 border-[#073A9B] shadow-sm'
                    : 'border border-[#D8E6F3] hover:border-[#008CE5] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="aspect-square w-full bg-white rounded-lg overflow-hidden flex items-center justify-center">
                  <SafeImage
                    src={img.thumbUrl || img.url}
                    alt={img.label}
                    className="w-full h-full object-contain"
                    fallbackLabel={img.label}
                  />
                </div>
                <span
                  className={`block text-[11px] font-semibold mt-1 text-center truncate ${
                    active ? 'text-[#073A9B]' : 'text-[#4B6478]'
                  }`}
                >
                  {img.kind === 'catalogue'
                    ? `Ảnh 0${idx + 1} · Catalogue`
                    : `Ảnh 0${idx + 1} · Model`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem toàn màn hình ${productName}`}
          className="fixed inset-0 z-50 bg-black/88 flex flex-col"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Toolbar */}
          <div
            className="flex items-center justify-between gap-3 px-4 sm:px-6 h-14 border-b border-white/15 text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="text-xs font-mono-tabular px-2 py-0.5 rounded bg-white/15 shrink-0">
                {activeIdx + 1}/{safeImages.length}
              </span>
              <span className="text-sm font-semibold truncate">
                {productName} — {current.label}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setLbZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)))}
                disabled={lbZoom <= 1}
                aria-label="Thu nhỏ"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono-tabular w-12 text-center">
                {Math.round(lbZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setLbZoom((z) => Math.min(3, +(z + 0.5).toFixed(2)))}
                disabled={lbZoom >= 3}
                aria-label="Phóng to"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLbZoom(1)}
                aria-label="Đưa về kích thước gốc"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <a
                href={current.originalUrl || current.url}
                download
                className="h-9 px-3 rounded-lg bg-[#005BCB] hover:bg-[#008CE5] text-white text-xs font-semibold inline-flex items-center gap-1.5 ml-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tải ảnh gốc</span>
              </a>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Đóng cửa sổ xem ảnh"
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 inline-flex items-center justify-center ml-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Canvas */}
          <div className="relative flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl p-2 sm:p-4 shadow-2xl transition-transform duration-200 origin-center max-w-full max-h-full"
              style={{ transform: `scale(${lbZoom})` }}
            >
              <img
                src={current.url}
                alt={current.alt}
                className="max-h-[76vh] max-w-[88vw] w-auto h-auto object-contain block"
              />
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Ảnh trước"
                  className="fixed left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#142D49] hover:bg-white inline-flex items-center justify-center shadow-lg cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="fixed right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#142D49] hover:bg-white inline-flex items-center justify-center shadow-lg cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
