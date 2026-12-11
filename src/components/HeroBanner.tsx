import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Compass, Pause, Phone, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { BUSINESS_INFO, HERO_SLIDES } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';
import type { HeroBgVariant } from '../types/hakasi.ts';
import { HakasiWave } from './HakasiWave.tsx';
import { SafeImage } from './SafeImage.tsx';

const BG_VARIANT_CLASS: Record<HeroBgVariant, string> = {
  'ice-blue': 'bg-gradient-to-br from-white via-[#F4FAFF] to-[#DDF3FF]',
  'soft-lime': 'bg-gradient-to-br from-white via-[#F7FCF2] to-[#E6F5D6]',
  'royal-mist': 'bg-gradient-to-br from-white via-[#F1F6FD] to-[#D7E8FC]',
  'pure-studio': 'bg-gradient-to-b from-white via-[#FAFDFE] to-[#EAF5FC]',
};

export function HeroBanner() {
  const { bannerSlides, bannerAutoplayMs, a11y } = useApp();
  const activeSlides = useMemo(() => {
    const enabled = bannerSlides
      .filter((s) => s.enabled !== false)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    return enabled.length > 0 ? enabled : HERO_SLIDES;
  }, [bannerSlides]);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = index % activeSlides.length;
  const slide = activeSlides[safeIndex] ?? activeSlides[0];
  const isPaused = userPaused || hoverPaused || a11y.reducedMotion || activeSlides.length <= 1;

  useEffect(() => {
    if (index >= activeSlides.length) setIndex(0);
  }, [activeSlides.length, index]);

  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, bannerAutoplayMs);
    return () => window.clearInterval(id);
  }, [isPaused, bannerAutoplayMs, activeSlides.length]);

  const goPrev = () => setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % activeSlides.length);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  const scrollToFinder = () => {
    const el = document.getElementById('mobility-finder');
    if (el) {
      el.scrollIntoView({ behavior: a11y.reducedMotion ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(() => {
        el.querySelector<HTMLButtonElement>('button[data-finder-first]')?.focus({ preventScroll: true });
      }, 380);
    }
  };

  const bgClass = BG_VARIANT_CLASS[slide.bgVariant ?? 'ice-blue'];
  const imageOnLeft = slide.imageSide === 'left';
  const counterLabel = `${String(safeIndex + 1).padStart(2, '0')}/${String(activeSlides.length).padStart(2, '0')}`;

  return (
    <section
      aria-label="Giới thiệu 6 dòng xe lăn điện HAKASI"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHoverPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full overflow-hidden transition-colors duration-500 ${bgClass} focus:outline-none`}
    >
      {/* Subtle architectural arc in backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path
          d="M 860 0 C 1020 190, 810 430, 1110 640 L 1440 640 L 1440 0 Z"
          fill="#CBEBFF"
          fillOpacity="0.45"
        />
        <path
          d="M 1010 0 C 1150 220, 990 450, 1290 640"
          fill="none"
          stroke="#008CE5"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </svg>

      <div className="hakasi-container relative z-10 pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24 min-h-[520px] lg:min-h-[600px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Content column (45% -> 5 cols) */}
        <div
          key={`text-${slide.id}`}
          className={`lg:col-span-6 xl:col-span-5 space-y-5 animate-hero-fade ${
            imageOnLeft ? 'lg:order-2' : 'lg:order-1'
          }`}
        >
          <p className="text-xs sm:text-[13px] font-bold tracking-[0.08em] text-[#005BCB] uppercase">
            {slide.kicker}
          </p>

          <h1 className="text-[clamp(2rem,3.6vw,3.05rem)] font-bold leading-[1.13] tracking-tight text-[#073A9B] text-balance">
            <span className="block">{slide.headlineLine1}</span>
            <span className="block text-[#008CE5] mt-1">{slide.headlineLine2}</span>
          </h1>

          <p className="text-[15.5px] leading-relaxed text-[#2C4663] max-w-[48ch]">
            {slide.description}
          </p>

          {slide.bullets && slide.bullets.length > 0 && (
            <ul className="space-y-1.5 text-sm text-[#142D49] font-medium">
              {slide.bullets.slice(0, 3).map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#389500] shrink-0 mt-1" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={slide.ctaHref || '/xe-lan-dien'}
              className="min-h-[48px] px-5 py-3 rounded-lg bg-[#073A9B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#005BCB] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(7,58,155,0.2)]"
            >
              <span>{slide.ctaLabel || 'Khám phá sản phẩm'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={scrollToFinder}
              className="min-h-[48px] px-4 py-3 rounded-lg bg-white border border-[#008CE5] text-[#073A9B] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#DDF3FF]/60 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#008CE5]" aria-hidden="true" />
              <span>Tư vấn chọn xe</span>
            </button>

            <a
              href={BUSINESS_INFO.telHref}
              onClick={() => trackEvent('click_call', { location: 'hero_banner', model: slide.modelCode })}
              className="min-h-[44px] inline-flex items-center gap-2 text-sm font-bold text-[#142D49] hover:text-[#389500] transition-colors whitespace-nowrap shrink-0 pl-1"
            >
              <Phone className="w-4 h-4 text-[#389500]" aria-hidden="true" />
              <span className="tabular-nums">{BUSINESS_INFO.hotlineDisplay}</span>
            </a>
          </div>

          {/* Slider navigation, counter & progress bar */}
          <div className="pt-4 space-y-2.5 max-w-md">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Slide trước"
                className="w-9 h-9 rounded-lg border border-[#C6DFF5] bg-white inline-flex items-center justify-center text-[#073A9B] hover:border-[#008CE5] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Slide tiếp theo"
                className="w-9 h-9 rounded-lg border border-[#C6DFF5] bg-white inline-flex items-center justify-center text-[#073A9B] hover:border-[#008CE5] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Tiếp tục chuyển slide' : 'Tạm dừng chuyển slide'}
                aria-pressed={userPaused}
                className="w-9 h-9 rounded-lg border border-[#C6DFF5] bg-white inline-flex items-center justify-center text-[#073A9B] hover:border-[#008CE5] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
              >
                {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <span className="text-xs font-bold font-mono-tabular text-[#073A9B] px-1.5" aria-live="off">
                {counterLabel}
              </span>

              <div className="flex items-center gap-1.5 ml-auto" role="tablist" aria-label="Chọn dòng xe trên banner">
                {activeSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Slide ${idx + 1}: ${s.modelCode || s.headlineLine1}`}
                    onClick={() => setIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === safeIndex ? 'w-7 bg-[#073A9B]' : 'w-2 bg-[#B4D3EE] hover:bg-[#008CE5]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="h-[3px] w-full bg-[#CFE5F8] rounded-full overflow-hidden">
              {!isPaused ? (
                <div
                  key={`bar-${slide.id}-${bannerAutoplayMs}`}
                  style={{ animationDuration: `${bannerAutoplayMs}ms` }}
                  className="h-full w-full bg-gradient-to-r from-[#073A9B] via-[#008CE5] to-[#65C900] animate-hero-progress"
                />
              ) : (
                <div
                  className="h-full bg-[#073A9B] transition-all duration-300"
                  style={{ width: `${((safeIndex + 1) / activeSlides.length) * 100}%` }}
                />
              )}
            </div>

            {/* Compact model jump row */}
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-0.5 text-xs">
              {activeSlides.map((s, idx) => (
                <button
                  key={`jump-${s.id}`}
                  type="button"
                  onClick={() => setIndex(idx)}
                  className={`transition-colors cursor-pointer ${
                    idx === safeIndex
                      ? 'font-bold text-[#073A9B] underline underline-offset-4 decoration-[#65C900] decoration-2'
                      : 'text-[#47607B] hover:text-[#005BCB]'
                  }`}
                >
                  {s.modelCode || `0${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product image column (55% -> 6/7 cols) — crisp pure white padded studio card, object-contain so zero wheel clipping */}
        <div
          className={`lg:col-span-6 xl:col-span-7 flex flex-col items-center ${
            imageOnLeft ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <figure key={`img-${slide.id}`} className="m-0 w-full max-w-[540px] animate-hero-fade">
            <div
              className={`relative aspect-square w-full rounded-3xl bg-white border border-[#DCE9F7] p-5 sm:p-8 shadow-[0_22px_50px_rgba(7,58,155,0.1)] flex items-center justify-center ${
                !a11y.reducedMotion && slide.enableFloat !== false ? 'animate-hakasi-float' : ''
              }`}
            >
              <SafeImage
                src={slide.image}
                srcSet={slide.imageSrcSet}
                sizes="(max-width: 1024px) 90vw, 490px"
                alt={slide.imageAlt}
                loading={safeIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
                fallbackLabel={slide.modelCode || slide.headlineLine1}
                className="w-full h-full object-contain"
              />
            </div>
            <figcaption className="text-xs text-[#47607B] mt-3 text-center">
              {slide.imageCaption}
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Bottom decorative wave positioned flush below the padded grid so it never covers wheelchair wheels */}
      <HakasiWave variant="bottom" className="absolute bottom-0 left-0 right-0 z-10" />
    </section>
  );
}
