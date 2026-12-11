import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { HeroBgVariant, HeroSlide } from '../types/hakasi.ts';
import { SafeImage } from './SafeImage.tsx';

const BG_VARIANTS: { value: HeroBgVariant; label: string; cls: string }[] = [
  { value: 'ice-blue', label: 'Ice Sky Blue', cls: 'from-[#EAF6FF] via-white to-[#DDF3FF]' },
  { value: 'soft-lime', label: 'Soft Lime Accent', cls: 'from-[#F1FBF0] via-white to-[#E2F6DA]' },
  { value: 'royal-mist', label: 'Royal Mist Blue', cls: 'from-[#E4EFFF] via-[#F5F9FF] to-[#DDF3FF]' },
  { value: 'pure-studio', label: 'Pure Studio White', cls: 'from-white via-[#F8FBFE] to-[#EEF5FC]' },
];

export function BannerManager() {
  const {
    bannerSlides,
    bannerAutoplayMs,
    saveBannerSettings,
    resetBannerSettings,
    mediaItems,
    products,
    pushToast,
  } = useApp();

  const [draftSlides, setDraftSlides] = useState<HeroSlide[]>(bannerSlides);
  const [intervalSec, setIntervalSec] = useState(Math.round(bannerAutoplayMs / 1000));
  const [activeIdx, setActiveIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    setDraftSlides(bannerSlides);
    setIntervalSec(Math.max(3, Math.min(20, Math.round(bannerAutoplayMs / 1000))));
  }, [bannerSlides, bannerAutoplayMs]);

  const current = draftSlides[activeIdx] ?? draftSlides[0];
  const productMedia = mediaItems.filter((m) => !m.hidden && m.role !== 'logo');
  const officialModels = products
    .filter((p) => !p.isDemo)
    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));

  const updateCurrent = (patch: Partial<HeroSlide>) => {
    setDraftSlides((prev) =>
      prev.map((slide, i) => (i === activeIdx ? { ...slide, ...patch } : slide)),
    );
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draftSlides.length) return;
    const next = [...draftSlides];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraftSlides(next.map((s, i) => ({ ...s, order: i + 1 })));
    setActiveIdx(target);
  };

  const applyModelPreset = (slug: string) => {
    const found = officialModels.find((m) => m.slug === slug);
    if (!found) return;
    updateCurrent({
      modelCode: found.code,
      modelSlug: found.slug,
      kicker: `HAKASI ${found.code.toUpperCase()}`,
      headlineLine1: found.name,
      ctaLabel: `Xem ${found.code}`,
      ctaHref: `/xe-lan-dien/${found.slug}`,
      image: found.gallery[0]?.url || current.image,
      imageAlt: found.gallery[0]?.alt || found.name,
    });
  };

  const handleSave = () => {
    const enabledCount = draftSlides.filter((s) => s.enabled !== false).length;
    if (enabledCount === 0) {
      pushToast({ title: 'Cần bật tối thiểu 1 slide trang chủ', tone: 'warning' });
      return;
    }
    const clampedSec = Math.max(3, Math.min(20, Number(intervalSec) || 6));
    saveBannerSettings({
      autoplayMs: clampedSec * 1000,
      slides: draftSlides.map((s, i) => ({ ...s, order: i + 1 })),
    });
    pushToast({
      title: 'Đã lưu cấu hình 6 slide Hero Banner',
      description: `Tự động chuyển slide sau ${clampedSec} giây (${enabledCount} slide đang hiển thị).`,
      tone: 'success',
    });
  };

  if (!current) return null;
  const bgCls =
    BG_VARIANTS.find((v) => v.value === current.bgVariant)?.cls ?? BG_VARIANTS[0].cls;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#142D49]">
            Quản lý Hero Banner Slider ({draftSlides.length} slide)
          </h2>
          <p className="text-xs text-[#4B6478]">
            Chỉnh sửa nội dung, ảnh sản phẩm, nền sóng, thứ tự và thời gian tự chuyển của slider trang chủ.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs bg-[#F5F8FC] border border-[#D8E6F3] rounded-lg px-3 h-9">
            <span className="text-[#4B6478]">Chuyển sau:</span>
            <input
              type="number"
              min={3}
              max={20}
              value={intervalSec}
              onChange={(e) => setIntervalSec(Number(e.target.value))}
              className="w-12 text-center font-mono-tabular font-bold text-[#073A9B] bg-white border border-[#D8E6F3] rounded py-0.5"
            />
            <span className="text-[#4B6478]">giây</span>
          </label>
          <button
            type="button"
            onClick={handleSave}
            className="h-9 px-4 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu cấu hình Banner</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetBannerSettings();
              setActiveIdx(0);
              pushToast({ title: 'Đã khôi phục mặc định 6 slide HAKASI', tone: 'info' });
            }}
            className="h-9 px-3 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-xs font-semibold text-[#142D49] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mặc định 6 slide</span>
          </button>
        </div>
      </div>

      {/* Live Miniature Preview */}
      <div className="bg-[#F5F8FC] border border-[#D8E6F3] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#142D49]">
            Xem trước trực tiếp – Slide 0{activeIdx + 1} ({current.modelCode || current.id})
          </span>
          <div className="inline-flex rounded-lg border border-[#D8E6F3] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                previewMode === 'desktop' ? 'bg-[#073A9B] text-white' : 'text-[#4B6478]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                previewMode === 'mobile' ? 'bg-[#073A9B] text-white' : 'text-[#4B6478]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div
          className={`mx-auto rounded-xl border border-[#D8E6F3] bg-gradient-to-br ${bgCls} p-5 transition-all ${
            previewMode === 'mobile' ? 'max-w-[340px]' : 'w-full'
          }`}
        >
          <div
            className={`grid gap-4 items-center ${
              previewMode === 'mobile' ? 'grid-cols-1 text-center' : 'grid-cols-12'
            }`}
          >
            <div
              className={`space-y-2 ${
                previewMode === 'mobile'
                  ? 'order-2'
                  : current.imageSide === 'left'
                    ? 'col-span-7 order-2'
                    : 'col-span-7'
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#008CE5]">
                {current.kicker}
              </p>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#142D49] leading-tight">
                {current.headlineLine1}
                <span className="block text-[#073A9B]">{current.headlineLine2}</span>
              </h3>
              <p className="text-xs text-[#385166] line-clamp-2">{current.description}</p>
              <span className="inline-block px-3 py-1.5 rounded-lg bg-[#073A9B] text-white text-[11px] font-semibold">
                {current.ctaLabel || 'Xem chi tiết'}
              </span>
            </div>
            <div
              className={`flex justify-center ${
                previewMode === 'mobile'
                  ? 'order-1'
                  : current.imageSide === 'left'
                    ? 'col-span-5 order-1'
                    : 'col-span-5'
              }`}
            >
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl bg-white p-2 border border-[#D8E6F3] shadow-sm">
                <SafeImage
                  src={current.image}
                  alt={current.imageAlt}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide List + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 space-y-2">
          {draftSlides.map((slide, idx) => {
            const active = idx === activeIdx;
            const enabled = slide.enabled !== false;
            return (
              <div
                key={slide.id}
                onClick={() => setActiveIdx(idx)}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#DDF3FF]/70 border-[#073A9B]'
                    : 'bg-white border-[#D8E6F3] hover:border-[#008CE5]'
                } ${!enabled ? 'opacity-55' : ''}`}
              >
                <div className="w-11 h-11 rounded-lg bg-white border border-[#E5EEF6] p-1 shrink-0">
                  <SafeImage src={slide.image} alt={slide.headlineLine1} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#142D49] truncate">
                    0{idx + 1}. {slide.modelCode || slide.headlineLine1}
                  </p>
                  <p className="text-[11px] text-[#4B6478] truncate">{slide.headlineLine2}</p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDraftSlides((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, enabled: s.enabled === false } : s)),
                      );
                    }}
                    aria-label={enabled ? 'Ẩn slide' : 'Hiện slide'}
                    className="w-7 h-7 rounded hover:bg-white inline-flex items-center justify-center text-[#4B6478]"
                  >
                    {enabled ? <Eye className="w-3.5 h-3.5 text-[#389500]" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveSlide(idx, -1);
                    }}
                    aria-label="Lên trên"
                    className="w-6 h-7 rounded hover:bg-white inline-flex items-center justify-center text-[#4B6478]"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveSlide(idx, 1);
                    }}
                    aria-label="Xuống dưới"
                    className="w-6 h-7 rounded hover:bg-white inline-flex items-center justify-center text-[#4B6478]"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-[#D8E6F3] rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Điền nhanh theo Model</label>
              <select
                value={current.modelSlug || ''}
                onChange={(e) => applyModelPreset(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] bg-white"
              >
                <option value="">-- Giữ nguyên --</option>
                {officialModels.map((m) => (
                  <option key={m.slug} value={m.slug}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Nền gradient</label>
              <select
                value={current.bgVariant || 'ice-blue'}
                onChange={(e) => updateCurrent({ bgVariant: e.target.value as HeroBgVariant })}
                className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] bg-white"
              >
                {BG_VARIANTS.map((v) => (
                  <option key={v.value} value={v.value}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Vị trí ảnh</label>
              <select
                value={current.imageSide || 'right'}
                onChange={(e) => updateCurrent({ imageSide: e.target.value as 'right' | 'left' })}
                className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] bg-white"
              >
                <option value="right">Ảnh bên phải</option>
                <option value="left">Ảnh bên trái</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#142D49] mb-1">Nhãn kicker phía trên</label>
              <input
                type="text"
                value={current.kicker}
                onChange={(e) => updateCurrent({ kicker: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Tiêu đề dòng 1</label>
              <input
                type="text"
                value={current.headlineLine1}
                onChange={(e) => updateCurrent({ headlineLine1: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Tiêu đề dòng 2 (nhấn màu)</label>
              <input
                type="text"
                value={current.headlineLine2}
                onChange={(e) => updateCurrent({ headlineLine2: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#142D49] mb-1">Mô tả ngắn</label>
              <textarea
                rows={2}
                value={current.description}
                onChange={(e) => updateCurrent({ description: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#142D49] mb-1">
                3 gạch đầu dòng nổi bật (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={(current.bullets ?? []).join('\n')}
                onChange={(e) =>
                  updateCurrent({
                    bullets: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 3),
                  })
                }
                className="w-full p-2.5 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Nhãn nút CTA</label>
              <input
                type="text"
                value={current.ctaLabel || ''}
                onChange={(e) => updateCurrent({ ctaLabel: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D8E6F3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#142D49] mb-1">Đường dẫn CTA</label>
              <input
                type="text"
                value={current.ctaHref || ''}
                onChange={(e) => updateCurrent({ ctaHref: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D8E6F3] font-mono-tabular"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#142D49]">
            <input
              type="checkbox"
              checked={current.enableFloat !== false}
              onChange={(e) => updateCurrent({ enableFloat: e.target.checked })}
              className="w-4 h-4 accent-[#073A9B]"
            />
            <span>Bật hiệu ứng nổi nhẹ cho ảnh sản phẩm trên Hero</span>
          </label>

          {/* Media Picker Strip */}
          <div className="space-y-2 pt-2 border-t border-[#E5EEF6]">
            <p className="font-semibold text-[#142D49]">Chọn nhanh ảnh từ Thư viện Media:</p>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {productMedia.map((m) => {
                const picked = current.image === m.optimizedPath;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateCurrent({ image: m.optimizedPath, imageAlt: m.altText })}
                    className={`shrink-0 w-16 h-16 rounded-lg bg-white p-1 border cursor-pointer ${
                      picked ? 'border-2 border-[#073A9B]' : 'border-[#D8E6F3] hover:border-[#008CE5]'
                    }`}
                    title={m.title}
                  >
                    <SafeImage src={m.thumbPath || m.optimizedPath} alt={m.title} className="w-full h-full object-contain" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
