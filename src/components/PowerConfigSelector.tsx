import { useEffect, useRef, useState } from 'react';
import { BatteryCharging, Clock, Info, Route, Zap } from 'lucide-react';
import { RANGE_DISCLAIMER } from '../data/catalog.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import type { PowerOption } from '../types/hakasi.ts';

interface PowerConfigSelectorProps {
  options: PowerOption[];
  selectedId: string;
  onSelect: (option: PowerOption) => void;
  reducedMotion?: boolean;
}

function AnimatedKm({ value, reducedMotion }: { value: number; reducedMotion?: boolean }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (reducedMotion || prevRef.current === value) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }
    const startVal = prevRef.current;
    const diff = value - startVal;
    const duration = 260;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = value;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, reducedMotion]);

  return <span className="tabular-nums font-mono-tabular">{display} km</span>;
}

export function PowerConfigSelector({
  options,
  selectedId,
  onSelect,
  reducedMotion = false,
}: PowerConfigSelectorProps) {
  if (!options || options.length === 0) return null;
  const active = options.find((o) => o.id === selectedId) ?? options[0];

  return (
    <div className="rounded-xl border border-[#DCE9F7] bg-[#F5F8FC] p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.07em] text-[#073A9B]">
          Lựa chọn cấu hình nguồn điện
        </p>
        <span className="text-[11px] font-medium text-[#47607B]">{options.length} tùy chọn</span>
      </div>

      <div
        role="radiogroup"
        aria-label="Lựa chọn cấu hình nguồn điện"
        className={`grid gap-2 ${options.length >= 4 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}
      >
        {options.map((opt) => {
          const isSelected = opt.id === active.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(opt)}
              className={`text-left rounded-lg border px-3.5 py-2.5 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-2 border-[#073A9B] shadow-[0_4px_14px_rgba(7,58,155,0.1)]'
                  : 'bg-white/80 border-[#DCE9F7] hover:border-[#008CE5] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${isSelected ? 'text-[#073A9B]' : 'text-[#142D49]'}`}>
                  {opt.label}
                </span>
                <span
                  className={`text-[11px] font-mono-tabular font-semibold ${
                    isSelected ? 'text-[#389500]' : 'text-[#47607B]'
                  }`}
                >
                  {opt.rangeKm} km
                </span>
              </div>
              <p className="text-[11px] text-[#47607B] mt-0.5 font-mono-tabular">
                {opt.voltageV}V · {opt.capacityAh}Ah ({opt.capacityWh}Wh) · Sạc {opt.chargeTimeLabel}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div className="rounded-lg bg-white border border-[#DCE9F7] px-3 py-2">
          <p className="text-[10.5px] text-[#47607B] flex items-center gap-1">
            <BatteryCharging className="w-3 h-3 text-[#008CE5]" aria-hidden="true" />
            <span>Loại nguồn</span>
          </p>
          <p className="text-xs font-bold text-[#073A9B] mt-0.5">{active.type}</p>
        </div>

        <div className="rounded-lg bg-white border border-[#DCE9F7] px-3 py-2">
          <p className="text-[10.5px] text-[#47607B] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#008CE5]" aria-hidden="true" />
            <span>Năng lượng</span>
          </p>
          <p className="text-xs font-bold text-[#073A9B] font-mono-tabular mt-0.5">
            {active.capacityAh}Ah · {active.capacityWh}Wh
          </p>
        </div>

        <div className="rounded-lg bg-white border border-[#DCE9F7] px-3 py-2">
          <p className="text-[10.5px] text-[#47607B] flex items-center gap-1">
            <Route className="w-3 h-3 text-[#389500]" aria-hidden="true" />
            <span>Quãng đường</span>
          </p>
          <p className="text-xs font-bold text-[#389500] mt-0.5">
            <AnimatedKm value={active.rangeKm} reducedMotion={reducedMotion} />
          </p>
        </div>

        <div className="rounded-lg bg-white border border-[#DCE9F7] px-3 py-2">
          <p className="text-[10.5px] text-[#47607B] flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#008CE5]" aria-hidden="true" />
            <span>Thời gian sạc</span>
          </p>
          <p className="text-xs font-bold text-[#073A9B] mt-0.5">{active.chargeTimeLabel}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs pt-0.5">
        <span className="text-[#47607B]">
          Mã cấu hình: <strong className="font-mono-tabular text-[#142D49]">{active.sku}</strong>
        </span>
        <span className="font-bold text-[#073A9B] tabular-nums">{formatVnd(active.price)}</span>
      </div>

      <p className="text-[11px] text-[#47607B] leading-relaxed flex items-start gap-1.5 border-t border-[#DCE9F7] pt-2.5">
        <Info className="w-3.5 h-3.5 text-[#008CE5] shrink-0 mt-0.5" aria-hidden="true" />
        <span>{RANGE_DISCLAIMER}</span>
      </p>
    </div>
  );
}
