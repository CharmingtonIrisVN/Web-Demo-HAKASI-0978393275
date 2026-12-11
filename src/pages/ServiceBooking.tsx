import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Loader2, Phone, ShieldAlert, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { generateRequestCode, validateVietnamesePhone } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { saveServiceRequestToFirestore } from '../services/firestoreService.ts';

const ISSUE_CATEGORIES = [
  { label: 'Bảo dưỡng định kỳ tổng quát', safety: false },
  { label: 'Hệ thống phanh / xe bị trôi khi nhả cần', safety: true },
  { label: 'Xe tự di chuyển / Joystick bất thường', safety: true },
  { label: 'Pin quá nhiệt / phồng / rò rỉ / bộ sạc nóng lạ', safety: true },
  { label: 'Thời lượng pin giảm nhanh', safety: false },
  { label: 'Động cơ phát tiếng ồn lạ', safety: false },
  { label: 'Dây dẫn / giắc cắm lỏng hoặc trầy vỏ', safety: true },
  { label: 'Bánh xe / lốp / trục bánh trước', safety: false },
  { label: 'Chốt khóa gấp / khung xe / tay vịn', safety: false },
  { label: 'Chỗ để chân / đệm ngồi / tựa lưng', safety: false },
  { label: 'Vấn đề khác cần tư vấn kỹ thuật', safety: false },
];

export function ServiceBooking() {
  const { products, pushToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [modelName, setModelName] = useState('HAKASI HKS 06');
  const [serialNumber, setSerialNumber] = useState('');
  const [issueCategory, setIssueCategory] = useState(ISSUE_CATEGORIES[0].label);
  const [description, setDescription] = useState('');
  const [area, setArea] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ code: string; emailStatus: string; safetyFlag: boolean } | null>(null);

  const selectedIssue = ISSUE_CATEGORIES.find((i) => i.label === issueCategory);
  const isSafetyCritical = Boolean(selectedIssue?.safety);

  usePageSeo({
    title: 'Đặt lịch bảo hành, bảo dưỡng & hỗ trợ kỹ thuật',
    description:
      'Gửi yêu cầu kiểm tra, bảo dưỡng và hỗ trợ kỹ thuật xe lăn điện HAKASI. Không tự ý tháo mở phanh, pin hoặc động cơ.',
    canonicalPath: '/bao-hanh-ky-thuat',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (fullName.trim().length < 2) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!validateVietnamesePhone(phone)) {
      setError('Số điện thoại Việt Nam chưa hợp lệ.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Vui lòng mô tả sơ bộ tình trạng thiết bị (tối thiểu 5 ký tự).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      let code = generateRequestCode('HKS-SRV');
      let emailStatus = 'Email chưa được cấu hình (đã lưu dữ liệu)';

      const resp = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          modelName,
          serialNumber: serialNumber.trim(),
          issueCategory,
          safetyFlag: isSafetyCritical,
          description: description.trim(),
          area: area.trim(),
          preferredDate,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { code: string; emailStatus?: string };
        code = data.code;
        emailStatus = data.emailStatus || emailStatus;
      }

      await saveServiceRequestToFirestore({
        code,
        fullName: fullName.trim(),
        phone: phone.trim(),
        modelName,
        serialNumber: serialNumber.trim() || undefined,
        issueCategory,
        safetyFlag: isSafetyCritical,
        description: description.trim(),
        area: area.trim() || undefined,
        preferredDate: preferredDate || undefined,
        emailStatus,
        isDemo: false,
      });

      trackEvent('service_request', { safety_flag: isSafetyCritical, issue_category: issueCategory });
      setDone({ code, emailStatus, safetyFlag: isSafetyCritical });
      pushToast({ title: 'Đã tiếp nhận lịch hỗ trợ kỹ thuật', description: code, tone: 'success' });
    } catch {
      setError('Không thể gửi yêu cầu lúc này. Vui lòng gọi trực tiếp 0335 768 888.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
          <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#082B49] font-medium">Bảo hành &amp; kỹ thuật</span>
        </nav>

        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#008F59] inline-flex items-center gap-1.5">
              <Wrench className="w-4 h-4" />
              <span>Trung tâm bảo hành &amp; bảo dưỡng</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
              Đặt lịch kiểm tra &amp; hỗ trợ kỹ thuật
            </h1>
            <p className="text-sm text-[#4B6478] mt-1.5">
              Yêu cầu được lưu ở trạng thái <strong>Chờ xác nhận lịch hỗ trợ</strong>. Tuyệt đối không tự ý tháo mở pin, ắc quy, bộ điều khiển Joystick, động cơ hoặc hệ thống phanh tại nhà.
            </p>
          </div>

          {done ? (
            <div className="p-6 rounded-xl bg-[#E7F5ED] border border-[#008F59]/40 space-y-3 text-sm">
              <p className="font-bold text-lg text-[#082B49] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#008F59]" />
                <span>Đã lưu yêu cầu: <span className="font-mono-tabular">{done.code}</span></span>
              </p>
              <p className="text-xs text-[#385166]">
                Trạng thái: <strong>Chờ xác nhận lịch hỗ trợ</strong> · Email nội bộ: {done.emailStatus}
              </p>
              {done.safetyFlag && (
                <div role="alert" className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/40 text-xs text-[#991B1B] flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                  <span>
                    <strong>Ưu tiên an toàn:</strong> Vui lòng ngừng sử dụng xe, tắt nguồn (nếu an toàn) và gọi trực tiếp{' '}
                    <a href={BUSINESS_INFO.telHref} className="font-bold underline">{BUSINESS_INFO.hotlineDisplay}</a>.
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setDone(null);
                  setDescription('');
                }}
                className="px-4 py-2 rounded-lg border border-[#DCE8F0] bg-white text-xs font-semibold text-[#082B49]"
              >
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sv-name" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Họ và tên *
                  </label>
                  <input
                    id="sv-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
                <div>
                  <label htmlFor="sv-phone" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Số điện thoại *
                  </label>
                  <input
                    id="sv-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sv-model" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Dòng xe *
                  </label>
                  <select
                    id="sv-model"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Model HAKASI / xe lăn điện khác">Model HAKASI / xe lăn điện khác</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sv-serial" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Số Serial (nếu có)
                  </label>
                  <input
                    id="sv-serial"
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sv-issue" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Nhóm tình trạng cần kiểm tra *
                </label>
                <select
                  id="sv-issue"
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white"
                >
                  {ISSUE_CATEGORIES.map((item) => (
                    <option key={item.label} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {isSafetyCritical && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-[#FEF2F2] border-2 border-[#DC2626]/60 text-[#991B1B] flex items-start gap-3 text-xs leading-relaxed"
                >
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#DC2626]" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-bold text-sm">CẢNH BÁO AN TOÀN – NGỪNG SỬ DỤNG NGAY</p>
                    <p>
                      Hạng mục bạn chọn liên quan trực tiếp đến an toàn vận hành (phanh, Joystick, nguồn điện hoặc dây dẫn). Vui lòng <strong>ngừng vận hành xe ngay lập tức</strong>, rút sạc nếu đang cắm ở điều kiện an toàn, <strong>KHÔNG tự ý tháo mở linh kiện</strong> và liên hệ kỹ thuật viên qua hotline{' '}
                      <a href={BUSINESS_INFO.telHref} className="font-bold underline">
                        {BUSINESS_INFO.hotlineDisplay}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="sv-desc" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Mô tả sơ bộ tình trạng *
                </label>
                <textarea
                  id="sv-desc"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả dấu hiệu quan sát được và thời điểm bắt đầu xảy ra..."
                  className="w-full p-3.5 rounded-lg border border-[#DCE8F0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sv-area" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Khu vực / Tỉnh thành
                  </label>
                  <input
                    id="sv-area"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
                <div>
                  <label htmlFor="sv-date" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Ngày mong muốn liên hệ / kiểm tra
                  </label>
                  <input
                    id="sv-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
              </div>

              {error && (
                <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-xs text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[48px] px-6 py-3 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Gửi yêu cầu đặt lịch</span>
                </button>
                <a
                  href={BUSINESS_INFO.telHref}
                  className="min-h-[48px] px-5 py-3 rounded-lg border border-[#DCE8F0] text-sm font-semibold text-[#082B49] inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#008F59]" />
                  <span>Gọi khẩn {BUSINESS_INFO.hotlineDisplay}</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
