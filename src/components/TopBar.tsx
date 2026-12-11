import { BookOpen, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';

export function TopBar() {
  return (
    <div className="bg-[#073A9B] text-white text-xs hidden lg:block">
      <div className="hakasi-container h-9 flex items-center justify-between gap-6">
        <span className="font-medium tracking-wide text-white/95 whitespace-nowrap shrink-0">
          {BUSINESS_INFO.legalName}
        </span>

        <nav aria-label="Liên kết tiện ích" className="flex items-center gap-5 text-white/90">
          <a
            href={BUSINESS_INFO.telHref}
            onClick={() => trackEvent('click_call', { location: 'top_bar' })}
            className="group relative inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#00B9E8] transition-colors whitespace-nowrap shrink-0"
            aria-label={`Gọi tư vấn HAKASI qua số ${BUSINESS_INFO.hotlineDisplay}`}
          >
            <Phone
              className="w-3.5 h-3.5 text-[#65C900] transition-transform duration-200 group-hover:rotate-[8deg]"
              aria-hidden="true"
            />
            <span className="tabular-nums">{BUSINESS_INFO.hotlineDisplay}</span>
          </a>

          <a
            href={BUSINESS_INFO.mailtoHref}
            onClick={() => trackEvent('click_email', { location: 'top_bar' })}
            className="inline-flex items-center gap-1.5 hover:text-[#00B9E8] transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{BUSINESS_INFO.email}</span>
          </a>

          <Link
            to="/catalogue-xe-lan-dien-hakasi"
            className="inline-flex items-center gap-1.5 hover:text-[#00B9E8] transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Catalogue 6 dòng xe</span>
          </Link>
          <Link
            to="/tra-cuu-don-hang"
            className="hover:text-[#00B9E8] transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu đơn hàng
          </Link>
          <Link
            to="/dang-ky-dai-ly"
            className="hover:text-[#00B9E8] transition-colors whitespace-nowrap shrink-0"
          >
            Hợp tác đại lý
          </Link>
        </nav>
      </div>
    </div>
  );
}
