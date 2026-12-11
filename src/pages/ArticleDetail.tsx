import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ChevronRight, Phone } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { ARTICLE_CATEGORIES } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { usePageSeo } from '../lib/seo.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { NotFoundPage } from './UtilityPages.tsx';

export function ArticleDetail() {
  const { slug = '' } = useParams();
  const { articles, products, openQuoteModal } = useApp();
  const article = articles.find((a) => a.slug === slug);

  const [progress, setProgress] = useState(0);
  const [activeHeading, setActiveHeading] = useState('');

  const toc = useMemo(() => {
    if (!article) return [];
    return article.blocks
      .filter((b) => b.type === 'h2' || b.type === 'h3')
      .map((b, i) => ({
        id: b.headingId || `sec-${i + 1}`,
        level: b.type,
        text: b.text,
      }));
  }, [article]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0);
      for (const item of [...toc].reverse()) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 140) {
          setActiveHeading(item.id);
          return;
        }
      }
      if (toc[0]) setActiveHeading(toc[0].id);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [toc]);

  usePageSeo({
    title: article ? article.title : 'Không tìm thấy bài viết',
    description: article?.metaDescription || '',
    canonicalPath: article ? `/kien-thuc/${article.slug}` : '/kien-thuc',
    ogType: 'article',
    noIndex: !article,
    jsonLd: article
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.metaDescription,
            author: { '@type': 'Organization', name: article.authorName },
            publisher: { '@type': 'Organization', name: BUSINESS_INFO.legalName },
            datePublished: article.publishedAt,
            dateModified: article.updatedAt || article.publishedAt,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: window.location.origin + '/' },
              { '@type': 'ListItem', position: 2, name: 'Kiến thức', item: window.location.origin + '/kien-thuc' },
              { '@type': 'ListItem', position: 3, name: article.title, item: window.location.origin + `/kien-thuc/${article.slug}` },
            ],
          },
        ]
      : undefined,
  });

  if (!article) return <NotFoundPage />;
  const category = ARTICLE_CATEGORIES.find((c) => c.slug === article.categorySlug);
  const related = articles.filter((a) => a.slug !== article.slug && a.status === 'Xuất bản').slice(0, 3);

  return (
    <div className="bg-[#F5F8FA] pb-16">
      {/* Reading progress bar */}
      <div className="sticky top-0 z-30 h-1 bg-[#EAF5FC]" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-[#005B96] to-[#008F59] transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-7">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A] flex-wrap mb-5">
          <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/kien-thuc" className="hover:text-[#005B96]">Kiến thức</Link>
          {category && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to={`/kien-thuc/danh-muc/${category.slug}`} className="hover:text-[#005B96]">
                {category.name}
              </Link>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 70% Main Article Body — Pure declarative JSX (zero dangerouslySetInnerHTML) */}
          <article className="lg:col-span-8 bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-10 space-y-6">
            <header className="space-y-3 pb-6 border-b border-[#EAF5FC]">
              <p className="text-xs font-semibold text-[#008F59]">{category?.name || article.clusterCode}</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] leading-tight">
                {article.title}
              </h1>
              <p className="text-sm sm:text-base text-[#385166] leading-relaxed">{article.summary}</p>
              <div className="text-xs text-[#5E768A] flex flex-wrap gap-x-4 gap-y-1 pt-1">
                <span>Tác giả: <strong className="text-[#172B3A]">{article.authorName}</strong></span>
                {article.reviewerName && <span>Kiểm duyệt: {article.reviewerName}</span>}
                <span>Đăng: {article.publishedAt}</span>
                {article.updatedAt && <span>Cập nhật: {article.updatedAt}</span>}
              </div>
            </header>

            {article.requiresMedicalDisclaimer && (
              <div className="p-4 rounded-xl bg-[#EAF5FC] border border-[#007BC4]/40 text-xs text-[#082B49] flex items-start gap-2.5 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#005B96] shrink-0 mt-0.5" />
                <span>
                  <strong>Lưu ý nội dung sức khỏe:</strong> Bài viết chỉ mang tính chất thông tin tham khảo về thiết bị hỗ trợ di chuyển, KHÔNG phải chẩn đoán hay chỉ định y khoa. Vui lòng tham khảo bác sĩ hoặc chuyên viên phục hồi chức năng khi lựa chọn cho người sau tai biến, chấn thương cột sống/tủy sống hoặc phẫu thuật.
                </span>
              </div>
            )}

            <figure className="space-y-2">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F5F8FA] border border-[#DCE8F0]">
                <SafeImage src={article.coverImage} alt={article.title} className="w-full h-full object-contain bg-white p-4" />
              </div>
              <figcaption className="text-xs text-[#5E768A]">{article.coverCaption}</figcaption>
            </figure>

            <div className="article-prose space-y-5 text-[15px] text-[#172B3A] leading-relaxed">
              {article.blocks.map((block, idx) => {
                const headingId = block.headingId || `sec-${idx + 1}`;
                if (block.type === 'h2') {
                  return (
                    <h2 key={block.id} id={headingId} className="text-xl font-bold text-[#082B49] pt-3 scroll-mt-20">
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h3 key={block.id} id={headingId} className="text-lg font-bold text-[#005B96] pt-2 scroll-mt-20">
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <div key={block.id} className="space-y-2">
                      {block.text && <p className="font-semibold text-[#082B49]">{block.text}</p>}
                      <ul className="list-disc pl-5 space-y-1.5">
                        {(block.items || []).map((li) => (
                          <li key={li}>{li}</li>
                        ))}
                      </ul>
                    </div>
                  );
                }
                if (block.type === 'summary' || block.type === 'note') {
                  return (
                    <div
                      key={block.id}
                      className="p-4 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] text-sm text-[#172B3A]"
                    >
                      {block.text}
                    </div>
                  );
                }
                if (block.type === 'faq') {
                  return (
                    <div key={block.id} className="p-4 rounded-xl bg-[#EAF5FC]/60 border border-[#DCE8F0] space-y-1">
                      <p className="font-bold text-[#082B49] text-sm">{block.text}</p>
                      {(block.items || []).map((ans) => (
                        <p key={ans} className="text-xs text-[#385166]">{ans}</p>
                      ))}
                    </div>
                  );
                }
                if (block.type === 'product_card' && block.productSlug) {
                  const embedded = products.find((p) => p.slug === block.productSlug);
                  if (!embedded) return null;
                  return (
                    <div key={block.id} className="max-w-sm my-4">
                      <p className="text-xs font-semibold text-[#005B96] mb-2">{block.text}</p>
                      <ProductCard product={embedded} listName={`article_${article.slug}`} />
                    </div>
                  );
                }
                if (block.type === 'cta') {
                  return (
                    <div
                      key={block.id}
                      className="p-5 rounded-xl bg-gradient-to-r from-[#082B49] to-[#005B96] text-white space-y-3"
                    >
                      <p className="text-sm leading-relaxed">{block.text}</p>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => openQuoteModal({ source: `Bài viết: ${article.slug}` })}
                          className="min-h-[42px] px-4 py-2 rounded-lg bg-[#F97316] text-white text-xs font-semibold hover:bg-[#EA580C] cursor-pointer"
                        >
                          Nhận tư vấn miễn phí
                        </button>
                        <a
                          href={BUSINESS_INFO.telHref}
                          className="min-h-[42px] px-4 py-2 rounded-lg bg-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{BUSINESS_INFO.hotlineDisplay}</span>
                        </a>
                      </div>
                    </div>
                  );
                }
                return <p key={block.id}>{block.text}</p>;
              })}
            </div>

            {article.sources.length > 0 && (
              <footer className="pt-5 border-t border-[#EAF5FC] text-xs text-[#5E768A]">
                <p className="font-semibold text-[#385166]">Nguồn tham khảo / biên tập:</p>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  {article.sources.map((src) => (
                    <li key={src}>{src}</li>
                  ))}
                </ul>
              </footer>
            )}
          </article>

          {/* 30% Sticky TOC & Help Sidebar */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {toc.length > 0 && (
              <nav aria-label="Mục lục bài viết" className="bg-white border border-[#DCE8F0] rounded-2xl p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#082B49]">Mục lục bài viết</p>
                <ul className="space-y-1.5 text-xs">
                  {toc.map((item) => (
                    <li key={item.id} className={item.level === 'h3' ? 'pl-3' : ''}>
                      <a
                        href={`#${item.id}`}
                        className={`block py-1 transition-colors ${
                          activeHeading === item.id
                            ? 'text-[#005B96] font-bold'
                            : 'text-[#4B6478] hover:text-[#082B49]'
                        }`}
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="bg-white border border-[#DCE8F0] rounded-2xl p-5 space-y-3">
              <p className="text-sm font-bold text-[#082B49]">Bài viết liên quan</p>
              <ul className="divide-y divide-[#EAF5FC] text-xs">
                {related.map((r) => (
                  <li key={r.id} className="py-2.5">
                    <Link to={`/kien-thuc/${r.slug}`} className="font-medium text-[#172B3A] hover:text-[#005B96] leading-snug block">
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
