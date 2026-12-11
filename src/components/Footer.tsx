import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { BUSINESS_INFO, HAKASI_BRAND } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';
import { HakasiWave } from './HakasiWave.tsx';

export function Footer() {
  const { siteConfig, brandLogoThumbUrl } = useApp();
  const hasVerifiedAddress =
    Boolean(siteConfig.verifiedAddress.trim()) &&
    siteConfig.verifiedAddress.trim().toLowerCase() !== BUSINESS_INFO.defaultAddress.toLowerCase();

  return (
    <footer className="relative bg-gradient-to-b from-[#073A9B] to-[#0B2552] text-white mt-16 pb-20 lg:pb-0">
      <HakasiWave variant="top" />

      <div className="hakasi-container py-12 lg:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 group">
            <img
              src={brandLogoThumbUrl}
              alt={HAKASI_BRAND.logoAlt}
              width={64}
              height={64}
              loading="lazy"
              className="w-16 h-16 rounded-full bg-white p-0.5 object-contain shadow-md transition-transform duration-200 group-hover:scale-[1.04]"
            />
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#00B9E8] uppercase leading-tight">
                Smart Mobility
              </p>
              <p className="text-[11px] text-white/80 tracking-wide">&amp; Healthcare</p>
            </div>
          </Link>
          <p className="text-xs font-bold text-[#65C900] mt-4 tracking-wide">
            {BUSINESS_INFO.slogan}
          </p>
          <p className="text-xs text-[#DDF3FF] mt-1">{BUSINESS_INFO.supportingSlogan}</p>
          <p className="text-sm text-white/80 mt-3 leading-relaxed">
            Kinh doanh xe lăn điện, xe lăn y tế và thiết bị hỗ trợ di chuyển với hình ảnh và thông số Catalogue minh bạch.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white mb-4">6 dòng xe HAKASI</h2>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link to="/xe-lan-dien" className="hover:text-[#00B9E8] transition-colors">Tất cả xe lăn điện</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-06" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 06 (Khung nhôm)</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-03" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 03 (Tựa lưng cao)</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-02-plus" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 02 Plus (700W)</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-01-plus" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 01 Plus (Lithium)</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-02" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 02 (Bánh 24&quot;)</Link></li>
            <li><Link to="/xe-lan-dien/hakasi-hks-01" className="hover:text-[#00B9E8] transition-colors">HAKASI HKS 01 (Ắc quy 24V)</Link></li>
            <li className="pt-1">
              <Link to="/catalogue-xe-lan-dien-hakasi" className="text-[#DDF3FF] font-semibold hover:text-[#65C900] transition-colors">
                Catalogue kỹ thuật (6 mẫu)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white mb-4">Hỗ trợ khách hàng</h2>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><Link to="/chinh-sach/huong-dan-mua-hang" className="hover:text-[#00B9E8] transition-colors">Hướng dẫn mua hàng</Link></li>
            <li><Link to="/kien-thuc/danh-muc/huong-dan-su-dung" className="hover:text-[#00B9E8] transition-colors">Hướng dẫn sử dụng</Link></li>
            <li><Link to="/chinh-sach/bao-hanh" className="hover:text-[#00B9E8] transition-colors">Chính sách bảo hành</Link></li>
            <li><Link to="/chinh-sach/doi-tra" className="hover:text-[#00B9E8] transition-colors">Chính sách đổi trả</Link></li>
            <li><Link to="/chinh-sach/giao-hang" className="hover:text-[#00B9E8] transition-colors">Chính sách giao hàng</Link></li>
            <li><Link to="/tra-cuu-don-hang" className="hover:text-[#00B9E8] transition-colors">Tra cứu đơn hàng</Link></li>
            <li><Link to="/tra-cuu-bao-hanh" className="hover:text-[#00B9E8] transition-colors">Tra cứu bảo hành</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white mb-4">Kiến thức &amp; tra cứu</h2>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><Link to="/so-sanh-xe-lan-dien" className="hover:text-[#00B9E8] transition-colors">So sánh xe lăn điện</Link></li>
            <li><Link to="/bang-gia-xe-lan-dien" className="hover:text-[#00B9E8] transition-colors">Bảng giá tham khảo</Link></li>
            <li><Link to="/kien-thuc/danh-muc/tu-van-mua-xe-lan-dien" className="hover:text-[#00B9E8] transition-colors">Tư vấn chọn xe</Link></li>
            <li><Link to="/kien-thuc/danh-muc/cham-soc-nguoi-cao-tuoi" className="hover:text-[#00B9E8] transition-colors">Chăm sóc người cao tuổi</Link></li>
            <li><Link to="/kien-thuc/danh-muc/bao-hanh-va-bao-duong" className="hover:text-[#00B9E8] transition-colors">Bảo dưỡng &amp; sạc pin</Link></li>
            <li><Link to="/dang-ky-dai-ly" className="hover:text-[#00B9E8] transition-colors">Hợp tác đại lý</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white mb-4">Liên hệ</h2>
          <p className="text-sm font-semibold text-white mb-3">{BUSINESS_INFO.legalName}</p>
          <ul className="space-y-2.5 text-sm text-white/85">
            <li>
              <a
                href={BUSINESS_INFO.telHref}
                onClick={() => trackEvent('click_call', { location: 'footer' })}
                className="inline-flex items-start gap-2 hover:text-[#00B9E8] transition-colors"
              >
                <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[#65C900]" aria-hidden="true" />
                <span className="tabular-nums font-semibold">{BUSINESS_INFO.hotlineDisplay}</span>
              </a>
            </li>
            <li>
              <a
                href={BUSINESS_INFO.mailtoHref}
                onClick={() => trackEvent('click_email', { location: 'footer' })}
                className="inline-flex items-start gap-2 hover:text-[#00B9E8] transition-colors break-all"
              >
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#00B9E8]" aria-hidden="true" />
                <span>{BUSINESS_INFO.email}</span>
              </a>
            </li>
            <li className="inline-flex items-start gap-2 text-white/75">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#9BC4E2]" aria-hidden="true" />
              <span>Địa chỉ: {siteConfig.verifiedAddress || BUSINESS_INFO.defaultAddress}</span>
            </li>
          </ul>
          {siteConfig.taxCode && (
            <p className="text-xs text-white/75 mt-2 font-mono-tabular">MST: {siteConfig.taxCode}</p>
          )}
          {!hasVerifiedAddress && (
            <p className="text-xs text-white/60 mt-3 leading-relaxed">
              Bản đồ Google Maps sẽ chỉ được tích hợp sau khi doanh nghiệp xác nhận địa chỉ và tọa độ chính xác.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="hakasi-container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.legalName}. {BUSINESS_INFO.supportingMessage}.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/chinh-sach/quyen-rieng-tu" className="hover:text-white transition-colors">
              Quyền riêng tư
            </Link>
            <Link to="/chinh-sach/dieu-khoan" className="hover:text-white transition-colors">
              Điều khoản giao dịch
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors">
              Quản trị
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
