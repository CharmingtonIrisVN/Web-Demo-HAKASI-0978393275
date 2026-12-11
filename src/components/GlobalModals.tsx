import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitCompareArrows,
  Info,
  ShoppingCart,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import type { VideoGuide } from '../types/hakasi.ts';
import { QuoteForm } from './QuoteForm.tsx';
import { SafeImage } from './SafeImage.tsx';

export function VideoGuideModal({
  video,
  onClose,
}: {
  video: VideoGuide | null;
  onClose: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
    if (!video) return;
    trackEvent('view_video', { video_id: video.id, video_topic: video.topic });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [video, onClose]);

  if (!video) return null;
  const currentStep = video.steps[stepIdx] ?? video.steps[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="fixed inset-0 bg-[#082B49]/70" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#DCE8F0] rounded-2xl shadow-2xl">
        <div className="px-5 py-4 border-b border-[#DCE8F0] flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#007BC4]">{video.topic} · {video.durationLabel}</p>
            <h3 id="video-modal-title" className="text-lg font-bold text-[#082B49] mt-0.5">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="w-9 h-9 rounded-lg hover:bg-[#F5F8FA] inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-[16/9] bg-[#082B49] overflow-hidden">
          <SafeImage
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-contain bg-white/95 p-4 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082B49] via-[#082B49]/40 to-transparent flex flex-col justify-end p-6 text-white">
            <span className="text-xs font-mono-tabular text-[#7DD3FC] font-semibold">
              {currentStep.time} ({stepIdx + 1}/{video.steps.length}) · Bảng minh họa có phụ đề (không tự phát âm thanh)
            </span>
            <h4 className="text-lg sm:text-xl font-bold mt-1">{currentStep.heading}</h4>
            <p className="text-sm text-white/92 mt-1.5 leading-relaxed">{currentStep.transcript}</p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#082B49]">Mục lục &amp; bản văn bản đầy đủ</p>
            {video.steps.map((st, idx) => (
              <button
                key={st.time}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                  idx === stepIdx
                    ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                    : 'bg-white border-[#DCE8F0] text-[#385166] hover:bg-[#F5F8FA]'
                }`}
              >
                <span className="font-bold font-mono-tabular text-[#005B96]">{st.time}: </span>
                <span className="font-semibold">{st.heading}</span>
                <p className="mt-1 text-[#4B6478] leading-relaxed">{st.transcript}</p>
              </button>
            ))}
          </div>

          <div className="p-3.5 rounded-lg bg-[#FEF3C7]/45 border border-[#B45309]/30 text-xs text-[#78350F] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" aria-hidden="true" />
            <span>{video.safetyNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GlobalModals() {
  const {
    quoteModal,
    closeQuoteModal,
    quickViewProduct,
    setQuickViewProduct,
    openQuoteModal,
    toggleCompare,
    compareSlugs,
    addToCart,
    toasts,
    dismissToast,
  } = useApp();

  useEffect(() => {
    if (!quoteModal.open && !quickViewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quoteModal.open) closeQuoteModal();
        if (quickViewProduct) setQuickViewProduct(null);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [quoteModal.open, quickViewProduct, closeQuoteModal, setQuickViewProduct]);

  return (
    <>
      {/* Quote / Consultation Modal */}
      {quoteModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Biểu mẫu yêu cầu tư vấn và báo giá HAKASI"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
        >
          <div
            className="fixed inset-0 bg-[#082B49]/60"
            onClick={closeQuoteModal}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl">
            <button
              type="button"
              onClick={closeQuoteModal}
              aria-label="Đóng biểu mẫu báo giá"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-lg bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <QuoteForm
              defaultProductCode={quoteModal.productCode}
              defaultProductName={quoteModal.productName}
              defaultMessage={quoteModal.initialMessage}
              defaultType="quote"
              source={quoteModal.source || 'Modal báo giá'}
              compact
              onSuccessClose={closeQuoteModal}
            />
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#142D49]/65"
            onClick={() => setQuickViewProduct(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-[#DCE9F7] rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Đóng xem nhanh"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-lg bg-white/95 border border-[#DCE9F7] text-[#073A9B] hover:bg-[#F5F8FC] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-white border-b md:border-b-0 md:border-r border-[#EEF4FB] aspect-square md:aspect-auto p-6 flex items-center justify-center relative">
              <SafeImage
                src={quickViewProduct.gallery[0]?.url || ''}
                alt={quickViewProduct.gallery[0]?.alt || quickViewProduct.name}
                className="w-full h-full max-h-[380px] object-contain"
              />
              <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#47607B] bg-[#F5F8FC] border border-[#DCE9F7] px-2.5 py-0.5 rounded">
                {quickViewProduct.isDemo ? 'Mẫu Demo kiểm thử' : 'Ảnh chính thức HAKASI'}
              </span>
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs text-[#4B6478]">
                  <span className="font-semibold text-[#005B96]">{quickViewProduct.brand}</span> ·{' '}
                  <span className="font-mono-tabular">{quickViewProduct.code}</span>
                </p>
                <h3 id="quickview-title" className="text-xl font-bold text-[#082B49]">
                  {quickViewProduct.name}
                </h3>
                <p className="text-xl font-bold text-[#005B96] tabular-nums">
                  {formatVnd(quickViewProduct.promoPrice ?? quickViewProduct.price)}
                </p>
                <p className="text-xs text-[#4B6478]">{quickViewProduct.stockStatus}</p>
                <p className="text-sm text-[#172B3A] leading-relaxed">
                  {quickViewProduct.shortDescription}
                </p>
                <dl className="divide-y divide-[#EAF5FC] border-t border-b border-[#EAF5FC] text-xs">
                  {quickViewProduct.highlights.map((h) => (
                    <div key={h.label} className="py-2 flex justify-between gap-2">
                      <dt className="text-[#5E768A]">{h.label}</dt>
                      <dd className="font-semibold text-[#082B49] text-right font-mono-tabular">{h.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/xe-lan-dien/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#082B49]"
                  >
                    Xem chi tiết
                  </Link>
                  {quickViewProduct.inStockForCart && quickViewProduct.price !== null ? (
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(quickViewProduct);
                        setQuickViewProduct(null);
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-lg bg-[#008F59] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#007246]"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Thêm giỏ</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const p = quickViewProduct;
                        setQuickViewProduct(null);
                        openQuoteModal({
                          productCode: p.code,
                          productName: p.name,
                          source: 'Xem nhanh sản phẩm',
                        });
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-lg bg-[#F97316] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#EA580C]"
                    >
                      Nhận báo giá
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleCompare(quickViewProduct.slug)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center justify-center gap-1.5 hover:border-[#007BC4]"
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  <span>
                    {compareSlugs.includes(quickViewProduct.slug)
                      ? 'Bỏ khỏi bảng so sánh'
                      : 'Thêm vào bảng so sánh'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Viewport */}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto bg-white border rounded-xl p-3.5 shadow-xl flex items-start gap-2.5 text-xs ${
              t.tone === 'success'
                ? 'border-[#008F59]/45'
                : t.tone === 'error'
                  ? 'border-[#DC2626]/45'
                  : t.tone === 'warning'
                    ? 'border-[#B45309]/45'
                    : 'border-[#007BC4]/45'
            }`}
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#008F59] shrink-0 mt-0.5" />
            ) : t.tone === 'warning' || t.tone === 'error' ? (
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${t.tone === 'error' ? 'text-[#DC2626]' : 'text-[#B45309]'}`}
              />
            ) : (
              <Info className="w-4 h-4 text-[#007BC4] shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#082B49]">{t.title}</p>
              {t.description && <p className="text-[#4B6478] mt-0.5">{t.description}</p>}
              {t.actionLabel && t.actionHref && (
                <Link
                  to={t.actionHref}
                  onClick={() => dismissToast(t.id)}
                  className="inline-block mt-1.5 font-semibold text-[#005B96] hover:underline"
                >
                  {t.actionLabel}
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Đóng thông báo"
              className="text-[#5E768A] hover:text-[#082B49]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
