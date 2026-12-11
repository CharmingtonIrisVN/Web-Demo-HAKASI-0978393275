import { useState } from 'react';
import { ChevronRight, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';

const GUIDE_TOPICS = [
  { title: '1. Vì sao giá 6 dòng HAKASI đang hiển thị "Liên hệ báo giá"?', body: 'HAKASI không hiển thị giá 0 đồng hay giá ước tính chưa xác nhận. Ngay khi bảng giá chính thức từng phiên bản pin/ắc quy được phê duyệt, giá bán sẽ cập nhật đồng bộ trên toàn bộ website.' },
  { title: '2. Chất liệu khung ảnh hưởng ra sao đến chi phí?', body: 'Khung thép sơn tĩnh điện thường tiết kiệm hơn nhưng có khối lượng cao hơn; khung hợp kim nhôm nhẹ hơn, thuận lợi khi cần gấp gọn vận chuyển và có chi phí sản xuất cao hơn.' },
  { title: '3. So sánh chi phí giữa Pin Lithium và Ắc quy 24V', body: 'Phiên bản dùng pin Lithium (đặc biệt dung lượng 20Ah trở lên) thường có giá cao hơn phiên bản ắc quy chì-axit do ưu thế trọng lượng nhẹ và đặc tính kỹ thuật của cell pin.' },
  { title: '4. Cấu hình động cơ & hệ thống phanh', body: 'Số lượng động cơ, công suất định mức, loại bộ điều khiển Joystick và hệ thống phanh điện từ là các hạng mục kỹ thuật cần đối chiếu trực tiếp khi so sánh báo giá.' },
  { title: '5. Tiện ích bổ trợ đi kèm', body: 'Tay vịn tháo rời, chỗ để chân nâng/tháo rời, tựa lưng cao hoặc bánh sau đường kính lớn có thể tạo khác biệt đáng kể về mức giá giữa các phiên bản.' },
  { title: '6. Phụ kiện tiêu chuẩn trong bộ sản phẩm', body: 'Khi nhận báo giá, khách hàng nên xác nhận rõ đã bao gồm pin/ắc quy, bộ sạc tương thích, đệm ngồi, sách hướng dẫn và bộ dụng cụ cơ bản hay chưa.' },
  { title: '7. Chính sách bảo hành & hỗ trợ kỹ thuật', body: 'Luôn kiểm tra thời hạn và phạm vi bảo hành tách riêng cho khung xe, động cơ, bộ điều khiển và nguồn điện (pin/ắc quy) trên phiếu xác nhận.' },
  { title: '8. Vận chuyển & bàn giao theo khu vực', body: 'Cước phí giao hàng và hình thức thanh toán (COD, chuyển khoản, đặt cọc) sẽ được nhân viên HAKASI thông báo cụ thể trước khi quý khách xác nhận đơn.' },
];

export function PriceTable() {
  const { products, openQuoteModal } = useApp();
  const [includeDemo, setIncludeDemo] = useState(false);

  usePageSeo({
    title: 'Bảng giá xe lăn điện HAKASI – Minh bạch & Cập nhật',
    description:
      'Bảng giá tham khảo 6 dòng xe lăn điện HAKASI (HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02, HKS 01) và hướng dẫn các yếu tố cấu thành chi phí mua xe lăn điện.',
    canonicalPath: '/bang-gia-xe-lan-dien',
  });

  const rows = includeDemo ? products : products.filter((p) => !p.isDemo);

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] pb-16">
      <div className="bg-white border-b border-[#DCE8F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-3">
          <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
            <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#082B49] font-medium">Bảng giá xe lăn điện</span>
          </nav>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49]">
                BẢNG GIÁ XE LĂN ĐIỆN HAKASI
              </h1>
              <p className="text-sm text-[#4B6478] mt-1.5 max-w-2xl">
                Đối chiếu giá bán hiện hành và bấm trực tiếp vào từng dòng xe để xem bảng 33 thông số kỹ thuật. Hotline hỗ trợ nhanh: {BUSINESS_INFO.hotlineDisplay}.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B3A] bg-[#F5F8FA] border border-[#DCE8F0] rounded-lg px-3.5 py-2.5 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={includeDemo}
                onChange={(e) => setIncludeDemo(e.target.checked)}
                className="w-4 h-4 accent-[#005B96]"
              />
              <span>Hiển thị thêm 3 mẫu [DEMO] kiểm thử giá</span>
            </label>
          </div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-7 space-y-10">
        <div className="overflow-x-auto bg-white border border-[#DCE8F0] rounded-xl">
          <table className="w-full min-w-[720px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#005B96] text-white text-xs">
                <th scope="col" className="py-3.5 px-4 font-semibold">Dòng sản phẩm</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Mã</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Giá niêm yết</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Tình trạng</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Cập nhật</th>
                <th scope="col" className="py-3.5 px-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EFF5]">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F8FA]">
                  <th scope="row" className="py-3.5 px-4 font-bold text-[#082B49]">
                    <Link to={`/xe-lan-dien/${p.slug}`} className="hover:text-[#007BC4]">
                      {p.name}
                    </Link>
                  </th>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#385166]">{p.code}</td>
                  <td className="py-3.5 px-4 font-bold text-[#005B96] tabular-nums">
                    {formatVnd(p.promoPrice ?? p.price)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#4B6478]">{p.stockStatus}</td>
                  <td className="py-3.5 px-4 text-xs text-[#5E768A]">{p.priceUpdatedAt}</td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                    <Link
                      to={`/xe-lan-dien/${p.slug}`}
                      className="inline-flex items-center px-3 py-1.5 rounded-md border border-[#DCE8F0] text-xs font-semibold text-[#082B49] hover:border-[#007BC4]"
                    >
                      Chi tiết
                    </Link>
                    <button
                      type="button"
                      onClick={() => openQuoteModal({ productCode: p.code, productName: p.name, source: 'Trang bảng giá' })}
                      className="inline-flex items-center px-3 py-1.5 rounded-md bg-[#F97316] text-white text-xs font-semibold hover:bg-[#EA580C] cursor-pointer"
                    >
                      Nhận báo giá
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#082B49]">
              8 điểm cần biết khi đọc báo giá xe lăn điện
            </h2>
            <a
              href={BUSINESS_INFO.telHref}
              onClick={() => trackEvent('click_call', { source: 'price_table' })}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#082B49] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Hỏi giá nhanh {BUSINESS_INFO.hotlineDisplay}</span>
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUIDE_TOPICS.map((t) => (
              <div key={t.title} className="p-4 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] space-y-1.5">
                <h3 className="text-sm font-bold text-[#082B49]">{t.title}</h3>
                <p className="text-xs text-[#385166] leading-relaxed">{t.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
