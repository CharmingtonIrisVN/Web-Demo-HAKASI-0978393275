import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { CATEGORIES, HAKASI_PRODUCT_ASSETS, NEED_GROUPS } from '../data/catalog.ts';
import { SafeImage } from './SafeImage.tsx';

const TECH_FILTER_LINKS = [
  { label: 'Pin Lithium 24V (sạc 2–3 tiếng)', to: '/xe-lan-dien/pin-lithium' },
  { label: 'Ắc quy 24V (HKS 01 & HKS 03)', to: '/xe-lan-dien/ac-quy' },
  { label: 'Động cơ 700W (350W × 2)', to: '/xe-lan-dien/700w' },
  { label: 'Động cơ 500W (250W × 2)', to: '/xe-lan-dien/500w' },
  { label: 'Khung hợp kim nhôm (27 kg)', to: '/xe-lan-dien/khung-hop-kim-nhom' },
  { label: 'Khung thép Carbon', to: '/xe-lan-dien/khung-thep-carbon' },
  { label: 'Bánh sau 24 inch có vòng lăn tay', to: '/xe-lan-dien/banh-sau-24-inch' },
  { label: 'Bánh sau 22 inch', to: '/xe-lan-dien/banh-sau-22-inch' },
  { label: 'Bánh sau 12 inch nhỏ gọn', to: '/xe-lan-dien/banh-sau-12-inch' },
  { label: 'Tựa lưng cao có tựa đầu', to: '/xe-lan-dien/tua-lung-cao' },
];

const EXTRA_NEED_LINKS = [
  { label: 'Di chuyển trong nhà (ưu tiên 62–65 cm)', to: '/xe-lan-dien?environments=Trong%20nh%C3%A0' },
  { label: 'Di chuyển ngoài trời', to: '/xe-lan-dien?environments=Ngo%C3%A0i%20tr%E1%BB%9Di' },
  { label: 'Tay vịn tháo rời linh hoạt', to: '/xe-lan-dien?armrest=true' },
  { label: 'Chỗ để chân tháo rời', to: '/xe-lan-dien?footrest=true' },
  { label: 'Thiết kế gấp gọn', to: '/xe-lan-dien/gap-gon' },
];

export function MegaMenu() {
  const { products, openQuoteModal } = useApp();
  const { pathname } = useLocation();
  const [activeMenu, setActiveMenu] = useState<'products' | 'needs' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const officialModels = products.filter((p) => !p.isDemo);
  const productLineCategories = CATEGORIES.filter((c) =>
    ['xe-lan-dien', 'gap-gon', 'pin-lithium', 'ac-quy', 'banh-lon', 'da-nang', '700w', 'khung-hop-kim-nhom'].includes(
      c.slug,
    ),
  );

  useEffect(() => {
    setActiveMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setActiveMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenu(null);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const openMenu = (key: 'products' | 'needs') => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setActiveMenu(key);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setActiveMenu(null), 160);
  };

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1 py-2.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
      active
        ? 'border-[#073A9B] text-[#073A9B] font-semibold'
        : 'border-transparent text-[#142D49] hover:text-[#005BCB] hover:border-[#008CE5]/50'
    }`;

  return (
    <div ref={navRef} className="hidden lg:block border-t border-[#DDF3FF] bg-white relative">
      <nav aria-label="Điều hướng chính" className="hakasi-container flex items-center justify-between gap-3">
        <Link to="/" className={linkClass(pathname === '/')}>
          Trang chủ
        </Link>
        <Link to="/gioi-thieu" className={linkClass(pathname === '/gioi-thieu')}>
          Giới thiệu
        </Link>

        <div
          className="relative"
          onMouseEnter={() => openMenu('products')}
          onMouseLeave={scheduleClose}
        >
          <button
            type="button"
            aria-expanded={activeMenu === 'products'}
            aria-controls="mega-menu-products"
            onClick={() => setActiveMenu((prev) => (prev === 'products' ? null : 'products'))}
            className={linkClass(pathname.startsWith('/xe-lan-dien'))}
          >
            <span>Xe lăn điện</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'products' ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <Link
          to="/catalogue-xe-lan-dien-hakasi"
          className={linkClass(pathname === '/catalogue-xe-lan-dien-hakasi')}
        >
          Catalogue
        </Link>

        <div
          className="relative"
          onMouseEnter={() => openMenu('needs')}
          onMouseLeave={scheduleClose}
        >
          <button
            type="button"
            aria-expanded={activeMenu === 'needs'}
            aria-controls="mega-menu-needs"
            onClick={() => setActiveMenu((prev) => (prev === 'needs' ? null : 'needs'))}
            className={linkClass(pathname.startsWith('/giai-phap'))}
          >
            <span>Nhu cầu sử dụng</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'needs' ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <Link to="/so-sanh-xe-lan-dien" className={linkClass(pathname === '/so-sanh-xe-lan-dien')}>
          So sánh
        </Link>
        <Link to="/bang-gia-xe-lan-dien" className={linkClass(pathname === '/bang-gia-xe-lan-dien')}>
          Bảng giá
        </Link>
        <Link to="/kien-thuc" className={linkClass(pathname.startsWith('/kien-thuc'))}>
          Kiến thức
        </Link>
        <Link
          to="/bao-hanh-ky-thuat"
          className={linkClass(pathname.startsWith('/bao-hanh') || pathname.startsWith('/tra-cuu-bao-hanh'))}
        >
          Bảo hành &amp; kỹ thuật
        </Link>
        <Link to="/lien-he" className={linkClass(pathname === '/lien-he')}>
          Liên hệ
        </Link>
      </nav>

      {activeMenu === 'products' && (
        <div
          id="mega-menu-products"
          onMouseEnter={() => openMenu('products')}
          onMouseLeave={scheduleClose}
          className="animate-fade-slide absolute left-0 right-0 top-full bg-white border-t border-b border-[#DCE9F7] shadow-[0_18px_42px_rgba(7,58,155,0.13)] z-40"
        >
          <div className="hakasi-container py-7 grid grid-cols-12 gap-7">
            <div className="col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#073A9B] mb-3">Danh mục chính</h3>
              <ul className="space-y-2 text-sm">
                {productLineCategories.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      to={cat.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${cat.slug}`}
                      className="text-[#142D49] hover:text-[#005BCB] transition-colors block"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/catalogue-xe-lan-dien-hakasi"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#389500] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Xem &amp; tải 6 Catalogue kỹ thuật</span>
              </Link>
            </div>

            <div className="col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#073A9B] mb-3">Theo cấu hình &amp; bánh xe</h3>
              <ul className="space-y-1.5 text-[13.5px]">
                {TECH_FILTER_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-[#142D49] hover:text-[#005BCB] transition-colors block"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#073A9B] mb-3">6 dòng xe HAKASI</h3>
              <ul className="space-y-2.5">
                {officialModels.map((model) => (
                  <li key={model.id}>
                    <Link to={`/xe-lan-dien/${model.slug}`} className="flex items-center gap-3 group">
                      <SafeImage
                        src={model.gallery[0]?.thumbUrl || model.gallery[0]?.url || ''}
                        alt={model.name}
                        className="w-12 h-12 rounded-lg border border-[#DCE9F7] bg-white p-0.5 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#073A9B] group-hover:text-[#008CE5] transition-colors truncate">
                          HAKASI {model.code}
                        </p>
                        <p className="text-[11px] text-[#47607B] truncate font-mono-tabular">
                          {model.structured.totalPowerW}W · {model.structured.weightKg}kg · {model.structured.rearWheelInch}&quot;
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-3 bg-gradient-to-br from-[#F5F8FC] to-[#DDF3FF] border border-[#DCE9F7] rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="aspect-square max-h-44 mx-auto rounded-lg overflow-hidden bg-white p-2 mb-3 border border-[#DCE9F7]">
                  <SafeImage
                    src={HAKASI_PRODUCT_ASSETS['hakasi-hks-06'].product600}
                    alt={HAKASI_PRODUCT_ASSETS['hakasi-hks-06'].productAlt}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-sm font-bold text-[#073A9B] mb-1">Chưa rõ model phù hợp?</p>
                <p className="text-xs text-[#47607B] mb-3 leading-relaxed">
                  Đối chiếu cửa phòng, tải trọng, pin Lithium vs ắc quy và nhận báo giá trực tiếp từ HAKASI.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null);
                  openQuoteModal({ source: 'Mega Menu Xe lăn điện' });
                }}
                className="min-h-[40px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#073A9B] text-white text-xs font-semibold hover:bg-[#005BCB] transition-colors cursor-pointer"
              >
                <span>Nhận tư vấn chọn xe</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeMenu === 'needs' && (
        <div
          id="mega-menu-needs"
          onMouseEnter={() => openMenu('needs')}
          onMouseLeave={scheduleClose}
          className="animate-fade-slide absolute left-0 right-0 top-full bg-white border-t border-b border-[#DCE9F7] shadow-[0_18px_42px_rgba(7,58,155,0.13)] z-40"
        >
          <div className="hakasi-container py-6 grid grid-cols-3 gap-6">
            <div className="col-span-2 grid grid-cols-2 gap-4">
              {NEED_GROUPS.map((need) => (
                <Link
                  key={need.slug}
                  to={`/giai-phap/${need.slug}`}
                  className="p-3 rounded-lg hover:bg-[#F5F8FC] transition-colors group"
                >
                  <p className="text-sm font-semibold text-[#073A9B] group-hover:text-[#008CE5] mb-0.5">
                    {need.shortTitle}
                  </p>
                  <p className="text-xs text-[#47607B] line-clamp-2">{need.description}</p>
                </Link>
              ))}
            </div>
            <div className="border-l border-[#DDF3FF] pl-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#073A9B] mb-3">
                  Theo không gian &amp; tính năng
                </h3>
                <ul className="space-y-2 text-sm">
                  {EXTRA_NEED_LINKS.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className="text-[#142D49] hover:text-[#005BCB] transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/#mobility-finder"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#389500] hover:underline"
              >
                <span>Mở công cụ Smart Mobility Finder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
