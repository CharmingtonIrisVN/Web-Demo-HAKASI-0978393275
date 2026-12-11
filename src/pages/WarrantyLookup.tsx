import React, { useState } from 'react';
import { AlertCircle, ChevronRight, Loader2, Search, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { lookupOrderByCodeAndPhone, lookupWarrantyByCodeAndPhone } from '../services/firestoreService.ts';

interface WarrantyLookupProps {
  mode: 'warranty' | 'order';
}

export function WarrantyLookup({ mode }: WarrantyLookupProps) {
  const [code, setCode] = useState('');
  const [last4, setLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState<Awaited<ReturnType<typeof lookupOrderByCodeAndPhone>>>(null);
  const [warrantyResult, setWarrantyResult] = useState<Awaited<ReturnType<typeof lookupWarrantyByCodeAndPhone>>>(null);

  const isOrder = mode === 'order';

  usePageSeo({
    title: isOrder ? 'Tra cứu đơn hàng HAKASI' : 'Tra cứu bảo hành & Serial HAKASI',
    description: isOrder
      ? 'Tra cứu trạng thái đơn hàng bằng mã đơn và 4 số cuối số điện thoại (hiển thị che ký tự bảo vệ quyền riêng tư).'
      : 'Tra cứu thông tin bảo hành xe lăn điện HAKASI bằng mã bảo hành hoặc Serial kết hợp 4 số cuối điện thoại.',
    canonicalPath: isOrder ? '/tra-cuu-don-hang' : '/tra-cuu-bao-hanh',
  });

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrderResult(null);
    setWarrantyResult(null);

    const cleanCode = code.trim();
    const cleanLast4 = last4.replace(/\D/g, '');
    if (cleanCode.length < 3) {
      setError(isOrder ? 'Vui lòng nhập mã đơn hàng hợp lệ.' : 'Vui lòng nhập mã bảo hành hoặc số Serial.');
      return;
    }
    if (cleanLast4.length !== 4) {
      setError('Vui lòng nhập đúng 4 chữ số cuối của số điện thoại đăng ký.');
      return;
    }

    setLoading(true);
    try {
      if (isOrder) {
        const found = await lookupOrderByCodeAndPhone(cleanCode, cleanLast4);
        if (!found) {
          setError('Không tìm thấy đơn hàng khớp mã và 4 số cuối điện thoại. Vui lòng kiểm tra lại hoặc gọi 0335 768 888.');
        } else {
          setOrderResult(found);
        }
      } else {
        trackEvent('warranty_lookup');
        const fromFs = await lookupWarrantyByCodeAndPhone(cleanCode, cleanLast4);
        if (fromFs) {
          setWarrantyResult(fromFs);
        } else {
          const resp = await fetch('/api/warranty/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: cleanCode, last4Phone: cleanLast4 }),
          });
          const data = (await resp.json().catch(() => ({}))) as {
            record?: NonNullable<Awaited<ReturnType<typeof lookupWarrantyByCodeAndPhone>>>;
            error?: string;
          };
          if (resp.ok && data.record) {
            setWarrantyResult(data.record);
          } else {
            setError(
              data.error ||
                'Không tìm thấy bản ghi bảo hành khớp thông tin. Liên hệ 0335 768 888 để được kiểm tra thủ công.',
            );
          }
        }
      }
    } catch {
      setError('Không thể tra cứu lúc này. Vui lòng thử lại sau hoặc gọi hotline 0335 768 888.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
          <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#082B49] font-medium">
            {isOrder ? 'Tra cứu đơn hàng' : 'Tra cứu bảo hành'}
          </span>
        </nav>

        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
              Xác minh hai yếu tố bảo vệ quyền riêng tư
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
              {isOrder ? 'Tra cứu trạng thái đơn hàng' : 'Tra cứu bảo hành & Serial'}
            </h1>
            <p className="text-sm text-[#4B6478] mt-1.5">
              Kết quả chỉ trả về bản ghi khớp chính xác mã và 4 số cuối số điện thoại, đồng thời che bớt ký tự thông tin cá nhân.
            </p>
          </div>

          <form onSubmit={handleLookup} className="space-y-4">
            <div>
              <label htmlFor="lk-code" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                {isOrder ? 'Mã đơn hàng' : 'Mã bảo hành hoặc số Serial'}
              </label>
              <input
                id="lk-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={isOrder ? 'Ví dụ: HKS-ORD-2027-12345' : 'Ví dụ: BH-DEMO-2027-01 hoặc SN-DEMO-M1-0001'}
                className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular uppercase"
              />
            </div>

            <div>
              <label htmlFor="lk-last4" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                4 số cuối số điện thoại đăng ký
              </label>
              <input
                id="lk-last4"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Ví dụ: 1001"
                className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] text-sm font-mono-tabular tracking-widest"
              />
            </div>

            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-xs text-[#991B1B]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{loading ? 'Đang tra cứu...' : 'Tra cứu ngay'}</span>
            </button>
          </form>

          {!isOrder && (
            <div className="p-3.5 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] text-xs text-[#4B6478] space-y-1">
              <p className="font-semibold text-[#082B49]">Dữ liệu mẫu để kiểm thử nhanh:</p>
              <p className="font-mono-tabular">
                Mã: <button type="button" onClick={() => { setCode('BH-DEMO-2027-01'); setLast4('1001'); }} className="text-[#005B96] underline font-semibold">BH-DEMO-2027-01</button> / 4 số cuối: <strong>1001</strong> (hoặc BH-DEMO-2027-02 / 1002 … BH-DEMO-2027-05 / 1005).
              </p>
            </div>
          )}

          {orderResult && (
            <div className="p-5 rounded-xl bg-[#E7F5ED] border border-[#008F59]/35 space-y-3 text-xs">
              <p className="font-bold text-sm text-[#082B49] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#008F59]" />
                <span>Đơn hàng {orderResult.orderCode} {orderResult.isDemo ? '(DEMO)' : ''}</span>
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <dt className="text-[#4B6478]">Người nhận (che bớt)</dt>
                  <dd className="font-semibold text-[#082B49]">{orderResult.maskedName}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Điện thoại (che bớt)</dt>
                  <dd className="font-semibold text-[#082B49] font-mono-tabular">{orderResult.maskedPhone}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Trạng thái đơn</dt>
                  <dd className="font-bold text-[#008F59]">{orderResult.status}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Thanh toán</dt>
                  <dd className="font-semibold text-[#082B49]">{orderResult.paymentStatus}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#4B6478]">Sản phẩm</dt>
                  <dd className="font-medium text-[#082B49]">{orderResult.itemsSummary}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Tổng tạm tính</dt>
                  <dd className="font-bold text-[#005B96] font-mono-tabular">{formatVnd(orderResult.totalAmount)}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Cập nhật</dt>
                  <dd className="text-[#385166]">{orderResult.updatedAtLabel}</dd>
                </div>
              </dl>
            </div>
          )}

          {warrantyResult && (
            <div className="p-5 rounded-xl bg-[#E7F5ED] border border-[#008F59]/35 space-y-3 text-xs">
              <p className="font-bold text-sm text-[#082B49] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#008F59]" />
                <span>Hồ sơ {warrantyResult.warrantyCode}</span>
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <dt className="text-[#4B6478]">Dòng sản phẩm</dt>
                  <dd className="font-semibold text-[#082B49]">{warrantyResult.modelName}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Trạng thái</dt>
                  <dd className="font-bold text-[#008F59]">{warrantyResult.status}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Số Serial (che bớt)</dt>
                  <dd className="font-mono-tabular font-semibold text-[#082B49]">{warrantyResult.maskedSerial}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Khách hàng (che bớt)</dt>
                  <dd className="font-semibold text-[#082B49]">{warrantyResult.maskedName || '***'}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Ngày mua</dt>
                  <dd className="text-[#082B49]">{warrantyResult.purchaseDate}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6478]">Hạn bảo hành</dt>
                  <dd className="text-[#082B49]">{warrantyResult.warrantyExpiry}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#4B6478]">Phạm vi / ghi chú</dt>
                  <dd className="text-[#172B3A] leading-relaxed">{warrantyResult.scope}</dd>
                </div>
              </dl>
            </div>
          )}

          <p className="text-xs text-[#4B6478] flex items-start gap-2 pt-2 border-t border-[#EAF5FC]">
            <AlertCircle className="w-4 h-4 text-[#005B96] shrink-0 mt-0.5" />
            <span>
              {isOrder
                ? `Mọi thắc mắc về giao nhận vui lòng liên hệ hotline ${BUSINESS_INFO.hotlineDisplay}.`
                : 'Lưu ý: Việc trùng khớp mã Serial hoặc mã bảo hành trong hệ thống chỉ phản ánh bản ghi lưu trữ, tự nó không thay thế giấy tờ chứng nhận chính hãng hay kiểm định kỹ thuật toàn diện.'}
            </span>
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 text-xs font-semibold text-[#005B96]">
          <Link to={isOrder ? '/tra-cuu-bao-hanh' : '/tra-cuu-don-hang'} className="hover:underline">
            {isOrder ? 'Chuyển sang tra cứu bảo hành →' : 'Chuyển sang tra cứu đơn hàng →'}
          </Link>
          <span className="text-[#DCE8F0]">|</span>
          <Link to="/bao-hanh-ky-thuat" className="hover:underline">
            Đặt lịch bảo dưỡng &amp; kỹ thuật →
          </Link>
        </div>
      </div>
    </div>
  );
}
