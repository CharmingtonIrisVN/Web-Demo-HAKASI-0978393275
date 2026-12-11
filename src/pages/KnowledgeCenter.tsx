import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ARTICLE_CATEGORIES } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { usePageSeo } from '../lib/seo.ts';
import { SafeImage } from '../components/SafeImage.tsx';

export function KnowledgeCenter() {
  const { categorySlug } = useParams();
  const { articles } = useApp();

  const activeCategory = categorySlug
    ? ARTICLE_CATEGORIES.find((c) => c.slug === categorySlug)
    : undefined;

  const list = useMemo(
    () =>
      articles
        .filter((a) => a.status === 'Xuất bản')
        .filter((a) => (!categorySlug ? true : a.categorySlug === categorySlug)),
    [articles, categorySlug],
  );

  usePageSeo({
    title: activeCategory ? activeCategory.seoTitle : 'Trung tâm kiến thức xe lăn điện HAKASI',
    description:
      activeCategory?.seoDescription ||
      'Hướng dẫn chọn mua, đo đạc không gian, sạc pin an toàn, hiểu đúng thông số động cơ và chăm sóc người thân di chuyển chủ động.',
    canonicalPath: activeCategory ? `/kien-thuc/danh-muc/${activeCategory.slug}` : '/kien-thuc',
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] pb-16">
      <div className="bg-white border-b border-[#DCE8F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-3">
          <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
            <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            {activeCategory ? (
              <>
                <Link to="/kien-thuc" className="hover:text-[#005B96]">Kiến thức</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#082B49] font-medium">{activeCategory.name}</span>
              </>
            ) : (
              <span className="text-[#082B49] font-medium">Kiến thức &amp; hướng dẫn</span>
            )}
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49]">
            {activeCategory ? activeCategory.name : 'Healthcare Knowledge Center'}
          </h1>
          <p className="text-sm text-[#4B6478] max-w-3xl">
            {activeCategory
              ? activeCategory.description
              : 'Bài viết chuyên sâu, trung thực và dễ hiểu về cấu tạo, lựa chọn, sử dụng và bảo dưỡng xe lăn điện.'}
          </p>

          <div className="flex items-center gap-2 overflow-x-auto pt-4 mt-4 border-t border-[#EAF5FC]">
            <Link
              to="/kien-thuc"
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                !categorySlug
                  ? 'bg-[#005B96] border-[#005B96] text-white'
                  : 'bg-[#F5F8FA] border-[#DCE8F0] text-[#385166] hover:border-[#007BC4]'
              }`}
            >
              Tất cả chuyên mục
            </Link>
            {ARTICLE_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/kien-thuc/danh-muc/${cat.slug}`}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                  categorySlug === cat.slug
                    ? 'bg-[#005B96] border-[#005B96] text-white'
                    : 'bg-[#F5F8FA] border-[#DCE8F0] text-[#385166] hover:border-[#007BC4]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8">
        {list.length === 0 ? (
          <div className="bg-white border border-[#DCE8F0] rounded-2xl p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#082B49]">Chưa có bài viết trong chuyên mục này</p>
            <Link to="/kien-thuc" className="text-sm font-semibold text-[#005B96] hover:underline">
              Xem tất cả bài viết
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((art) => {
              const cat = ARTICLE_CATEGORIES.find((c) => c.slug === art.categorySlug);
              return (
                <article
                  key={art.id}
                  className="bg-white border border-[#DCE8F0] rounded-xl overflow-hidden hover:border-[#007BC4] transition-colors flex flex-col"
                >
                  <Link to={`/kien-thuc/${art.slug}`} className="block aspect-[16/10] bg-[#F5F8FA] overflow-hidden">
                    <SafeImage
                      src={art.coverImage}
                      alt={art.title}
                      className="w-full h-full object-contain bg-white p-2 hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#5E768A]">
                      <span className="font-semibold text-[#008F59]">{cat?.name || art.clusterCode}</span>
                      <span>{art.publishedAt}</span>
                    </div>
                    <h2 className="text-base font-bold text-[#082B49] mt-1.5 leading-snug">
                      <Link to={`/kien-thuc/${art.slug}`} className="hover:text-[#007BC4]">
                        {art.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-[#4B6478] mt-2 leading-relaxed line-clamp-3 flex-1">
                      {art.summary}
                    </p>
                    <Link
                      to={`/kien-thuc/${art.slug}`}
                      className="mt-4 text-xs font-semibold text-[#005B96] hover:underline"
                    >
                      Đọc bài viết →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
