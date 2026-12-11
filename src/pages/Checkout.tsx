import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd, validateEmail, validateVietnamesePhone } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { saveOrderAtomically } from '../services/firestoreService.ts';

export function Checkout() {
  const { cart, cartSubtotal, cartCount, clearCart, pushToast } = useApp();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('Nhân viên xác nhận đơn vị vận chuyển phù hợp');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Chuyển khoản' | 'Đặt cọc theo xác nhận'>('COD');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    orderCode: string;
    last4: string;
    totalAmount: number;
    paymentStatus: string;
    emailStatus: string;
    isDemo: boolean;
  } | null>(null);

  const idemRef = useRef(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    if (cart.length > 0) {
      trackEvent('begin_checkout', { item_count: cartCount, value: cartSubtotal });
    }
  }, [cart.length, cartCount, cartSubtotal]);

  usePageSeo({
    title: 'Xác nhận đặt hàng',
    description: 'Hoàn tất thông tin người nhận để HAKASI xác nhận đơn hàng và phương án giao nhận.',
    canonicalPath: '/thanh-toan',
    noIndex: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cart.length === 0) return;

    if (customerName.trim().length < 2) {
      setError('Vui lòng nhập họ tên người nhận (tối thiểu 2 ký tự).');
      return;
    }
    if (!validateVietnamesePhone(phone)) {
      setError('Số điện thoại Việt Nam chưa hợp lệ.');
      return;
    }
    if (email.trim() && !validateEmail(email)) {
      setError('Địa chỉ email chưa đúng định dạng.');
      return;
    }
    if (shippingAddress.trim().length < 5) {
      setError('Vui lòng nhập địa chỉ giao hàng cụ thể.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idemRef.current,
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          shippingAddress: shippingAddress.trim(),
          deliveryMethod,
          paymentMethod,
          note: note.trim(),
          items: cart.map((i) => ({
            productSlug: i.productSlug,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        orderCode?: string;
        paymentStatus?: 'Chưa thanh toán' | 'Chờ xác nhận';
        itemCount?: number;
        subtotal?: number;
        shippingFee?: number;
        totalAmount?: number;
        itemsSummary?: string;
        isDemo?: boolean;
        emailStatus?: string;
      };

      if (!resp.ok || !data.orderCode) {
        throw new Error(data.error || 'Không thể xác nhận giá đơn hàng từ máy chủ.');
      }

      const verifiedPaymentStatus = data.paymentStatus ?? 'Chờ xác nhận';
      const cleanDigits = phone.replace(/\D/g, '');
      const normalizedPhone = phone.trim();

      await saveOrderAtomically({
        orderCode: data.orderCode,
        customerName: customerName.trim(),
        phone: normalizedPhone,
        email: email.trim() || undefined,
        shippingAddress: shippingAddress.trim(),
        deliveryMethod,
        paymentMethod,
        paymentStatus: verifiedPaymentStatus,
        itemCount: data.itemCount ?? cartCount,
        subtotal: data.subtotal ?? cartSubtotal,
        shippingFee: data.shippingFee ?? 0,
        totalAmount: data.totalAmount ?? cartSubtotal,
        itemsSummary: data.itemsSummary ?? cart.map((i) => `${i.productName} × ${i.quantity}`).join('; '),
        note: note.trim() || undefined,
        emailStatus: data.emailStatus || 'Email chưa được cấu hình (đã lưu dữ liệu)',
        isDemo: Boolean(data.isDemo),
      });

      trackEvent('purchase', {
        transaction_id: data.orderCode,
        value: data.totalAmount ?? cartSubtotal,
        is_demo: Boolean(data.isDemo),
      });

      setReceipt({
        orderCode: data.orderCode,
        last4: cleanDigits.slice(-4),
        totalAmount: data.totalAmount ?? cartSubtotal,
        paymentStatus: verifiedPaymentStatus,
        emailStatus: data.emailStatus || 'Email chưa được cấu hình (đã lưu dữ liệu)',
        isDemo: Boolean(data.isDemo),
      });
      clearCart();
      pushToast({ title: 'Đã tạo đơn hàng thành công', description: data.orderCode, tone: 'success' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra khi đặt hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="bg-[#F5F8FA] min-h-[70vh] py-12">
        <div className="max-w-xl mx-auto px-4">
          <div className="bg-white border border-[#008F59]/40 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-[#005B96] to-[#008F59] p-6 text-white">
              <p className="text-xs text-white/85">
                {receipt.isDemo ? 'Xác nhận đơn hàng kiểm thử (DEMO)' : 'Xác nhận tiếp nhận đơn hàng'}
              </p>
              <h1 className="text-xl font-bold mt-1 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Chờ nhân viên xác nhận</span>
              </h1>
            </div>
            <div className="p-6 space-y-4 text-sm text-[#172B3A]">
              <dl className="p-4 rounded-xl bg-[#E7F5ED] border border-[#008F59]/30 space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#385166]">Mã đơn hàng</dt>
                  <dd className="font-bold text-base text-[#082B49] font-mono-tabular">{receipt.orderCode}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#385166]">4 số cuối điện thoại tra cứu</dt>
                  <dd className="font-bold text-[#082B49] font-mono-tabular">{receipt.last4}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#385166]">Tổng tạm tính (tính lại tại máy chủ)</dt>
                  <dd className="font-bold text-[#005B96] font-mono-tabular">{formatVnd(receipt.totalAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#385166]">Trạng thái thanh toán</dt>
                  <dd className="font-semibold text-[#082B49]">{receipt.paymentStatus}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#385166]">Email nội bộ</dt>
                  <dd className="text-right text-[#385166]">{receipt.emailStatus}</dd>
                </div>
              </dl>
              <p className="text-xs text-[#4B6478] leading-relaxed">
                Bạn có thể tra cứu trạng thái đơn (đã che một phần thông tin cá nhân) tại mục Tra cứu đơn hàng bằng mã đơn hàng và 4 số cuối số điện thoại.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/tra-cuu-don-hang"
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#082B49]"
                >
                  Tra cứu đơn hàng ngay
                </Link>
                <Link
                  to="/"
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center justify-center"
                >
                  Về trang chủ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-[#F5F8FA] min-h-[60vh] py-16 text-center px-4 space-y-4">
        <h1 className="text-xl font-bold text-[#082B49]">Chưa có sản phẩm nào để đặt hàng</h1>
        <Link to="/xe-lan-dien" className="inline-flex px-5 py-2.5 rounded-lg bg-[#005B96] text-white text-sm font-semibold">
          Quay lại danh mục
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mb-6">Thông tin đặt hàng</h1>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Họ tên người nhận *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                  Số điện thoại liên hệ *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx..."
                  className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0] font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label htmlFor="co-email" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                Email (không bắt buộc)
              </label>
              <input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
              />
            </div>

            <div>
              <label htmlFor="co-address" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                Địa chỉ giao hàng *
              </label>
              <input
                id="co-address"
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className="w-full h-11 px-3.5 rounded-lg border border-[#DCE8F0]"
              />
            </div>

            <div>
              <label htmlFor="co-delivery" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                Phương án giao nhận
              </label>
              <select
                id="co-delivery"
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-[#DCE8F0] bg-white"
              >
                <option value="Nhân viên xác nhận đơn vị vận chuyển phù hợp">
                  Nhân viên xác nhận đơn vị vận chuyển phù hợp
                </option>
                <option value="Chủ động trao đổi lịch bàn giao qua điện thoại">
                  Chủ động trao đổi lịch bàn giao qua điện thoại
                </option>
              </select>
            </div>

            <fieldset className="space-y-2 pt-2">
              <legend className="text-xs font-semibold text-[#082B49] mb-2">Hình thức thanh toán</legend>
              {(['COD', 'Chuyển khoản', 'Đặt cọc theo xác nhận'] as const).map((pm) => (
                <label
                  key={pm}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer text-xs font-medium ${
                    paymentMethod === pm ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49]' : 'border-[#DCE8F0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === pm}
                    onChange={() => setPaymentMethod(pm)}
                    className="accent-[#005B96]"
                  />
                  <span>{pm} (áp dụng sau khi nhân viên HAKASI xác nhận đơn)</span>
                </label>
              ))}
            </fieldset>

            <div>
              <label htmlFor="co-note" className="block text-xs font-semibold text-[#082B49] mb-1.5">
                Ghi chú giao hàng
              </label>
              <textarea
                id="co-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#DCE8F0]"
              />
            </div>

            {error && (
              <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-xs text-[#991B1B]">
                {error}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#082B49]">Đơn hàng ({cartCount} sản phẩm)</h2>
            <ul className="divide-y divide-[#EAF5FC] text-xs">
              {cart.map((i) => (
                <li key={`${i.productSlug}-${i.variantId}`} className="py-3 flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#082B49]">{i.productName}</p>
                    <p className="text-[#5E768A]">
                      {i.variantName} × {i.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#082B49] font-mono-tabular whitespace-nowrap">
                    {formatVnd(i.unitPrice * i.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-[#DCE8F0] pt-4 flex justify-between items-baseline">
              <span className="text-sm font-bold text-[#082B49]">Tổng tạm tính</span>
              <span className="text-xl font-bold text-[#005B96] font-mono-tabular">
                {formatVnd(cartSubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#4B6478] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#008F59] shrink-0 mt-0.5" />
              <span>
                Đơn giá và tổng tiền được kiểm tra và tính lại trực tiếp trên máy chủ. Trạng thái mặc định luôn là &ldquo;Chờ nhân viên xác nhận&rdquo;. Hotline: {BUSINESS_INFO.hotlineDisplay}.
              </span>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#F97316] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#EA580C] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xác nhận đơn hàng...</span>
                </>
              ) : (
                <span>Xác nhận gửi đơn hàng</span>
              )}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}
