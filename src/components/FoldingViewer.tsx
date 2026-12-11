import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Ruler,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from './SafeImage.tsx';

const FOLDING_STEPS = [
  {
    id: 'step-1',
    num: '01',
    title: 'Tắt nguồn & chuẩn bị',
    detail:
      'Đảm bảo xe dừng trên mặt phẳng, đã tắt hoàn toàn nút nguồn trên bộ điều khiển Joystick. Gạt/tháo chỗ để chân (với các mẫu hỗ trợ tháo rời) và gập đệm ngồi gọn gàng theo đúng thiết kế từng dòng xe.',
  },
  {
    id: 'step-2',
    num: '02',
    title: 'Mở chốt & gập khung',
    detail:
      'Thao tác mở chốt an toàn theo hướng dẫn bàn giao thực tế của từng model (khung hợp kim nhôm trên HKS 06 hoặc khung thép hợp kim Carbon trên HKS 01 / 01 Plus / 02 / 02 Plus / 03). Không đặt tay vào khe bản lề đang khép.',
  },
  {
    id: 'step-3',
    num: '03',
    title: 'Kiểm tra khóa & đo cốp',
    detail:
      'Kiểm tra khung đã khép chắc chắn trước khi nhấc lên xe hoặc cất giữ. Luôn đo kích thước thực tế sau gấp và đối chiếu trọng lượng tịnh (27 – 47 kg) để bố trí số người hỗ trợ nâng phù hợp.',
  },
];

export function FoldingViewer() {
  const { products } = useApp();
  const officialModels = useMemo(
    () =>
      products
        .filter((p) => !p.isDemo)
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)),
    [products],
  );

  const [selectedSlug, setSelectedSlug] = useState(officialModels[0]?.slug ?? 'hakasi-hks-06');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [personSeated, setPersonSeated] = useState(false);

  const model = officialModels.find((m) => m.slug === selectedSlug) ?? officialModels[0];
  if (!model) return null;

  const s = model.structured;
  const openWidthPct = s.openWidthCm ? Math.min(100, Math.round((s.openWidthCm / 75) * 100)) : 70;
  const weightPct = s.weightKg ? Math.min(100, Math.round((s.weightKg / 52) * 100)) : 60;
  const step = FOLDING_STEPS[activeStepIdx] ?? FOLDING_STEPS[0];

  return (
    <div className="bg-white border border-[#D8E6F3] rounded-2xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
            KÍCH THƯỚC &amp; AN TOÀN GẤP GỌN
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#142D49]">
            Đối chiếu kích thước mở – gấp &amp; quy trình gấp an toàn
          </h2>
          <p className="text-xs sm:text-sm text-[#4B6478]">
            Hiển thị nguyên bản số liệu kích thước từ Catalogue đối tác và cảnh báo minh bạch các thông số gấp gọn đang chờ đo xác nhận.
          </p>
        </div>
        <Link
          to="/catalogue-xe-lan-dien-hakasi"
          className="text-xs font-semibold text-[#073A9B] hover:text-[#008CE5] inline-flex items-center gap-1 shrink-0"
        >
          <span>Đối chiếu ảnh Catalogue gốc</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Model switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Chọn model kiểm tra kích thước gấp">
        {officialModels.map((item) => {
          const active = item.slug === model.slug;
          return (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedSlug(item.slug)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#073A9B] border-[#073A9B] text-white'
                  : 'bg-[#F5F8FC] border-[#D8E6F3] text-[#142D49] hover:border-[#008CE5]'
              }`}
            >
              {item.code}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Honest single real official image (no fabricated folded graphic) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E3EDF7] bg-white p-4 space-y-3">
          <div className="aspect-square w-full bg-white rounded-xl overflow-hidden flex items-center justify-center">
            <SafeImage
              key={model.gallery[0]?.url}
              src={model.gallery[0]?.url || ''}
              alt={model.gallery[0]?.alt || model.name}
              className="w-full h-full object-contain animate-crossfade"
              fallbackLabel={model.name}
            />
          </div>
          <p className="text-[11px] text-[#5E768A] leading-relaxed bg-[#F5F8FC] rounded-lg px-3 py-2 border border-[#E5EEF6]">
            Ảnh trên thể hiện trạng thái mở hoàn chỉnh của <strong>{model.name}</strong>. Ảnh chụp thực tế riêng ở trạng thái đã gấp gọn sẽ được HAKASI bổ sung sau khi hoàn tất bộ ảnh kho thực tế.
          </p>
        </div>

        {/* Right: Dimensions callout + safety interlock + 3-step guide */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#D8E6F3] space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#073A9B]">
                <Ruler className="w-4 h-4" />
                <span>Kích thước mở (Catalogue)</span>
              </div>
              <p className="text-base font-bold font-mono-tabular text-[#142D49]">
                {s.openDimensions || 'Chưa cập nhật'}
              </p>
              <div className="pt-1">
                <div className="flex justify-between text-[11px] text-[#4B6478] mb-1">
                  <span>Chiều rộng tổng thể qua cửa</span>
                  <strong className="font-mono-tabular text-[#142D49]">
                    {s.openWidthCm ? `${s.openWidthCm} cm` : '—'}
                  </strong>
                </div>
                <div className="h-2 rounded-full bg-[#DDF3FF] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#005BCB] transition-all duration-300"
                    style={{ width: `${openWidthPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              className={`p-4 rounded-xl border space-y-1.5 ${
                s.foldedDimensionsPending
                  ? 'bg-[#FFFBEB] border-[#F59E0B]/45'
                  : 'bg-[#EAF7DF]/60 border-[#389500]/30'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#142D49]">
                <Ruler className="w-4 h-4 text-[#92400E]" />
                <span>Kích thước gấp gọn</span>
              </div>
              <p className="text-base font-bold font-mono-tabular text-[#142D49]">
                {s.foldedDimensions || 'Chưa cập nhật'}
              </p>
              {s.foldedDimensionsPending ? (
                <p className="text-[11px] text-[#92400E] leading-relaxed flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <strong>Pending Verification:</strong>{' '}
                    {model.slug === 'hakasi-hks-06'
                      ? 'Catalogue ghi 90 × 48 cm (R × C), thiếu chiều dài (D) — cần đo xác nhận trước khi đối chiếu cốp xe.'
                      : 'Số đo trên Catalogue cần đo kiểm thực tế bằng thước so với đường kính bánh sau 22"–24".'}
                  </span>
                </p>
              ) : (
                <p className="text-[11px] text-[#2B7300] leading-relaxed flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>Ghi đầy đủ 3 trục D × R × C trên Catalogue đối tác. Nên đo lọt lòng cốp xe trước khi vận chuyển.</span>
                </p>
              )}
            </div>
          </div>

          {/* Weight indicator */}
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#D8E6F3] space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#142D49]">
                <Scale className="w-4 h-4 text-[#008CE5]" />
                Trọng lượng tịnh công bố ({model.code})
              </span>
              <span className="font-mono-tabular font-bold text-[#073A9B]">
                {s.weightKg ? `${s.weightKg} kg` : 'Chưa cập nhật'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#DCE8F3] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#389500] transition-all duration-300"
                style={{ width: `${weightPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#4B6478]">
              Khung: <strong>{s.frameMaterial || 'Chưa cập nhật'}</strong> · Lưu ý Catalogue chưa nêu rõ trọng lượng trên đã bao gồm pin/ắc quy hay chưa (PV-05). Với xe nặng 40–47 kg, khuyến nghị hai người phối hợp khi đưa lên xe.
            </p>
          </div>

          {/* Interactive safety lock */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#D8E6F3] bg-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={personSeated}
              onChange={(e) => setPersonSeated(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#DC2626]"
            />
            <span className="text-xs text-[#142D49] leading-relaxed">
              <strong>Mô phỏng cảnh báo an toàn:</strong> Đang có người ngồi trên xe
            </span>
          </label>

          {personSeated ? (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#EF4444]/45 text-xs sm:text-sm text-[#991B1B] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">KHÓA THAO TÁC GẤP XE – KHÔNG AN TOÀN</p>
                <p className="text-xs leading-relaxed">
                  Tuyệt đối không mở chốt hoặc gấp khung khi vẫn còn người ngồi trên xe lăn. Hãy tắt nguồn, hỗ trợ người dùng rời xe an toàn rồi mới tiến hành thao tác gấp.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {FOLDING_STEPS.map((st, idx) => {
                  const active = idx === activeStepIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#DDF3FF]/75 border-[#005BCB] text-[#142D49]'
                          : 'bg-white border-[#D8E6F3] text-[#4B6478] hover:border-[#008CE5]'
                      }`}
                    >
                      <span className="block text-[11px] font-mono-tabular font-bold text-[#073A9B]">
                        Bước {st.num}
                      </span>
                      <span className="block text-xs font-semibold mt-0.5 line-clamp-1">
                        {st.title}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="p-4 rounded-xl bg-[#F8FBFE] border border-[#D8E6F3] text-xs sm:text-sm text-[#172B3A] leading-relaxed">
                <strong className="text-[#073A9B] block mb-1">
                  Bước {step.num}: {step.title}
                </strong>
                {step.detail}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
