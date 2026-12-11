import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Phone, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BUSINESS_INFO, CATEGORIES, PRICE_RANGES } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { DEFAULT_FILTERS, countActiveFilters, filterProducts } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import type { ProductFilterState } from '../types/hakasi.ts';
import { HakasiWave } from '../components/HakasiWave.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductFilters } from '../components/ProductFilters.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface CatalogPageProps {
  forcedCategorySlug?: string;
}

function parseList(val: string | null): string[] {
  return val ? val.split(',').map((s) => s.trim()).filter(Boolean) : [];
}

function parseFiltersFromSearch(sp: URLSearchParams, forcedCat?: string): ProductFilterState {
  const rawCats = parseList(sp.get('cat'));
  const categories =
    forcedCat && forcedCat !== 'xe-lan-dien'
      ? Array.from(new Set([forcedCat, ...rawCats]))
      : rawCats;
  const sortRaw = sp.get('sort');
  return {
    categories,
    models: parseList(sp.get('model')),
    priceRanges: parseList(sp.get('price')),
    minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
    maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
    motorCounts: parseList(sp.get('motors') ?? sp.get('motorCounts')).map(Number).filter((n) => !Number.isNaN(n)),
    motorPowers: parseList(sp.get('power') ?? sp.get('motorPowers')).map(Number).filter((n) => !Number.isNaN(n)),
    frameMaterials: parseList(sp.get('frame') ?? sp.get('frameMaterials')),
    minLoadKg: sp.get('load') ? Number(sp.get('load')) : undefined,
    batteryTypes: parseList(sp.get('battery') ?? sp.get('batteryTypes')),
    foldableOnly: sp.get('fold') === '1' || sp.get('foldable') === 'true',
    removableArmrestOnly: sp.get('arm') === '1' || sp.get('armrest') === 'true',
    removableFootrestOnly: sp.get('foot') === '1' || sp.get('footrest') === 'true',
    highBackrestOnly: sp.get('highBack') === '1' || sp.get('highBackrest') === 'true',
    brakeSystems: parseList(sp.get('brake') ?? sp.get('brakeSystems')),
    environments: parseList(sp.get('env') ?? sp.get('environments')),
    rearWheelMin: sp.get('wheel') ? Number(sp.get('wheel')) : undefined,
    rearWheelSizes: parseList(sp.get('wheelSizes')).map(Number).filter((n) => !Number.isNaN(n)),
    inStockOnly: sp.get('stock') === '1',
    hideDemo: sp.get('hideDemo') === '1',
    sortBy:
      sortRaw === 'name_asc' || sortRaw === 'price_asc' || sortRaw === 'price_desc'
        ? sortRaw
        : 'featured',
  };
}

export function CatalogPage({ forcedCategorySlug }: CatalogPageProps) {
  const { products, openQuoteModal } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filters = useMemo(
    () => parseFiltersFromSearch(searchParams, forcedCategorySlug),
    [searchParams, forcedCategorySlug],
  );

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.slug === (forcedCategorySlug || 'xe-lan-dien')) ?? CATEGORIES[0],
    [forcedCategorySlug],
  );

  const filtered = useMemo(() => filterProducts(products, filters), [products, filters]);
  const activeCount = useMemo(() => countActiveFilters(filters), [filters]);

  useEffect(() => {
    trackEvent('view_item_list', {
      item_list_id: activeCategory.slug,
      item_count: filtered.length,
    });
  }, [activeCategory.slug, filtered.length]);

  usePageSeo({
    title: activeCategory.seoTitle,
    description: activeCategory.seoDescription,
    canonicalPath:
      activeCategory.slug === 'xe-lan-dien'
        ? '/xe-lan-dien'
        : `/xe-lan-dien/${activeCategory.slug}`,
  });

  const updateFilters = (next: ProductFilterState) => {
    const sp = new URLSearchParams();
    const extraCats = next.categories.filter((c) => c !== forcedCategorySlug && c !== 'xe-lan-dien');
    if (extraCats.length) sp.set('cat', extraCats.join(','));
    if (next.models.length) sp.set('model', next.models.join(','));
    if (next.priceRanges.length) sp.set('price', next.priceRanges.join(','));
    if (typeof next.minPrice === 'number') sp.set('minPrice', String(next.minPrice));
    if (typeof next.maxPrice === 'number') sp.set('maxPrice', String(next.maxPrice));
    if (next.motorCounts.length) sp.set('motors', next.motorCounts.join(','));
    if (next.motorPowers.length) sp.set('power', next.motorPowers.join(','));
    if (next.frameMaterials.length) sp.set('frame', next.frameMaterials.join(','));
    if (typeof next.minLoadKg === 'number' && next.minLoadKg > 0) sp.set('load', String(next.minLoadKg));
    if (next.batteryTypes.length) sp.set('battery', next.batteryTypes.join(','));
    if (next.foldableOnly) sp.set('fold', '1');
    if (next.removableArmrestOnly) sp.set('arm', '1');
    if (next.removableFootrestOnly) sp.set('foot', '1');
    if (next.highBackrestOnly) sp.set('highBack', '1');
    if (next.brakeSystems.length) sp.set('brake', next.brakeSystems.join(','));
    if (next.environments.length) sp.set('env', next.environments.join(','));
    if (typeof next.rearWheelMin === 'number') sp.set('wheel', String(next.rearWheelMin));
    if (next.rearWheelSizes && next.rearWheelSizes.length) sp.set('wheelSizes', next.rearWheelSizes.join(','));
    if (next.inStockOnly) sp.set('stock', '1');
    if (next.hideDemo) sp.set('hideDemo', '1');
    if (next.sortBy !== 'featured') sp.set('sort', next.sortBy);
    setSearchParams(sp, { replace: true });
    trackEvent('apply_filter', { active_filter_count: countActiveFilters(next) });
  };

  const resetAll = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const chips: { label: string; remove: () => void }[] = [];
  if (filters.hideDemo) chips.push({ label: 'Ẩn mẫu Demo', remove: () => updateFilters({ ...filters, hideDemo: false }) });
  for (const m of filters.models) {
    chips.push({ label: `Mã: ${m}`, remove: () => updateFilters({ ...filters, models: filters.models.filter((x) => x !== m) }) });
  }
  for (const r of filters.priceRanges) {
    const label = PRICE_RANGES.find((p) => p.id === r)?.label ?? r;
    chips.push({ label: `Giá: ${label}`, remove: () => updateFilters({ ...filters, priceRanges: filters.priceRanges.filter((x) => x !== r) }) });
  }
  for (const b of filters.batteryTypes) {
    chips.push({ label: b, remove: () => updateFilters({ ...filters, batteryTypes: filters.batteryTypes.filter((x) => x !== b) }) });
  }
  for (const f of filters.frameMaterials) {
    chips.push({ label: f, remove: () => updateFilters({ ...filters, frameMaterials: filters.frameMaterials.filter((x) => x !== f) }) });
  }
  for (const w of filters.motorPowers) {
    chips.push({ label: `${w}W`, remove: () => updateFilters({ ...filters, motorPowers: filters.motorPowers.filter((x) => x !== w) }) });
  }
  if (filters.minLoadKg) {
    chips.push({ label: `Tải trọng ≥ ${filters.minLoadKg} kg`, remove: () => updateFilters({ ...filters, minLoadKg: undefined }) });
  }
  if (filters.foldableOnly) {
    chips.push({ label: 'Gấp gọn', remove: () => updateFilters({ ...filters, foldableOnly: false }) });
  }
  if (filters.highBackrestOnly) {
    chips.push({ label: 'Tựa lưng cao', remove: () => updateFilters({ ...filters, highBackrestOnly: false }) });
  }
  if (filters.rearWheelMin) {
    chips.push({ label: `Bánh sau ≥ ${filters.rearWheelMin}"`, remove: () => updateFilters({ ...filters, rearWheelMin: undefined }) });
  }
  for (const sz of filters.rearWheelSizes ?? []) {
    chips.push({
      label: `Bánh sau ${sz}"`,
      remove: () => updateFilters({ ...filters, rearWheelSizes: (filters.rearWheelSizes ?? []).filter((x) => x !== sz) }),
    });
  }
  if (filters.inStockOnly) {
    chips.push({ label: 'Có giá & sẵn giỏ', remove: () => updateFilters({ ...filters, inStockOnly: false }) });
  }

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] pb-16">
      <div className="relative bg-gradient-to-br from-[#F0F8FF] via-white to-[#DDF3FF]/70 border-b border-[#D8E6F3] overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-6 pb-10">
          <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A] mb-4">
            <Link to="/" className="hover:text-[#073A9B]">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            {forcedCategorySlug && forcedCategorySlug !== 'xe-lan-dien' ? (
              <>
                <Link to="/xe-lan-dien" className="hover:text-[#073A9B]">Xe lăn điện</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#142D49] font-medium">{activeCategory.name}</span>
              </>
            ) : (
              <span className="text-[#142D49] font-medium">Xe lăn điện</span>
            )}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              {activeCategory.bannerKicker && (
                <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                  {activeCategory.bannerKicker}
                </p>
              )}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142D49] leading-tight">
                {activeCategory.name}
              </h1>
              <p className="text-sm text-[#385166] max-w-2xl leading-relaxed">
                {activeCategory.description}
              </p>
              {activeCategory.bannerNote && (
                <p className="text-xs text-[#4B6478] bg-white/85 border border-[#D8E6F3] rounded-lg px-3 py-2 inline-block">
                  {activeCategory.bannerNote}
                </p>
              )}
            </div>

            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end gap-3">
              <div className="w-36 sm:w-44 aspect-square bg-white rounded-2xl border border-[#D8E6F3] p-2 shadow-sm">
                <SafeImage
                  src={activeCategory.image}
                  alt={activeCategory.name}
                  className="w-full h-full object-contain"
                  fallbackLabel={activeCategory.name}
                />
              </div>
              {activeCategory.secondaryImage && (
                <div className="w-36 sm:w-44 aspect-square bg-white rounded-2xl border border-[#D8E6F3] p-2 shadow-sm">
                  <SafeImage
                    src={activeCategory.secondaryImage}
                    alt={`Minh họa ${activeCategory.name}`}
                    className="w-full h-full object-contain"
                    fallbackLabel={activeCategory.name}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pt-4 mt-5 border-t border-[#D8E6F3]/80">
            {CATEGORIES.map((cat) => {
              const href = cat.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${cat.slug}`;
              const isCurrent = cat.slug === activeCategory.slug;
              return (
                <Link
                  key={cat.slug}
                  to={href}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-[#073A9B] border-[#073A9B] text-white'
                      : 'bg-white border-[#D8E6F3] text-[#142D49] hover:border-[#008CE5]'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>
        <HakasiWave variant="subtle-bottom" fill="#F5F8FA" />
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-7 flex items-start gap-6">
        <ProductFilters
          filters={filters}
          onChange={updateFilters}
          onReset={resetAll}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          totalCount={filtered.length}
        />

        <div className="flex-1 min-w-0 space-y-5">
          <div className="bg-white border border-[#DCE8F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden min-h-[38px] px-3 py-1.5 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Bộ lọc{activeCount > 0 ? ` (${activeCount})` : ''}</span>
              </button>
              <p className="text-xs sm:text-sm text-[#385166]">
                Hiển thị <strong className="text-[#082B49] font-mono-tabular">{filtered.length}</strong> kết quả
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="text-xs text-[#5E768A] whitespace-nowrap">
                Sắp xếp:
              </label>
              <select
                id="catalog-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  updateFilters({ ...filters, sortBy: e.target.value as ProductFilterState['sortBy'] })
                }
                className="h-9 px-2.5 rounded-lg border border-[#DCE8F0] bg-white text-xs font-medium text-[#082B49]"
              >
                <option value="featured">Dòng HAKASI ưu tiên</option>
                <option value="name_asc">Tên A → Z</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={c.remove}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF5FC] border border-[#007BC4]/35 text-xs font-medium text-[#082B49] hover:bg-[#DCEEFB]"
                >
                  <span>{c.label}</span>
                  <X className="w-3.5 h-3.5 text-[#005B96]" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#005B96] hover:underline px-2"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Xóa tất cả</span>
              </button>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} listName={`catalog_${activeCategory.slug}`} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#DCE8F0] rounded-2xl p-8 sm:p-10 text-center space-y-4">
              <h2 className="text-lg font-bold text-[#082B49]">Không tìm thấy mẫu xe phù hợp</h2>
              <p className="text-sm text-[#4B6478] max-w-lg mx-auto leading-relaxed">
                Các dòng xe HAKASI có thông số ở trạng thái &ldquo;Chưa cập nhật&rdquo; sẽ không tự động khớp bộ lọc kỹ thuật, và hệ thống không tự hạ thấp yêu cầu tải trọng tối thiểu. Bạn có thể bỏ bớt bộ lọc phụ hoặc liên hệ HAKASI để đối chiếu hồ sơ thực tế.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {filters.minLoadKg && (
                  <button
                    type="button"
                    onClick={() => updateFilters({ ...DEFAULT_FILTERS, minLoadKg: filters.minLoadKg })}
                    className="min-h-[44px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] hover:border-[#007BC4]"
                  >
                    Giữ nguyên tải trọng ≥ {filters.minLoadKg} kg, bỏ lọc khác
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAll}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49]"
                >
                  Xóa toàn bộ bộ lọc
                </button>
                <button
                  type="button"
                  onClick={() => openQuoteModal({ source: 'Danh mục trống kết quả' })}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#F97316] text-white text-xs font-semibold hover:bg-[#EA580C]"
                >
                  Gửi yêu cầu tư vấn
                </button>
                <a
                  href={BUSINESS_INFO.telHref}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#008F59] inline-flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{BUSINESS_INFO.hotlineDisplay}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
