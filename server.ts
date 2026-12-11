import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { z } from 'zod';
import { BUSINESS_INFO, CATEGORIES, NEED_GROUPS, PRODUCTS } from './src/data/catalog.ts';
import { ARTICLES, DEMO_WARRANTY_SEED, FAQS, POLICIES } from './src/data/content.ts';
import {
  DEFAULT_FILTERS,
  filterProducts,
  generateRequestCode,
  maskName,
  maskSerial,
  recommendProducts,
  searchCatalog,
  validateEmail,
  validateVietnamesePhone,
} from './src/lib/searchAndFilter.ts';
import type { FinderCriteria, ProductFilterState } from './src/types/hakasi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const BOOTSTRAP_ADMIN_EMAIL = 'minhtuannasani@gmail.com';
const NOTIFICATION_EMAIL = process.env.HAKASI_NOTIFICATION_EMAIL || BUSINESS_INFO.email;

let firebaseProjectId = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
    firebaseProjectId = parsed.projectId ?? '';
  }
} catch {
  firebaseProjectId = '';
}

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Per-IP in-memory rate limiting for form writes and AI endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0] || req.socket.remoteAddress || 'unknown').trim();
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    if (entry.count >= maxPerMinute) {
      res.status(429).json({
        error: 'Quý khách thao tác quá nhanh. Vui lòng thử lại sau một phút hoặc gọi 0335 768 888.',
      });
      return;
    }
    entry.count += 1;
    next();
  };
}

// Idempotency deduplication store (10-minute window)
const idempotencyCache = new Map<string, { expiresAt: number; payload: unknown }>();
function checkIdempotency(key: string | undefined): unknown | null {
  if (!key || key.length > 120) return null;
  const hit = idempotencyCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt < Date.now()) {
    idempotencyCache.delete(key);
    return null;
  }
  return hit.payload;
}
function storeIdempotency(key: string | undefined, payload: unknown): void {
  if (!key || key.length > 120) return;
  idempotencyCache.set(key, { expiresAt: Date.now() + 10 * 60_000, payload });
  if (idempotencyCache.size > 500) {
    const now = Date.now();
    for (const [k, v] of idempotencyCache.entries()) {
      if (v.expiresAt < now) idempotencyCache.delete(k);
    }
  }
}

// Google public JWK verification for Firebase Auth ID tokens (no IAM required)
interface CachedJwk {
  keys: Array<crypto.JsonWebKey & { kid?: string }>;
  expiresAt: number;
}
let jwkCache: CachedJwk | null = null;

async function getFirebasePublicKeys(): Promise<Array<crypto.JsonWebKey & { kid?: string }>> {
  if (jwkCache && jwkCache.expiresAt > Date.now()) return jwkCache.keys;
  const resp = await fetch(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) throw new Error('Không thể tải khóa xác thực token.');
  const json = (await resp.json()) as { keys?: Array<crypto.JsonWebKey & { kid?: string }> };
  const keys = json.keys ?? [];
  jwkCache = { keys, expiresAt: Date.now() + 60 * 60_000 };
  return keys;
}

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyAdminBearer(req: Request): Promise<VerifiedUser | null> {
  if (!firebaseProjectId) return null;
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      iss?: string;
      aud?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= nowSec) return null;
    if (payload.aud !== firebaseProjectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) return null;
    if (!payload.sub || !payload.email || payload.email_verified !== true) return null;

    const keys = await getFirebasePublicKeys();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) return null;

    const pubKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const verified = crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      pubKey,
      Buffer.from(parts[2], 'base64url'),
    );
    if (!verified) return null;
    if (payload.email.toLowerCase() !== BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) return null;

    return { uid: payload.sub, email: payload.email, emailVerified: true };
  } catch {
    return null;
  }
}

// Optional internal email notification relay targeting xelandienhakasi@gmail.com (Section 24)
async function dispatchInternalEmailNotification(params: {
  subject: string;
  code: string;
  category: string;
  senderName: string;
  phone: string;
  email?: string;
  product?: string;
  summary?: string;
}): Promise<{ configured: boolean; sent: boolean; status: string }> {
  const adminLink = `${(process.env.APP_URL || '').replace(/\/$/, '')}/admin`;
  const lines = [
    `Mã yêu cầu: ${params.code}`,
    `Loại: ${params.category}`,
    `Thời gian tiếp nhận: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
    `Người liên hệ: ${params.senderName}`,
    `Số điện thoại: ${params.phone}`,
    params.email ? `Email: ${params.email}` : null,
    params.product ? `Sản phẩm quan tâm: ${params.product}` : null,
    params.summary ? `Nội dung tóm tắt: ${params.summary.slice(0, 400)}` : null,
    adminLink.startsWith('http') ? `Truy cập khu vực quản trị: ${adminLink}` : 'Truy cập khu vực quản trị /admin để xem chi tiết.',
  ]
    .filter(Boolean)
    .join('\n');

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom = process.env.RESEND_FROM_EMAIL?.trim();
  if (resendKey && resendFrom) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [NOTIFICATION_EMAIL],
          subject: params.subject,
          text: lines,
        }),
      });
      if (resp.ok) {
        return { configured: true, sent: true, status: `Đã gửi thông báo tới ${NOTIFICATION_EMAIL}` };
      }
      return { configured: true, sent: false, status: 'Cần gửi lại thông báo email (lỗi cổng gửi)' };
    } catch {
      return { configured: true, sent: false, status: 'Cần gửi lại thông báo email (lỗi kết nối)' };
    }
  }

  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.EMAIL_WEBHOOK_TOKEN?.trim()) {
        headers.Authorization = `Bearer ${process.env.EMAIL_WEBHOOK_TOKEN.trim()}`;
      }
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ to: NOTIFICATION_EMAIL, subject: params.subject, text: lines, code: params.code }),
      });
      if (resp.ok) {
        return { configured: true, sent: true, status: `Đã chuyển thông báo email tới ${NOTIFICATION_EMAIL}` };
      }
      return { configured: true, sent: false, status: 'Cần gửi lại thông báo email' };
    } catch {
      return { configured: true, sent: false, status: 'Cần gửi lại thông báo email' };
    }
  }

  return {
    configured: false,
    sent: false,
    status: 'Email chưa được cấu hình (đã lưu dữ liệu)',
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const consultationSchema = z.object({
  type: z.enum(['consultation', 'quote']).default('consultation'),
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).').max(120),
  phone: z.string().trim().refine(validateVietnamesePhone, 'Số điện thoại Việt Nam chưa hợp lệ (hỗ trợ 0xxx hoặc +84xxx).'),
  email: z.string().trim().max(200).optional().default('').refine(validateEmail, 'Địa chỉ email chưa đúng định dạng.'),
  productCode: z.string().trim().max(80).optional().default(''),
  productName: z.string().trim().max(160).optional().default(''),
  needGroup: z.string().trim().max(120).optional().default(''),
  budget: z.string().trim().max(80).optional().default(''),
  province: z.string().trim().max(100).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  preferredContactTime: z.string().trim().max(80).optional().default(''),
  consentAccepted: z.literal(true, { error: 'Vui lòng đồng ý cho HAKASI xử lý thông tin để phản hồi.' }),
  source: z.string().trim().max(80).optional().default('Website'),
  websiteTrap: z.string().max(0).optional(), // honeypot anti-spam
});

const orderSchema = z.object({
  customerName: z.string().trim().min(2, 'Vui lòng nhập họ và tên người nhận.').max(120),
  phone: z.string().trim().refine(validateVietnamesePhone, 'Số điện thoại chưa hợp lệ.'),
  email: z.string().trim().max(200).optional().default('').refine(validateEmail, 'Email chưa hợp lệ.'),
  shippingAddress: z.string().trim().min(5, 'Vui lòng nhập địa chỉ giao hàng cụ thể.').max(400),
  deliveryMethod: z.string().trim().min(2).max(80),
  paymentMethod: z.enum(['COD', 'Chuyển khoản', 'Đặt cọc theo xác nhận']),
  note: z.string().trim().max(1000).optional().default(''),
  items: z
    .array(
      z.object({
        productSlug: z.string().min(2).max(120),
        variantId: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, 'Giỏ hàng đang trống.')
    .max(20),
});

const serviceSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên.').max(120),
  phone: z.string().trim().refine(validateVietnamesePhone, 'Số điện thoại chưa hợp lệ.'),
  modelName: z.string().trim().min(1, 'Vui lòng chọn model xe.').max(120),
  serialNumber: z.string().trim().max(60).optional().default(''),
  issueCategory: z.string().trim().min(2).max(80),
  safetyFlag: z.boolean().default(false),
  description: z.string().trim().min(5, 'Vui lòng mô tả sơ bộ tình trạng xe.').max(2000),
  area: z.string().trim().max(140).optional().default(''),
  preferredDate: z.string().trim().max(40).optional().default(''),
});

const dealerSchema = z.object({
  businessName: z.string().trim().min(2, 'Vui lòng nhập tên cửa hàng / doanh nghiệp.').max(160),
  contactName: z.string().trim().min(2, 'Vui lòng nhập tên người liên hệ.').max(120),
  phone: z.string().trim().refine(validateVietnamesePhone, 'Số điện thoại chưa hợp lệ.'),
  email: z.string().trim().max(200).optional().default('').refine(validateEmail, 'Email chưa hợp lệ.'),
  region: z.string().trim().min(2, 'Vui lòng nhập khu vực kinh doanh.').max(120),
  productInterest: z.string().trim().max(240).optional().default(''),
  orderVolume: z.string().trim().max(160).optional().default(''),
  proposal: z.string().trim().max(2000).optional().default(''),
});

const reviewSchema = z.object({
  productSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(100),
  authorName: z.string().trim().min(2, 'Vui lòng nhập tên hiển thị.').max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Vui lòng nhập nhận xét tối thiểu 5 ký tự.').max(1500),
});

const chatSchema = z.object({
  message: z.string().trim().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(1500),
      }),
    )
    .max(12)
    .optional()
    .default([]),
});

const aiSeoSchema = z.object({
  primaryKeyword: z.string().trim().min(2).max(160),
  secondaryKeywords: z.string().trim().max(400).optional().default(''),
  modelCode: z.string().trim().max(80).optional().default(''),
  needGroup: z.string().trim().max(120).optional().default(''),
  intent: z.string().trim().max(160).optional().default('Tư vấn thông tin'),
  sourceMaterial: z.string().trim().max(2000).optional().default(''),
  lengthLabel: z.enum(['Ngắn (~800 từ)', 'Trung bình (~1.400 từ)', 'Chuyên sâu (~2.200 từ)']).default('Trung bình (~1.400 từ)'),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Dynamic robots.txt & sitemap.xml (Section 44)
  app.get('/robots.txt', (req, res) => {
    const base = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /gio-hang',
        'Disallow: /thanh-toan',
        'Disallow: /tim-kiem',
        `Sitemap: ${base}/sitemap.xml`,
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const official = PRODUCTS.filter((p) => !p.isDemo).sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));

    const entries: { path: string; images?: { loc: string; title: string }[] }[] = [
      {
        path: '/',
        images: [{ loc: '/images/hakasi/brand/logo-hakasi.webp', title: 'Logo chính thức HAKASI – Smart Mobility & Healthcare' }],
      },
      { path: '/xe-lan-dien' },
      {
        path: '/catalogue-xe-lan-dien-hakasi',
        images: official
          .filter((p) => p.catalogueImage)
          .map((p) => ({
            loc: p.catalogueImage!.url,
            title: `Catalogue kỹ thuật xe lăn điện ${p.name}`,
          })),
      },
      ...CATEGORIES.filter((c) => c.slug !== 'xe-lan-dien').map((c) => ({ path: `/xe-lan-dien/${c.slug}` })),
      ...official.map((p) => ({
        path: `/xe-lan-dien/${p.slug}`,
        images: [
          ...(p.gallery[0] ? [{ loc: p.gallery[0].url, title: p.gallery[0].alt }] : []),
          ...(p.catalogueImage ? [{ loc: p.catalogueImage.url, title: p.catalogueImage.alt }] : []),
        ],
      })),
      ...NEED_GROUPS.map((n) => ({ path: `/giai-phap/${n.slug}` })),
      { path: '/bang-gia-xe-lan-dien' },
      { path: '/so-sanh-xe-lan-dien' },
      { path: '/bao-hanh-ky-thuat' },
      { path: '/tra-cuu-don-hang' },
      { path: '/tra-cuu-bao-hanh' },
      { path: '/kien-thuc' },
      ...ARTICLES.filter((a) => a.status === 'Xuất bản').map((a) => ({ path: `/kien-thuc/${a.slug}` })),
      { path: '/gioi-thieu' },
      { path: '/dang-ky-dai-ly' },
      { path: '/lien-he' },
      ...Object.keys(POLICIES).map((slug) => ({ path: `/chinh-sach/${slug}` })),
    ];

    const body = entries
      .map((entry) => {
        const imgXml = (entry.images ?? [])
          .map(
            (img) =>
              `\n    <image:image><image:loc>${escapeXml(base + img.loc)}</image:loc><image:title>${escapeXml(img.title)}</image:title></image:image>`,
          )
          .join('');
        return `  <url><loc>${escapeXml(base + entry.path)}</loc>${imgXml}${imgXml ? '\n  ' : ''}</url>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Public Catalog & Search APIs (Section 46)
  app.get('/api/products', (req, res) => {
    const split = (val: unknown) =>
      typeof val === 'string' && val.trim() ? val.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const filters: ProductFilterState = {
      ...DEFAULT_FILTERS,
      categories: split(req.query.categories),
      models: split(req.query.models),
      priceRanges: split(req.query.priceRanges),
      batteryTypes: split(req.query.batteryTypes),
      frameMaterials: split(req.query.frameMaterials),
      brakeSystems: split(req.query.brakeSystems),
      environments: split(req.query.environments),
      motorCounts: split(req.query.motorCounts).map(Number).filter((n) => !Number.isNaN(n)),
      motorPowers: split(req.query.motorPowers).map(Number).filter((n) => !Number.isNaN(n)),
      minLoadKg: req.query.minLoadKg ? Number(req.query.minLoadKg) : undefined,
      foldableOnly: req.query.foldable === 'true',
      removableArmrestOnly: req.query.armrest === 'true',
      removableFootrestOnly: req.query.footrest === 'true',
      highBackrestOnly: req.query.highBackrest === 'true',
      rearWheelSizes: split(req.query.rearWheelSizes).map(Number).filter((n) => !Number.isNaN(n)),
      inStockOnly: req.query.inStock === 'true',
      hideDemo: req.query.hideDemo === 'true',
      sortBy:
        req.query.sortBy === 'name_asc' || req.query.sortBy === 'price_asc' || req.query.sortBy === 'price_desc'
          ? req.query.sortBy
          : 'featured',
    };
    const items = filterProducts(PRODUCTS, filters);
    res.json({ total: items.length, items });
  });

  app.get('/api/products/:slug', (req, res) => {
    const product = PRODUCTS.find((p) => p.slug === req.params.slug);
    if (!product) {
      res.status(404).json({ error: 'Không tìm thấy sản phẩm yêu cầu.' });
      return;
    }
    res.json({ product });
  });

  app.get('/api/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const results = searchCatalog(q, PRODUCTS, CATEGORIES, ARTICLES);
    res.json(results);
  });

  app.post('/api/compare', (req, res) => {
    const bodySchema = z.object({ slugs: z.array(z.string().max(120)).max(4) });
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Danh sách so sánh tối đa 4 mẫu xe.' });
      return;
    }
    const items = parsed.data.slugs
      .map((slug) => PRODUCTS.find((p) => p.slug === slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    res.json({ items });
  });

  app.post('/api/recommendations', (req, res) => {
    const bodySchema = z.object({
      purpose: z.string().max(120).default(''),
      environment: z.string().max(120).default(''),
      requiredLoadKg: z.string().max(20).default(''),
      seatWidthCm: z.string().max(20).default(''),
      minDoorWidthCm: z.string().max(20).default(''),
      turningSpaceCm: z.string().max(20).default(''),
      controlAbility: z.string().max(120).default(''),
      desiredFeatures: z.array(z.string().max(80)).max(12).default([]),
      budgetRange: z.string().max(60).default('consult'),
    });
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Tiêu chí tư vấn chưa hợp lệ.' });
      return;
    }
    res.json(recommendProducts(parsed.data as FinderCriteria, PRODUCTS));
  });

  app.get('/api/articles', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const items = ARTICLES.filter(
      (a) => a.status === 'Xuất bản' && (!category || a.categorySlug === category),
    );
    res.json({ total: items.length, items });
  });

  app.get('/api/email/status', (_req, res) => {
    const configured = Boolean(
      (process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim()) ||
        process.env.EMAIL_WEBHOOK_URL?.trim()?.startsWith('https://'),
    );
    res.json({
      configured,
      recipient: NOTIFICATION_EMAIL,
      status: configured ? 'Đã cấu hình cổng gửi email nội bộ' : 'Email chưa được cấu hình',
    });
  });

  // Consultation & quote request validation + code generation + email relay
  const handleConsultationOrQuote =
    (forcedType?: 'consultation' | 'quote') => async (req: Request, res: Response): Promise<void> => {
      const idemKey = req.headers['x-idempotency-key']?.toString();
      const cached = checkIdempotency(idemKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      const parsed = consultationSchema.safeParse({
        ...req.body,
        type: forcedType ?? req.body?.type ?? 'consultation',
      });
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dữ liệu chưa hợp lệ.',
          issues: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;
      const code = generateRequestCode('HKS-REQ');
      const emailResult = await dispatchInternalEmailNotification({
        subject: `[HAKASI] ${data.type === 'quote' ? 'Yêu cầu báo giá mới' : 'Yêu cầu tư vấn mới'} – ${code}`,
        code,
        category: data.type === 'quote' ? 'Yêu cầu báo giá' : 'Yêu cầu tư vấn',
        senderName: data.fullName,
        phone: data.phone,
        email: data.email || undefined,
        product: data.productName || data.productCode || 'Chưa chọn cụ thể',
        summary: [data.needGroup, data.province, data.budget, data.message].filter(Boolean).join(' · '),
      });

      const responsePayload = {
        ok: true,
        code,
        status: 'Mới tiếp nhận',
        emailStatus: emailResult.status,
        emailConfigured: emailResult.configured,
        emailSent: emailResult.sent,
        receivedAt: new Date().toISOString(),
      };
      storeIdempotency(idemKey, responsePayload);
      res.status(201).json(responsePayload);
    };

  app.post('/api/consultations', rateLimit(15), handleConsultationOrQuote());
  app.post('/api/quote-requests', rateLimit(15), handleConsultationOrQuote('quote'));

  // Authoritative order pricing recalculation (never trust client unitPrice or payment status)
  app.post('/api/orders', rateLimit(10), async (req, res) => {
    const idemKey = req.headers['x-idempotency-key']?.toString();
    const cached = checkIdempotency(idemKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Thông tin đơn hàng chưa hợp lệ.' });
      return;
    }

    let subtotal = 0;
    let itemCount = 0;
    let isDemo = false;
    const summaryParts: string[] = [];

    for (const line of parsed.data.items) {
      const product = PRODUCTS.find((p) => p.slug === line.productSlug);
      if (!product) {
        res.status(400).json({ error: `Sản phẩm ${line.productSlug} không tồn tại.` });
        return;
      }
      const variant = product.variants.find((v) => v.id === line.variantId) ?? product.variants[0];
      const verifiedPrice = variant?.price ?? product.promoPrice ?? product.price;
      if (verifiedPrice === null || !product.inStockForCart) {
        res.status(400).json({
          error: `Sản phẩm ${product.name} hiện chưa có giá bán xác định để đặt trực tuyến. Vui lòng gửi yêu cầu báo giá.`,
        });
        return;
      }
      subtotal += verifiedPrice * line.quantity;
      itemCount += line.quantity;
      if (product.isDemo) isDemo = true;
      summaryParts.push(`${product.name} (${variant.name}) × ${line.quantity}`);
    }

    const orderCode = generateRequestCode('HKS-ORD');
    const shippingFee = 0; // Confirmed by staff per delivery address
    const totalAmount = subtotal + shippingFee;
    const paymentStatus = parsed.data.paymentMethod === 'COD' ? 'Chưa thanh toán' : 'Chờ xác nhận';

    const emailResult = await dispatchInternalEmailNotification({
      subject: `[HAKASI] Đơn đặt hàng mới – ${orderCode}`,
      code: orderCode,
      category: isDemo ? 'Đơn hàng kiểm thử (Demo)' : 'Đơn đặt hàng',
      senderName: parsed.data.customerName,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      product: summaryParts.join('; '),
      summary: `Tổng tạm tính: ${totalAmount.toLocaleString('vi-VN')} ₫ · Thanh toán: ${parsed.data.paymentMethod}`,
    });

    const responsePayload = {
      ok: true,
      orderCode,
      status: 'Chờ nhân viên xác nhận',
      paymentStatus,
      itemCount,
      subtotal,
      shippingFee,
      totalAmount,
      itemsSummary: summaryParts.join('; '),
      isDemo,
      emailStatus: emailResult.status,
      emailConfigured: emailResult.configured,
    };
    storeIdempotency(idemKey, responsePayload);
    res.status(201).json(responsePayload);
  });

  app.post('/api/warranty/lookup', rateLimit(20), (req, res) => {
    const schema = z.object({
      code: z.string().trim().min(3).max(60),
      last4Phone: z.string().trim().regex(/^\d{4}$/, 'Vui lòng nhập đúng 4 số cuối số điện thoại.'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Thông tin tra cứu chưa hợp lệ.' });
      return;
    }
    const qCode = parsed.data.code.toUpperCase();
    const match = DEMO_WARRANTY_SEED.find(
      (w) =>
        (w.warrantyCode.toUpperCase() === qCode || w.serialNumber.toUpperCase() === qCode) &&
        w.phone.slice(-4) === parsed.data.last4Phone,
    );
    if (!match) {
      res.status(404).json({
        error: 'Không tìm thấy bản ghi bảo hành khớp mã và 4 số cuối điện thoại.',
      });
      return;
    }
    res.json({
      record: {
        warrantyCode: match.warrantyCode,
        maskedSerial: maskSerial(match.serialNumber),
        maskedName: maskName(match.customerName),
        modelName: match.modelName,
        purchaseDate: match.purchaseDate,
        warrantyExpiry: match.warrantyExpiry,
        scope: match.scope,
        status: match.status,
        isDemo: match.isDemo,
      },
    });
  });

  app.post('/api/service-requests', rateLimit(15), async (req, res) => {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Thông tin đặt lịch chưa hợp lệ.' });
      return;
    }
    const code = generateRequestCode('HKS-SRV');
    const emailResult = await dispatchInternalEmailNotification({
      subject: `[HAKASI] Yêu cầu kiểm tra / bảo dưỡng – ${code}${parsed.data.safetyFlag ? ' [CẢNH BÁO AN TOÀN]' : ''}`,
      code,
      category: 'Bảo dưỡng & hỗ trợ kỹ thuật',
      senderName: parsed.data.fullName,
      phone: parsed.data.phone,
      product: parsed.data.modelName,
      summary: `${parsed.data.issueCategory} · ${parsed.data.area || 'Chưa ghi khu vực'}`,
    });
    res.status(201).json({
      ok: true,
      code,
      status: 'Chờ xác nhận lịch hỗ trợ',
      emailStatus: emailResult.status,
      emailConfigured: emailResult.configured,
    });
  });

  app.post('/api/dealer-requests', rateLimit(10), async (req, res) => {
    const parsed = dealerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Thông tin đăng ký đại lý chưa hợp lệ.' });
      return;
    }
    const code = generateRequestCode('HKS-DLR');
    const emailResult = await dispatchInternalEmailNotification({
      subject: `[HAKASI] Đăng ký hợp tác đại lý – ${code}`,
      code,
      category: 'Hợp tác đại lý',
      senderName: `${parsed.data.contactName} (${parsed.data.businessName})`,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      product: parsed.data.productInterest || 'Quan tâm phân phối HAKASI',
      summary: `Khu vực: ${parsed.data.region} · ${parsed.data.proposal || ''}`,
    });
    res.status(201).json({
      ok: true,
      code,
      status: 'Mới tiếp nhận',
      emailStatus: emailResult.status,
      emailConfigured: emailResult.configured,
    });
  });

  app.post('/api/reviews', rateLimit(10), (req, res) => {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Nội dung đánh giá chưa hợp lệ.' });
      return;
    }
    res.status(201).json({
      ok: true,
      status: 'pending',
      verifiedPurchase: false,
      message: 'Đánh giá đã được tiếp nhận và đang chờ kiểm duyệt.',
    });
  });

  // Grounded Automated Chat Assistant using server-side Gemini SDK (Section 33)
  app.post('/api/chat', rateLimit(20), async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Tin nhắn chưa hợp lệ.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Trợ lý AI tự động hiện chưa kết nối GEMINI_API_KEY trên máy chủ. Quý khách vui lòng liên hệ trực tiếp hotline 0335 768 888 hoặc sử dụng các nút điều hướng nhanh.',
      });
      return;
    }

    const systemInstruction = `Bạn là trợ lý tự động của ${BUSINESS_INFO.legalName} (thương hiệu ${BUSINESS_INFO.brand}).
QUY TẮC BẮT BUỘC:
1. Luôn xưng là "Trợ lý tự động HAKASI". KHÔNG BAO GIỜ giả danh bác sĩ, chuyên viên y tế hoặc nhân viên đang trực online.
2. Trả lời bằng tiếng Việt lịch sự, ngắn gọn (tối đa 4-6 câu hoặc gạch đầu dòng gọn), tôn trọng người cao tuổi và người khuyết tật vận động.
3. CHỈ sử dụng dữ liệu đã xác minh sau đây:
   - Doanh nghiệp: ${BUSINESS_INFO.legalName}
   - Hotline: ${BUSINESS_INFO.hotlineDisplay} (${BUSINESS_INFO.hotlineRaw})
   - Email: ${BUSINESS_INFO.email}
   - Địa chỉ & mã số thuế: Chờ doanh nghiệp cung cấp (TUYỆT ĐỐI không bịa địa chỉ).
   - Slogan chính: Tự do di chuyển – Nâng tầm cuộc sống.
   - 6 dòng xe HAKASI chính thức (giá đều là "Liên hệ báo giá"; thông số dưới đây trích từ Catalogue đối tác cung cấp):
     • HAKASI HKS 06: Khung hợp kim nhôm, 250W×2 (500W), Pin Lithium 24V15Ah (30 km) / 20Ah (40 km) sạc 2–3 tiếng, trọng lượng tịnh 27 kg, mở 110×62×92 cm, ghế 44 cm, bánh 8"/12", tải 120 kg, quay ≤ 1.2 m (gấp 90×48 cm thiếu chiều dài – chờ xác nhận).
     • HAKASI HKS 03: Khung thép hợp kim Carbon, 250W×2 (500W), tựa lưng cao + đệm tựa đầu + đệm đỡ bắp chân, chọn Ắc quy 24V12Ah (20 km) / 20Ah (30 km) sạc 4–6 tiếng HOẶC Pin Lithium 24V15Ah (30 km) / 20Ah (40 km) sạc 2–3 tiếng, nặng 47 kg, mở 122×65×125 cm, gấp 85×74×42 cm, ghế 45 cm, bánh 10"/22", tải 120 kg.
     • HAKASI HKS 02 Plus: Khung thép Carbon đen, 350W×2 (700W), Pin Lithium 24V15Ah (30 km) / 20Ah (40 km) sạc 2–3 tiếng, nặng 40 kg, mở 117×69×89 cm, ghế 45 cm, bánh trước 10" / bánh sau 24" hợp kim nhôm viền vàng đồng, tải 120 kg (kích thước gấp 50×46×45 cm chờ xác nhận).
     • HAKASI HKS 01 Plus: Khung thép hợp kim Carbon, 250W×2 (500W), Pin Lithium 24V15Ah (30 km) / 20Ah (40 km) sạc 2–3 tiếng, nặng 40 kg, mở 117×69×89 cm, ghế 45 cm, bánh 10"/22" hợp kim nhôm tâm đỏ, tải 120 kg (kích thước gấp 50×46×45 cm chờ xác nhận).
     • HAKASI HKS 02: Khung thép hợp kim Carbon, 250W×2 (500W), Pin Lithium 24V15Ah (30 km) / 20Ah (40 km) sạc 2–3 tiếng, nặng 40 kg, mở 117×69×89 cm, ghế 45 cm, bánh trước 10" / bánh sau 24" nan hoa lốp sáng, tải 120 kg (kích thước gấp 50×46×45 cm chờ xác nhận).
     • HAKASI HKS 01: Khung thép hợp kim Carbon, ghế đỏ đen, 250W×2 (500W), Ắc quy 24V12Ah (20 km) / 20Ah (30 km) sạc 4–5 tiếng, nặng 47 kg, mở 117×69×89 cm, ghế 45 cm, bánh 10"/22" vành sắt sơn tĩnh điện, tải 120 kg (kích thước gấp 50×46×45 cm chờ xác nhận).
   - 3 mẫu [DEMO-M1], [DEMO-M2], [DEMO-M3] trên website CHỈ là dữ liệu giả lập kiểm thử bộ lọc/giỏ hàng, KHÔNG phải xe thương mại của HAKASI.
   - Khi khách hỏi về bệnh lý, sau tai biến, đột quỵ, chấn thương cột sống/tủy sống, sau phẫu thuật: khẳng định xe lăn điện chỉ là thiết bị hỗ trợ di chuyển (không điều trị/chữa bệnh/phục hồi chức năng) và khuyến nghị tham khảo bác sĩ hoặc chuyên viên phục hồi chức năng trước khi chọn.
   - Khi khách hỏi về sự cố an toàn (xe tự chạy, phanh bất thường, pin phồng/quá nhiệt): khuyên ngừng sử dụng ngay, KHÔNG tự tháo mở và gọi kỹ thuật 0335 768 888.
   - KHÔNG BAO GIỜ tự bịa giá bán, khuyến mại, tồn kho, xuất xứ, chứng nhận, độ dốc leo tối đa, góc ngả ghế hay số tháng bảo hành; luôn nhắc trung lập (không tự gọi 1 mẫu là "tốt nhất").
   - Khách có thể xem và tải toàn bộ 6 Catalogue gốc tại /catalogue-xe-lan-dien-hakasi hoặc gọi 0335 768 888.
4. Các FAQ đã kiểm duyệt tham khảo:
${FAQS.slice(0, 8)
  .map((f) => `- ${f.question} => ${f.answer}`)
  .join('\n')}`;

    const contents = [
      ...parsed.data.history.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.text }],
      })),
      { role: 'user', parts: [{ text: parsed.data.message }] },
    ];

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Không nhận được phản hồi từ trợ lý AI. Vui lòng thử lại hoặc gọi 0335 768 888.' });
        return;
      }
      res.json({ reply, isAutomated: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi gọi dịch vụ AI.';
      res.status(502).json({ error: `Không thể kết nối trợ lý AI lúc này (${msg.slice(0, 120)}). Vui lòng gọi 0335 768 888.` });
    }
  });

  // Protected Admin AI SEO Content Assistant (Section 42)
  app.post('/api/admin/ai-seo', rateLimit(10), async (req, res) => {
    const admin = await verifyAdminBearer(req);
    if (!admin) {
      res.status(401).json({ error: 'Cần đăng nhập tài khoản quản trị HAKASI hợp lệ để sử dụng AI SEO Assistant.' });
      return;
    }

    const parsed = aiSeoSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Vui lòng nhập từ khóa chính (tối thiểu 2 ký tự).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ.' });
      return;
    }

    const existingTitles = ARTICLES.map((a) => `${a.title} (${a.slug})`).join('\n- ');
    const prompt = `Soạn bản nháp kế hoạch & nội dung SEO tiếng Việt cho website ${BUSINESS_INFO.legalName} (Hotline: ${BUSINESS_INFO.hotlineDisplay}).
Đầu vào biên tập viên:
- Từ khóa chính: ${parsed.data.primaryKeyword}
- Từ khóa phụ: ${parsed.data.secondaryKeywords || 'Không cung cấp'}
- Model liên quan: ${parsed.data.modelCode || 'Chung'}
- Nhóm nhu cầu: ${parsed.data.needGroup || 'Chung'}
- Mục đích bài viết: ${parsed.data.intent}
- Độ dài mong muốn: ${parsed.data.lengthLabel}
- Nguồn tài liệu biên tập viên cung cấp: ${parsed.data.sourceMaterial || 'Chưa cung cấp'}

Danh sách bài viết đã có trên website (để cảnh báo trùng lặp / trùng ý định tìm kiếm nếu có):
- ${existingTitles}

YÊU CẦU NGHIÊM NGẶT:
- TUYỆT ĐỐI không bịa giá bán, khuyến mại, tồn kho, xuất xứ, chứng nhận, độ dốc leo tối đa, số tháng bảo hành, số năm kinh nghiệm hay đánh giá khách hàng giả cho 6 dòng HAKASI (HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02, HKS 01).
- Khi trích dẫn thông số kỹ thuật, ghi rõ nguồn "Catalogue đối tác cung cấp" và gắn nhãn "[Pending Verification]" với kích thước gấp của HKS 01/01 Plus/02/02 Plus/06 hoặc tốc độ "5–10 km/1".
- Không đưa cam kết chữa bệnh hay phục hồi chức năng.
- Luôn phân loại rõ trong trường dataClassification: dữ liệu đã xác minh vs nội dung doanh nghiệp cung cấp vs nội dung đề xuất cần kiểm duyệt.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              seoTitle: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              slug: { type: Type.STRING },
              duplicateWarning: { type: Type.STRING },
              quickSummary: { type: Type.STRING },
              outline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    level: { type: Type.STRING },
                    heading: { type: Type.STRING },
                    keyPoints: { type: Type.STRING },
                  },
                },
              },
              comparisonCriteria: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              faqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                },
              },
              internalLinks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              altTextSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              ctaText: { type: Type.STRING },
              facebookCopy: { type: Type.STRING },
              zaloCopy: { type: Type.STRING },
              dataClassification: {
                type: Type.OBJECT,
                properties: {
                  verifiedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  businessSupplied: { type: Type.ARRAY, items: { type: Type.STRING } },
                  proposedForReview: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
            },
          },
        },
      });
      const text = (response.text ?? '{}').trim();
      const draft = JSON.parse(text) as Record<string, unknown>;
      res.json({ ok: true, draft, status: 'Bản nháp (AI đề xuất – Bắt buộc kiểm duyệt trước khi xuất bản)' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi sinh nháp SEO.';
      res.status(502).json({ error: `AI SEO Assistant gặp lỗi: ${msg.slice(0, 140)}` });
    }
  });

  // Unknown API route returns JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint không tồn tại.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HAKASI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
