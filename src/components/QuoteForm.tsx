import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO, NEED_GROUPS, PRICE_RANGES } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { generateRequestCode, validateEmail, validateVietnamesePhone } from '../lib/searchAndFilter.ts';
import { saveConsultationToFirestore } from '../services/firestoreService.ts';

interface QuoteFormProps {
  defaultProductCode?: string;
  defaultProductName?: string;
  defaultMessage?: string;
  defaultType?: 'consultation' | 'quote';
  source?: string;
  compact?: boolean;
  onSuccessClose?: () => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  consentAccepted?: string;
  submit?: string;
}

export function QuoteForm({
  defaultProductCode = '',
  defaultProductName = '',
  defaultMessage = '',
  defaultType = 'consultation',
  source = 'Website',
  compact = false,
  onSuccessClose,
}: QuoteFormProps) {
  const { products, pushToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productCode, setProductCode] = useState(defaultProductCode);
  const [needGroup, setNeedGroup] = useState('');
  const [budget, setBudget] = useState('');
  const [province, setProvince] = useState('');
  const [preferredContactTime, setPreferredContactTime] = useState('');
  const [message, setMessage] = useState(defaultMessage);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    code: string;
    emailStatus: string;
    type: 'consultation' | 'quote';
  } | null>(null);

  const idempotencyKeyRef = useRef<string>(`req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const consentInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setProductCode(defaultProductCode);
  }, [defaultProductCode]);

  useEffect(() => {
    if (defaultMessage) setMessage(defaultMessage);
  }, [defaultMessage]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).';
    }
    if (!validateVietnamesePhone(phone)) {
      next.phone = 'Số điện thoại Việt Nam chưa hợp lệ (ví dụ: 09xx... hoặc +849xx...).';
    }
    if (email.trim() && !validateEmail(email)) {
      next.email = 'Địa chỉ email chưa đúng định dạng.';
    }
    if (!consentAccepted) {
      next.consentAccepted = 'Vui lòng đánh dấu đồng ý để HAKASI liên hệ phản hồi yêu cầu.';
    }
    return next;
  };

  const focusFirstError = (err: FormErrors) => {
    if (err.fullName) nameInputRef.current?.focus();
    else if (err.phone) phoneInputRef.current?.focus();
    else if (err.email) emailInputRef.current?.focus();
    else if (err.consentAccepted) consentInputRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (websiteTrap.trim().length > 0) return;

    const foundErrors = validate();
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      focusFirstError(foundErrors);
      trackEvent('quote_form_error', { source, field: Object.keys(foundErrors)[0] });
      return;
    }

    setErrors({});
    setSubmitting(true);

    const matchedProduct = products.find((p) => p.code === productCode);
    const resolvedProductName = matchedProduct?.name || defaultProductName || productCode;
    const reqType: 'consultation' | 'quote' = defaultType === 'quote' || productCode ? 'quote' : 'consultation';

    try {
      let code = '';
      let emailStatus = 'Email chưa được cấu hình (đã lưu dữ liệu)';

      const endpoint = reqType === 'quote' ? '/api/quote-requests' : '/api/consultations';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          type: reqType,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          productCode,
          productName: resolvedProductName,
          needGroup,
          budget,
          province: province.trim(),
          message: message.trim(),
          preferredContactTime,
          consentAccepted: true,
          source,
          websiteTrap: '',
        }),
      });

      if (resp.ok) {
        const json = (await resp.json()) as { code: string; emailStatus?: string };
        code = json.code;
        emailStatus = json.emailStatus || emailStatus;
      } else if (resp.status === 400) {
        const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Vui lòng kiểm tra lại thông tin đã nhập.');
      } else {
        code = generateRequestCode('HKS-REQ');
      }

      await saveConsultationToFirestore({
        code,
        type: reqType,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        productCode: productCode || undefined,
        productName: resolvedProductName || undefined,
        needGroup: needGroup || undefined,
        budget: budget || undefined,
        province: province.trim() || undefined,
        message: message.trim() || undefined,
        preferredContactTime: preferredContactTime || undefined,
        source,
        emailStatus,
        isDemo: false,
      });

      trackEvent('generate_lead', {
        lead_type: reqType,
        product_code: productCode || 'general',
        source,
      });

      setConfirmation({ code, emailStatus, type: reqType });
      idempotencyKeyRef.current = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      pushToast({
        title: 'Đã tiếp nhận yêu cầu',
        description: `Mã yêu cầu: ${code}`,
        tone: 'success',
      });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi 0335 768 888.';
      setErrors({ submit: msg });
      trackEvent('quote_form_error', { source, field: 'submit' });
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="bg-white border border-[#008F59]/40 rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#005B96] to-[#008F59] px-6 py-5 text-white">
          <p className="text-xs font-medium text-white/85">Xác nhận tiếp nhận</p>
          <h3 className="text-xl font-bold mt-0.5 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>Đã lưu {confirmation.type === 'quote' ? 'yêu cầu báo giá' : 'yêu cầu tư vấn'}</span>
          </h3>
        </div>
        <div className="p-6 space-y-4 text-sm text-[#172B3A]">
          <div className="p-4 rounded-xl bg-[#E7F5ED] border border-[#008F59]/30">
            <p className="text-xs text-[#385166]">Mã yêu cầu của quý khách</p>
            <p className="text-xl font-bold text-[#082B49] font-mono-tabular mt-0.5">{confirmation.code}</p>
            <p className="text-xs text-[#385166] mt-2">
              Trạng thái hồ sơ: <strong>Mới tiếp nhận</strong>
            </p>
            <p className="text-xs text-[#4B6478] mt-1">
              Trạng thái thông báo email ({BUSINESS_INFO.email}): <strong>{confirmation.emailStatus}</strong>
            </p>
          </div>
          <p className="text-xs text-[#4B6478] leading-relaxed">
            Dữ liệu đã được lưu an toàn trong hệ thống quản trị HAKASI. Nếu cần trao đổi ngay, quý khách vui lòng gọi trực tiếp hotline{' '}
            <a href={BUSINESS_INFO.telHref} className="font-bold text-[#005B96] hover:underline">
              {BUSINESS_INFO.hotlineDisplay}
            </a>
            .
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={BUSINESS_INFO.telHref}
              onClick={() => trackEvent('click_call', { source: 'quote_confirmation' })}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#082B49]"
            >
              <Phone className="w-4 h-4" />
              <span>Gọi {BUSINESS_INFO.hotlineDisplay}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setMessage('');
                if (onSuccessClose) onSuccessClose();
              }}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] hover:border-[#007BC4]"
            >
              {onSuccessClose ? 'Đóng cửa sổ' : 'Gửi thêm yêu cầu khác'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DCE8F0] rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(8,43,73,0.06)]">
      <div className="bg-gradient-to-r from-[#005B96] to-[#008F59] px-6 py-5 text-white">
        <p className="text-xs font-medium text-white/85">{BUSINESS_INFO.legalName}</p>
        <h3 className="text-lg sm:text-xl font-bold mt-0.5">
          {defaultType === 'quote' || productCode
            ? 'Đăng ký nhận báo giá & thông số xác nhận'
            : 'Đăng ký tư vấn chọn xe lăn điện HAKASI'}
        </h3>
        <p className="text-xs text-white/90 mt-1">
          Thông tin được tiếp nhận bảo mật — không cần cung cấp hồ sơ bệnh án trong biểu mẫu này.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className={`${compact ? 'p-5' : 'p-6 sm:p-7'} space-y-4 text-sm`}>
        {/* Honeypot anti-spam trap */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`trap-${source}`}>Không điền vào trường này</label>
          <input
            id={`trap-${source}`}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteTrap}
            onChange={(e) => setWebsiteTrap(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`qf-name-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Họ và tên <span className="text-[#DC2626]">*</span>
            </label>
            <input
              ref={nameInputRef}
              id={`qf-name-${source}`}
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              aria-invalid={Boolean(errors.fullName)}
              className={`w-full h-11 px-3.5 rounded-lg border text-sm ${
                errors.fullName ? 'border-[#DC2626] bg-[#FEF2F2]/40' : 'border-[#DCE8F0]'
              }`}
            />
            {errors.fullName && <p className="text-xs text-[#DC2626] mt-1">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor={`qf-phone-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Số điện thoại <span className="text-[#DC2626]">*</span>
            </label>
            <input
              ref={phoneInputRef}
              id={`qf-phone-${source}`}
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0335 768 888 hoặc +84..."
              aria-invalid={Boolean(errors.phone)}
              className={`w-full h-11 px-3.5 rounded-lg border text-sm font-mono-tabular ${
                errors.phone ? 'border-[#DC2626] bg-[#FEF2F2]/40' : 'border-[#DCE8F0]'
              }`}
            />
            {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`qf-email-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Email (không bắt buộc)
            </label>
            <input
              ref={emailInputRef}
              id={`qf-email-${source}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten@email.com"
              aria-invalid={Boolean(errors.email)}
              className={`w-full h-11 px-3.5 rounded-lg border text-sm ${
                errors.email ? 'border-[#DC2626] bg-[#FEF2F2]/40' : 'border-[#DCE8F0]'
              }`}
            />
            {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor={`qf-product-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Dòng xe quan tâm
            </label>
            <select
              id={`qf-product-${source}`}
              value={productCode}
              onChange={(e) => setProductCode(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white text-sm"
            >
              <option value="">Chưa xác định – Cần tư vấn thêm</option>
              {products.map((p) => (
                <option key={p.id} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor={`qf-need-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Nhóm nhu cầu
            </label>
            <select
              id={`qf-need-${source}`}
              value={needGroup}
              onChange={(e) => setNeedGroup(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white text-sm"
            >
              <option value="">Chọn nhu cầu</option>
              {NEED_GROUPS.map((n) => (
                <option key={n.slug} value={n.shortTitle}>
                  {n.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`qf-budget-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Ngân sách dự kiến
            </label>
            <select
              id={`qf-budget-${source}`}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white text-sm"
            >
              <option value="">Cần báo giá chi tiết</option>
              {PRICE_RANGES.map((r) => (
                <option key={r.id} value={r.label}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`qf-time-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
              Khung giờ liên hệ
            </label>
            <select
              id={`qf-time-${source}`}
              value={preferredContactTime}
              onChange={(e) => setPreferredContactTime(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white text-sm"
            >
              <option value="">Linh hoạt giờ hành chính</option>
              <option value="Buổi sáng (8:00 – 11:30)">Buổi sáng (8:00 – 11:30)</option>
              <option value="Buổi chiều (13:30 – 17:30)">Buổi chiều (13:30 – 17:30)</option>
              <option value="Buổi tối (18:00 – 20:30)">Buổi tối (18:00 – 20:30)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`qf-province-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
            Tỉnh / Thành phố nhận hàng dự kiến
          </label>
          <input
            id={`qf-province-${source}`}
            type="text"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            placeholder="Ví dụ: Hà Nội, TP. Hồ Chí Minh, Đà Nẵng..."
            className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] text-sm"
          />
        </div>

        <div>
          <label htmlFor={`qf-msg-${source}`} className="block text-xs font-semibold text-[#082B49] mb-1.5">
            Nội dung cần tư vấn (số đo cửa, nhu cầu gấp gọn...)
          </label>
          <textarea
            id={`qf-msg-${source}`}
            rows={compact ? 2 : 3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ví dụ: Cửa phòng rộng 72cm, muốn nhận thông số kích thước và báo giá mẫu HKS 06."
            className="w-full p-3.5 rounded-lg border border-[#DCE8F0] text-sm resize-y"
          />
        </div>

        <div>
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#385166] leading-relaxed">
            <input
              ref={consentInputRef}
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#005B96] shrink-0"
            />
            <span>
              Tôi đồng ý để {BUSINESS_INFO.legalName} lưu trữ và sử dụng thông tin liên hệ trên để phản hồi yêu cầu tư vấn / báo giá theo{' '}
              <Link to="/chinh-sach/quyen-rieng-tu" className="text-[#005B96] font-semibold hover:underline">
                Chính sách quyền riêng tư
              </Link>
              . <span className="text-[#DC2626]">*</span>
            </span>
          </label>
          {errors.consentAccepted && <p className="text-xs text-[#DC2626] mt-1">{errors.consentAccepted}</p>}
        </div>

        {errors.submit && (
          <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-xs text-[#991B1B]">
            {errors.submit}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 rounded-lg bg-[#F97316] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Đang gửi yêu cầu...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Gửi yêu cầu ngay</span>
              </>
            )}
          </button>

          <a
            href={BUSINESS_INFO.telHref}
            onClick={() => trackEvent('click_call', { source: 'quote_form' })}
            className="min-h-[48px] px-4 py-3 rounded-lg border border-[#DCE8F0] text-[#082B49] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:border-[#007BC4] hover:text-[#005B96] transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4 text-[#008F59]" aria-hidden="true" />
            <span>Hoặc gọi {BUSINESS_INFO.hotlineDisplay}</span>
          </a>
        </div>
      </form>
    </div>
  );
}
