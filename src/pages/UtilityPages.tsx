import { useMemo, useState } from 'react';
import { ChevronRight, Heart, Mail, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BUSINESS_INFO, CATEGORIES, HAKASI_IMAGES } from '../data/catalog.ts';
import { POLICIES } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { searchCatalog } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { QuoteForm } from '../components/QuoteForm.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

export function SearchPage() {
  const { products, articles } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const q = searchParams.get('q') || '';
  const [draft, setDraft] = useState(q);

  const results = useMemo(
    () => searchCatalog(q, products, CATEGORIES, articles),
    [q, products, articles],
  );

  usePageSeo({
    title: q ? `Tìm kiếm: ${q}` : 'Tìm kiếm sản phẩm & kiến thức',
    description: 'Tìm kiếm không dấu, mã SKU và bài viết hướng dẫn trên hệ thống HAKASI.',
    canonicalPath: '/tim-kiem',
    noIndex: true,
  });

  const total = results.products.length + results.categories.length + results.articles.length;

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4">
          <h1 className="text-2xl font-bold text-[#082B49]">
            {q ? `Kết quả tìm kiếm cho “${q}”` : 'Tìm kiếm trên HAKASI'}
          </h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              trackEvent('search', { search_term: draft.trim() });
              navigate(`/tim-kiem?q=${encodeURIComponent(draft.trim())}`);
            }}
            className="flex gap-2 max-w-xl"
          >
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập mã xe (HKS 06, hks02plus...) hoặc từ khóa..."
              className="flex-1 h-11 px-4 rounded-lg border border-[#DCE8F0] text-sm"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-lg bg-[#005B96] text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Tìm kiếm</span>
            </button>
          </form>
          {q.trim().length >= 2 && (
            <p className="text-xs text-[#4B6478]">Tìm thấy <strong>{total}</strong> kết quả liên quan.</p>
          )}
        </div>

        {results.products.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#082B49]">Sản phẩm ({results.products.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {results.products.map((p) => (
                <ProductCard key={p.id} product={p} listName="search_results" />
              ))}
            </div>
          </section>
        )}

        {results.categories.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#082B49]">Danh mục ({results.categories.length})</h2>
            <div className="flex flex-wrap gap-2.5">
              {results.categories.map((c) => (
                <Link
                  key={c.slug}
                  to={c.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${c.slug}`}
                  className="px-4 py-2.5 rounded-lg bg-white border border-[#DCE8F0] text-sm font-semibold text-[#005B96] hover:border-[#005B96]"
                >
                  {c.name} →
                </Link>
              ))}
            </div>
          </section>
        )}

        {results.articles.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#082B49]">Bài viết kiến thức ({results.articles.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.articles.map((a) => (
                <Link
                  key={a.id}
                  to={`/kien-thuc/${a.slug}`}
                  className="bg-white border border-[#DCE8F0] rounded-xl p-5 hover:border-[#007BC4]"
                >
                  <p className="text-sm font-bold text-[#082B49]">{a.title}</p>
                  <p className="text-xs text-[#4B6478] mt-1 line-clamp-2">{a.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {q.trim().length >= 2 && total === 0 && (
          <div className="bg-white border border-[#DCE8F0] rounded-2xl p-8 text-center space-y-3">
            <p className="font-bold text-[#082B49]">Không tìm thấy kết quả khớp với “{q}”</p>
            <p className="text-xs text-[#4B6478]">
              Thử nhập ngắn gọn hơn như HKS 06, HKS 03, gấp gọn, pin Lithium hoặc liên hệ {BUSINESS_INFO.hotlineDisplay}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function FavoritesPage() {
  const { products, favoriteIds } = useApp();
  const saved = products.filter((p) => favoriteIds.includes(p.id));

  usePageSeo({
    title: 'Sản phẩm yêu thích',
    description: 'Danh sách các dòng xe lăn điện bạn đã lưu để xem lại hoặc so sánh.',
    canonicalPath: '/yeu-thich',
    noIndex: true,
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49]">
          Sản phẩm đã lưu ({saved.length})
        </h1>
        {saved.length === 0 ? (
          <div className="bg-white border border-[#DCE8F0] rounded-2xl p-10 text-center space-y-3">
            <Heart className="w-9 h-9 text-[#94A3B8] mx-auto" />
            <p className="font-bold text-[#082B49]">Bạn chưa lưu mẫu xe nào</p>
            <Link to="/xe-lan-dien" className="inline-flex px-5 py-2.5 rounded-lg bg-[#005B96] text-white text-xs font-semibold">
              Khám phá danh mục xe lăn điện
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} listName="favorites" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AboutPage() {
  const { siteConfig } = useApp();

  usePageSeo({
    title: `Giới thiệu ${BUSINESS_INFO.legalName}`,
    description: `${BUSINESS_INFO.legalName} – ${BUSINESS_INFO.slogan}. Lĩnh vực: ${BUSINESS_INFO.field}.`,
    canonicalPath: '/gioi-thieu',
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] pb-16">
      <section className="bg-white border-b border-[#DCE8F0] py-10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">Về chúng tôi</p>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#082B49] leading-tight">
              {BUSINESS_INFO.legalName}
            </h1>
            <p className="text-sm font-bold text-[#008F59]">{BUSINESS_INFO.slogan}</p>
            <p className="text-sm text-[#385166] leading-relaxed">
              HAKASI hoạt động trong lĩnh vực {BUSINESS_INFO.field.toLowerCase()}, tập trung vào 6 dòng sản phẩm chính thức: HAKASI HKS 06, HAKASI HKS 03, HAKASI HKS 02 Plus, HAKASI HKS 01 Plus, HAKASI HKS 02 và HAKASI HKS 01.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#DCE8F0]">
              <SafeImage src={HAKASI_IMAGES.lifestyle} alt="HAKASI Smart Mobility & Healthcare" className="w-full h-full object-contain bg-white p-3" />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-3 text-sm">
          <h2 className="text-lg font-bold text-[#082B49] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#008F59]" />
            <span>Nguyên tắc minh bạch thông tin</span>
          </h2>
          <ul className="space-y-2 text-xs text-[#385166] list-disc pl-5 leading-relaxed">
            <li>Chỉ công bố giá bán, thông số kỹ thuật, xuất xứ và chứng nhận sau khi có hồ sơ xác nhận.</li>
            <li>Tách riêng dữ liệu mẫu kiểm thử [DEMO] khỏi 6 dòng xe thương mại HAKASI.</li>
            <li>Không sử dụng hình ảnh gây thương hại hay đưa ra cam kết điều trị/chữa bệnh.</li>
            <li>Không hiển thị đánh giá khách hàng, mã số thuế hoặc địa chỉ giả lập.</li>
          </ul>
        </div>

        <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-3 text-xs text-[#385166]">
          <h2 className="text-lg font-bold text-[#082B49]">Thông tin định danh doanh nghiệp</h2>
          <p><strong>Đơn vị:</strong> {BUSINESS_INFO.legalName}</p>
          <p><strong>Thương hiệu:</strong> {BUSINESS_INFO.brand} (Logo chữ bản Demo)</p>
          <p><strong>Hotline:</strong> <a href={BUSINESS_INFO.telHref} className="text-[#005B96] font-bold font-mono-tabular">{BUSINESS_INFO.hotlineDisplay}</a></p>
          <p><strong>Email:</strong> <a href={BUSINESS_INFO.mailtoHref} className="text-[#005B96]">{BUSINESS_INFO.email}</a></p>
          <p><strong>Địa chỉ:</strong> {siteConfig.verifiedAddress}</p>
          <p><strong>Mã số thuế:</strong> {siteConfig.taxCode || 'Chờ doanh nghiệp cung cấp'}</p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { siteConfig } = useApp();

  usePageSeo({
    title: 'Liên hệ tư vấn xe lăn điện HAKASI',
    description: `Liên hệ ${BUSINESS_INFO.legalName} qua hotline ${BUSINESS_INFO.hotlineDisplay} hoặc email ${BUSINESS_INFO.email}.`,
    canonicalPath: '/lien-he',
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">Liên hệ trực tiếp</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
              Kết nối với đội ngũ HAKASI
            </h1>
            <p className="text-sm text-[#4B6478] mt-2 leading-relaxed">
              Hỗ trợ giải đáp thông số, báo giá, phương án giao hàng và hướng dẫn tra cứu bảo hành.
            </p>
          </div>

          <div className="bg-white border border-[#DCE8F0] rounded-2xl p-6 space-y-4 text-sm">
            <p className="font-bold text-[#082B49]">{BUSINESS_INFO.legalName}</p>
            <a href={BUSINESS_INFO.telHref} className="flex items-center gap-3 text-[#005B96] font-bold">
              <Phone className="w-4 h-4 text-[#008F59]" />
              <span className="font-mono-tabular">{BUSINESS_INFO.hotlineDisplay}</span>
            </a>
            <a href={BUSINESS_INFO.mailtoHref} className="flex items-center gap-3 text-[#172B3A] hover:text-[#005B96]">
              <Mail className="w-4 h-4 text-[#007BC4]" />
              <span className="break-all">{BUSINESS_INFO.email}</span>
            </a>
            <div className="flex items-start gap-3 text-xs text-[#4B6478]">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{siteConfig.verifiedAddress}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <QuoteForm source="Trang liên hệ" />
        </div>
      </div>
    </div>
  );
}

export function PolicyPage() {
  const { slug = '' } = useParams();
  const policy = POLICIES[slug];

  usePageSeo({
    title: policy ? policy.title : 'Không tìm thấy trang chính sách',
    description: policy?.summary || '',
    canonicalPath: policy ? `/chinh-sach/${policy.slug}` : '/chinh-sach/dieu-khoan',
    noIndex: !policy,
  });

  if (!policy) return <NotFoundPage />;

  return (
    <div className="bg-[#F5F8FA] min-h-[70vh] py-10 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
          <Link to="/" className="hover:text-[#005B96]">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#082B49] font-medium">{policy.title}</span>
        </nav>

        <article className="bg-white border border-[#DCE8F0] rounded-2xl p-6 sm:p-10 space-y-6">
          <header className="pb-5 border-b border-[#EAF5FC] space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B49]">{policy.title}</h1>
            <p className="text-xs text-[#5E768A]">Trạng thái cập nhật: {policy.updatedAt}</p>
            <p className="text-sm text-[#385166]">{policy.summary}</p>
          </header>

          {policy.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-bold text-[#082B49]">{sec.heading}</h2>
              {sec.body.map((p) => (
                <p key={p} className="text-sm text-[#172B3A] leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  usePageSeo({
    title: '404 – Không tìm thấy trang',
    description: 'Trang bạn tìm kiếm không tồn tại trên hệ thống HAKASI.',
    noIndex: true,
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-[#DCE8F0] rounded-2xl p-8 text-center space-y-4">
        <p className="text-4xl font-bold text-[#005B96] font-mono-tabular">404</p>
        <h1 className="text-xl font-bold text-[#082B49]">Không tìm thấy nội dung</h1>
        <p className="text-sm text-[#4B6478]">
          Đường dẫn có thể đã thay đổi hoặc không tồn tại. Vui lòng quay lại trang chủ hoặc xem danh mục sản phẩm HAKASI.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link to="/" className="min-h-[42px] px-4 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold inline-flex items-center">
            Về trang chủ
          </Link>
          <Link to="/xe-lan-dien" className="min-h-[42px] px-4 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center">
            Xem xe lăn điện
          </Link>
        </div>
      </div>
    </div>
  );
}
