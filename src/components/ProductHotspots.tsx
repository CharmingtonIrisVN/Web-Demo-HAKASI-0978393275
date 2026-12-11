import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODEL_HOTSPOTS, HOTSPOTS } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from './SafeImage.tsx';

interface ProductHotspotsProps {
  productSlug?: string;
  onOpenVideo?: (videoId: string) => void;
}

const OFFICIAL_ORDER = [
  'hakasi-hks-06',
  'hakasi-hks-03',
  'hakasi-hks-02-plus',
  'hakasi-hks-01-plus',
  'hakasi-hks-02',
  'hakasi-hks-01',
];

export function ProductHotspots({ productSlug, onOpenVideo }: ProductHotspotsProps) {
  const { products } = useApp();
  const isStandalone = !productSlug;

  const officialModels = useMemo(
    () =>
      OFFICIAL_ORDER.map((slug) => products.find((p) => p.slug === slug)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      ),
    [products],
  );

  const [selectedSlug, setSelectedSlug] = useState(productSlug || 'hakasi-hks-06');

  useEffect(() => {
    if (productSlug) setSelectedSlug(productSlug);
  }, [productSlug]);

  const activeProduct =
    products.find((p) => p.slug === selectedSlug) ?? officialModels[0];
  const points = MODEL_HOTSPOTS[selectedSlug] ?? HOTSPOTS;
  const [activeId, setActiveId] = useState<string>(points[0]?.id ?? '');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    setActiveId(points[0]?.id ?? '');
    setHoveredId(null);
  }, [selectedSlug, points]);

  const activePoint = points.find((pt) => pt.id === activeId) ?? points[0];
  const primaryImage = activeProduct?.gallery[0];

  if (!activeProduct || !activePoint || !primaryImage) return null;

  return (
    <div className="bg-white border border-[#D8E6F3] rounded-2xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
            CẤU TẠO TRỰC QUAN
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#142D49]">
            Khám phá từng bộ phận trên {activeProduct.name}
          </h2>
          <p className="text-xs sm:text-sm text-[#4B6478]">
            Chọn các điểm đánh số trực tiếp trên ảnh sản phẩm để xem mô tả chi tiết và thông số đối chiếu từ Catalogue.
          </p>
        </div>
        {isStandalone && (
          <Link
            to={`/xe-lan-dien/${activeProduct.slug}`}
            className="text-xs font-semibold text-[#073A9B] hover:text-[#008CE5] inline-flex items-center gap-1 shrink-0"
          >
            <span>Xem chi tiết {activeProduct.code}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* 6-model switcher when used on HomePage */}
      {isStandalone && (
        <div
          role="tablist"
          aria-label="Chọn dòng xe HAKASI để xem cấu tạo"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {officialModels.map((model) => {
            const selected = model.slug === activeProduct.slug;
            return (
              <button
                key={model.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedSlug(model.slug)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'bg-[#073A9B] border-[#073A9B] text-white'
                    : 'bg-[#F5F8FC] border-[#D8E6F3] text-[#142D49] hover:border-[#008CE5] hover:text-[#073A9B]'
                }`}
              >
                {model.code}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Exact 1:1 square image box anchored directly to % pin coords */}
        <div className="lg:col-span-7 bg-white border border-[#E3EDF7] rounded-2xl p-3 sm:p-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
            <SafeImage
              key={primaryImage.url}
              src={primaryImage.url}
              alt={primaryImage.alt}
              className="w-full h-full object-contain block select-none animate-crossfade"
              fallbackLabel={activeProduct.name}
            />

            {/* Subtle SVG leader line for the selected hotspot */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <line
                x1={activePoint.x}
                y1={activePoint.y}
                x2={activePoint.x > 55 ? Math.max(8, activePoint.x - 14) : Math.min(92, activePoint.x + 14)}
                y2={activePoint.y > 20 ? activePoint.y - 8 : activePoint.y + 8}
                stroke="#389500"
                strokeWidth="0.45"
                strokeDasharray="1.4 1"
                opacity="0.7"
              />
            </svg>

            {points.map((pt) => {
              const isSelected = pt.id === activePoint.id;
              const isHovered = pt.id === hoveredId;
              const alignRight = pt.x > 66;
              const alignBelow = pt.y < 18;
              return (
                <div
                  key={pt.id}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(pt.id)}
                    onMouseEnter={() => setHoveredId(pt.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(pt.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-label={`Điểm ${pt.index}: ${pt.name}`}
                    aria-pressed={isSelected}
                    className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center cursor-pointer group focus:outline-none"
                  >
                    <span
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white text-[11px] sm:text-xs font-bold inline-flex items-center justify-center shadow-md transition-transform duration-150 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[#00B9E8] ${
                        isSelected
                          ? 'bg-[#389500] text-white scale-110'
                          : 'bg-[#073A9B] text-white hover:bg-[#005BCB]'
                      }`}
                    >
                      {pt.index}
                    </span>
                  </button>

                  {(isHovered || isSelected) && (
                    <div
                      className={`hidden sm:block absolute pointer-events-none whitespace-nowrap px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-md border ${
                        isSelected
                          ? 'bg-[#142D49] text-white border-[#142D49]'
                          : 'bg-white text-[#142D49] border-[#D8E6F3]'
                      } ${alignRight ? 'right-9' : 'left-9'} ${alignBelow ? 'top-1' : 'bottom-1'}`}
                    >
                      {pt.index}. {pt.name}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[#5E768A] text-center mt-2">
            Ảnh thực tế {activeProduct.name} · Nhấn vào số thứ tự 1–{points.length} để đối chiếu từng chi tiết.
          </p>
        </div>

        {/* Right: Active detail card + zoomed crop + synced list */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-[#D8E6F3] bg-[#F5F8FC] p-4 space-y-3.5">
            <div className="flex items-start gap-3.5">
              <div className="w-20 h-20 rounded-lg bg-white border border-[#D8E6F3] overflow-hidden shrink-0">
                <img
                  src={primaryImage.url}
                  alt={`Cận cảnh ${activePoint.name} trên ${activeProduct.name}`}
                  className="w-full h-full object-contain scale-[2.15]"
                  style={{ transformOrigin: activePoint.imageCropPosition || `${activePoint.x}% ${activePoint.y}%` }}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#389500] text-white text-[11px] font-bold">
                  Điểm {activePoint.index}/{points.length}
                </span>
                <h3 className="text-base font-bold text-[#142D49] leading-snug">
                  {activePoint.name}
                </h3>
                <p className="text-xs text-[#005BCB] font-medium">{activePoint.shortDesc}</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#172B3A] leading-relaxed">
              {activePoint.detail}
            </p>

            <div className="p-3 rounded-lg bg-white border border-[#D8E6F3] text-xs text-[#385166]">
              <strong className="text-[#073A9B]">Đối chiếu Catalogue: </strong>
              {activePoint.specNote}
            </div>

            {activePoint.relatedVideoId && onOpenVideo && (
              <button
                type="button"
                onClick={() => onOpenVideo(activePoint.relatedVideoId!)}
                className="text-xs font-semibold text-[#005BCB] hover:text-[#073A9B] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Xem hướng dẫn sử dụng bộ phận này</span>
              </button>
            )}
          </div>

          {/* Synced clickable checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
            {points.map((pt) => {
              const isSelected = pt.id === activePoint.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setActiveId(pt.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#DDF3FF]/70 border-[#005BCB] text-[#142D49] font-semibold'
                      : 'bg-white border-[#E5EEF6] text-[#385166] hover:border-[#008CE5]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#389500] text-white' : 'bg-[#073A9B]/10 text-[#073A9B]'
                    }`}
                  >
                    {pt.index}
                  </span>
                  <span className="truncate">{pt.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
