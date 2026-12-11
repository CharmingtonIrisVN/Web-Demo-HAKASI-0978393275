import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { CATEGORIES } from '../data/catalog.ts';
import { SafeImage } from './SafeImage.tsx';

const FEATURED_CATEGORY_SLUGS = [
  'xe-lan-dien',
  'pin-lithium',
  'ac-quy',
  'gap-gon',
  'banh-lon',
  'da-nang',
  '700w',
  'khung-hop-kim-nhom',
];

export function CategoryGrid() {
  const { products } = useApp();
  const officialProducts = products.filter((p) => !p.isDemo);
  const displayed = CATEGORIES.filter((c) => FEATURED_CATEGORY_SLUGS.includes(c.slug));

  return (
    <section aria-labelledby="cat-grid-heading" className="hakasi-container py-12 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#389500] mb-1.5">
            Phân loại theo cấu hình &amp; bánh xe
          </p>
          <h2 id="cat-grid-heading" className="text-2xl lg:text-3xl font-bold text-[#073A9B] text-balance">
            Danh mục xe lăn điện HAKASI
          </h2>
        </div>
        <Link
          to="/xe-lan-dien"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005BCB] hover:text-[#008CE5] whitespace-nowrap shrink-0"
        >
          <span>Xem toàn bộ danh mục</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayed.map((cat) => {
          const count =
            cat.slug === 'xe-lan-dien'
              ? officialProducts.length
              : officialProducts.filter((p) => p.categorySlugs.includes(cat.slug)).length;
          const href = cat.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${cat.slug}`;

          return (
            <Link
              key={cat.slug}
              to={href}
              className="group flex flex-col bg-white border border-[#DCE9F7] rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-[#008CE5] hover:shadow-[0_12px_28px_rgba(7,58,155,0.09)] transition-all duration-300"
            >
              <div className="aspect-[4/3] bg-gradient-to-b from-white to-[#F5F8FC] p-4 flex items-center justify-center overflow-hidden border-b border-[#EEF4FB]">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fallbackLabel={cat.name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.05]"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[15px] font-bold text-[#073A9B] group-hover:text-[#008CE5] transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-[#47607B] font-mono-tabular shrink-0">{count} dòng</span>
                  </div>
                  <p className="text-xs text-[#47607B] mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#005BCB]">
                  <span>Xem sản phẩm</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
