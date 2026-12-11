import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  FileText,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BUSINESS_INFO,
  HAKASI_BRAND,
  PROMO_BANNERS,
  VIDEO_GUIDES,
} from '../data/catalog.ts';
import { FAQS } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import { submitProductReview } from '../services/firestoreService.ts';
import type { VideoGuide } from '../types/hakasi.ts';
import { CategoryGrid } from '../components/CategoryGrid.tsx';
import { FAQAccordion } from '../components/FAQAccordion.tsx';
import { FoldingViewer } from '../components/FoldingViewer.tsx';
import { VideoGuideModal } from '../components/GlobalModals.tsx';
import { HakasiWave } from '../components/HakasiWave.tsx';
import { HeroBanner } from '../components/HeroBanner.tsx';
import { JoystickSimulator } from '../components/JoystickSimulator.tsx';
import { MobilityFinder } from '../components/MobilityFinder.tsx';
import { NeedsGrid } from '../components/NeedsGrid.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductHotspots } from '../components/ProductHotspots.tsx';
import { PurchaseTimeline } from '../components/PurchaseTimeline.tsx';
import { QuoteForm } from '../components/QuoteForm.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TrustBar } from '../components/TrustBar.tsx';

const BENEFITS = [
  {
    icon: Compass,
    title: 'Phù hợp chính xác không gian sống',
    detail: 'Đối chiếu chiều rộng cửa phòng, hành lang và bán kính quay đầu giúp di chuyển nhẹ nhàng ngay trong nhà.',
  },
  {
    icon: ShieldCheck,
    title: 'An toàn theo đúng giới hạn kỹ thuật',
    detail: 'Kiểm tra rõ tải trọng định mức, cơ cấu phanh điện từ và vị trí lắp cần gạt thuận tay người dùng.',
  },
  {
    icon: HeartHandshake,
    title: 'Nâng cao tính tự chủ hằng ngày',
    detail: 'Hỗ trợ người cao tuổi và người hạn chế đi lại chủ động hơn trong sinh hoạt, giảm bớt sức nâng đẩy cho người thân.',
  },
  {
    icon: Sparkles,
    title: 'Minh bạch thông số & hậu mãi',
    detail: 'Mọi báo giá đều rõ nguồn gốc, phiên bản pin/ắc quy, điều kiện giao hàng và đầu mối hỗ trợ kỹ thuật 0335 768 888.',
  },
];

export function HomePage() {
  const { products, articles, approvedReviews, siteConfig, openQuoteModal, pushToast } = useApp();
  const [techTab, setTechTab] = useState<'hotspots' | 'folding' | 'joystick'>('hotspots');
  const [activeVideo, setActiveVideo] = useState<VideoGuide | null>(null);
  const [lightboxImg, setLightboxImg] = useState<{ src: string; caption: string } | null>(null);

  const [revName, setRevName] = useState('');
  const [revSlug, setRevSlug] = useState('hakasi-hks-06');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSending, setRevSending] = useState(false);

  const hidden = new Set(siteConfig.hiddenSections);
  const show = (key: string) => !hidden.has(key);

  const officialProducts = products
    .filter((p) => !p.isDemo)
    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
  const publishedArticles = articles.filter((a) => a.status === 'Xuất bản').slice(0, 4);

  usePageSeo({
    title: 'HAKASI – Tự do di chuyển, nâng tầm cuộc sống | 6 dòng xe lăn điện chính thức',
    description: `${BUSINESS_INFO.legalName} – ${BUSINESS_INFO.slogan}. Khám phá 6 dòng xe lăn điện HAKASI: HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02, HKS 01 cùng 6 bảng Catalogue kỹ thuật gốc. Hotline: ${BUSINESS_INFO.hotlineDisplay}.`,
    canonicalPath: '/',
    ogImage: HAKASI_BRAND.logoUrl,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.slice(0, 6).map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
  });

  const handleOpenVideoById = (id: string) => {
    const found = VIDEO_GUIDES.find((v) => v.id === id);
    if (found) setActiveVideo(found);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (revName.trim().length < 2 || revComment.trim().length < 5) {
      pushToast({
        title: 'Vui lòng nhập đủ tên và nhận xét (tối thiểu 5 ký tự)',
        tone: 'warning',
      });
      return;
    }
    setRevSending(true);
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: revSlug,
          authorName: revName.trim(),
          rating: revRating,
          comment: revComment.trim(),
        }),
      });
      await submitProductReview({
        productSlug: revSlug,
        authorName: revName.trim(),
        rating: revRating,
        comment: revComment.trim(),
      });
      setRevName('');
      setRevComment('');
      pushToast({
        title: 'Đã gửi nhận xét chờ kiểm duyệt',
        description: 'Nhận xét của bạn sẽ hiển thị sau khi quản trị viên HAKASI xác minh và phê duyệt.',
        tone: 'success',
      });
    } catch {
      pushToast({ title: 'Không thể gửi đánh giá lúc này', tone: 'error' });
    } finally {
      setRevSending(false);
    }
  };

  const hasVerifiedAddress =
    Boolean(siteConfig.verifiedAddress) &&
    !siteConfig.verifiedAddress.toLowerCase().includes('chờ doanh nghiệp');

  return (
    <div>
      {/* 4. Hero Banner */}
      <HeroBanner />

      {/* 5. Brand Trust Bar */}
      {show('trust-bar') && <TrustBar />}

      {/* 6. Product Categories */}
      {show('categories') && <CategoryGrid />}

      {/* 7. Need-Based Groups */}
      {show('needs') && <NeedsGrid />}

      {/* 8. Featured 6 Official HAKASI Models (3x2 desktop grid) */}
      {show('featured-products') && (
        <section aria-labelledby="featured-heading" className="py-14 sm:py-16 bg-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                  CÔNG NGHỆ HỖ TRỢ DI CHUYỂN
                </p>
                <h2 id="featured-heading" className="text-2xl sm:text-3xl font-extrabold text-[#142D49] mt-1 tracking-tight">
                  KHÁM PHÁ 6 DÒNG XE LĂN ĐIỆN HAKASI
                </h2>
                <p className="text-sm text-[#4B6478] mt-1.5 max-w-2xl">
                  Toàn bộ 6 model sử dụng hình ảnh thực tế và thông số tổng hợp trực tiếp từ Catalogue đối tác. Giá bán chính thức được xác nhận trực tiếp theo từng cấu hình pin/ắc quy.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/catalogue-xe-lan-dien-hakasi"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8E6F3] text-xs font-semibold text-[#073A9B] hover:border-[#008CE5] whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>6 Catalogue gốc</span>
                </Link>
                <Link
                  to="/xe-lan-dien"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#073A9B] hover:text-[#008CE5] whitespace-nowrap"
                >
                  <span>Xem bộ lọc đầy đủ</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {officialProducts.map((product) => (
                <ProductCard key={product.id} product={product} listName="homepage_featured" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8B. 3 Horizontal Promo Banners (HTML/CSS + Real Studio Photos) */}
      {show('promo-banners') && (
        <section id="promo-banners" aria-label="Điểm nổi bật theo nhóm cấu hình HAKASI" className="py-10 sm:py-12 bg-[#F5F8FC] border-y border-[#E3EDF7]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-5">
            {PROMO_BANNERS.map((banner, idx) => {
              const liveProduct = officialProducts.find((p) => p.slug === banner.modelSlug);
              const imgUrl = liveProduct?.gallery[0]?.thumbUrl || banner.image;
              const toneClass =
                banner.tone === 'navy'
                  ? 'from-[#073A9B] via-[#005BCB] to-[#007AD9] text-white'
                  : banner.tone === 'green'
                    ? 'from-[#F2FBF0] via-white to-[#E4F7DB] text-[#142D49] border border-[#389500]/25'
                    : 'from-[#EAF6FF] via-white to-[#DDF3FF] text-[#142D49] border border-[#008CE5]/25';
              const isDark = banner.tone === 'navy';
              const reverse = idx === 1;
              return (
                <div
                  key={banner.id}
                  className={`rounded-2xl bg-gradient-to-r ${toneClass} p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-sm`}
                >
                  <div className={`md:col-span-8 space-y-3 ${reverse ? 'md:order-2' : ''}`}>
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isDark
                          ? 'text-[#65C900]'
                          : banner.tone === 'green'
                            ? 'text-[#389500]'
                            : 'text-[#008CE5]'
                      }`}
                    >
                      {banner.kicker}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
                      {banner.title}
                    </h3>
                    <p className={`text-xs sm:text-sm leading-relaxed max-w-2xl ${isDark ? 'text-white/90' : 'text-[#385166]'}`}>
                      {banner.description}
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <Link
                        to={`/xe-lan-dien/${banner.modelSlug}`}
                        className={`h-10 px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                          isDark
                            ? 'bg-white text-[#073A9B] hover:bg-[#DDF3FF]'
                            : 'bg-[#073A9B] text-white hover:bg-[#005BCB]'
                        }`}
                      >
                        <span>Xem chi tiết {banner.modelCode}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          openQuoteModal({
                            productCode: banner.modelCode,
                            productName: `HAKASI ${banner.modelCode}`,
                            source: 'Banner ngang trang chủ',
                          })
                        }
                        className={`h-10 px-4 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          isDark
                            ? 'border-white/40 bg-white/10 text-white hover:bg-white/20'
                            : 'border-[#389500] text-[#389500] bg-white hover:bg-[#389500] hover:text-white'
                        }`}
                      >
                        Nhận báo giá
                      </button>
                    </div>
                  </div>
                  <div className={`md:col-span-4 flex justify-center ${reverse ? 'md:order-1' : 'md:justify-end'}`}>
                    <div className="w-44 sm:w-52 aspect-square rounded-2xl bg-white p-2.5 shadow-md border border-white/60">
                      <SafeImage
                        src={imgUrl}
                        alt={banner.imageAlt}
                        className="w-full h-full object-contain"
                        fallbackLabel={banner.modelCode}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 9. Smart Mobility Finder */}
      {show('mobility-finder') && <MobilityFinder />}

      {/* 10. Technology & Structure Interactive Hub */}
      {show('technology') && (
        <section aria-labelledby="tech-heading" className="relative pt-14 sm:pt-16 pb-20 bg-[#F5F8FC] overflow-hidden">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#389500]">
                  Công nghệ &amp; trải nghiệm tương tác
                </p>
                <h2 id="tech-heading" className="text-2xl sm:text-3xl font-bold text-[#142D49] mt-1">
                  Tìm hiểu cấu tạo, kích thước gấp &amp; điều khiển Joystick
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Chọn mô-đun công nghệ tương tác"
                className="inline-flex bg-white border border-[#D8E6F3] rounded-xl p-1 gap-1 self-start overflow-x-auto max-w-full"
              >
                {(
                  [
                    { id: 'hotspots', label: 'Điểm cấu tạo 6 mẫu' },
                    { id: 'folding', label: 'Kích thước & gấp an toàn' },
                    { id: 'joystick', label: 'Mô phỏng Joystick' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={techTab === tab.id}
                    onClick={() => setTechTab(tab.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      techTab === tab.id
                        ? 'bg-[#073A9B] text-white'
                        : 'text-[#385166] hover:bg-[#F5F8FC]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {techTab === 'hotspots' && <ProductHotspots onOpenVideo={handleOpenVideoById} />}
            {techTab === 'folding' && <FoldingViewer />}
            {techTab === 'joystick' && <JoystickSimulator />}
          </div>
          <HakasiWave variant="subtle-bottom" fill="#FFFFFF" />
        </section>
      )}

      {/* 11. Compact 6-Model Comparison Preview */}
      {show('compare-preview') && (
        <section aria-labelledby="compare-heading" className="py-14 sm:py-16 bg-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                  HAKASI Compare · 6 Model
                </p>
                <h2 id="compare-heading" className="text-2xl sm:text-3xl font-bold text-[#142D49] mt-1">
                  Bảng đối chiếu nhanh 6 dòng xe lăn điện HAKASI
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Link
                  to="/catalogue-xe-lan-dien-hakasi"
                  className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] text-[#073A9B] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" />
                  <span>6 Catalogue gốc</span>
                </Link>
                <Link
                  to="/so-sanh-xe-lan-dien"
                  className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#073A9B] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#005BCB] whitespace-nowrap"
                >
                  <span>So sánh đầy đủ 19 tiêu chí</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#D8E6F3] rounded-2xl shadow-sm">
              <table className="w-full min-w-[900px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#073A9B] text-white text-xs">
                    <th scope="col" className="py-3.5 px-4 font-semibold w-40 sticky left-0 bg-[#073A9B] z-10">
                      Tiêu chí
                    </th>
                    {officialProducts.map((p) => (
                      <th key={p.id} scope="col" className="py-3 px-3 font-semibold text-center align-bottom">
                        <Link to={`/xe-lan-dien/${p.slug}`} className="group inline-flex flex-col items-center gap-1.5">
                          <span className="w-14 h-14 rounded-lg bg-white p-1 block shadow-sm">
                            <SafeImage
                              src={p.gallery[0]?.thumbUrl || p.gallery[0]?.url || ''}
                              alt={p.name}
                              className="w-full h-full object-contain"
                            />
                          </span>
                          <span className="group-hover:text-[#DDF3FF] whitespace-nowrap">{p.code}</span>
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EEF6] text-xs">
                  <tr className="bg-white">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-white border-r border-[#E5EEF6]">
                      Khung xe
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center text-[#172B3A]">
                        {p.structured.frameMaterial || 'Chưa cập nhật'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-[#F8FBFE]">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-[#F8FBFE] border-r border-[#E5EEF6]">
                      Động cơ
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#142D49]">
                        {p.structured.motorPowerW ? `${p.structured.motorPowerW}W × 2 (${p.structured.totalPowerW}W)` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-white">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-white border-r border-[#E5EEF6]">
                      Nguồn điện
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center text-[#172B3A]">
                        {p.structured.batteryTypes && p.structured.batteryTypes.length > 1
                          ? 'Ắc quy / Pin Lithium'
                          : p.structured.batteryType || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-[#F8FBFE]">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-[#F8FBFE] border-r border-[#E5EEF6]">
                      Trọng lượng tịnh
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center font-mono-tabular text-[#142D49]">
                        {p.structured.weightKg ? `${p.structured.weightKg} kg` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-white">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-white border-r border-[#E5EEF6]">
                      Bánh sau
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center font-mono-tabular text-[#142D49]">
                        {p.structured.rearWheelInch ? `${p.structured.rearWheelInch} inch` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-[#F8FBFE]">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-[#F8FBFE] border-r border-[#E5EEF6]">
                      Chiều rộng mở
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center font-mono-tabular text-[#142D49]">
                        {p.structured.openWidthCm ? `${p.structured.openWidthCm} cm` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-white">
                    <th scope="row" className="py-3 px-4 font-semibold text-[#142D49] sticky left-0 bg-white border-r border-[#E5EEF6]">
                      Giá &amp; báo giá
                    </th>
                    {officialProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-center space-y-1">
                        <span className="block font-semibold text-[#073A9B]">{formatVnd(p.price)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            openQuoteModal({
                              productCode: p.code,
                              productName: p.name,
                              source: 'Bảng so sánh 6 mẫu trang chủ',
                            })
                          }
                          className="text-[11px] font-semibold text-[#389500] hover:underline cursor-pointer"
                        >
                          Nhận báo giá →
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 12. Video & Usage Guides */}
      {show('videos') && (
        <section aria-labelledby="videos-heading" className="py-14 sm:py-16 bg-[#F5F8FA]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
                Hướng dẫn trực quan có phụ đề
              </p>
              <h2 id="videos-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
                Video &amp; cẩm nang sử dụng an toàn
              </h2>
              <p className="text-sm text-[#4B6478] mt-1.5">
                Bấm từng chủ đề để mở hướng dẫn theo từng bước kèm văn bản đầy đủ (không tự phát âm thanh).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {VIDEO_GUIDES.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className="group text-left bg-white border border-[#DCE8F0] rounded-xl overflow-hidden hover:border-[#007BC4] hover:shadow-[0_10px_24px_rgba(8,43,73,0.08)] transition-all flex flex-col cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full bg-white border-b border-[#E5EEF6] p-3 overflow-hidden">
                    <SafeImage
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-[#073A9B]/10 group-hover:bg-[#073A9B]/20 transition-colors flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-white/95 text-[#005B96] inline-flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <PlayCircle className="w-6 h-6" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 text-[11px] font-medium bg-[#082B49]/85 text-white px-2 py-0.5 rounded">
                      {vid.durationLabel}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-semibold text-[#008F59]">{vid.topic}</span>
                    <h3 className="text-sm sm:text-base font-bold text-[#082B49] mt-1 leading-snug group-hover:text-[#007BC4] transition-colors">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-[#4B6478] mt-2 leading-relaxed line-clamp-2">{vid.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 13. Benefits of Choosing the Right Device */}
      {show('benefits') && (
        <section aria-labelledby="benefits-heading" className="py-14 sm:py-16 bg-white border-y border-[#EAF5FC]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#008F59]">
                Đồng hành cùng gia đình
              </p>
              <h2 id="benefits-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
                Lợi ích khi lựa chọn thiết bị phù hợp ngay từ đầu
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.title} className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EAF5FC] text-[#005B96] inline-flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[#082B49]">{b.title}</h3>
                    <p className="text-sm text-[#4B6478] leading-relaxed">{b.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 14. Purchase & Consultation Timeline */}
      {show('timeline') && <PurchaseTimeline />}

      {/* 15. Warranty, Maintenance & Technical Support Callout */}
      {show('warranty-banner') && (
        <section aria-labelledby="warranty-heading" className="py-14 bg-gradient-to-r from-[#082B49] to-[#005B96] text-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC] inline-flex items-center gap-1.5">
                <Wrench className="w-4 h-4" aria-hidden="true" />
                <span>Trung tâm bảo hành &amp; hỗ trợ kỹ thuật</span>
              </p>
              <h2 id="warranty-heading" className="text-2xl sm:text-3xl font-bold">
                Tra cứu bảo hành trực tuyến &amp; đặt lịch kiểm tra thiết bị
              </h2>
              <p className="text-sm text-[#DCECF8] leading-relaxed">
                Không tự ý tháo mở hệ thống phanh, pin/ắc quy hoặc cụm Joystick. Gửi yêu cầu kiểm tra kỹ thuật trực tuyến hoặc tra cứu hồ sơ bảo hành bằng mã và 4 số cuối điện thoại.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/tra-cuu-bao-hanh"
                className="min-h-[48px] px-5 py-3 rounded-lg bg-white text-[#082B49] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#EAF5FC] transition-colors whitespace-nowrap"
              >
                Tra cứu bảo hành
              </Link>
              <Link
                to="/bao-hanh-ky-thuat"
                className="min-h-[48px] px-5 py-3 rounded-lg bg-[#008F59] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#007246] transition-colors whitespace-nowrap"
              >
                Đặt lịch bảo dưỡng
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 16. Official Product & Catalogue Gallery */}
      {show('gallery') && (
        <section aria-labelledby="gallery-heading" className="py-14 sm:py-16 bg-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                  Thư viện hình ảnh chính thức HAKASI
                </p>
                <h2 id="gallery-heading" className="text-2xl sm:text-3xl font-bold text-[#142D49] mt-1">
                  Toàn cảnh 6 dòng sản phẩm &amp; Catalogue kỹ thuật gốc
                </h2>
                <p className="text-sm text-[#4B6478] mt-1">
                  Bấm vào từng ảnh để xem phóng to, hoặc mở thư viện Catalogue để zoom 350% và tải bảng thông số JPG gốc.
                </p>
              </div>
              <Link
                to="/catalogue-xe-lan-dien-hakasi"
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" />
                <span>Xem &amp; tải 6 Catalogue gốc</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {officialProducts.map((p) => {
                const imgUrl = p.gallery[0]?.url || '';
                const caption = `${p.name} – ${p.visualCue || p.shortDescription}`;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLightboxImg({ src: imgUrl, caption })}
                    className="group relative rounded-2xl overflow-hidden bg-white border border-[#D8E6F3] hover:border-[#008CE5] hover:shadow-md transition-all text-left cursor-zoom-in flex flex-col"
                  >
                    <div className="relative aspect-square w-full bg-white p-3">
                      <SafeImage
                        src={p.gallery[0]?.thumbUrl || imgUrl}
                        alt={p.gallery[0]?.alt || p.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#073A9B] text-white inline-flex items-center justify-center shadow">
                        <Search className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="px-4 py-3 bg-[#F8FBFE] border-t border-[#E5EEF6]">
                      <p className="text-xs font-bold text-[#142D49]">{p.name}</p>
                      <p className="text-[11px] text-[#4B6478] line-clamp-1 mt-0.5">
                        {p.visualCue || `${p.structured.frameMaterial} · ${p.structured.weightKg} kg`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 17. Customer Reviews (Zero fake reviews) */}
      {show('reviews') && (
        <section aria-labelledby="reviews-heading" className="py-14 sm:py-16 bg-[#F5F8FA]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
                  Phản hồi minh bạch
                </p>
                <h2 id="reviews-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49]">
                  Đánh giá từ khách hàng
                </h2>

                {approvedReviews.length === 0 ? (
                  <div className="bg-white border border-[#DCE8F0] rounded-xl p-6 space-y-2">
                    <p className="text-base font-bold text-[#082B49]">Chưa có đánh giá</p>
                    <p className="text-sm text-[#4B6478] leading-relaxed">
                      HAKASI cam kết không hiển thị đánh giá hoặc số sao giả lập. Các nhận xét thực tế sau khi được khách hàng gửi và quản trị viên kiểm duyệt sẽ tự động hiển thị tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {approvedReviews.slice(0, 6).map((rev) => (
                      <article key={rev.id} className="bg-white border border-[#DCE8F0] rounded-xl p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#082B49]">{rev.authorName}</p>
                            <p className="text-xs text-[#5E768A]">
                              {rev.verifiedPurchase ? 'Đã xác minh mua hàng' : 'Khách hàng gửi nhận xét'} · {rev.createdAtLabel}
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5 text-[#F97316]" aria-label={`${rev.rating} trên 5 sao`}>
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-[#172B3A] leading-relaxed">{rev.comment}</p>
                        {rev.adminReply && (
                          <div className="p-3 rounded-lg bg-[#EAF5FC] text-xs text-[#082B49]">
                            <strong>Phản hồi từ HAKASI:</strong> {rev.adminReply}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-white border border-[#DCE8F0] rounded-xl p-6">
                <h3 className="text-base font-bold text-[#082B49]">Gửi nhận xét của bạn</h3>
                <p className="text-xs text-[#4B6478] mt-1">
                  Đánh giá mới được lưu ở trạng thái chờ kiểm duyệt trước khi xuất bản.
                </p>
                <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3 text-sm">
                  <div>
                    <label htmlFor="hr-model" className="block text-xs font-semibold text-[#082B49] mb-1">
                      Sản phẩm
                    </label>
                    <select
                      id="hr-model"
                      value={revSlug}
                      onChange={(e) => setRevSlug(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] bg-white text-xs"
                    >
                      {officialProducts.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hr-name" className="block text-xs font-semibold text-[#082B49] mb-1">
                      Tên hiển thị
                    </label>
                    <input
                      id="hr-name"
                      type="text"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Ví dụ: Anh Minh"
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] text-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[#082B49] mb-1">Mức độ hài lòng</span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          aria-label={`Chọn ${star} sao`}
                          className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center ${
                            star <= revRating
                              ? 'border-[#F97316] bg-[#FFF7ED] text-[#F97316]'
                              : 'border-[#DCE8F0] text-[#94A3B8]'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${star <= revRating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="hr-comment" className="block text-xs font-semibold text-[#082B49] mb-1">
                      Nội dung nhận xét
                    </label>
                    <textarea
                      id="hr-comment"
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm tư vấn hoặc sử dụng sản phẩm..."
                      className="w-full p-3 rounded-lg border border-[#DCE8F0] text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={revSending}
                    className="w-full min-h-[44px] rounded-lg bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
                  >
                    {revSending ? 'Đang gửi...' : 'Gửi nhận xét chờ duyệt'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 18. Knowledge Center Highlights */}
      {show('knowledge') && (
        <section aria-labelledby="knowledge-heading" className="py-14 sm:py-16 bg-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#008F59]">
                  Healthcare Knowledge Center
                </p>
                <h2 id="knowledge-heading" className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">
                  Kiến thức &amp; hướng dẫn chọn xe lăn điện
                </h2>
              </div>
              <Link
                to="/kien-thuc"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B96] hover:text-[#082B49] whitespace-nowrap shrink-0"
              >
                <span>Xem tất cả bài viết</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {publishedArticles.map((art) => (
                <article
                  key={art.id}
                  className="bg-white border border-[#DCE8F0] rounded-xl overflow-hidden hover:border-[#007BC4] transition-colors flex flex-col"
                >
                  <Link to={`/kien-thuc/${art.slug}`} className="block aspect-[16/10] bg-white border-b border-[#E5EEF6] p-2 overflow-hidden">
                    <SafeImage
                      src={art.coverImage}
                      alt={art.title}
                      className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-[11px] font-medium text-[#5E768A]">{art.publishedAt}</p>
                    <h3 className="text-sm font-bold text-[#082B49] mt-1 leading-snug line-clamp-2">
                      <Link to={`/kien-thuc/${art.slug}`} className="hover:text-[#007BC4]">
                        {art.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#4B6478] mt-2 leading-relaxed line-clamp-3 flex-1">
                      {art.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 19. Frequently Asked Questions */}
      {show('faq') && (
        <section aria-label="Câu hỏi thường gặp" className="py-14 sm:py-16 bg-[#F5F8FA]">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6">
            <FAQAccordion items={FAQS} />
          </div>
        </section>
      )}

      {/* 20. Consultation & Quote Form + Verified Contact Column */}
      {show('quote-form') && (
        <section aria-labelledby="home-quote-heading" className="relative pt-14 sm:pt-16 pb-20 bg-white overflow-hidden">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#008CE5]">
                  Trung tâm tư vấn khách hàng
                </p>
                <h2 id="home-quote-heading" className="text-2xl sm:text-3xl font-bold text-[#142D49] mt-1">
                  Cần hỗ trợ đo đạc &amp; báo giá chi tiết?
                </h2>
                <p className="text-sm text-[#4B6478] mt-2 leading-relaxed">
                  Gửi thông tin liên hệ hoặc gọi trực tiếp để được HAKASI cung cấp bảng giá và thông số xác nhận mới nhất cho cả 6 dòng xe: HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02 và HKS 01.
                </p>
              </div>

              <div className="space-y-3 bg-[#F5F8FA] border border-[#DCE8F0] rounded-xl p-5 text-sm">
                <p className="font-bold text-[#082B49]">{BUSINESS_INFO.legalName}</p>
                <a
                  href={BUSINESS_INFO.telHref}
                  onClick={() => trackEvent('click_call', { source: 'home_contact_card' })}
                  className="flex items-center gap-3 text-[#005B96] font-bold hover:underline"
                >
                  <Phone className="w-4 h-4 text-[#008F59] shrink-0" />
                  <span className="font-mono-tabular">{BUSINESS_INFO.hotlineDisplay}</span>
                </a>
                <a
                  href={BUSINESS_INFO.mailtoHref}
                  onClick={() => trackEvent('click_email', { source: 'home_contact_card' })}
                  className="flex items-center gap-3 text-[#172B3A] hover:text-[#005B96]"
                >
                  <Mail className="w-4 h-4 text-[#007BC4] shrink-0" />
                  <span className="break-all">{BUSINESS_INFO.email}</span>
                </a>
                <div className="flex items-start gap-3 text-xs text-[#4B6478]">
                  <MapPin className="w-4 h-4 text-[#5E768A] shrink-0 mt-0.5" />
                  <div>
                    <p>Địa chỉ: {siteConfig.verifiedAddress}</p>
                    {!hasVerifiedAddress && (
                      <p className="text-[11px] text-[#5E768A] mt-0.5">
                        Bản đồ Google Maps sẽ chỉ được hiển thị sau khi doanh nghiệp cập nhật địa chỉ đã xác minh trong trang quản trị.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <QuoteForm source="Trang chủ" />
            </div>
          </div>
          <HakasiWave variant="subtle-bottom" fill="#F5F8FC" />
        </section>
      )}

      {/* Video Guide Modal */}
      <VideoGuideModal video={activeVideo} onClose={() => setActiveVideo(null)} />

      {/* Reference Gallery Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImg.caption}
          className="fixed inset-0 z-50 bg-[#082B49]/92 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label="Đóng ảnh"
            className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <figure className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxImg.src}
              alt={lightboxImg.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            <figcaption className="text-center text-xs text-white/90">{lightboxImg.caption}</figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
