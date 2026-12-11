import { Eye, GitCompareArrows, Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import type { Product } from '../types/hakasi.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProductCardProps {
  product: Product;
  listName?: string;
}

export function ProductCard({ product, listName = 'catalog' }: ProductCardProps) {
  const {
    compareSlugs,
    toggleCompare,
    favoriteIds,
    toggleFavorite,
    openQuoteModal,
    setQuickViewProduct,
    addToCart,
    brandLogoThumbUrl,
  } = useApp();

  const inCompare = compareSlugs.includes(product.slug);
  const isFav = favoriteIds.includes(product.id);
  const primaryImg = product.gallery[0];
  const detailUrl = `/xe-lan-dien/${product.slug}`;

  return (
    <article className="group flex flex-col h-full bg-white border border-[#DCE9F7] rounded-2xl overflow-hidden hover:-translate-y-1.5 hover:shadow-[0_16px_34px_rgba(7,58,155,0.11)] hover:border-[#008CE5]/70 transition-all duration-300">
      <div className="relative aspect-square bg-white border-b border-[#EEF4FB] overflow-hidden p-5 sm:p-6">
        <Link
          to={detailUrl}
          onClick={() => trackEvent('select_item', { product_code: product.code, item_list_name: listName })}
          className="flex items-center justify-center w-full h-full"
        >
          <SafeImage
            src={primaryImg?.url || ''}
            srcSet={primaryImg?.srcSet}
            sizes="(max-width: 640px) 86vw, (max-width: 1024px) 44vw, 360px"
            alt={primaryImg?.alt || product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.06]"
          />
        </Link>

        {/* Quiet official brand emblem top-left */}
        {!product.isDemo ? (
          <img
            src={brandLogoThumbUrl}
            alt=""
            aria-hidden="true"
            width={28}
            height={28}
            loading="lazy"
            className="absolute top-3 left-3 w-7 h-7 object-contain opacity-90 pointer-events-none"
          />
        ) : (
          <span className="absolute top-3 left-3 text-[11px] font-semibold text-[#47607B] border border-[#DCE9F7] bg-[#F5F8FC] px-2 py-0.5 rounded">
            DEMO
          </span>
        )}

        {/* Quick actions top-right */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFav ? `Bỏ lưu ${product.name}` : `Lưu yêu thích ${product.name}`}
            aria-pressed={isFav}
            title={isFav ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              isFav
                ? 'bg-[#389500] border-[#389500] text-white'
                : 'bg-white/95 border-[#DCE9F7] text-[#142D49] hover:text-[#389500] hover:border-[#389500]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product.slug)}
            aria-label={inCompare ? `Bỏ so sánh ${product.name}` : `Thêm ${product.name} vào so sánh`}
            aria-pressed={inCompare}
            title={inCompare ? 'Đang trong danh sách so sánh' : 'So sánh sản phẩm'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              inCompare
                ? 'bg-[#073A9B] border-[#073A9B] text-white'
                : 'bg-white/95 border-[#DCE9F7] text-[#142D49] hover:text-[#073A9B] hover:border-[#073A9B]'
            }`}
          >
            <GitCompareArrows className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Xem nhanh ${product.name}`}
            title="Xem nhanh"
            className="w-9 h-9 rounded-lg border bg-white/95 border-[#DCE9F7] text-[#142D49] hover:text-[#008CE5] hover:border-[#008CE5] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular font-semibold text-[#005BCB]">{product.code}</span>
          {product.badges?.[0] && (
            <span className="text-[11px] font-medium text-[#389500] truncate">{product.badges[0]}</span>
          )}
        </div>

        <h3 className="text-base font-bold text-[#073A9B] mt-1 leading-snug">
          <Link
            to={detailUrl}
            onClick={() => trackEvent('select_item', { product_code: product.code, item_list_name: listName })}
            className="hover:text-[#008CE5] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <dl className="mt-3 pt-3 border-t border-[#EEF4FB] space-y-1.5 text-xs flex-1">
          {product.highlights.slice(0, 4).map((item) => (
            <div key={item.label} className="flex items-baseline justify-between gap-2">
              <dt className="text-[#47607B] shrink-0">{item.label}</dt>
              <dd className="font-semibold text-[#142D49] text-right font-mono-tabular truncate">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 pt-3.5 border-t border-[#EEF4FB]">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-base font-bold text-[#073A9B] tabular-nums">
              {formatVnd(product.promoPrice ?? product.price)}
            </p>
            {product.promoPrice !== null && product.listPrice !== null && product.listPrice > product.promoPrice && (
              <span className="text-xs text-[#647B93] line-through tabular-nums">
                {formatVnd(product.listPrice)}
              </span>
            )}
          </div>
          <p className="text-[11.5px] text-[#47607B] mt-0.5">
            {product.isDemo ? product.stockStatus : 'Thông số theo Catalogue · Chưa gồm giá'}
          </p>

          <div className="grid grid-cols-2 gap-2 mt-3.5">
            <Link
              to={detailUrl}
              className="min-h-[42px] px-3 py-2 rounded-lg border border-[#C6DFF5] text-[#073A9B] text-xs font-semibold inline-flex items-center justify-center hover:bg-[#F5F8FC] hover:border-[#008CE5] transition-colors whitespace-nowrap"
            >
              Xem chi tiết
            </Link>

            {product.inStockForCart && product.price !== null ? (
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="min-h-[42px] px-3 py-2 rounded-lg bg-[#389500] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#2E7A00] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thêm giỏ</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openQuoteModal({
                    productCode: product.code,
                    productName: product.name,
                    source: `Thẻ sản phẩm (${listName})`,
                  })
                }
                className="min-h-[42px] px-3 py-2 rounded-lg bg-[#F97316] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#EA580C] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                Nhận tư vấn
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
