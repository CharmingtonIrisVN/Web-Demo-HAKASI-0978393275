import { ClipboardCheck, Headphones, Shield, Truck, Wrench } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const TRUST_ITEMS = [
  {
    icon: Headphones,
    title: 'Tư vấn lựa chọn sản phẩm',
    desc: 'Hỗ trợ đối chiếu cửa, lối đi và nhu cầu sinh hoạt thực tế.',
    to: '/lien-he',
  },
  {
    icon: ClipboardCheck,
    title: 'Thông tin kỹ thuật minh bạch',
    desc: 'Phân biệt rõ dữ liệu đã xác nhận và mục chờ cập nhật.',
    to: '/so-sanh-xe-lan-dien',
  },
  {
    icon: Truck,
    title: 'Hỗ trợ giao hàng',
    desc: 'Thống nhất phương án giao nhận và cước phí trước khi đặt.',
    to: '/chinh-sach/giao-hang',
  },
  {
    icon: Shield,
    title: 'Chính sách bảo hành',
    desc: 'Tiếp nhận tra cứu mã bảo hành rõ ràng theo hồ sơ sản phẩm.',
    to: '/chinh-sach/bao-hanh',
  },
  {
    icon: Wrench,
    title: 'Hỗ trợ kỹ thuật',
    desc: 'Đặt lịch kiểm tra, bảo dưỡng và cảnh báo an toàn kịp thời.',
    to: '/bao-hanh-ky-thuat',
  },
];

export function TrustBar() {
  return (
    <section aria-label="Giá trị dịch vụ HAKASI" className="hakasi-container relative z-20 -mt-5 lg:-mt-7 mb-14">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {TRUST_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Link
                to={item.to}
                className="group h-full flex lg:flex-col items-start gap-3 p-4 rounded-xl bg-white border border-[#DCE8F0] hover:border-[#007BC4]/60 hover:-translate-y-[3px] hover:shadow-[0_8px_24px_rgba(8,43,73,0.08)] transition-all duration-200"
              >
                <span className="w-10 h-10 rounded-lg bg-[#EAF5FC] text-[#005B96] inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.08]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#082B49] group-hover:text-[#005B96] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#4B6478] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
