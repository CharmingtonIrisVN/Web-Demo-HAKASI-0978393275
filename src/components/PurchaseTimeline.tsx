import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PURCHASE_STEPS } from '../data/catalog.ts';

export function PurchaseTimeline() {
  const [selectedStep, setSelectedStep] = useState<(typeof PURCHASE_STEPS)[number] | null>(null);

  useEffect(() => {
    if (!selectedStep) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedStep(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedStep]);

  return (
    <section aria-labelledby="timeline-heading" className="py-14 sm:py-16 bg-white">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
            Quy trình minh bạch
          </p>
          <h2 id="timeline-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
            5 bước tư vấn và đặt mua xe lăn điện HAKASI
          </h2>
          <p className="text-sm text-[#4B6478] mt-1.5">
            Chọn từng bước để xem chi tiết hướng dẫn và công cụ hỗ trợ tương ứng.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-10 right-10 h-0.5 bg-gradient-to-r from-[#005B96] via-[#00A6C8] to-[#008F59]"
          />
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {PURCHASE_STEPS.map((item) => (
              <li key={item.step} className="relative">
                <button
                  type="button"
                  onClick={() => setSelectedStep(item)}
                  className="w-full h-full text-left bg-[#F5F8FA] hover:bg-white border border-[#DCE8F0] hover:border-[#007BC4] rounded-xl p-5 transition-all hover:shadow-[0_8px_20px_rgba(8,43,73,0.07)] flex flex-col cursor-pointer"
                >
                  <span className="relative z-10 w-10 h-10 rounded-full bg-[#005B96] text-white text-sm font-bold font-mono-tabular inline-flex items-center justify-center border-4 border-white shadow-sm">
                    {String(item.step).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-bold text-[#082B49] mt-4 leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#4B6478] mt-2 leading-relaxed flex-1">{item.shortDesc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#005B96]">
                    <span>Xem hướng dẫn</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {selectedStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="step-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#082B49]/55"
            onClick={() => setSelectedStep(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg bg-white border border-[#DCE8F0] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#008F59] font-mono-tabular">
                  BƯỚC 0{selectedStep.step} / 05
                </p>
                <h3 id="step-modal-title" className="text-xl font-bold text-[#082B49] mt-0.5">
                  {selectedStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStep(null)}
                aria-label="Đóng hướng dẫn bước"
                className="w-9 h-9 rounded-lg hover:bg-[#F5F8FA] inline-flex items-center justify-center text-[#385166]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#172B3A] leading-relaxed">{selectedStep.detail}</p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedStep(null)}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#385166] hover:bg-[#F5F8FA]"
              >
                Đóng
              </button>
              <Link
                to={selectedStep.actionHref}
                onClick={() => setSelectedStep(null)}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#082B49]"
              >
                <span>{selectedStep.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
