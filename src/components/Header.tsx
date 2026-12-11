import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Heart,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { BUSINESS_INFO, CATEGORIES, HAKASI_BRAND, NEED_GROUPS } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';
import { MegaMenu } from './MegaMenu.tsx';
import { SafeImage } from './SafeImage.tsx';
import { SmartSearch } from './SmartSearch.tsx';
import { TopBar } from './TopBar.tsx';

export function Header() {
  const {
    compareSlugs,
    favoriteIds,
    cartCount,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    brandLogoThumbUrl,
  } = useApp();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'root' | 'products' | 'needs'>('root');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMobileSubmenu('root');
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const officialModels = products.filter((p) => !p.isDemo);
  const primaryCategories = CATEGORIES.slice(0, 9);

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Chuyển tới nội dung chính
      </a>
      <TopBar />
      <header
        className={`sticky top-0 z-40 bg-white border-b border-[#DCE9F7] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_8px_24px_rgba(7,58,155,0.09)]' : ''
        }`}
      >
        <div
          className={`hakasi-container flex items-center justify-between gap-3 sm:gap-5 lg:gap-8 transition-[height] duration-200 ${
            scrolled ? 'h-[66px] lg:h-[70px]' : 'h-[72px] lg:h-[92px]'
          }`}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#073A9B] hover:bg-[#F5F8FC]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              aria-label="HAKASI – Trang chủ Smart Mobility & Healthcare"
              className="group inline-flex items-center gap-2.5 sm:gap-3 shrink-0 animate-logo-in"
            >
              <img
                src={brandLogoThumbUrl}
                alt={HAKASI_BRAND.logoAlt}
                width={78}
                height={79}
                loading="eager"
                fetchPriority="high"
                className={`w-auto object-contain transition-all duration-200 group-hover:scale-[1.03] ${
                  scrolled ? 'h-12 lg:h-[56px]' : 'h-[52px] lg:h-[78px]'
                }`}
              />
              <span className="hidden sm:flex flex-col leading-tight">
                <span className="text-[11px] font-bold tracking-[0.08em] text-[#073A9B] uppercase whitespace-nowrap">
                  {BUSINESS_INFO.tagline}
                </span>
                <span className="text-[11px] text-[#389500] font-medium whitespace-nowrap mt-0.5 hidden xl:block">
                  Thiết bị y tế chính hãng
                </span>
              </span>
            </Link>
          </div>

          <SmartSearch className="hidden md:block flex-1 max-w-xl" />

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href={BUSINESS_INFO.telHref}
              onClick={() => trackEvent('click_call', { location: 'header' })}
              className="hidden xl:inline-flex items-center gap-2 px-3 py-2 rounded-lg text-[#073A9B] hover:bg-[#DDF3FF]/60 hover:text-[#005BCB] transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-[#389500]" aria-hidden="true" />
              <span className="text-sm font-bold tabular-nums">{BUSINESS_INFO.hotlineDisplay}</span>
            </a>

            <Link
              to="/so-sanh-xe-lan-dien"
              aria-label={`So sánh sản phẩm (${compareSlugs.length} mẫu)`}
              title="So sánh sản phẩm"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#142D49] hover:bg-[#F5F8FC] hover:text-[#005BCB] transition-colors"
            >
              <GitCompareArrows className="w-5 h-5" />
              {compareSlugs.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#008CE5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {compareSlugs.length}
                </span>
              )}
            </Link>

            <Link
              to="/yeu-thich"
              aria-label={`Sản phẩm yêu thích (${favoriteIds.length})`}
              title="Sản phẩm yêu thích"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#142D49] hover:bg-[#F5F8FC] hover:text-[#005BCB] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {favoriteIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#389500] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favoriteIds.length}
                </span>
              )}
            </Link>

            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                aria-label="Tài khoản và quản trị"
                aria-expanded={accountMenuOpen}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#142D49] hover:bg-[#F5F8FC] hover:text-[#005BCB] transition-colors"
              >
                <User className="w-5 h-5" />
              </button>
              {accountMenuOpen && (
                <div className="animate-fade-slide absolute right-0 top-full mt-2 w-60 bg-white border border-[#DCE9F7] rounded-xl shadow-[0_18px_40px_rgba(7,58,155,0.12)] p-3 z-50">
                  {user ? (
                    <div className="space-y-2">
                      <div className="pb-2 border-b border-[#DDF3FF]">
                        <p className="text-sm font-semibold text-[#073A9B] truncate">
                          {user.displayName || 'Tài khoản Google'}
                        </p>
                        <p className="text-xs text-[#47607B] truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg text-[#005BCB] font-medium hover:bg-[#DDF3FF]/50"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isAdmin ? 'Quản trị HAKASI (/admin)' : 'Cổng quản trị (/admin)'}</span>
                      </Link>
                      <Link
                        to="/tra-cuu-don-hang"
                        className="block px-2.5 py-2 text-sm rounded-lg text-[#142D49] hover:bg-[#F5F8FC]"
                      >
                        Tra cứu đơn hàng
                      </Link>
                      <Link
                        to="/yeu-thich"
                        className="block px-2.5 py-2 text-sm rounded-lg text-[#142D49] hover:bg-[#F5F8FC]"
                      >
                        Đã lưu ({favoriteIds.length})
                      </Link>
                      <button
                        type="button"
                        onClick={signOutUser}
                        className="w-full flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg text-[#C62828] hover:bg-[#FDECEC]"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-[#47607B] px-1">
                        Đăng nhập Google để đồng bộ danh sách yêu thích hoặc truy cập khu vực quản trị.
                      </p>
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#073A9B] text-white text-xs font-semibold hover:bg-[#005BCB] transition-colors"
                      >
                        Đăng nhập với Google
                      </button>
                      <Link
                        to="/admin"
                        className="block text-center text-xs font-medium text-[#005BCB] hover:underline py-1"
                      >
                        Đi tới trang quản trị /admin
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/gio-hang"
              aria-label={`Giỏ hàng (${cartCount} sản phẩm)`}
              title="Giỏ hàng"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#142D49] hover:bg-[#F5F8FC] hover:text-[#005BCB] transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <MegaMenu />
      </header>

      {/* Mobile slide-in navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Menu di động">
          <div
            className="fixed inset-0 bg-[#142D49]/55"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[86%] max-w-sm bg-white h-full flex flex-col shadow-2xl z-10 overflow-hidden">
            <div className="h-16 px-4 border-b border-[#DCE9F7] flex items-center justify-between">
              {mobileSubmenu === 'root' ? (
                <Link to="/" className="inline-flex items-center gap-2">
                  <img
                    src={brandLogoThumbUrl}
                    alt={HAKASI_BRAND.logoAlt}
                    width={44}
                    height={45}
                    className="h-11 w-auto object-contain"
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#073A9B]">
                    Smart Mobility
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setMobileSubmenu('root')}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#005BCB]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Quay lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#142D49] hover:bg-[#F5F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#DDF3FF]">
              <SmartSearch onNavigate={() => setMobileOpen(false)} />
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {mobileSubmenu === 'root' && (
                <ul className="space-y-1 text-sm font-medium text-[#142D49]">
                  <li>
                    <Link to="/" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Trang chủ
                    </Link>
                  </li>
                  <li>
                    <Link to="/gioi-thieu" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Giới thiệu HAKASI
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setMobileSubmenu('products')}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-lg hover:bg-[#F5F8FC]"
                    >
                      <span>Xe lăn điện (6 dòng)</span>
                      <ChevronRight className="w-4 h-4 text-[#47607B]" />
                    </button>
                  </li>
                  <li>
                    <Link
                      to="/catalogue-xe-lan-dien-hakasi"
                      className="flex items-center gap-2 px-3 py-3 rounded-lg font-semibold text-[#073A9B] bg-[#DDF3FF]/45 hover:bg-[#DDF3FF]/75"
                    >
                      <BookOpen className="w-4 h-4 text-[#008CE5]" aria-hidden="true" />
                      <span>Catalogue kỹ thuật</span>
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setMobileSubmenu('needs')}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-lg hover:bg-[#F5F8FC]"
                    >
                      <span>Nhu cầu sử dụng</span>
                      <ChevronRight className="w-4 h-4 text-[#47607B]" />
                    </button>
                  </li>
                  <li>
                    <Link to="/so-sanh-xe-lan-dien" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      So sánh sản phẩm ({compareSlugs.length})
                    </Link>
                  </li>
                  <li>
                    <Link to="/bang-gia-xe-lan-dien" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Bảng giá
                    </Link>
                  </li>
                  <li>
                    <Link to="/kien-thuc" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Kiến thức &amp; hướng dẫn
                    </Link>
                  </li>
                  <li>
                    <Link to="/bao-hanh-ky-thuat" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Bảo hành &amp; kỹ thuật
                    </Link>
                  </li>
                  <li>
                    <Link to="/tra-cuu-don-hang" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Tra cứu đơn hàng
                    </Link>
                  </li>
                  <li>
                    <Link to="/tra-cuu-bao-hanh" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Tra cứu bảo hành
                    </Link>
                  </li>
                  <li>
                    <Link to="/dang-ky-dai-ly" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Đăng ký đại lý
                    </Link>
                  </li>
                  <li>
                    <Link to="/lien-he" className="block px-3 py-3 rounded-lg hover:bg-[#F5F8FC]">
                      Liên hệ
                    </Link>
                  </li>
                  <li className="pt-2 border-t border-[#DDF3FF]">
                    <Link to="/admin" className="block px-3 py-3 rounded-lg text-[#005BCB] hover:bg-[#DDF3FF]/45">
                      Quản trị website (/admin)
                    </Link>
                  </li>
                </ul>
              )}

              {mobileSubmenu === 'products' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#073A9B] px-3 mb-2">6 dòng xe HAKASI chính thức</p>
                    <ul className="space-y-1.5 text-sm">
                      {officialModels.map((m) => (
                        <li key={m.id}>
                          <Link
                            to={`/xe-lan-dien/${m.slug}`}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg font-semibold text-[#142D49] hover:bg-[#F5F8FC]"
                          >
                            <SafeImage
                              src={m.gallery[0]?.thumbUrl || m.gallery[0]?.url || ''}
                              alt={m.name}
                              className="w-11 h-11 rounded-md border border-[#DCE9F7] bg-white p-0.5 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="block truncate text-[#073A9B]">{m.name}</span>
                              <span className="block text-[11px] font-normal text-[#47607B] truncate">
                                {m.structured.totalPowerW}W · {m.structured.weightKg} kg · Bánh sau {m.structured.rearWheelInch}&quot;
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#073A9B] px-3 mb-2">Danh mục</p>
                    <ul className="space-y-1 text-sm">
                      {primaryCategories.map((c) => (
                        <li key={c.slug}>
                          <Link
                            to={c.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${c.slug}`}
                            className="block px-3 py-2 rounded-lg text-[#142D49] hover:bg-[#F5F8FC]"
                          >
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {mobileSubmenu === 'needs' && (
                <ul className="space-y-1 text-sm">
                  {NEED_GROUPS.map((n) => (
                    <li key={n.slug}>
                      <Link
                        to={`/giai-phap/${n.slug}`}
                        className="block px-3 py-3 rounded-lg font-medium text-[#142D49] hover:bg-[#F5F8FC]"
                      >
                        {n.shortTitle}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-4 border-t border-[#DCE9F7] bg-[#F5F8FC]">
              <a
                href={BUSINESS_INFO.telHref}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#389500] text-white text-sm font-semibold hover:bg-[#2E7A00] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Gọi ngay {BUSINESS_INFO.hotlineDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
