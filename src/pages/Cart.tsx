import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { SafeImage } from '../components/SafeImage.tsx';

export function Cart() {
  const { cart, updateCartQty, removeFromCart, clearCart, cartSubtotal, cartCount } = useApp();

  usePageSeo({
    title: 'Giỏ hàng',
    description: 'Kiểm tra danh sách sản phẩm trong giỏ hàng trước khi xác nhận đặt hàng tại HAKASI.',
    canonicalPath: '/gio-hang',
    noIndex: true,
  });

  const hasDemoItems = cart.some((c) => c.isDemo);

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49]">
              Giỏ hàng ({cartCount})
            </h1>
            <p className="text-xs sm:text-sm text-[#4B6478] mt-1">
              Các dòng xe HAKASI chưa công bố giá bán được tiếp nhận qua biểu mẫu Nhận báo giá.
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
            >
              Xóa toàn bộ giỏ hàng
            </button>
          )}
        </div>

        {hasDemoItems && (
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 text-xs text-[#92400E]">
            <strong>Lưu ý Demo:</strong> Giỏ hàng đang chứa sản phẩm gắn nhãn [DEMO] phục vụ kiểm thử luồng đặt hàng trực tuyến. Không phát sinh thanh toán hay giao hàng thương mại thật.
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white border border-[#DCE8F0] rounded-2xl p-10 text-center space-y-4">
            <ShoppingCart className="w-10 h-10 text-[#94A3B8] mx-auto" />
            <h2 className="text-lg font-bold text-[#082B49]">Giỏ hàng của bạn đang trống</h2>
            <p className="text-sm text-[#4B6478] max-w-md mx-auto">
              Bạn có thể xem 6 dòng xe HAKASI chính thức để nhận báo giá hoặc chọn các mẫu [DEMO-M1/M2/M3] để kiểm thử quy trình giỏ hàng và đặt hàng.
            </p>
            <Link
              to="/xe-lan-dien"
              className="min-h-[46px] px-6 py-2.5 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#082B49]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Xem danh mục xe lăn điện</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-[#DCE8F0] rounded-2xl divide-y divide-[#EAF5FC]">
              {cart.map((item) => (
                <div key={`${item.productSlug}-${item.variantId}`} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <Link
                    to={`/xe-lan-dien/${item.productSlug}`}
                    className="w-24 h-20 rounded-lg overflow-hidden bg-[#F5F8FA] border border-[#DCE8F0] shrink-0"
                  >
                    <SafeImage src={item.image} alt={item.productName} className="w-full h-full object-contain bg-white p-1" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/xe-lan-dien/${item.productSlug}`}
                      className="text-sm font-bold text-[#082B49] hover:text-[#007BC4] block"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[#4B6478] mt-0.5">{item.variantName}</p>
                    <p className="text-sm font-bold text-[#005B96] mt-1 font-mono-tabular">
                      {formatVnd(item.unitPrice)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center border border-[#DCE8F0] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${item.productName}`}
                        onClick={() => updateCartQty(item.productSlug, item.variantId, item.quantity - 1)}
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F5F8FA]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-bold font-mono-tabular">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${item.productName}`}
                        onClick={() => updateCartQty(item.productSlug, item.variantId, item.quantity + 1)}
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F5F8FA]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label={`Xóa ${item.productName}`}
                      onClick={() => removeFromCart(item.productSlug, item.variantId)}
                      className="w-9 h-9 rounded-lg text-[#5E768A] hover:text-[#DC2626] hover:bg-[#FEF2F2] inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#082B49]">Tóm tắt đơn hàng</h2>
              <dl className="space-y-2.5 text-sm border-y border-[#EAF5FC] py-4">
                <div className="flex justify-between">
                  <dt className="text-[#4B6478]">Tạm tính ({cartCount} sản phẩm)</dt>
                  <dd className="font-bold text-[#082B49] font-mono-tabular">{formatVnd(cartSubtotal)}</dd>
                </div>
                <div className="flex justify-between text-xs">
                  <dt className="text-[#5E768A]">Phí vận chuyển</dt>
                  <dd className="text-[#385166] font-medium">Xác nhận theo địa chỉ</dd>
                </div>
              </dl>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-[#082B49]">Tổng tạm tính</span>
                <span className="text-xl font-bold text-[#005B96] font-mono-tabular">
                  {formatVnd(cartSubtotal)}
                </span>
              </div>
              <Link
                to="/thanh-toan"
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#F97316] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#EA580C]"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/xe-lan-dien"
                className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center justify-center hover:border-[#007BC4]"
              >
                Tiếp tục xem sản phẩm
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
