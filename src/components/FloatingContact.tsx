import { useEffect, useState } from 'react';
import {
  ArrowUp,
  ExternalLink,
  FileText,
  GitCompareArrows,
  MessageSquare,
  Phone,
  ShoppingCart,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { isSafeExternalUrl } from '../lib/searchAndFilter.ts';
import { SafeImage } from './SafeImage.tsx';

export function FloatingContact() {
  const {
    products,
    compareSlugs,
    removeCompare,
    clearCompare,
    openQuoteModal,
    setChatOpen,
    cartCount,
    siteConfig,
  } = useApp();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hasOfficialZalo = isSafeExternalUrl(siteConfig.officialZaloUrl);
  const comparedProducts = compareSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      {/* Desktop quiet side actions */}
      <div
        aria-label="Liên hệ nhanh"
        className="hidden md:flex flex-col gap-2 fixed right-5 bottom-20 z-30"
      >
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Lên đầu trang"
            title="Lên đầu trang"
            className="w-11 h-11 rounded-xl bg-white border border-[#DCE8F0] text-[#082B49] shadow-md hover:border-[#005B96] hover:text-[#005B96] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        <Link
          to="/so-sanh-xe-lan-dien"
          aria-label={`So sánh sản phẩm (${compareSlugs.length})`}
          title={`So sánh (${compareSlugs.length}/4)`}
          className="relative w-11 h-11 rounded-xl bg-white border border-[#DCE8F0] text-[#005B96] shadow-md hover:border-[#005B96] inline-flex items-center justify-center transition-colors"
        >
          <GitCompareArrows className="w-4 h-4" />
          {compareSlugs.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#008F59] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center">
              {compareSlugs.length}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => openQuoteModal({ source: 'Nút nổi nhận báo giá' })}
          aria-label="Mở biểu mẫu nhận báo giá"
          title="Nhận báo giá nhanh"
          className="w-11 h-11 rounded-xl bg-[#F97316] text-white shadow-md hover:bg-[#EA580C] inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4" />
        </button>

        {hasOfficialZalo && (
          <a
            href={siteConfig.officialZaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('click_zalo', { source: 'floating_button' })}
            aria-label="Liên hệ Zalo chính thức HAKASI (mở thẻ mới)"
            title="Zalo chính thức HAKASI"
            className="w-11 h-11 rounded-xl bg-[#007BC4] text-white shadow-md hover:bg-[#005B96] inline-flex items-center justify-center text-[10px] font-bold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}

        <a
          href={BUSINESS_INFO.telHref}
          onClick={() => trackEvent('click_call', { source: 'floating_button' })}
          aria-label={`Gọi hotline ${BUSINESS_INFO.hotlineDisplay}`}
          title={`Gọi ${BUSINESS_INFO.hotlineDisplay}`}
          className="w-11 h-11 rounded-xl bg-[#008F59] text-white shadow-md hover:bg-[#007246] inline-flex items-center justify-center transition-colors"
        >
          <Phone className="w-4 h-4" />
        </a>
      </div>

      {/* Conditional Floating Compare Tray */}
      {comparedProducts.length > 0 && (
        <div
          role="region"
          aria-label="Thanh so sánh sản phẩm đang chọn"
          className="fixed bottom-14 md:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-1rem)] max-w-[780px] bg-white border border-[#005B96]/35 rounded-xl shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 overflow-x-auto min-w-0">
            {comparedProducts.map((p) => (
              <div
                key={p.slug}
                className="flex items-center gap-2 bg-[#F5F8FA] border border-[#DCE8F0] rounded-lg pl-1.5 pr-2 py-1 shrink-0"
              >
                <SafeImage
                  src={p.gallery[0]?.url || ''}
                  alt={p.name}
                  className="w-8 h-8 rounded object-contain bg-white p-0.5"
                />
                <span className="text-xs font-semibold text-[#082B49] font-mono-tabular whitespace-nowrap">
                  {p.code}
                </span>
                <button
                  type="button"
                  onClick={() => removeCompare(p.slug)}
                  aria-label={`Bỏ ${p.name} khỏi so sánh`}
                  className="text-[#5E768A] hover:text-[#DC2626]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-[#5E768A] hover:text-[#082B49] whitespace-nowrap px-1.5"
            >
              Xóa
            </button>
            <Link
              to="/so-sanh-xe-lan-dien"
              className="h-9 px-3.5 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#082B49] whitespace-nowrap"
            >
              So sánh ngay ({comparedProducts.length})
            </Link>
          </div>
        </div>
      )}

      {/* Slim Mobile Bottom Action Bar (h-14, respects <=15% viewport height) */}
      <nav
        aria-label="Thanh thao tác nhanh di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-[#DCE8F0] grid grid-cols-4 shadow-[0_-4px_16px_rgba(8,43,73,0.08)]"
      >
        <a
          href={BUSINESS_INFO.telHref}
          onClick={() => trackEvent('click_call', { source: 'mobile_bottom_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#008F59]"
        >
          <Phone className="w-4 h-4" />
          <span>Gọi ngay</span>
        </a>
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#005B96]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Tư vấn</span>
        </button>
        <button
          type="button"
          onClick={() => openQuoteModal({ source: 'Thanh di động' })}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#F97316]"
        >
          <FileText className="w-4 h-4" />
          <span>Báo giá</span>
        </button>
        <Link
          to="/gio-hang"
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#082B49]"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Giỏ hàng</span>
          {cartCount > 0 && (
            <span className="absolute top-1.5 right-5 min-w-[16px] h-4 px-1 rounded-full bg-[#005B96] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>
      </nav>
    </>
  );
}
