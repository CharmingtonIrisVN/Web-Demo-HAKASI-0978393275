import React, { useState } from 'react';
import { Building2, CheckCircle2, ChevronRight, Loader2, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { generateRequestCode, validateEmail, validateVietnamesePhone } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { saveDealerRequestToFirestore } from '../services/firestoreService.ts';

export function DealerRegistration() {
  const { pushToast } = useApp();
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('');
  const [productInterest, setProductInterest] = useState('HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus');
  const [orderVolume, setOrderVolume] = useState('');
  const [proposal, setProposal] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ code: string; emailStatus: string } | null>(null);

  usePageSeo({
    title: 'Đăng ký hợp tác đại lý & phân phối HAKASI',
    description:
      'Gửi đề xuất hợp tác đại lý, cửa hàng thiết bị y tế phân phối xe lăn điện HAKASI trên toàn quốc.',
    canonicalPath: '/dang-ky-dai-ly',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (businessName.trim().length < 2) {
      setError('Vui lòng nhập tên cửa hàng hoặc doanh nghiệp.');
      return;
    }
    if (contactName.trim().length < 2) {
      setError('Vui lòng nhập tên người đại diện liên hệ.');
      return;
    }
    if (!validateVietnamesePhone(phone)) {
      setError('Số điện thoại chưa hợp lệ.');
      return;
    }
    if (email.trim() && !validateEmail(email)) {
      setError('Địa chỉ email chưa đúng định dạng.');
      return;
    }
    if (region.trim().length < 2) {
      setError('Vui lòng nhập khu vực kinh doanh dự kiến.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      let code = generateRequestCode('HKS-DLR');
      let emailStatus = 'Email chưa được cấu hình (đã lưu dữ liệu)';

      const resp = await fetch('/api/dealer-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          contactName: contactName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          region: region.trim(),
          productInterest: productInterest.trim(),
          orderVolume: orderVolume.trim(),
          proposal: proposal.trim(),
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { code: string; emailStatus?: string };
        code = data.code;
        emailStatus = data.emailStatus || emailStatus;
      }

      await saveDealerRequestToFirestore({
        code,
        businessName: businessName.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        region: region.trim(),
        productInterest: productInterest.trim() || undefined,
        orderVolume: orderVolume.trim() || undefined,
        proposal: proposal.trim() || undefined,
        emailStatus,
        isDemo: false,
      });

      trackEvent('dealer_request', { region: region.trim() });
      setDone({ code, emailStatus });
      pushToast({ title: 'Đã tiếp nhận hồ sơ đại lý', description: code, tone: 'success' });
    } catch {
      setError('Không thể gửi hồ sơ lúc này. Vui lòng gọi 0335 768 888.');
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
          <span className="text-[#082B49] font-medium">Đăng ký đại lý</span>
        </nav>

        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4] inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>Dealer &amp; Distribution Center</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
              Đăng ký hợp tác đại lý HAKASI
            </h1>
            <p className="text-sm text-[#4B6478] mt-1.5 leading-relaxed">
              {BUSINESS_INFO.legalName} tiếp nhận đề xuất hợp tác từ cửa hàng thiết bị y tế và đối tác phân phối. Chính sách chiết khấu, mức nhập tối thiểu và tài liệu sản phẩm được trao đổi trực tiếp theo thỏa thuận hiện hành.
            </p>
          </div>

          {done ? (
            <div className="p-6 rounded-xl bg-[#E7F5ED] border border-[#008F59]/40 space-y-3 text-sm">
              <p className="font-bold text-lg text-[#082B49] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#008F59]" />
                <span>Đã tiếp nhận đề xuất: <span className="font-mono-tabular">{done.code}</span></span>
              </p>
              <p className="text-xs text-[#385166]">
                Trạng thái: <strong>Mới tiếp nhận</strong> · Email nội bộ: {done.emailStatus}
              </p>
              <button
                type="button"
                onClick={() => setDone(null)}
                className="px-4 py-2 rounded-lg border border-[#DCE8F0] bg-white text-xs font-semibold text-[#082B49]"
              >
                Gửi đề xuất khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dl-biz" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Tên cửa hàng / doanh nghiệp *
                  </label>
                  <input
                    id="dl-biz"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
                <div>
                  <label htmlFor="dl-contact" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Người liên hệ *
                  </label>
                  <input
                    id="dl-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dl-phone" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Số điện thoại *
                  </label>
                  <input
                    id="dl-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="dl-email" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Email
                  </label>
                  <input
                    id="dl-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dl-region" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Khu vực / Tỉnh thành kinh doanh *
                  </label>
                  <input
                    id="dl-region"
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
                <div>
                  <label htmlFor="dl-vol" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                    Quy mô dự kiến (không bắt buộc)
                  </label>
                  <input
                    id="dl-vol"
                    type="text"
                    value={orderVolume}
                    onChange={(e) => setOrderVolume(e.target.value)}
                    placeholder="Ví dụ: Trưng bày mẫu / Trao đổi trực tiếp"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dl-prod" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Dòng sản phẩm quan tâm
                </label>
                <input
                  id="dl-prod"
                  type="text"
                  value={productInterest}
                  onChange={(e) => setProductInterest(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                />
              </div>

              <div>
                <label htmlFor="dl-prop" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Nội dung đề xuất hợp tác
                </label>
                <textarea
                  id="dl-prop"
                  rows={3}
                  value={proposal}
                  onChange={(e) => setProposal(e.target.value)}
                  className="w-full p-3.5 rounded-lg border border-[#DCE8F0]"
                />
              </div>

              {error && (
                <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-xs text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[48px] px-6 py-3 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Gửi đăng ký đại lý</span>
                </button>
                <a
                  href={BUSINESS_INFO.telHref}
                  className="min-h-[48px] px-5 py-3 rounded-lg border border-[#DCE8F0] text-sm font-semibold text-[#082B49] inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#008F59]" />
                  <span>{BUSINESS_INFO.hotlineDisplay}</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
