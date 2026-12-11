import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitCompareArrows,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO, PRICE_RANGES } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd, recommendProducts } from '../lib/searchAndFilter.ts';
import type { FinderCriteria } from '../types/hakasi.ts';
import { SafeImage } from './SafeImage.tsx';

const INITIAL_CRITERIA: FinderCriteria = {
  purpose: '',
  environment: '',
  requiredLoadKg: '',
  seatWidthCm: '',
  minDoorWidthCm: '',
  turningSpaceCm: '',
  controlAbility: '',
  desiredFeatures: [],
  budgetRange: 'consult',
};

const PURPOSES = [
  'Người cao tuổi sử dụng sinh hoạt hằng ngày',
  'Người khuyết tật vận động cần chủ động di chuyển',
  'Chăm sóc người thân tại nhà',
  'Hỗ trợ di chuyển sau tai biến / đột quỵ (tham khảo thêm bác sĩ)',
  'Hỗ trợ di chuyển sau chấn thương / phẫu thuật (tham khảo thêm bác sĩ)',
];

const ENVIRONMENTS = [
  'Trong nhà',
  'Ngoài trời',
  'Cả hai',
  'Thường xuyên vận chuyển bằng ô tô',
  'Chưa xác định',
];

const CONTROL_OPTIONS = [
  'Người ngồi có thể tự điều khiển bằng tay phải',
  'Người ngồi có thể tự điều khiển bằng tay trái',
  'Cần hỗ trợ linh hoạt từ người thân đẩy phía sau',
  'Cần tư vấn / đánh giá thêm cùng chuyên viên',
];

const FEATURES = [
  'Khung hợp kim nhôm',
  'Bánh sau 24 inch',
  'Công suất 700W (350W × 2)',
  'Tựa lưng cao',
  'Pin Lithium',
  'Ắc quy 24V',
  'Gấp gọn',
  'Tay vịn tháo rời',
  'Chỗ để chân tháo rời',
];

const TOTAL_STEPS = 7;

export function MobilityFinder() {
  const { products, toggleCompare, compareSlugs, openQuoteModal } = useApp();
  const [step, setStep] = useState(1);
  const [started, setStarted] = useState(false);
  const [includeDemo, setIncludeDemo] = useState(false);
  const [criteria, setCriteria] = useState<FinderCriteria>(INITIAL_CRITERIA);

  const candidateProducts = useMemo(
    () => (includeDemo ? products : products.filter((p) => !p.isDemo)),
    [products, includeDemo],
  );
  const result = useMemo(
    () => recommendProducts(criteria, candidateProducts),
    [criteria, candidateProducts],
  );
  const exceedsOfficialLoad = Number(criteria.requiredLoadKg) > 120;

  const markStarted = () => {
    if (!started) {
      setStarted(true);
      trackEvent('start_mobility_finder');
    }
  };

  const goNext = () => {
    markStarted();
    setStep((prev) => {
      const next = Math.min(TOTAL_STEPS, prev + 1);
      if (next === TOTAL_STEPS) {
        trackEvent('complete_mobility_finder', {
          has_strict_constraints: result.hasStrictConstraints,
          match_count: result.matches.length,
        });
      }
      return next;
    });
  };

  const goBack = () => setStep((prev) => Math.max(1, prev - 1));

  const restart = () => {
    setCriteria(INITIAL_CRITERIA);
    setStep(1);
  };

  const toggleFeature = (feat: string) => {
    markStarted();
    setCriteria((prev) => ({
      ...prev,
      desiredFeatures: prev.desiredFeatures.includes(feat)
        ? prev.desiredFeatures.filter((f) => f !== feat)
        : [...prev.desiredFeatures, feat],
    }));
  };

  const needsMedicalReminder =
    criteria.purpose.includes('tai biến') || criteria.purpose.includes('chấn thương');

  return (
    <section
      id="mobility-finder"
      aria-labelledby="finder-heading"
      className="py-14 sm:py-16 bg-[#EAF5FC] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-10 shadow-[0_8px_28px_rgba(8,43,73,0.06)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#EAF5FC]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
                Smart Mobility Finder · 7 bước ngắn gọn
              </p>
              <h2 id="finder-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
                Công cụ hỗ trợ lựa chọn xe lăn điện phù hợp
              </h2>
              <p className="text-sm text-[#4B6478] mt-1.5 max-w-2xl">
                Đối chiếu không gian nhà, tải trọng định mức và nhu cầu sử dụng hằng ngày. Công cụ không thu thập hồ sơ bệnh án và không tự động nới lỏng giới hạn an toàn.
              </p>
            </div>
            <div className="text-xs font-semibold text-[#005B96] font-mono-tabular whitespace-nowrap shrink-0">
              Bước {step} / {TOTAL_STEPS}
            </div>
          </div>

          {/* Step progress bar */}
          <div className="w-full h-1.5 bg-[#EAF5FC] rounded-full overflow-hidden my-6" aria-hidden="true">
            <div
              className="h-full bg-gradient-to-r from-[#005B96] to-[#008F59] transition-all duration-300"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>

          {/* Step 1: Purpose */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#082B49]">
                1. Nhu cầu sử dụng chính của gia đình là gì?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PURPOSES.map((opt, idx) => {
                  const selected = criteria.purpose === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      data-finder-first={idx === 0 ? 'true' : undefined}
                      onClick={() => {
                        markStarted();
                        setCriteria((prev) => ({ ...prev, purpose: opt }));
                      }}
                      aria-pressed={selected}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                          : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {needsMedicalReminder && (
                <div className="p-3.5 rounded-xl bg-[#F5F8FA] border border-[#007BC4]/35 text-xs text-[#172B3A] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-[#005B96] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Xe lăn điện là thiết bị hỗ trợ di chuyển, không thay thế điều trị hay phục hồi chức năng. Với người sau tai biến/đột quỵ hoặc chấn thương/phẫu thuật, vui lòng tham khảo thêm bác sĩ hoặc chuyên viên phục hồi chức năng.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Environment */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#082B49]">
                2. Môi trường di chuyển thường xuyên nhất?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ENVIRONMENTS.map((opt) => {
                  const selected = criteria.environment === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        markStarted();
                        setCriteria((prev) => ({ ...prev, environment: opt }));
                      }}
                      aria-pressed={selected}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                          : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {criteria.environment === 'Thường xuyên vận chuyển bằng ô tô' && (
                <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 text-xs text-[#92400E] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Lưu ý minh bạch về cốp xe:</strong> Kích thước gấp gọn của 5/6 model HAKASI đang ở trạng thái <em>Pending Verification</em> (chờ đo kiểm thực tế bằng thước; riêng HKS 03 ghi 85 × 74 × 42 cm). Do đó hệ thống sẽ không tự động khẳng định xe vừa cốp từng dòng ô tô.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Dimensions & Load (Optional skippable) */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#082B49]">
                  3. Số đo thực tế và tải trọng dự kiến (tùy chọn – có thể bỏ qua)
                </h3>
                <p className="text-xs text-[#4B6478] mt-1">
                  Nếu nhập, hệ thống chỉ xếp loại &ldquo;Khớp thông số&rdquo; khi mẫu xe có dữ liệu đáp ứng nghiêm ngặt giới hạn an toàn này.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="f-load" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Tổng tải trọng dự kiến (kg)
                  </label>
                  <input
                    id="f-load"
                    type="number"
                    min={30}
                    max={250}
                    value={criteria.requiredLoadKg}
                    onChange={(e) => setCriteria((prev) => ({ ...prev, requiredLoadKg: e.target.value }))}
                    placeholder="Ví dụ: 75"
                    className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="f-seat" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Bề rộng ghế mong muốn (cm)
                  </label>
                  <input
                    id="f-seat"
                    type="number"
                    min={32}
                    max={65}
                    value={criteria.seatWidthCm}
                    onChange={(e) => setCriteria((prev) => ({ ...prev, seatWidthCm: e.target.value }))}
                    placeholder="Ví dụ: 45"
                    className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="f-door" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Cửa hẹp nhất trong nhà (cm)
                  </label>
                  <input
                    id="f-door"
                    type="number"
                    min={50}
                    max={140}
                    value={criteria.minDoorWidthCm}
                    onChange={(e) => setCriteria((prev) => ({ ...prev, minDoorWidthCm: e.target.value }))}
                    placeholder="Ví dụ: 70"
                    className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="f-turn" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Không gian quay đầu (cm)
                  </label>
                  <input
                    id="f-turn"
                    type="number"
                    min={60}
                    max={220}
                    value={criteria.turningSpaceCm}
                    onChange={(e) => setCriteria((prev) => ({ ...prev, turningSpaceCm: e.target.value }))}
                    placeholder="Ví dụ: 90"
                    className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Control ability */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#082B49]">
                4. Khả năng thao tác điều khiển cần Joystick?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CONTROL_OPTIONS.map((opt) => {
                  const selected = criteria.controlAbility === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCriteria((prev) => ({ ...prev, controlAbility: opt }))}
                      aria-pressed={selected}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                          : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Desired features */}
          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#082B49]">
                5. Tính năng thiết kế ưu tiên (có thể chọn nhiều)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {FEATURES.map((feat) => {
                  const selected = criteria.desiredFeatures.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => toggleFeature(feat)}
                      aria-pressed={selected}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#E7F5ED] border-[#008F59] text-[#082B49]'
                          : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                      }`}
                    >
                      <span>{feat}</span>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 6: Budget */}
          {step === 6 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#082B49]">
                6. Mức ngân sách dự kiến của gia đình?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setCriteria((prev) => ({ ...prev, budgetRange: 'consult' }))}
                  aria-pressed={criteria.budgetRange === 'consult'}
                  className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                    criteria.budgetRange === 'consult'
                      ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                      : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                  }`}
                >
                  <span>Chưa cố định / Cần tư vấn báo giá</span>
                  {criteria.budgetRange === 'consult' && (
                    <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />
                  )}
                </button>
                {PRICE_RANGES.map((range) => {
                  const selected = criteria.budgetRange === range.id;
                  return (
                    <button
                      key={range.id}
                      type="button"
                      onClick={() => setCriteria((prev) => ({ ...prev, budgetRange: range.id }))}
                      aria-pressed={selected}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors min-h-[54px] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]'
                          : 'bg-white border-[#DCE8F0] text-[#172B3A] hover:border-[#007BC4]'
                      }`}
                    >
                      <span className="tabular-nums">{range.label}</span>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#008F59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 7: Results */}
          {step === 7 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#082B49]">
                    7. Kết quả đối chiếu tiêu chí
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4B6478] mt-0.5">
                    Công cụ hiển thị riêng nhóm đã đủ số liệu kiểm chứng và nhóm dòng xe HAKASI chính thức cần tư vấn xác nhận thông số.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={restart}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center gap-1.5 hover:border-[#007BC4] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Chọn lại từ đầu</span>
                </button>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-[#4B6478]">
                <span>
                  Đang đối chiếu trên <strong className="text-[#142D49]">{candidateProducts.length}</strong> mẫu xe{' '}
                  {includeDemo ? '(gồm 6 mẫu HAKASI + 3 mẫu Demo)' : 'chính thức HAKASI (tải trọng công bố tối đa 120 kg)'}.
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#142D49]">
                  <input
                    type="checkbox"
                    checked={includeDemo}
                    onChange={(e) => setIncludeDemo(e.target.checked)}
                    className="w-4 h-4 accent-[#073A9B]"
                  />
                  <span>Bao gồm mẫu [DEMO] kiểm thử</span>
                </label>
              </div>

              {exceedsOfficialLoad && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/40 text-xs text-[#991B1B] leading-relaxed">
                  <strong>Cảnh báo tải trọng (&gt; 120 kg):</strong> Toàn bộ 6 model chính thức HAKASI (HKS 01, 01 Plus, 02, 02 Plus, 03, 06) có tải trọng tối đa công bố trên Catalogue là <strong>120 kg</strong>. Hệ thống tự động loại trừ các mẫu không đạt ngưỡng an toàn bạn đã nhập ({criteria.requiredLoadKg} kg) — vui lòng liên hệ trực tiếp HAKASI qua hotline {BUSINESS_INFO.hotlineDisplay}.
                </div>
              )}

              {result.matches.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#389500]">
                    Mẫu có thông số đối chiếu khớp ({result.matches.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.matches.map((rec) => {
                      const inCmp = compareSlugs.includes(rec.product.slug);
                      return (
                        <div
                          key={rec.product.id}
                          className="p-4 rounded-xl border border-[#389500]/35 bg-[#F5F8FC] flex flex-col sm:flex-row gap-4"
                        >
                          <div className="w-full sm:w-28 aspect-square rounded-lg overflow-hidden bg-white border border-[#D8E6F3] p-1.5 shrink-0">
                            <SafeImage
                              src={rec.product.gallery[0]?.thumbUrl || rec.product.gallery[0]?.url || ''}
                              alt={rec.product.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/xe-lan-dien/${rec.product.slug}`}
                                className="text-sm font-bold text-[#082B49] hover:text-[#007BC4]"
                              >
                                {rec.product.name}
                              </Link>
                              <span className="text-xs font-bold text-[#005B96] tabular-nums whitespace-nowrap">
                                {formatVnd(rec.product.price)}
                              </span>
                            </div>
                            <ul className="text-xs text-[#172B3A] space-y-1">
                              {rec.matchedReasons.slice(0, 3).map((r) => (
                                <li key={r} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#008F59] shrink-0 mt-0.5" />
                                  <span>{r}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Link
                                to={`/xe-lan-dien/${rec.product.slug}`}
                                className="px-3 py-1.5 rounded-md bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49]"
                              >
                                Xem chi tiết
                              </Link>
                              <button
                                type="button"
                                onClick={() => toggleCompare(rec.product.slug)}
                                className="px-3 py-1.5 rounded-md border border-[#DCE8F0] bg-white text-[#082B49] text-xs font-semibold inline-flex items-center gap-1 hover:border-[#007BC4]"
                              >
                                <GitCompareArrows className="w-3.5 h-3.5" />
                                <span>{inCmp ? 'Đã chọn so sánh' : 'So sánh'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {result.needsConsultation.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#082B49]">
                    Dòng xe cần tư vấn xác nhận thông số thực tế ({result.needsConsultation.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.needsConsultation.map((rec) => (
                      <div
                        key={rec.product.id}
                        className="p-4 rounded-xl border border-[#DCE8F0] bg-white flex flex-col sm:flex-row gap-4"
                      >
                        <div className="w-full sm:w-28 aspect-square rounded-lg overflow-hidden bg-white border border-[#D8E6F3] p-1.5 shrink-0">
                          <SafeImage
                            src={rec.product.gallery[0]?.thumbUrl || rec.product.gallery[0]?.url || ''}
                            alt={rec.product.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/xe-lan-dien/${rec.product.slug}`}
                              className="text-sm font-bold text-[#082B49] hover:text-[#007BC4]"
                            >
                              {rec.product.name}
                            </Link>
                            <span className="text-xs font-semibold text-[#005B96] whitespace-nowrap">
                              {formatVnd(rec.product.price)}
                            </span>
                          </div>
                          <p className="text-xs text-[#4B6478]">
                            {rec.unknownCriteria.length > 0
                              ? `Cần xác nhận: ${rec.unknownCriteria.slice(0, 2).join(', ')}.`
                              : 'Liên hệ HAKASI để nhận hồ sơ thông số xác nhận mới nhất.'}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                openQuoteModal({
                                  productCode: rec.product.code,
                                  productName: rec.product.name,
                                  source: 'Smart Mobility Finder',
                                })
                              }
                              className="px-3 py-1.5 rounded-md bg-[#F97316] text-white text-xs font-semibold hover:bg-[#EA580C]"
                            >
                              Nhận tư vấn mẫu này
                            </button>
                            <Link
                              to={`/xe-lan-dien/${rec.product.slug}`}
                              className="px-3 py-1.5 rounded-md border border-[#DCE8F0] text-[#082B49] text-xs font-semibold hover:border-[#007BC4]"
                            >
                              Xem chi tiết
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.matches.length === 0 && result.needsConsultation.length === 0 && (
                <div className="p-5 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/30 text-sm text-[#172B3A] space-y-2">
                  <p className="font-bold text-[#991B1B]">
                    Chưa có mẫu xe nào trong dữ liệu hiện tại đáp ứng ngưỡng an toàn / kích thước bạn đã nhập.
                  </p>
                  <p className="text-xs text-[#4B6478]">
                    Hệ thống không tự động hạ thấp giới hạn tải trọng hoặc chiều rộng cửa. Vui lòng kiểm tra lại số đo hoặc gọi trực tiếp HAKASI để trao đổi phương án phù hợp.
                  </p>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#EAF5FC] border border-[#DCE8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#172B3A]">
                  Kết quả trên mang tính tham khảo kỹ thuật — hệ thống không tự động gửi thông tin của bạn ra ngoài.
                </p>
                <a
                  href={BUSINESS_INFO.telHref}
                  onClick={() => trackEvent('click_call', { source: 'mobility_finder' })}
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-[#082B49] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#005B96] whitespace-nowrap shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gọi tư vấn {BUSINESS_INFO.hotlineDisplay}</span>
                </a>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          {step < TOTAL_STEPS && (
            <div className="mt-7 pt-5 border-t border-[#EAF5FC] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 1}
                className="min-h-[46px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-sm font-semibold text-[#082B49] inline-flex items-center gap-2 hover:border-[#007BC4] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại</span>
              </button>

              <button
                type="button"
                onClick={goNext}
                className="min-h-[46px] px-6 py-2 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#082B49] transition-colors whitespace-nowrap"
              >
                <span>{step === 6 ? 'Xem gợi ý phù hợp' : step === 3 ? 'Tiếp tục / Bỏ qua' : 'Tiếp tục'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
