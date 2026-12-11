import { useState } from 'react';
import { Accessibility, Contrast, PauseCircle, RotateCcw, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function AccessibilityToolbar() {
  const { a11y, increaseFont, decreaseFont, resetFont, toggleHighContrast, toggleReducedMotion } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed left-3 bottom-16 md:bottom-5 z-40">
      {open ? (
        <div
          role="dialog"
          aria-label="Tùy chỉnh hỗ trợ hiển thị"
          className="w-64 bg-white border border-[#DCE8F0] rounded-xl shadow-xl p-4 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[#EAF5FC]">
            <span className="font-bold text-[#082B49] inline-flex items-center gap-1.5">
              <Accessibility className="w-4 h-4 text-[#005B96]" aria-hidden="true" />
              <span>Hỗ trợ đọc &amp; hiển thị</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng bảng hỗ trợ hiển thị"
              className="w-7 h-7 rounded-md hover:bg-[#F5F8FA] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#4B6478] mb-1.5">
              Cỡ chữ ({Math.round(a11y.fontScale * 100)}%)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={decreaseFont}
                aria-label="Giảm cỡ chữ"
                className="h-9 rounded-md border border-[#DCE8F0] font-bold text-[#082B49] hover:border-[#007BC4]"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFont}
                aria-label="Đặt lại cỡ chữ mặc định"
                className="h-9 rounded-md border border-[#DCE8F0] text-[#385166] inline-flex items-center justify-center hover:border-[#007BC4]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={increaseFont}
                aria-label="Tăng cỡ chữ"
                className="h-9 rounded-md border border-[#DCE8F0] font-bold text-[#082B49] hover:border-[#007BC4]"
              >
                A+
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleHighContrast}
            aria-pressed={a11y.highContrast}
            className={`w-full min-h-[38px] px-3 py-2 rounded-lg border flex items-center justify-between font-medium transition-colors ${
              a11y.highContrast
                ? 'bg-[#082B49] border-[#082B49] text-white'
                : 'bg-[#F5F8FA] border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Contrast className="w-4 h-4" />
              <span>Tương phản cao</span>
            </span>
            <span>{a11y.highContrast ? 'Bật' : 'Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={a11y.reducedMotion}
            className={`w-full min-h-[38px] px-3 py-2 rounded-lg border flex items-center justify-between font-medium transition-colors ${
              a11y.reducedMotion
                ? 'bg-[#082B49] border-[#082B49] text-white'
                : 'bg-[#F5F8FA] border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <PauseCircle className="w-4 h-4" />
              <span>Giảm chuyển động</span>
            </span>
            <span>{a11y.reducedMotion ? 'Bật' : 'Tắt'}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở công cụ tăng giảm cỡ chữ và hỗ trợ hiển thị"
          title="Hỗ trợ hiển thị (A+/A-, tương phản)"
          className="w-10 h-10 rounded-xl bg-white border border-[#DCE8F0] text-[#082B49] shadow-md hover:border-[#005B96] hover:text-[#005B96] inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <Accessibility className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
