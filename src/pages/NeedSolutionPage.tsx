import { AlertCircle, CheckCircle2, ChevronRight, Phone } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BUSINESS_INFO, NEED_GROUPS } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { usePageSeo } from '../lib/seo.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { NotFoundPage } from './UtilityPages.tsx';

export function NeedSolutionPage() {
  const { slug = '' } = useParams();
  const { products, openQuoteModal } = useApp();
  const group = NEED_GROUPS.find((n) => n.slug === slug);

  usePageSeo({
    title: group ? `${group.title} – Tư vấn HAKASI` : 'Không tìm thấy trang giải pháp',
    description: group?.description || 'Hướng dẫn lựa chọn thiết bị hỗ trợ di chuyển tại HAKASI.',
    canonicalPath: group ? `/giai-phap/${group.slug}` : '/xe-lan-dien',
    noIndex: !group,
  });

  if (!group) return <NotFoundPage />;
  const officialProducts = products.filter((p) => !p.isDemo);

  return (
    <div className="bg-[#F5F8FA] pb-16">
      <section className="bg-white border-b border-[#DCE8F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
              <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#082B49] font-medium">{group.shortTitle}</span>
            </nav>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#082B49] leading-tight">
              {group.title}
            </h1>
            <p className="text-sm sm:text-base text-[#385166] leading-relaxed">{group.description}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => openQuoteModal({ source: `Giải pháp: ${group.shortTitle}` })}
                className="min-h-[48px] px-5 py-3 rounded-lg bg-[#F97316] text-white text-sm font-semibold hover:bg-[#EA580C] cursor-pointer"
              >
                Nhận tư vấn theo nhu cầu này
              </button>
              <a
                href={BUSINESS_INFO.telHref}
                onClick={() => trackEvent('click_call', { source: `need_${group.slug}` })}
                className="min-h-[48px] px-5 py-3 rounded-lg border border-[#DCE8F0] text-[#082B49] text-sm font-semibold inline-flex items-center gap-2 hover:border-[#007BC4]"
              >
                <Phone className="w-4 h-4 text-[#008F59]" />
                <span>{BUSINESS_INFO.hotlineDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F5F8FA] border border-[#DCE8F0]">
              <SafeImage src={group.image} alt={group.title} className="w-full h-full object-contain bg-white p-3" />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Mandatory Non-Medical Disclaimer Box */}
        <div className="p-5 rounded-xl bg-[#EAF5FC] border border-[#007BC4]/40 text-sm text-[#082B49] flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#005B96] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{group.medicalNotice}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#082B49]">Tiêu chí quan trọng khi lựa chọn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {group.selectionCriteria.map((c) => (
                <div key={c.title} className="p-4 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] space-y-1.5">
                  <h3 className="text-sm font-bold text-[#082B49]">{c.title}</h3>
                  <p className="text-xs text-[#385166] leading-relaxed">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#082B49]">Gợi ý sinh hoạt hằng ngày</h2>
            <ul className="space-y-3 text-sm text-[#172B3A]">
              {group.dailyTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#008F59] shrink-0 mt-1" />
                  <span className="leading-relaxed text-xs sm:text-sm">{tip}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/#mobility-finder"
              className="w-full min-h-[44px] rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#082B49]"
            >
              Mở Smart Mobility Finder →
            </Link>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#082B49]">
            Tham khảo 6 dòng xe lăn điện HAKASI
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {officialProducts.map((p) => (
              <ProductCard key={p.id} product={p} listName={`need_${group.slug}`} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
