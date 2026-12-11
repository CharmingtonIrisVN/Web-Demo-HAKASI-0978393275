export type SpecStatus =
  | 'Chưa cập nhật'
  | 'Catalogue đối tác cung cấp'
  | 'Chờ xác nhận (Pending Verification)'
  | 'Dữ liệu doanh nghiệp cung cấp'
  | 'Đã kiểm tra'
  | 'Đã phê duyệt xuất bản'
  | 'Dữ liệu Demo kiểm thử';

export interface TechSpecValue {
  key: string;
  label: string;
  value: string;
  unit?: string;
  source: string;
  updatedAt: string;
  status: SpecStatus;
  glossaryTerm?: string;
}

export interface ProductGalleryImage {
  url: string;
  thumbUrl?: string;
  originalUrl?: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  kind?: 'product' | 'catalogue';
  label: string;
  alt: string;
  isIllustration: boolean;
  objectPosition?: string;
}

export interface ProductCatalogueAsset {
  url: string;
  thumbUrl: string;
  originalUrl: string;
  alt: string;
  width: number;
  height: number;
  sourceFilename: string;
}

export interface PowerOption {
  id: string;
  label: string;
  shortLabel: string;
  type: 'Pin Lithium' | 'Ắc quy 24V';
  voltageV: number;
  capacityAh: number;
  capacityWh: number;
  rangeKm: number;
  chargeTimeLabel: string;
  sku: string;
  price: number | null;
}

export interface ProductStructuredSpecs {
  motorCount: number | null;
  motorPowerW: number | null;
  totalPowerW: number | null;
  frameMaterial: string | null;
  maxLoadKg: number | null;
  batteryType: 'Pin Lithium' | 'Ắc quy 24V' | null;
  batteryTypes?: ('Pin Lithium' | 'Ắc quy 24V')[];
  voltageV: number | null;
  capacityAh: number | null;
  rangeKm: number | null;
  maxSpeedKmh: number | null;
  chargeTimeLabel?: string | null;
  weightKg: number | null;
  weightWithoutBatteryKg: number | null;
  seatWidthCm: number | null;
  openDimensions?: string | null;
  openWidthCm: number | null;
  foldedDimensions: string | null;
  foldedDimensionsPending?: boolean;
  frontWheelInch: number | null;
  rearWheelInch: number | null;
  rearWheelDetail?: string | null;
  frontWheelDetail?: string | null;
  turningRadiusCm: number | null;
  brakeSystem: string | null;
  foldable: boolean | null;
  removableArmrest: boolean | null;
  removableFootrest: boolean | null;
  highBackrest?: boolean | null;
  controllerPosition: string | null;
  environment: ('Trong nhà' | 'Ngoài trời' | 'Cả hai')[] | null;
}

export interface Product {
  id: string;
  slug: string;
  code: string;
  name: string;
  brand: string;
  isDemo: boolean;
  isFeatured: boolean;
  dataSource?: 'supplier_catalogue' | 'demo';
  displayOrder?: number;
  badges?: string[];
  visualCue?: string;
  categorySlugs: string[];
  needSlugs: string[];
  shortDescription: string;
  overview: string;
  highlights: { label: string; value: string; verified: boolean; tooltip?: string }[];
  features: { title: string; detail: string; isGeneralInfo?: boolean }[];
  powerOptions?: PowerOption[];
  catalogueImage?: ProductCatalogueAsset;
  price: number | null;
  listPrice: number | null;
  promoPrice: number | null;
  priceUpdatedAt: string;
  stockStatus: string;
  inStockForCart: boolean;
  variants: { id: string; name: string; sku: string; price: number | null }[];
  warrantySummary: string;
  shippingSummary: string;
  gallery: ProductGalleryImage[];
  structured: ProductStructuredSpecs;
  specs: TechSpecValue[];
  usageNotes: string[];
  pdfDocUrl: string | null;
}

export interface CategoryItem {
  slug: string;
  name: string;
  synonyms: string[];
  description: string;
  image: string;
  secondaryImage?: string;
  bannerKicker?: string;
  bannerNote?: string;
  seoTitle: string;
  seoDescription: string;
  group: 'product_line' | 'technology';
}

export interface NeedGroup {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  keywords: string[];
  selectionCriteria: { title: string; detail: string }[];
  medicalNotice: string;
  requiresSpecialistReminder: boolean;
  dailyTips: string[];
}

export interface HotspotItem {
  id: string;
  index: number;
  name: string;
  shortDesc: string;
  detail: string;
  specNote: string;
  x: number;
  y: number;
  imageCropPosition: string;
  relatedVideoId?: string;
}

export type HeroBgVariant = 'ice-blue' | 'soft-lime' | 'royal-mist' | 'pure-studio';

export interface HeroSlide {
  id: string;
  modelCode?: string;
  modelSlug?: string;
  kicker: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  bullets?: string[];
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image: string;
  imageSrcSet?: string;
  imageAlt: string;
  imageCaption: string;
  bgVariant?: HeroBgVariant;
  imageSide?: 'right' | 'left';
  enableFloat?: boolean;
  enabled?: boolean;
  order?: number;
}

export interface BannerSettings {
  autoplayMs: number;
  slides: HeroSlide[];
}

export type MediaAssetCategory =
  | 'Logo thương hiệu'
  | 'Ảnh sản phẩm nền trắng'
  | 'Catalogue kỹ thuật'
  | 'Banner trang chủ'
  | 'Banner danh mục'
  | 'Banner quảng cáo ngang'
  | 'Ảnh chi tiết bộ phận'
  | 'Ảnh hướng dẫn sử dụng';

export interface MediaAssetItem {
  id: string;
  title: string;
  originalFilename: string;
  optimizedPath: string;
  thumbPath: string;
  originalDownloadPath: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes?: number;
  format: string;
  category: MediaAssetCategory;
  linkedModelSlug: string | null;
  linkedModelCode: string | null;
  role: 'logo' | 'product_primary' | 'catalogue' | 'custom';
  sourceLabel: string;
  inUse: boolean;
  hidden?: boolean;
  altText: string;
  caption: string;
  order: number;
  uploadedAt: string;
  indexedDbKey?: string;
  isCustomUpload?: boolean;
}

export interface VerificationChecklistItem {
  id: string;
  code: string;
  models: string;
  field: string;
  catalogueValue: string;
  reason: string;
  severity: 'high' | 'medium';
}

export interface VideoGuide {
  id: string;
  title: string;
  topic: string;
  durationLabel: string;
  thumbnail: string;
  summary: string;
  safetyNote: string;
  steps: { time: string; heading: string; transcript: string }[];
}

export type ArticleBlockType =
  | 'h2'
  | 'h3'
  | 'paragraph'
  | 'summary'
  | 'note'
  | 'cta'
  | 'product_card'
  | 'comparison'
  | 'faq'
  | 'list';

export interface ArticleBlock {
  id: string;
  type: ArticleBlockType;
  text: string;
  items?: string[];
  productSlug?: string;
  headingId?: string;
}

export type ArticleStatus =
  | 'Bản nháp'
  | 'Kiểm tra dữ liệu'
  | 'Kiểm duyệt chuyên môn'
  | 'Phê duyệt'
  | 'Xuất bản';

export interface ArticleCategory {
  slug: string;
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  metaDescription: string;
  categorySlug: string;
  clusterCode: string;
  authorName: string;
  reviewerName?: string;
  publishedAt: string;
  updatedAt?: string;
  coverImage: string;
  coverCaption: string;
  summary: string;
  requiresMedicalDisclaimer?: boolean;
  status: ArticleStatus;
  blocks: ArticleBlock[];
  sources: string[];
  isAiDraft?: boolean;
  version: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  visible: boolean;
}

export interface PolicyPage {
  slug: string;
  title: string;
  updatedAt: string;
  summary: string;
  sections: { heading: string; body: string[] }[];
}

export interface ProductFilterState {
  categories: string[];
  models: string[];
  priceRanges: string[];
  minPrice?: number;
  maxPrice?: number;
  motorCounts: number[];
  motorPowers: number[];
  frameMaterials: string[];
  minLoadKg?: number;
  batteryTypes: string[];
  foldableOnly: boolean;
  removableArmrestOnly: boolean;
  removableFootrestOnly: boolean;
  highBackrestOnly?: boolean;
  brakeSystems: string[];
  environments: string[];
  rearWheelMin?: number;
  rearWheelSizes?: number[];
  inStockOnly: boolean;
  hideDemo: boolean;
  sortBy: 'featured' | 'name_asc' | 'price_asc' | 'price_desc';
}

export interface FinderCriteria {
  purpose: string;
  environment: string;
  requiredLoadKg: string;
  seatWidthCm: string;
  minDoorWidthCm: string;
  turningSpaceCm: string;
  controlAbility: string;
  desiredFeatures: string[];
  budgetRange: string;
}

export interface FinderRecommendation {
  product: Product;
  status: 'match' | 'needs_consultation';
  matchedReasons: string[];
  unknownCriteria: string[];
  failedSafetyChecks: string[];
  score: number;
}

export interface CartItem {
  productSlug: string;
  productCode: string;
  productName: string;
  variantId: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  image: string;
  isDemo: boolean;
}

export interface ConsultationRecord {
  id: string;
  code: string;
  type: 'consultation' | 'quote';
  fullName: string;
  phone: string;
  email?: string;
  productCode?: string;
  productName?: string;
  needGroup?: string;
  budget?: string;
  province?: string;
  message?: string;
  preferredContactTime?: string;
  consentAccepted: boolean;
  source?: string;
  status:
    | 'Mới tiếp nhận'
    | 'Đang tư vấn'
    | 'Xác nhận nhu cầu'
    | 'Đã gửi báo giá'
    | 'Khách hàng xác nhận'
    | 'Chuyển đơn hàng'
    | 'Hoàn thành'
    | 'Tạm hoãn'
    | 'Không thành công';
  assignedTo?: string;
  internalNote?: string;
  emailStatus: string;
  isDemo: boolean;
  createdAtLabel: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  lookupHash: string;
  customerName: string;
  phone: string;
  email?: string;
  shippingAddress: string;
  deliveryMethod: string;
  paymentMethod: 'COD' | 'Chuyển khoản' | 'Đặt cọc theo xác nhận';
  paymentStatus: 'Chưa thanh toán' | 'Chờ xác nhận' | 'Đã đặt cọc' | 'Đã thanh toán';
  status: 'Chờ nhân viên xác nhận' | 'Đã xác nhận' | 'Đang giao' | 'Hoàn thành' | 'Đã hủy';
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  itemsSummary: string;
  note?: string;
  emailStatus?: string;
  isDemo: boolean;
  createdAtLabel: string;
}

export interface WarrantyRecord {
  id: string;
  warrantyCode: string;
  serialNumber: string;
  lookupHash: string;
  modelName: string;
  customerName: string;
  phone: string;
  purchaseDate: string;
  warrantyExpiry: string;
  scope: string;
  status: 'Đang hiệu lực (Demo)' | 'Hết hạn (Demo)' | 'Chờ kích hoạt' | 'Đang tiếp nhận bảo hành';
  isDemo: boolean;
}

export interface ServiceRequestRecord {
  id: string;
  code: string;
  fullName: string;
  phone: string;
  modelName: string;
  serialNumber?: string;
  issueCategory: string;
  safetyFlag: boolean;
  description: string;
  area?: string;
  preferredDate?: string;
  status: 'Chờ xác nhận lịch hỗ trợ' | 'Đã liên hệ' | 'Đang kiểm tra' | 'Hoàn thành' | 'Đã hủy';
  emailStatus: string;
  isDemo: boolean;
  createdAtLabel: string;
}

export interface DealerRequestRecord {
  id: string;
  code: string;
  businessName: string;
  contactName: string;
  phone: string;
  email?: string;
  region: string;
  productInterest?: string;
  orderVolume?: string;
  proposal?: string;
  status: 'Mới tiếp nhận' | 'Đang trao đổi' | 'Đã duyệt' | 'Tạm hoãn' | 'Từ chối';
  emailStatus: string;
  isDemo: boolean;
  createdAtLabel: string;
}

export type SerialStatus =
  | 'Nhập kho'
  | 'Có sẵn'
  | 'Giữ hàng'
  | 'Đã bán'
  | 'Bàn giao'
  | 'Đang bảo hành'
  | 'Đang kiểm tra'
  | 'Hàng lỗi';

export interface SerialRecord {
  id: string;
  serial: string;
  modelCode: string;
  sku: string;
  receivedDate: string;
  supplier?: string;
  status: SerialStatus;
  orderCode?: string;
  holdExpiresAt?: string;
  note?: string;
  isDemo: boolean;
}

export interface ReviewRecord {
  id: string;
  productSlug: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  adminReply?: string;
  createdAtLabel: string;
}

export interface SiteConfig {
  verifiedAddress: string;
  taxCode: string;
  officialZaloUrl: string;
  hiddenSections: string[];
}

export interface ProductOverride {
  slug: string;
  price?: number;
  hasPrice: boolean;
  stockStatus: string;
  shortDescription?: string;
  visible: boolean;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  target: string;
  detail?: string;
  createdAtLabel: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  actionLabel?: string;
  actionHref?: string;
}
