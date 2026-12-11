import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  ChevronDown,
  Database,
  Download,
  FileEdit,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquareText,
  Package,
  QrCode,
  RefreshCw,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO, CATALOGUE_VERIFICATION_ITEMS, HOMEPAGE_SECTIONS } from '../data/catalog.ts';
import {
  DEMO_CONSULTATION_SEED,
  DEMO_DEALER_SEED,
  DEMO_ORDER_SEED,
  DEMO_SERIAL_SEED,
  DEMO_SERVICE_SEED,
  DEMO_WARRANTY_SEED,
} from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import {
  adminCreateSerial,
  adminCreateWarrantyRecord,
  adminDeleteReview,
  adminModerateReview,
  adminSaveProductOverride,
  adminSaveSiteConfig,
  adminSeedDemoRecords,
  adminTransitionSerialTransactional,
  adminUpdateConsultation,
  adminUpdateDealerStatus,
  adminUpdateOrderStatus,
  adminUpdateServiceStatus,
  fetchAdminDashboardCollections,
} from '../services/firestoreService.ts';
import type {
  Article,
  ArticleBlock,
  AuditLogRecord,
  ConsultationRecord,
  DealerRequestRecord,
  OrderRecord,
  ProductOverride,
  ReviewRecord,
  SerialRecord,
  SerialStatus,
  ServiceRequestRecord,
  WarrantyRecord,
} from '../types/hakasi.ts';
import { BannerManager } from '../components/BannerManager.tsx';
import { CMSBlockEditor } from '../components/CMSBlockEditor.tsx';
import { MediaLibraryManager } from '../components/MediaLibraryManager.tsx';
import { SEOManager } from '../components/SEOManager.tsx';

type AdminTab =
  | 'overview'
  | 'consultations'
  | 'orders'
  | 'products'
  | 'media'
  | 'banners'
  | 'serials'
  | 'warranties'
  | 'services'
  | 'dealers'
  | 'reviews'
  | 'cms'
  | 'seo'
  | 'settings'
  | 'logs';

const LEAD_STATUSES: ConsultationRecord['status'][] = [
  'Mới tiếp nhận',
  'Đang tư vấn',
  'Xác nhận nhu cầu',
  'Đã gửi báo giá',
  'Khách hàng xác nhận',
  'Chuyển đơn hàng',
  'Hoàn thành',
  'Tạm hoãn',
  'Không thành công',
];

const ORDER_STATUSES: OrderRecord['status'][] = [
  'Chờ nhân viên xác nhận',
  'Đã xác nhận',
  'Đang giao',
  'Hoàn thành',
  'Đã hủy',
];

const PAYMENT_STATUSES: OrderRecord['paymentStatus'][] = [
  'Chưa thanh toán',
  'Chờ xác nhận',
  'Đã đặt cọc',
  'Đã thanh toán',
];

const SERIAL_STATUSES: SerialStatus[] = [
  'Nhập kho',
  'Có sẵn',
  'Giữ hàng',
  'Đã bán',
  'Bàn giao',
  'Đang bảo hành',
  'Đang kiểm tra',
  'Hàng lỗi',
];

const SERVICE_STATUSES: ServiceRequestRecord['status'][] = [
  'Chờ xác nhận lịch hỗ trợ',
  'Đã liên hệ',
  'Đang kiểm tra',
  'Hoàn thành',
  'Đã hủy',
];

const DEALER_STATUSES: DealerRequestRecord['status'][] = [
  'Mới tiếp nhận',
  'Đang trao đổi',
  'Đã duyệt',
  'Tạm hoãn',
  'Từ chối',
];

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'consultations', label: 'Tư vấn & CRM', icon: MessageSquareText },
  { id: 'orders', label: 'Đơn hàng', icon: ShoppingBag },
  { id: 'products', label: 'Sản phẩm & Giá', icon: Package },
  { id: 'media', label: 'Thư viện Media', icon: Images },
  { id: 'banners', label: 'Quản lý Banner', icon: ImageIcon },
  { id: 'serials', label: 'Kho & Serial', icon: QrCode },
  { id: 'warranties', label: 'Bảo hành', icon: ShieldCheck },
  { id: 'services', label: 'Bảo dưỡng KT', icon: Wrench },
  { id: 'dealers', label: 'Đại lý', icon: Building2 },
  { id: 'reviews', label: 'Đánh giá', icon: Star },
  { id: 'cms', label: 'CMS Bài viết', icon: FileEdit },
  { id: 'seo', label: 'AI SEO & Cụm', icon: Sparkles },
  { id: 'settings', label: 'Cấu hình Web', icon: Settings },
  { id: 'logs', label: 'Nhật ký hệ thống', icon: ScrollText },
];

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export function AdminDashboard() {
  const { authReady, user, isAdmin, signInWithGoogle, signOutUser, products, siteConfig, refreshPublicData, pushToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [showLocalDemo, setShowLocalDemo] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [emailHealth, setEmailHealth] = useState<{ configured: boolean; recipient: string; status: string } | null>(null);

  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [warranties, setWarranties] = useState<WarrantyRecord[]>([]);
  const [services, setServices] = useState<ServiceRequestRecord[]>([]);
  const [dealers, setDealers] = useState<DealerRequestRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [serials, setSerials] = useState<SerialRecord[]>([]);
  const [cmsArticles, setCmsArticles] = useState<Article[]>([]);
  const [overrides, setOverrides] = useState<ProductOverride[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [leadQuery, setLeadQuery] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');

  // New Serial form
  const [newSerial, setNewSerial] = useState('');
  const [newSerialModel, setNewSerialModel] = useState('HKS 06');
  const [serialOrderDrafts, setSerialOrderDrafts] = useState<Record<string, string>>({});

  // New Warranty form
  const [wCode, setWCode] = useState('');
  const [wSerial, setWSerial] = useState('');
  const [wModel, setWModel] = useState('HAKASI HKS 06');
  const [wName, setWName] = useState('');
  const [wPhone, setWPhone] = useState('');
  const [wExpiry, setWExpiry] = useState('Theo phiếu bảo hành xác nhận');

  // Product override edit drafts
  const [priceDrafts, setPriceDrafts] = useState<Record<string, { hasPrice: boolean; price: string; stockStatus: string }>>({});

  // Site settings form
  const [cfgAddress, setCfgAddress] = useState(siteConfig.verifiedAddress);
  const [cfgTax, setCfgTax] = useState(siteConfig.taxCode);
  const [cfgZalo, setCfgZalo] = useState(siteConfig.officialZaloUrl);
  const [cfgHidden, setCfgHidden] = useState<string[]>(siteConfig.hiddenSections);

  // CMS draft passed from AI SEO
  const [pendingCmsDraft, setPendingCmsDraft] = useState<{
    slug: string;
    title: string;
    metaDescription: string;
    categorySlug: string;
    summary: string;
    authorName: string;
    status: 'Bản nháp';
    blocks: ArticleBlock[];
    isAiDraft: true;
    version: 1;
  } | null>(null);

  usePageSeo({
    title: 'Quản trị hệ thống HAKASI',
    description: 'Khu vực quản trị nội bộ Hộ kinh doanh thiết bị y tế HAKASI.',
    canonicalPath: '/admin',
    noIndex: true,
  });

  useEffect(() => {
    setCfgAddress(siteConfig.verifiedAddress);
    setCfgTax(siteConfig.taxCode);
    setCfgZalo(siteConfig.officialZaloUrl);
    setCfgHidden(siteConfig.hiddenSections);
  }, [siteConfig]);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [data, mailResp] = await Promise.all([
        fetchAdminDashboardCollections(),
        fetch('/api/email/status').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      setConsultations(data.consultations);
      setOrders(data.orders);
      setWarranties(data.warranties);
      setServices(data.services);
      setDealers(data.dealers);
      setReviews(data.reviews);
      setSerials(data.serials);
      setCmsArticles(data.articles);
      setOverrides(data.overrides);
      setAuditLogs(data.auditLogs);
      if (mailResp) setEmailHealth(mailResp);
    } catch (err) {
      pushToast({
        title: 'Không thể tải đầy đủ dữ liệu quản trị',
        description: err instanceof Error ? err.message.slice(0, 120) : undefined,
        tone: 'error',
      });
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, pushToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#005B96]" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#DCE8F0] rounded-2xl p-8 space-y-5 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#EAF5FC] text-[#005B96] mx-auto flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#082B49]">Quản trị hệ thống HAKASI</h1>
            <p className="text-xs text-[#4B6478] leading-relaxed">
              {user
                ? `Tài khoản ${user.email} chưa được cấp quyền quản trị. Vui lòng đăng nhập bằng tài khoản quản trị được xác thực.`
                : 'Đăng nhập bằng tài khoản Google quản trị để truy cập yêu cầu tư vấn, đơn hàng, kho Serial, bảo hành, CMS và AI SEO.'}
            </p>
          </div>
          <div className="space-y-2.5">
            {!user ? (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full min-h-[46px] rounded-lg bg-[#005B96] text-white text-sm font-semibold hover:bg-[#082B49] cursor-pointer"
              >
                Đăng nhập Google quản trị
              </button>
            ) : (
              <button
                type="button"
                onClick={signOutUser}
                className="w-full min-h-[46px] rounded-lg bg-[#082B49] text-white text-sm font-semibold cursor-pointer"
              >
                Đăng xuất &amp; đổi tài khoản
              </button>
            )}
            <Link
              to="/"
              className="w-full min-h-[42px] rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#385166] inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại website HAKASI</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayConsultations = showLocalDemo ? [...consultations, ...DEMO_CONSULTATION_SEED] : consultations;
  const displayOrders: OrderRecord[] = showLocalDemo
    ? [...orders, ...DEMO_ORDER_SEED.map((o) => ({ ...o, lookupHash: '' }))]
    : orders;
  const displayWarranties: WarrantyRecord[] = showLocalDemo
    ? [...warranties, ...DEMO_WARRANTY_SEED.map((w) => ({ ...w, lookupHash: '' }))]
    : warranties;
  const displayServices = showLocalDemo ? [...services, ...DEMO_SERVICE_SEED] : services;
  const displayDealers = showLocalDemo ? [...dealers, ...DEMO_DEALER_SEED] : dealers;
  const displaySerials = showLocalDemo ? [...serials, ...DEMO_SERIAL_SEED] : serials;

  const filteredLeads = displayConsultations.filter((c) => {
    if (leadStatusFilter !== 'all' && c.status !== leadStatusFilter) return false;
    if (!leadQuery.trim()) return true;
    const q = leadQuery.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.fullName.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.productName || '').toLowerCase().includes(q)
    );
  });

  const exportLeadsCsv = () => {
    const header = ['Ma', 'Loai', 'Ho ten', 'SDT', 'Email', 'San pham', 'Nhu cau', 'Tinh/TP', 'Trang thai', 'Demo'];
    const rows = filteredLeads.map((l) => [
      l.code,
      l.type,
      l.fullName,
      l.phone,
      l.email || '',
      l.productName || '',
      l.needGroup || '',
      l.province || '',
      l.status,
      l.isDemo ? 'DEMO' : 'THUC',
    ]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hakasi-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      await adminSeedDemoRecords({
        consultations: DEMO_CONSULTATION_SEED,
        warranties: DEMO_WARRANTY_SEED,
        serials: DEMO_SERIAL_SEED,
        dealers: DEMO_DEALER_SEED,
      });
      await loadAll();
      pushToast({ title: 'Đã khởi tạo 8 bản ghi mẫu [DEMO] vào Firestore', tone: 'success' });
    } catch {
      pushToast({ title: 'Không thể khởi tạo dữ liệu mẫu', tone: 'error' });
    } finally {
      setSeeding(false);
    }
  };

  const handleAddSerial = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = newSerial.trim().toUpperCase();
    if (s.length < 4) return;
    await adminCreateSerial({
      serial: s,
      modelCode: newSerialModel,
      sku: newSerialModel.replace(/\s+/g, '-'),
      receivedDate: new Date().toISOString().slice(0, 10),
      status: 'Có sẵn',
      isDemo: false,
    });
    setNewSerial('');
    await loadAll();
    pushToast({ title: `Đã nhập Serial ${s}`, tone: 'success' });
  };

  const handleCreateWarranty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wCode.trim().length < 3 || wPhone.replace(/\D/g, '').length < 4) {
      pushToast({ title: 'Nhập mã bảo hành và SĐT (tối thiểu 4 số cuối)', tone: 'warning' });
      return;
    }
    await adminCreateWarrantyRecord({
      warrantyCode: wCode.trim().toUpperCase(),
      serialNumber: wSerial.trim().toUpperCase() || wCode.trim().toUpperCase(),
      modelName: wModel,
      customerName: wName.trim() || 'Khách hàng HAKASI',
      phone: wPhone.trim(),
      purchaseDate: new Date().toISOString().slice(0, 10),
      warrantyExpiry: wExpiry,
      scope: 'Áp dụng theo phiếu bảo hành xác nhận từ HAKASI.',
      status: 'Chờ kích hoạt',
      isDemo: false,
    });
    setWCode('');
    setWSerial('');
    setWName('');
    setWPhone('');
    await loadAll();
    pushToast({ title: 'Đã tạo hồ sơ bảo hành & khóa tra cứu che ký tự', tone: 'success' });
  };

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#082B49] text-white shrink-0 flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-base font-bold tracking-tight">HAKASI Admin</p>
            <p className="text-[11px] text-[#9CC7E6] truncate max-w-[180px]">{user.email}</p>
          </div>
          <Link to="/" title="Về trang chủ" className="text-xs text-[#9CC7E6] hover:text-white">
            Web →
          </Link>
        </div>

        <nav aria-label="Menu quản trị" className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#007BC4] text-white font-semibold' : 'text-[#CFE4F5] hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 hidden lg:block">
          <button
            type="button"
            onClick={signOutUser}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#CFE4F5] hover:bg-white/10 inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-7 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE8F0]">
          <div>
            <h1 className="text-xl font-bold text-[#082B49]">
              {NAV_ITEMS.find((i) => i.id === tab)?.label}
            </h1>
            <p className="text-xs text-[#4B6478]">{BUSINESS_INFO.legalName}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-2 bg-white border border-[#DCE8F0] rounded-lg px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showLocalDemo}
                onChange={(e) => setShowLocalDemo(e.target.checked)}
                className="accent-[#B45309]"
              />
              <span>Xem thêm mẫu [DEMO] cục bộ</span>
            </label>
            <button
              type="button"
              onClick={loadAll}
              disabled={loadingData}
              className="h-9 px-3 rounded-lg bg-white border border-[#DCE8F0] font-semibold text-[#082B49] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Yêu cầu tư vấn (Firestore)', val: consultations.length, sub: `${consultations.filter((c) => !c.isDemo).length} thực · ${consultations.filter((c) => c.isDemo).length} demo` },
                { label: 'Đơn hàng (Firestore)', val: orders.length, sub: `${orders.filter((o) => o.status === 'Chờ nhân viên xác nhận').length} chờ xác nhận` },
                { label: 'Lịch kỹ thuật / bảo dưỡng', val: services.length, sub: `${services.filter((s) => s.safetyFlag).length} cờ cảnh báo an toàn` },
                { label: 'Đánh giá chờ duyệt', val: reviews.filter((r) => r.status === 'pending').length, sub: `${reviews.filter((r) => r.status === 'approved').length} đã phê duyệt` },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#DCE8F0] rounded-xl p-5">
                  <p className="text-xs text-[#4B6478]">{kpi.label}</p>
                  <p className="text-3xl font-bold text-[#082B49] font-mono-tabular mt-1">{kpi.val}</p>
                  <p className="text-[11px] text-[#5E768A] mt-1">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#DCE8F0] rounded-xl p-5 space-y-3 text-xs">
                <p className="font-bold text-sm text-[#082B49] inline-flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#005B96]" />
                  <span>Trạng thái cổng thông báo Email nội bộ</span>
                </p>
                <p className="text-[#385166]">
                  Hộp thư nhận: <strong className="font-mono-tabular">{emailHealth?.recipient || BUSINESS_INFO.email}</strong>
                </p>
                <p className={`font-semibold ${emailHealth?.configured ? 'text-[#008F59]' : 'text-[#B45309]'}`}>
                  {emailHealth?.status || 'Đang kiểm tra trạng thái cổng email...'}
                </p>
                {!emailHealth?.configured && (
                  <p className="text-[#5E768A] leading-relaxed">
                    Dữ liệu khách hàng vẫn được lưu đầy đủ trong Firestore. Để bật gửi email tự động khi có lead/đơn mới, cấu hình <code className="font-mono-tabular">RESEND_API_KEY</code> + <code className="font-mono-tabular">RESEND_FROM_EMAIL</code> hoặc <code className="font-mono-tabular">EMAIL_WEBHOOK_URL</code> trong biến môi trường máy chủ.
                  </p>
                )}
              </div>

              <div className="bg-white border border-[#DCE8F0] rounded-xl p-5 space-y-3 text-xs">
                <p className="font-bold text-sm text-[#082B49] inline-flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#008F59]" />
                  <span>Khởi tạo dữ liệu mẫu kiểm thử</span>
                </p>
                <p className="text-[#4B6478] leading-relaxed">
                  Ghi có chủ đích 8 bản ghi gắn nhãn <strong>[DEMO]</strong> (3 tư vấn, 2 bảo hành, 2 serial, 1 đại lý) vào Firestore để kiểm thử cập nhật trạng thái và tra cứu thực tế.
                </p>
                <button
                  type="button"
                  onClick={handleSeedDemo}
                  disabled={seeding}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#005B96] text-white font-semibold inline-flex items-center gap-2 hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
                >
                  {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Khởi tạo 8 bản ghi mẫu Demo</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CONSULTATIONS / CRM */}
        {tab === 'consultations' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={leadQuery}
                  onChange={(e) => setLeadQuery(e.target.value)}
                  placeholder="Tìm mã, họ tên, SĐT, sản phẩm..."
                  className="h-9 px-3 rounded-lg border border-[#DCE8F0] bg-white text-xs w-64"
                />
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-[#DCE8F0] bg-white text-xs"
                >
                  <option value="all">Tất cả trạng thái</option>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={exportLeadsCsv}
                className="h-9 px-3.5 rounded-lg bg-[#008F59] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất CSV (Excel)</span>
              </button>
            </div>

            <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F5F8FA] text-[#385166]">
                    <th className="py-3 px-4 font-semibold">Mã</th>
                    <th className="py-3 px-4 font-semibold">Khách hàng</th>
                    <th className="py-3 px-4 font-semibold">Sản phẩm / Nhu cầu</th>
                    <th className="py-3 px-4 font-semibold">Nội dung</th>
                    <th className="py-3 px-4 font-semibold">Trạng thái CRM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF5FC]">
                  {filteredLeads.map((l) => {
                    const isReadonlyLocal = l.id.startsWith('demo-req-');
                    return (
                      <tr key={l.id}>
                        <td className="py-3 px-4 font-mono-tabular font-semibold text-[#082B49] whitespace-nowrap">
                          {l.code}
                          {l.isDemo && <span className="block text-[10px] text-[#B45309]">[DEMO]</span>}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#082B49]">{l.fullName}</p>
                          <p className="font-mono-tabular text-[#005B96]">{l.phone}</p>
                          <p className="text-[11px] text-[#5E768A]">{l.province || l.source}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#172B3A]">{l.productName || 'Tư vấn chung'}</p>
                          <p className="text-[11px] text-[#5E768A]">{l.needGroup} {l.budget ? `· ${l.budget}` : ''}</p>
                        </td>
                        <td className="py-3 px-4 max-w-xs text-[#385166]">{l.message || '—'}</td>
                        <td className="py-3 px-4">
                          {isReadonlyLocal ? (
                            <span className="text-[#5E768A]">{l.status} (cục bộ)</span>
                          ) : (
                            <select
                              value={l.status}
                              onChange={async (e) => {
                                await adminUpdateConsultation(l.id, { status: e.target.value as ConsultationRecord['status'] });
                                await loadAll();
                                pushToast({ title: `Đã cập nhật ${l.code}`, tone: 'success' });
                              }}
                              className="h-8 px-2 rounded border border-[#DCE8F0] bg-white text-xs"
                            >
                              {LEAD_STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredLeads.length === 0 && (
                    <tr><td colSpan={5} className="py-8 text-center text-[#5E768A]">Chưa có yêu cầu tư vấn nào.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F8FA] text-[#385166]">
                  <th className="py-3 px-4 font-semibold">Mã đơn</th>
                  <th className="py-3 px-4 font-semibold">Người nhận</th>
                  <th className="py-3 px-4 font-semibold">Sản phẩm</th>
                  <th className="py-3 px-4 font-semibold">Tổng tiền</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái đơn</th>
                  <th className="py-3 px-4 font-semibold">Thanh toán</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF5FC]">
                {displayOrders.map((o) => {
                  const localOnly = !o.lookupHash;
                  return (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-[#082B49]">
                        {o.orderCode}
                        {o.isDemo && <span className="block text-[10px] text-[#B45309]">[DEMO]</span>}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{o.customerName}</p>
                        <p className="font-mono-tabular text-[#005B96]">{o.phone}</p>
                      </td>
                      <td className="py-3 px-4 max-w-xs">{o.itemsSummary}</td>
                      <td className="py-3 px-4 font-mono-tabular font-bold text-[#005B96]">{formatVnd(o.totalAmount)}</td>
                      <td className="py-3 px-4">
                        {localOnly ? o.status : (
                          <select
                            value={o.status}
                            onChange={async (e) => {
                              await adminUpdateOrderStatus(o.orderCode, o.lookupHash, e.target.value as OrderRecord['status'], o.paymentStatus);
                              await loadAll();
                              pushToast({ title: `Đã đồng bộ đơn ${o.orderCode}`, tone: 'success' });
                            }}
                            className="h-8 px-2 rounded border border-[#DCE8F0] bg-white"
                          >
                            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {localOnly ? o.paymentStatus : (
                          <select
                            value={o.paymentStatus}
                            onChange={async (e) => {
                              await adminUpdateOrderStatus(o.orderCode, o.lookupHash, o.status, e.target.value as OrderRecord['paymentStatus']);
                              await loadAll();
                              pushToast({ title: `Đã cập nhật thanh toán ${o.orderCode}`, tone: 'success' });
                            }}
                            className="h-8 px-2 rounded border border-[#DCE8F0] bg-white"
                          >
                            {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {displayOrders.length === 0 && (
                  <tr><td colSpan={6} className="py-8 text-center text-[#5E768A]">Chưa có đơn hàng nào.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* PRODUCTS & PRICING OVERRIDES */}
        {tab === 'products' && (
          <div className="space-y-4">
            <details className="rounded-xl border border-[#F59E0B]/45 bg-[#FFFBEB] overflow-hidden group">
              <summary className="px-4 py-3 text-xs font-bold text-[#92400E] flex items-center justify-between gap-2 cursor-pointer select-none list-none">
                <span className="inline-flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Checklist {CATALOGUE_VERIFICATION_ITEMS.length} thông số Catalogue chờ xác nhận thực tế (PV-01 → PV-13)
                </span>
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-4 pt-2 border-t border-[#F59E0B]/25 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {CATALOGUE_VERIFICATION_ITEMS.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-lg bg-white border border-[#F59E0B]/30 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <strong className="text-[#142D49]">
                        <span className="font-mono-tabular text-[#92400E] mr-1">{item.code}</span>
                        {item.field}
                      </strong>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          item.severity === 'high' ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {item.severity === 'high' ? 'Cao' : 'Trung bình'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4B6478]">{item.models} · {item.catalogueValue}</p>
                    <p className="text-[11px] text-[#385166]">{item.reason}</p>
                  </div>
                ))}
              </div>
            </details>
            <p className="text-xs text-[#4B6478]">
              Cập nhật giá bán xác nhận và tình trạng kho cho từng dòng xe (lưu vào Firestore <code className="font-mono-tabular">products_overrides</code>). Bỏ chọn &ldquo;Công bố giá&rdquo; để giữ trạng thái <strong>Liên hệ báo giá</strong>.
            </p>
            <div className="bg-white border border-[#DCE8F0] rounded-xl divide-y divide-[#EAF5FC]">
              {products.map((p) => {
                const ovr = overrides.find((x) => x.slug === p.slug);
                const draft = priceDrafts[p.slug] ?? {
                  hasPrice: ovr ? ovr.hasPrice : p.price !== null,
                  price: String(ovr?.price ?? p.price ?? ''),
                  stockStatus: ovr?.stockStatus ?? p.stockStatus,
                };
                return (
                  <div key={p.slug} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
                    <div className="md:col-span-4">
                      <p className="font-bold text-[#082B49]">{p.name}</p>
                      <p className="font-mono-tabular text-[#5E768A]">{p.code}</p>
                    </div>
                    <label className="md:col-span-2 inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={draft.hasPrice}
                        onChange={(e) => setPriceDrafts((m) => ({ ...m, [p.slug]: { ...draft, hasPrice: e.target.checked } }))}
                      />
                      <span>Công bố giá</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={!draft.hasPrice}
                      value={draft.price}
                      onChange={(e) => setPriceDrafts((m) => ({ ...m, [p.slug]: { ...draft, price: e.target.value } }))}
                      placeholder="VNĐ"
                      className="md:col-span-2 h-9 px-2.5 rounded border border-[#DCE8F0] font-mono-tabular disabled:bg-[#F5F8FA]"
                    />
                    <input
                      type="text"
                      value={draft.stockStatus}
                      onChange={(e) => setPriceDrafts((m) => ({ ...m, [p.slug]: { ...draft, stockStatus: e.target.value } }))}
                      className="md:col-span-3 h-9 px-2.5 rounded border border-[#DCE8F0]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSaveProductOverride({
                          slug: p.slug,
                          hasPrice: draft.hasPrice,
                          price: draft.hasPrice ? Number(draft.price) || 0 : undefined,
                          stockStatus: draft.stockStatus,
                          visible: true,
                        });
                        await Promise.all([loadAll(), refreshPublicData()]);
                        pushToast({ title: `Đã lưu cấu hình ${p.code}`, tone: 'success' });
                      }}
                      className="md:col-span-1 h-9 rounded-lg bg-[#005B96] text-white font-semibold cursor-pointer"
                    >
                      Lưu
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SERIAL NUMBERS (TRANSACTIONAL) */}
        {tab === 'serials' && (
          <div className="space-y-4">
            <form onSubmit={handleAddSerial} className="bg-white border border-[#DCE8F0] rounded-xl p-4 flex flex-wrap gap-3 items-end text-xs">
              <div>
                <label className="block font-semibold text-[#082B49] mb-1">Số Serial mới</label>
                <input
                  type="text"
                  value={newSerial}
                  onChange={(e) => setNewSerial(e.target.value)}
                  placeholder="VD: SN-HKS06-0001"
                  className="h-9 px-3 rounded-lg border border-[#DCE8F0] font-mono-tabular uppercase"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#082B49] mb-1">Model</label>
                <select
                  value={newSerialModel}
                  onChange={(e) => setNewSerialModel(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-[#DCE8F0] bg-white"
                >
                  {products.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
                </select>
              </div>
              <button type="submit" className="h-9 px-4 rounded-lg bg-[#008F59] text-white font-semibold cursor-pointer">
                + Nhập Serial
              </button>
            </form>

            <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F5F8FA] text-[#385166]">
                    <th className="py-3 px-4 font-semibold">Serial</th>
                    <th className="py-3 px-4 font-semibold">Model</th>
                    <th className="py-3 px-4 font-semibold">Ngày nhập</th>
                    <th className="py-3 px-4 font-semibold">Đơn gắn kèm</th>
                    <th className="py-3 px-4 font-semibold">Trạng thái (Transaction)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF5FC]">
                  {displaySerials.map((s) => {
                    const isLocal = !serials.some((x) => x.serial === s.serial);
                    return (
                      <tr key={s.serial}>
                        <td className="py-3 px-4 font-mono-tabular font-bold text-[#082B49]">{s.serial}</td>
                        <td className="py-3 px-4 font-mono-tabular">{s.modelCode}</td>
                        <td className="py-3 px-4">{s.receivedDate}</td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            disabled={isLocal}
                            value={serialOrderDrafts[s.serial] ?? s.orderCode ?? ''}
                            onChange={(e) => setSerialOrderDrafts((m) => ({ ...m, [s.serial]: e.target.value }))}
                            placeholder="Mã đơn..."
                            className="h-8 px-2 rounded border border-[#DCE8F0] font-mono-tabular w-36 disabled:bg-[#F5F8FA]"
                          />
                        </td>
                        <td className="py-3 px-4">
                          {isLocal ? s.status : (
                            <select
                              value={s.status}
                              onChange={async (e) => {
                                try {
                                  await adminTransitionSerialTransactional(
                                    s.serial,
                                    e.target.value as SerialStatus,
                                    serialOrderDrafts[s.serial] ?? s.orderCode ?? '',
                                  );
                                  await loadAll();
                                  pushToast({ title: `Đã chuyển trạng thái ${s.serial}`, tone: 'success' });
                                } catch (err) {
                                  pushToast({
                                    title: 'Chặn xuất trùng Serial',
                                    description: err instanceof Error ? err.message : undefined,
                                    tone: 'error',
                                  });
                                }
                              }}
                              className="h-8 px-2 rounded border border-[#DCE8F0] bg-white"
                            >
                              {SERIAL_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {displaySerials.length === 0 && (
                    <tr><td colSpan={5} className="py-8 text-center text-[#5E768A]">Chưa có mã Serial trong kho Firestore.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WARRANTIES */}
        {tab === 'warranties' && (
          <div className="space-y-4">
            <form onSubmit={handleCreateWarranty} className="bg-white border border-[#DCE8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input value={wCode} onChange={(e) => setWCode(e.target.value)} placeholder="Mã BH (VD: BH-2027-01)" className="h-9 px-3 rounded border border-[#DCE8F0] font-mono-tabular uppercase" />
              <input value={wSerial} onChange={(e) => setWSerial(e.target.value)} placeholder="Số Serial" className="h-9 px-3 rounded border border-[#DCE8F0] font-mono-tabular uppercase" />
              <select value={wModel} onChange={(e) => setWModel(e.target.value)} className="h-9 px-3 rounded border border-[#DCE8F0] bg-white">
                {products.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
              <input value={wName} onChange={(e) => setWName(e.target.value)} placeholder="Tên khách hàng" className="h-9 px-3 rounded border border-[#DCE8F0]" />
              <input value={wPhone} onChange={(e) => setWPhone(e.target.value)} placeholder="Số điện thoại" className="h-9 px-3 rounded border border-[#DCE8F0] font-mono-tabular" />
              <div className="flex gap-2">
                <input value={wExpiry} onChange={(e) => setWExpiry(e.target.value)} placeholder="Hạn bảo hành" className="flex-1 h-9 px-2.5 rounded border border-[#DCE8F0]" />
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#005B96] text-white font-semibold cursor-pointer">Tạo</button>
              </div>
            </form>

            <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F5F8FA] text-[#385166]">
                    <th className="py-3 px-4 font-semibold">Mã BH</th>
                    <th className="py-3 px-4 font-semibold">Serial</th>
                    <th className="py-3 px-4 font-semibold">Model</th>
                    <th className="py-3 px-4 font-semibold">Khách hàng</th>
                    <th className="py-3 px-4 font-semibold">Hạn</th>
                    <th className="py-3 px-4 font-semibold">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF5FC]">
                  {displayWarranties.map((w) => (
                    <tr key={w.id}>
                      <td className="py-3 px-4 font-mono-tabular font-bold">{w.warrantyCode}</td>
                      <td className="py-3 px-4 font-mono-tabular">{w.serialNumber}</td>
                      <td className="py-3 px-4">{w.modelName}</td>
                      <td className="py-3 px-4">{w.customerName} ({w.phone})</td>
                      <td className="py-3 px-4">{w.warrantyExpiry}</td>
                      <td className="py-3 px-4 font-semibold text-[#008F59]">{w.status}</td>
                    </tr>
                  ))}
                  {displayWarranties.length === 0 && (
                    <tr><td colSpan={6} className="py-8 text-center text-[#5E768A]">Chưa có hồ sơ bảo hành.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES */}
        {tab === 'services' && (
          <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F8FA] text-[#385166]">
                  <th className="py-3 px-4 font-semibold">Mã</th>
                  <th className="py-3 px-4 font-semibold">Khách hàng</th>
                  <th className="py-3 px-4 font-semibold">Hạng mục</th>
                  <th className="py-3 px-4 font-semibold">Mô tả</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF5FC]">
                {displayServices.map((s) => {
                  const local = s.id.startsWith('demo-srv-');
                  return (
                    <tr key={s.id} className={s.safetyFlag ? 'bg-[#FEF2F2]/70' : ''}>
                      <td className="py-3 px-4 font-mono-tabular font-bold">
                        {s.code}
                        {s.safetyFlag && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#DC2626]">
                            <ShieldAlert className="w-3.5 h-3.5" /> AN TOÀN
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{s.fullName}</p>
                        <p className="font-mono-tabular text-[#005B96]">{s.phone}</p>
                      </td>
                      <td className="py-3 px-4 font-medium">{s.issueCategory}</td>
                      <td className="py-3 px-4 max-w-xs">{s.description}</td>
                      <td className="py-3 px-4">
                        {local ? s.status : (
                          <select
                            value={s.status}
                            onChange={async (e) => {
                              await adminUpdateServiceStatus(s.id, e.target.value as ServiceRequestRecord['status']);
                              await loadAll();
                            }}
                            className="h-8 px-2 rounded border border-[#DCE8F0] bg-white"
                          >
                            {SERVICE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {displayServices.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-[#5E768A]">Chưa có lịch kỹ thuật nào.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* DEALERS */}
        {tab === 'dealers' && (
          <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F8FA] text-[#385166]">
                  <th className="py-3 px-4 font-semibold">Mã</th>
                  <th className="py-3 px-4 font-semibold">Đơn vị / Đại diện</th>
                  <th className="py-3 px-4 font-semibold">Khu vực</th>
                  <th className="py-3 px-4 font-semibold">Đề xuất</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF5FC]">
                {displayDealers.map((d) => {
                  const local = d.id.startsWith('demo-dlr-');
                  return (
                    <tr key={d.id}>
                      <td className="py-3 px-4 font-mono-tabular font-bold">{d.code}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{d.businessName}</p>
                        <p className="text-[#4B6478]">{d.contactName} · {d.phone}</p>
                      </td>
                      <td className="py-3 px-4">{d.region}</td>
                      <td className="py-3 px-4 max-w-xs">{d.proposal || d.productInterest || '—'}</td>
                      <td className="py-3 px-4">
                        {local ? d.status : (
                          <select
                            value={d.status}
                            onChange={async (e) => {
                              await adminUpdateDealerStatus(d.id, e.target.value as DealerRequestRecord['status']);
                              await loadAll();
                            }}
                            className="h-8 px-2 rounded border border-[#DCE8F0] bg-white"
                          >
                            {DEALER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {displayDealers.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-[#5E768A]">Chưa có hồ sơ đại lý nào.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* REVIEWS MODERATION */}
        {tab === 'reviews' && (
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <div className="bg-white border border-[#DCE8F0] rounded-xl p-8 text-center text-xs text-[#5E768A]">
                Chưa có đánh giá nào được gửi từ khách hàng.
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#DCE8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-[#082B49]">
                      {r.authorName} · {r.rating}/5 sao · <span className="font-mono-tabular text-[#005B96]">{r.productSlug}</span>
                    </p>
                    <p className="text-[#172B3A]">{r.comment}</p>
                    <p className="text-[11px] text-[#5E768A]">Trạng thái: <strong>{r.status}</strong> · {r.createdAtLabel}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminModerateReview(r.id, 'approved', r.verifiedPurchase, r.adminReply || '');
                        await Promise.all([loadAll(), refreshPublicData()]);
                        pushToast({ title: 'Đã duyệt hiển thị đánh giá', tone: 'success' });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#008F59] text-white font-semibold cursor-pointer"
                    >
                      Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminModerateReview(r.id, 'rejected', false);
                        await Promise.all([loadAll(), refreshPublicData()]);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#DCE8F0] text-[#385166] font-semibold cursor-pointer"
                    >
                      Từ chối
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteReview(r.id);
                        await Promise.all([loadAll(), refreshPublicData()]);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#DC2626]/40 text-[#DC2626] font-semibold cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CMS */}
        {tab === 'cms' && (
          <CMSBlockEditor
            key={pendingCmsDraft?.slug || 'default'}
            initialDraft={pendingCmsDraft}
            existingArticles={cmsArticles}
            onSaved={loadAll}
          />
        )}

        {/* AI SEO */}
        {tab === 'seo' && (
          <SEOManager
            onSendDraftToCms={(draft) => {
              setPendingCmsDraft(draft);
              setTab('cms');
              pushToast({ title: 'Đã chuyển bản nháp AI sang CMS Block Editor', tone: 'info' });
            }}
          />
        )}

        {/* SITE SETTINGS */}
        {tab === 'settings' && (
          <div className="bg-white border border-[#DCE8F0] rounded-xl p-6 max-w-2xl space-y-5 text-xs">
            <h2 className="text-base font-bold text-[#082B49]">Cấu hình doanh nghiệp &amp; hiển thị trang chủ</h2>
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-[#082B49] mb-1">Địa chỉ đã xác minh</label>
                <input value={cfgAddress} onChange={(e) => setCfgAddress(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]" />
              </div>
              <div>
                <label className="block font-semibold text-[#082B49] mb-1">Mã số thuế (để trống nếu chưa công bố)</label>
                <input value={cfgTax} onChange={(e) => setCfgTax(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] font-mono-tabular" />
              </div>
              <div>
                <label className="block font-semibold text-[#082B49] mb-1">Đường dẫn Zalo OA / Zalo chính thức (https://...)</label>
                <input value={cfgZalo} onChange={(e) => setCfgZalo(e.target.value)} placeholder="Để trống để ẩn hoàn toàn nút Zalo công khai" className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]" />
              </div>
            </div>

            <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
              <legend className="font-bold text-[#082B49] mb-2">Ẩn các section trang chủ chưa cần hiển thị</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {HOMEPAGE_SECTIONS.map((sec) => {
                  const isHidden = cfgHidden.includes(sec.key);
                  return (
                    <label key={sec.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isHidden}
                        onChange={() =>
                          setCfgHidden((prev) =>
                            isHidden ? prev.filter((k) => k !== sec.key) : [...prev, sec.key],
                          )
                        }
                        className="accent-[#005B96]"
                      />
                      <span>Ẩn: {sec.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="button"
              onClick={async () => {
                await adminSaveSiteConfig({
                  verifiedAddress: cfgAddress.trim() || BUSINESS_INFO.defaultAddress,
                  taxCode: cfgTax.trim(),
                  officialZaloUrl: cfgZalo.trim(),
                  hiddenSections: cfgHidden,
                });
                await refreshPublicData();
                pushToast({ title: 'Đã lưu cấu hình website', tone: 'success' });
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#008F59] text-white font-semibold hover:bg-[#007246] cursor-pointer"
            >
              Lưu cấu hình
            </button>
          </div>
        )}

        {/* AUDIT LOGS */}
        {tab === 'logs' && (
          <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F8FA] text-[#385166]">
                  <th className="py-3 px-4 font-semibold">Thời gian</th>
                  <th className="py-3 px-4 font-semibold">Quản trị viên</th>
                  <th className="py-3 px-4 font-semibold">Hành động</th>
                  <th className="py-3 px-4 font-semibold">Đối tượng</th>
                  <th className="py-3 px-4 font-semibold">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF5FC]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-4 whitespace-nowrap text-[#5E768A]">{log.createdAtLabel}</td>
                    <td className="py-2.5 px-4 font-mono-tabular">{log.actorEmail}</td>
                    <td className="py-2.5 px-4 font-semibold text-[#082B49]">{log.action}</td>
                    <td className="py-2.5 px-4 font-mono-tabular text-[#005B96]">{log.target}</td>
                    <td className="py-2.5 px-4 text-[#385166]">{log.detail || '—'}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-[#5E768A]">Chưa có nhật ký quản trị nào.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {/* MEDIA LIBRARY & BANNER MANAGER */}
        {tab === 'media' && <MediaLibraryManager />}
        {tab === 'banners' && <BannerManager />}
      </main>
    </div>
  );
}
