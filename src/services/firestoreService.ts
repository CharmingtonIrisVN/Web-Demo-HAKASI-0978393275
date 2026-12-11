import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  computeLookupHash,
  db,
  formatFirestoreTimestamp,
  handleFirestoreError,
} from '../lib/firebase.ts';
import { maskName, maskPhone, maskSerial } from '../lib/searchAndFilter.ts';
import type {
  Article,
  ArticleBlock,
  ArticleStatus,
  AuditLogRecord,
  ConsultationRecord,
  DealerRequestRecord,
  OrderRecord,
  ProductOverride,
  ReviewRecord,
  SerialRecord,
  SerialStatus,
  ServiceRequestRecord,
  SiteConfig,
  WarrantyRecord,
} from '../types/hakasi.ts';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k as keyof T] = v as T[keyof T];
    }
  }
  return out;
}

export async function logAdminAction(action: string, target: string, detail = ''): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await addDoc(collection(db, 'audit_logs'), {
      actorUid: user.uid,
      actorEmail: (user.email || 'unknown').slice(0, 200),
      action: action.slice(0, 100),
      target: target.slice(0, 160),
      detail: detail.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'audit_logs');
  }
}

export async function saveConsultationToFirestore(payload: {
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
  source?: string;
  emailStatus: string;
  isDemo?: boolean;
}): Promise<void> {
  const path = `consultation_requests/${payload.code}`;
  try {
    await setDoc(
      doc(db, 'consultation_requests', payload.code),
      stripUndefined({
        code: payload.code,
        type: payload.type,
        fullName: payload.fullName.trim().slice(0, 120),
        phone: payload.phone.trim().slice(0, 20),
        email: (payload.email || '').trim().slice(0, 200),
        productCode: (payload.productCode || '').trim().slice(0, 80),
        productName: (payload.productName || '').trim().slice(0, 160),
        needGroup: (payload.needGroup || '').trim().slice(0, 120),
        budget: (payload.budget || '').trim().slice(0, 80),
        province: (payload.province || '').trim().slice(0, 100),
        message: (payload.message || '').trim().slice(0, 2000),
        preferredContactTime: (payload.preferredContactTime || '').trim().slice(0, 80),
        consentAccepted: true,
        source: (payload.source || 'Website').trim().slice(0, 80),
        status: 'Mới tiếp nhận',
        emailStatus: payload.emailStatus.slice(0, 120),
        isDemo: Boolean(payload.isDemo),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveOrderAtomically(payload: {
  orderCode: string;
  customerName: string;
  phone: string;
  email?: string;
  shippingAddress: string;
  deliveryMethod: string;
  paymentMethod: 'COD' | 'Chuyển khoản' | 'Đặt cọc theo xác nhận';
  paymentStatus: 'Chưa thanh toán' | 'Chờ xác nhận';
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  itemsSummary: string;
  note?: string;
  emailStatus: string;
  isDemo: boolean;
}): Promise<string> {
  const lookupHash = await computeLookupHash(payload.orderCode, payload.phone.slice(-4));
  const batch = writeBatch(db);
  const ownerUid = auth.currentUser?.emailVerified ? auth.currentUser.uid : '';

  batch.set(
    doc(db, 'orders', payload.orderCode),
    stripUndefined({
      orderCode: payload.orderCode,
      lookupHash,
      ownerUid,
      customerName: payload.customerName.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 20),
      email: (payload.email || '').trim().slice(0, 200),
      shippingAddress: payload.shippingAddress.trim().slice(0, 400),
      deliveryMethod: payload.deliveryMethod.trim().slice(0, 80),
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentStatus,
      status: 'Chờ nhân viên xác nhận',
      itemCount: payload.itemCount,
      subtotal: payload.subtotal,
      shippingFee: payload.shippingFee,
      totalAmount: payload.totalAmount,
      itemsSummary: payload.itemsSummary.slice(0, 1000),
      note: (payload.note || '').trim().slice(0, 1000),
      emailStatus: payload.emailStatus.slice(0, 120),
      isDemo: payload.isDemo,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  batch.set(doc(db, 'order_lookups', lookupHash), {
    orderCode: payload.orderCode,
    maskedName: maskName(payload.customerName),
    maskedPhone: maskPhone(payload.phone),
    status: 'Chờ nhân viên xác nhận',
    paymentStatus: payload.paymentStatus,
    itemsSummary: payload.itemsSummary.slice(0, 1000),
    totalAmount: payload.totalAmount,
    isDemo: payload.isDemo,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return lookupHash;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${payload.orderCode}`);
  }
}

export async function lookupOrderByCodeAndPhone(orderCode: string, last4Phone: string) {
  const lookupHash = await computeLookupHash(orderCode, last4Phone);
  try {
    const snap = await getDoc(doc(db, 'order_lookups', lookupHash));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      orderCode: String(d.orderCode),
      maskedName: String(d.maskedName),
      maskedPhone: String(d.maskedPhone),
      status: String(d.status),
      paymentStatus: String(d.paymentStatus),
      itemsSummary: String(d.itemsSummary),
      totalAmount: Number(d.totalAmount || 0),
      isDemo: Boolean(d.isDemo),
      updatedAtLabel: formatFirestoreTimestamp(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `order_lookups/${lookupHash}`);
  }
}

export async function lookupWarrantyByCodeAndPhone(codeOrSerial: string, last4Phone: string) {
  const lookupHash = await computeLookupHash(codeOrSerial, last4Phone);
  try {
    const snap = await getDoc(doc(db, 'warranty_lookups', lookupHash));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      warrantyCode: String(d.warrantyCode),
      maskedSerial: String(d.maskedSerial),
      maskedName: String(d.maskedName || ''),
      modelName: String(d.modelName),
      purchaseDate: String(d.purchaseDate),
      warrantyExpiry: String(d.warrantyExpiry),
      scope: String(d.scope),
      status: String(d.status),
      isDemo: Boolean(d.isDemo),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `warranty_lookups/${lookupHash}`);
  }
}

export async function saveServiceRequestToFirestore(payload: {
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
  emailStatus: string;
  isDemo?: boolean;
}): Promise<void> {
  try {
    await setDoc(doc(db, 'service_requests', payload.code), {
      code: payload.code,
      fullName: payload.fullName.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 20),
      modelName: payload.modelName.trim().slice(0, 120),
      serialNumber: (payload.serialNumber || '').trim().slice(0, 60),
      issueCategory: payload.issueCategory.trim().slice(0, 80),
      safetyFlag: Boolean(payload.safetyFlag),
      description: payload.description.trim().slice(0, 2000),
      area: (payload.area || '').trim().slice(0, 140),
      preferredDate: (payload.preferredDate || '').trim().slice(0, 40),
      status: 'Chờ xác nhận lịch hỗ trợ',
      emailStatus: payload.emailStatus.slice(0, 120),
      isDemo: Boolean(payload.isDemo),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `service_requests/${payload.code}`);
  }
}

export async function saveDealerRequestToFirestore(payload: {
  code: string;
  businessName: string;
  contactName: string;
  phone: string;
  email?: string;
  region: string;
  productInterest?: string;
  orderVolume?: string;
  proposal?: string;
  emailStatus: string;
  isDemo?: boolean;
}): Promise<void> {
  try {
    await setDoc(doc(db, 'dealer_requests', payload.code), {
      code: payload.code,
      businessName: payload.businessName.trim().slice(0, 160),
      contactName: payload.contactName.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 20),
      email: (payload.email || '').trim().slice(0, 200),
      region: payload.region.trim().slice(0, 120),
      productInterest: (payload.productInterest || '').trim().slice(0, 240),
      orderVolume: (payload.orderVolume || '').trim().slice(0, 160),
      proposal: (payload.proposal || '').trim().slice(0, 2000),
      status: 'Mới tiếp nhận',
      emailStatus: payload.emailStatus.slice(0, 120),
      isDemo: Boolean(payload.isDemo),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `dealer_requests/${payload.code}`);
  }
}

export async function submitProductReview(payload: {
  productSlug: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const id = `rev-${Date.now()}-${Math.floor(Math.random() * 999)}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      productSlug: payload.productSlug,
      authorName: payload.authorName.trim().slice(0, 80),
      rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
      comment: payload.comment.trim().slice(0, 1500),
      verifiedPurchase: false,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function fetchPublicApprovedReviews(): Promise<ReviewRecord[]> {
  try {
    const q = query(collection(db, 'reviews'), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        productSlug: String(data.productSlug),
        authorName: String(data.authorName),
        rating: Number(data.rating),
        comment: String(data.comment),
        verifiedPurchase: Boolean(data.verifiedPurchase),
        status: 'approved',
        adminReply: data.adminReply ? String(data.adminReply) : undefined,
        createdAtLabel: formatFirestoreTimestamp(data.createdAt),
      };
    });
  } catch {
    return [];
  }
}

export async function fetchPublicSiteConfig(): Promise<SiteConfig | null> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'public_config'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      verifiedAddress: String(d.verifiedAddress || 'Chờ doanh nghiệp cung cấp'),
      taxCode: String(d.taxCode || ''),
      officialZaloUrl: String(d.officialZaloUrl || ''),
      hiddenSections: Array.isArray(d.hiddenSections) ? d.hiddenSections.map(String) : [],
    };
  } catch {
    return null;
  }
}

export async function fetchPublicProductOverrides(): Promise<Record<string, ProductOverride>> {
  try {
    const q = query(collection(db, 'products_overrides'), where('visible', '==', true), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, ProductOverride> = {};
    for (const d of snap.docs) {
      const data = d.data();
      map[String(data.slug)] = {
        slug: String(data.slug),
        price: typeof data.price === 'number' ? data.price : undefined,
        hasPrice: Boolean(data.hasPrice),
        stockStatus: String(data.stockStatus || 'Liên hệ xác nhận tồn kho'),
        shortDescription: data.shortDescription ? String(data.shortDescription) : undefined,
        visible: Boolean(data.visible),
      };
    }
    return map;
  } catch {
    return {};
  }
}

export async function fetchPublishedCmsArticles(): Promise<Article[]> {
  try {
    const q = query(collection(db, 'articles'), where('status', '==', 'Xuất bản'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        slug: String(data.slug),
        title: String(data.title),
        metaDescription: String(data.metaDescription || data.summary || ''),
        categorySlug: String(data.categorySlug),
        clusterCode: 'CMS',
        authorName: String(data.authorName || 'Biên tập viên HAKASI'),
        reviewerName: data.reviewerName ? String(data.reviewerName) : undefined,
        publishedAt: formatFirestoreTimestamp(data.updatedAt),
        coverImage: '/images/hakasi/products/hakasi-hks-06-600.webp',
        coverCaption: 'Hình ảnh xe lăn điện HAKASI HKS 06',
        summary: String(data.summary || ''),
        status: 'Xuất bản',
        blocks: Array.isArray(data.blocks) ? (data.blocks as ArticleBlock[]) : [],
        sources: [],
        isAiDraft: Boolean(data.isAiDraft),
        version: Number(data.version || 1),
      };
    });
  } catch {
    return [];
  }
}

export async function syncUserProfileFavorites(
  uid: string,
  displayName: string,
  email: string,
  favoriteIds: string[],
): Promise<void> {
  const ref = doc(db, 'users', uid);
  try {
    const existing = await getDoc(ref);
    const bounded = favoriteIds.slice(0, 30);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        displayName: (displayName || 'Khách hàng').slice(0, 120),
        email: email.slice(0, 200),
        favoriteIds: bounded,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        favoriteIds: bounded,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

// ---------------- ADMIN FIRESTORE OPERATIONS ----------------

export async function checkIsStaffAdmin(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data().active === true;
  } catch {
    return false;
  }
}

export async function fetchAdminDashboardCollections() {
  const safeList = async (colName: string, orderField?: string, maxRows = 60) => {
    try {
      const q = orderField
        ? query(collection(db, colName), orderBy(orderField, 'desc'), limit(maxRows))
        : query(collection(db, colName), limit(maxRows));
      return (await getDocs(q)).docs;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const [consultDocs, orderDocs, warrantyDocs, serviceDocs, dealerDocs, reviewDocs, serialDocs, articleDocs, overrideDocs, logDocs] =
    await Promise.all([
      safeList('consultation_requests', 'createdAt', 60),
      safeList('orders', 'createdAt', 50),
      safeList('warranty_records', 'updatedAt', 50),
      safeList('service_requests', 'createdAt', 50),
      safeList('dealer_requests', 'createdAt', 50),
      safeList('reviews', 'createdAt', 50),
      safeList('serial_numbers', 'updatedAt', 60),
      safeList('articles', 'updatedAt', 40),
      safeList('products_overrides', undefined, 30),
      safeList('audit_logs', 'createdAt', 40),
    ]);

  return {
    consultations: consultDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        code: String(x.code),
        type: (x.type === 'quote' ? 'quote' : 'consultation') as 'consultation' | 'quote',
        fullName: String(x.fullName),
        phone: String(x.phone),
        email: x.email ? String(x.email) : undefined,
        productCode: x.productCode ? String(x.productCode) : undefined,
        productName: x.productName ? String(x.productName) : undefined,
        needGroup: x.needGroup ? String(x.needGroup) : undefined,
        budget: x.budget ? String(x.budget) : undefined,
        province: x.province ? String(x.province) : undefined,
        message: x.message ? String(x.message) : undefined,
        preferredContactTime: x.preferredContactTime ? String(x.preferredContactTime) : undefined,
        consentAccepted: Boolean(x.consentAccepted),
        source: x.source ? String(x.source) : undefined,
        status: x.status as ConsultationRecord['status'],
        assignedTo: x.assignedTo ? String(x.assignedTo) : undefined,
        internalNote: x.internalNote ? String(x.internalNote) : undefined,
        emailStatus: String(x.emailStatus || ''),
        isDemo: Boolean(x.isDemo),
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      };
    }),
    orders: orderDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        orderCode: String(x.orderCode),
        lookupHash: String(x.lookupHash),
        customerName: String(x.customerName),
        phone: String(x.phone),
        email: x.email ? String(x.email) : undefined,
        shippingAddress: String(x.shippingAddress),
        deliveryMethod: String(x.deliveryMethod),
        paymentMethod: x.paymentMethod as OrderRecord['paymentMethod'],
        paymentStatus: x.paymentStatus as OrderRecord['paymentStatus'],
        status: x.status as OrderRecord['status'],
        itemCount: Number(x.itemCount),
        subtotal: Number(x.subtotal),
        shippingFee: Number(x.shippingFee),
        totalAmount: Number(x.totalAmount),
        itemsSummary: String(x.itemsSummary),
        note: x.note ? String(x.note) : undefined,
        emailStatus: x.emailStatus ? String(x.emailStatus) : undefined,
        isDemo: Boolean(x.isDemo),
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      };
    }),
    warranties: warrantyDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        warrantyCode: String(x.warrantyCode),
        serialNumber: String(x.serialNumber),
        lookupHash: String(x.lookupHash),
        modelName: String(x.modelName),
        customerName: String(x.customerName),
        phone: String(x.phone),
        purchaseDate: String(x.purchaseDate),
        warrantyExpiry: String(x.warrantyExpiry),
        scope: String(x.scope),
        status: x.status as WarrantyRecord['status'],
        isDemo: Boolean(x.isDemo),
      };
    }),
    services: serviceDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        code: String(x.code),
        fullName: String(x.fullName),
        phone: String(x.phone),
        modelName: String(x.modelName),
        serialNumber: x.serialNumber ? String(x.serialNumber) : undefined,
        issueCategory: String(x.issueCategory),
        safetyFlag: Boolean(x.safetyFlag),
        description: String(x.description),
        area: x.area ? String(x.area) : undefined,
        preferredDate: x.preferredDate ? String(x.preferredDate) : undefined,
        status: x.status as ServiceRequestRecord['status'],
        emailStatus: String(x.emailStatus || ''),
        isDemo: Boolean(x.isDemo),
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      };
    }),
    dealers: dealerDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        code: String(x.code),
        businessName: String(x.businessName),
        contactName: String(x.contactName),
        phone: String(x.phone),
        email: x.email ? String(x.email) : undefined,
        region: String(x.region),
        productInterest: x.productInterest ? String(x.productInterest) : undefined,
        orderVolume: x.orderVolume ? String(x.orderVolume) : undefined,
        proposal: x.proposal ? String(x.proposal) : undefined,
        status: x.status as DealerRequestRecord['status'],
        emailStatus: String(x.emailStatus || ''),
        isDemo: Boolean(x.isDemo),
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      };
    }),
    reviews: reviewDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        productSlug: String(x.productSlug),
        authorName: String(x.authorName),
        rating: Number(x.rating),
        comment: String(x.comment),
        verifiedPurchase: Boolean(x.verifiedPurchase),
        status: x.status as ReviewRecord['status'],
        adminReply: x.adminReply ? String(x.adminReply) : undefined,
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      };
    }),
    serials: serialDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        serial: String(x.serial),
        modelCode: String(x.modelCode),
        sku: String(x.sku),
        receivedDate: String(x.receivedDate),
        supplier: x.supplier ? String(x.supplier) : undefined,
        status: x.status as SerialStatus,
        orderCode: x.orderCode ? String(x.orderCode) : undefined,
        holdExpiresAt: x.holdExpiresAt ? String(x.holdExpiresAt) : undefined,
        note: x.note ? String(x.note) : undefined,
        isDemo: Boolean(x.isDemo),
      };
    }),
    articles: articleDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        slug: String(x.slug),
        title: String(x.title),
        metaDescription: String(x.metaDescription || ''),
        categorySlug: String(x.categorySlug),
        clusterCode: 'CMS',
        authorName: String(x.authorName),
        reviewerName: x.reviewerName ? String(x.reviewerName) : undefined,
        publishedAt: formatFirestoreTimestamp(x.updatedAt),
        coverImage: '/images/hakasi/products/hakasi-hks-06-600.webp',
        coverCaption: 'Hình ảnh xe lăn điện HAKASI',
        summary: String(x.summary),
        status: x.status as ArticleStatus,
        blocks: Array.isArray(x.blocks) ? (x.blocks as ArticleBlock[]) : [],
        sources: [],
        isAiDraft: Boolean(x.isAiDraft),
        version: Number(x.version || 1),
      };
    }),
    overrides: overrideDocs.map((d) => d.data() as ProductOverride),
    auditLogs: logDocs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        actorUid: String(x.actorUid),
        actorEmail: String(x.actorEmail),
        action: String(x.action),
        target: String(x.target),
        detail: x.detail ? String(x.detail) : undefined,
        createdAtLabel: formatFirestoreTimestamp(x.createdAt),
      } as AuditLogRecord;
    }),
  };
}

export async function adminUpdateConsultation(
  id: string,
  patch: { status?: ConsultationRecord['status']; assignedTo?: string; internalNote?: string },
) {
  try {
    await updateDoc(doc(db, 'consultation_requests', id), {
      ...stripUndefined(patch),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('Cập nhật yêu cầu tư vấn', id, patch.status || 'Chỉnh sửa ghi chú');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultation_requests/${id}`);
  }
}

export async function adminUpdateOrderStatus(
  orderCode: string,
  lookupHash: string,
  status: OrderRecord['status'],
  paymentStatus: OrderRecord['paymentStatus'],
) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderCode), { status, paymentStatus, updatedAt: serverTimestamp() });
  batch.update(doc(db, 'order_lookups', lookupHash), { status, paymentStatus, updatedAt: serverTimestamp() });
  try {
    await batch.commit();
    await logAdminAction('Cập nhật đơn hàng', orderCode, `${status} / ${paymentStatus}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderCode}`);
  }
}

/**
 * Concurrency-safe Serial Number status transition via Firestore Transaction (Section 40).
 * Prevents assigning the same Serial to two different orders simultaneously.
 */
export async function adminTransitionSerialTransactional(
  serialId: string,
  nextStatus: SerialStatus,
  orderCode = '',
  holdExpiresAt = '',
) {
  const ref = doc(db, 'serial_numbers', serialId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        throw new Error('Không tìm thấy mã Serial trong kho.');
      }
      const current = snap.data();
      const lockedStatuses = ['Giữ hàng', 'Đã bán', 'Bàn giao'];
      if (
        (nextStatus === 'Giữ hàng' || nextStatus === 'Đã bán') &&
        lockedStatuses.includes(current.status) &&
        current.orderCode &&
        orderCode &&
        current.orderCode !== orderCode
      ) {
        throw new Error(
          `Serial ${serialId} đang gắn với đơn ${current.orderCode} (${current.status}). Không thể xuất trùng hai đơn hàng.`,
        );
      }
      tx.update(ref, {
        status: nextStatus,
        orderCode: orderCode.trim().slice(0, 50),
        holdExpiresAt: holdExpiresAt.trim().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    });
    await logAdminAction('Cập nhật Serial', serialId, `${nextStatus}${orderCode ? ` · ${orderCode}` : ''}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Không thể xuất trùng')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `serial_numbers/${serialId}`);
  }
}

export async function adminCreateSerial(record: Omit<SerialRecord, 'id'>) {
  const id = record.serial.trim().toUpperCase();
  try {
    await setDoc(doc(db, 'serial_numbers', id), {
      serial: id,
      modelCode: record.modelCode,
      sku: record.sku,
      receivedDate: record.receivedDate,
      supplier: (record.supplier || '').slice(0, 140),
      status: record.status,
      orderCode: (record.orderCode || '').slice(0, 50),
      holdExpiresAt: (record.holdExpiresAt || '').slice(0, 40),
      note: (record.note || '').slice(0, 500),
      isDemo: record.isDemo,
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('Nhập Serial mới', id, record.modelCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `serial_numbers/${id}`);
  }
}

export async function adminUpdateServiceStatus(id: string, status: ServiceRequestRecord['status']) {
  try {
    await updateDoc(doc(db, 'service_requests', id), { status, updatedAt: serverTimestamp() });
    await logAdminAction('Cập nhật lịch bảo dưỡng', id, status);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `service_requests/${id}`);
  }
}

export async function adminUpdateDealerStatus(id: string, status: DealerRequestRecord['status']) {
  try {
    await updateDoc(doc(db, 'dealer_requests', id), { status, updatedAt: serverTimestamp() });
    await logAdminAction('Cập nhật hồ sơ đại lý', id, status);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `dealer_requests/${id}`);
  }
}

export async function adminModerateReview(
  id: string,
  status: ReviewRecord['status'],
  verifiedPurchase: boolean,
  adminReply = '',
) {
  try {
    await updateDoc(doc(db, 'reviews', id), {
      status,
      verifiedPurchase,
      adminReply: adminReply.slice(0, 1000),
    });
    await logAdminAction('Kiểm duyệt đánh giá', id, status);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
  }
}

export async function adminDeleteReview(id: string) {
  try {
    await deleteDoc(doc(db, 'reviews', id));
    await logAdminAction('Xóa đánh giá', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
  }
}

export async function adminSaveProductOverride(override: ProductOverride) {
  try {
    await setDoc(
      doc(db, 'products_overrides', override.slug),
      stripUndefined({
        slug: override.slug,
        price: override.hasPrice ? override.price ?? 0 : undefined,
        hasPrice: override.hasPrice,
        stockStatus: override.stockStatus.slice(0, 80),
        shortDescription: override.shortDescription?.slice(0, 600),
        visible: override.visible,
        updatedAt: serverTimestamp(),
      }),
    );
    await logAdminAction('Cập nhật cấu hình sản phẩm', override.slug, override.hasPrice ? `${override.price}` : 'Liên hệ báo giá');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products_overrides/${override.slug}`);
  }
}

export async function adminSaveCmsArticle(article: {
  id: string;
  slug: string;
  title: string;
  metaDescription: string;
  categorySlug: string;
  summary: string;
  authorName: string;
  reviewerName?: string;
  status: ArticleStatus;
  blocks: ArticleBlock[];
  isAiDraft?: boolean;
  version: number;
}) {
  try {
    await setDoc(doc(db, 'articles', article.id), {
      slug: article.slug,
      title: article.title.slice(0, 200),
      metaDescription: article.metaDescription.slice(0, 320),
      categorySlug: article.categorySlug.slice(0, 80),
      summary: article.summary.slice(0, 600),
      authorName: article.authorName.slice(0, 100),
      reviewerName: (article.reviewerName || '').slice(0, 100),
      status: article.status,
      blocks: article.blocks.slice(0, 40),
      isAiDraft: Boolean(article.isAiDraft),
      version: article.version,
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('Lưu bài viết CMS', article.slug, `${article.status} (v${article.version})`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${article.id}`);
  }
}

export async function adminSaveSiteConfig(config: SiteConfig) {
  try {
    await setDoc(doc(db, 'site_settings', 'public_config'), {
      verifiedAddress: config.verifiedAddress.slice(0, 300),
      taxCode: config.taxCode.slice(0, 50),
      officialZaloUrl: config.officialZaloUrl.slice(0, 240),
      hiddenSections: config.hiddenSections.slice(0, 25),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('Cập nhật cấu hình website', 'public_config');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_settings/public_config');
  }
}

export async function adminCreateWarrantyRecord(record: Omit<WarrantyRecord, 'id' | 'lookupHash'>) {
  const codeHash = await computeLookupHash(record.warrantyCode, record.phone.slice(-4));
  const serialHash = record.serialNumber
    ? await computeLookupHash(record.serialNumber, record.phone.slice(-4))
    : null;
  const batch = writeBatch(db);
  batch.set(doc(db, 'warranty_records', record.warrantyCode), {
    ...record,
    lookupHash: codeHash,
    updatedAt: serverTimestamp(),
  });
  const maskedPayload = {
    warrantyCode: record.warrantyCode,
    maskedSerial: maskSerial(record.serialNumber),
    maskedName: maskName(record.customerName),
    modelName: record.modelName,
    purchaseDate: record.purchaseDate,
    warrantyExpiry: record.warrantyExpiry,
    scope: record.scope,
    status: record.status,
    isDemo: record.isDemo,
    updatedAt: serverTimestamp(),
  };
  batch.set(doc(db, 'warranty_lookups', codeHash), maskedPayload);
  if (serialHash && serialHash !== codeHash) {
    batch.set(doc(db, 'warranty_lookups', serialHash), maskedPayload);
  }
  try {
    await batch.commit();
    await logAdminAction('Tạo hồ sơ bảo hành', record.warrantyCode, record.modelName);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `warranty_records/${record.warrantyCode}`);
  }
}

/** Explicit admin-triggered seed (capped & clearly labeled Demo) */
export async function adminSeedDemoRecords(params: {
  consultations: ConsultationRecord[];
  warranties: Omit<WarrantyRecord, 'lookupHash'>[];
  serials: SerialRecord[];
  dealers: DealerRequestRecord[];
}) {
  const batch = writeBatch(db);
  for (const c of params.consultations.slice(0, 3)) {
    batch.set(doc(db, 'consultation_requests', c.code), {
      code: c.code,
      type: c.type,
      fullName: c.fullName,
      phone: c.phone,
      productCode: c.productCode || '',
      productName: c.productName || '',
      needGroup: c.needGroup || '',
      province: c.province || '',
      message: c.message || '',
      consentAccepted: true,
      source: c.source || 'Seed Demo',
      status: 'Mới tiếp nhận',
      emailStatus: c.emailStatus,
      isDemo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  for (const w of params.warranties.slice(0, 2)) {
    const hash = await computeLookupHash(w.warrantyCode, w.phone.slice(-4));
    batch.set(doc(db, 'warranty_records', w.warrantyCode), {
      warrantyCode: w.warrantyCode,
      serialNumber: w.serialNumber,
      lookupHash: hash,
      modelName: w.modelName,
      customerName: w.customerName,
      phone: w.phone,
      purchaseDate: w.purchaseDate,
      warrantyExpiry: w.warrantyExpiry,
      scope: w.scope,
      status: w.status,
      isDemo: true,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'warranty_lookups', hash), {
      warrantyCode: w.warrantyCode,
      maskedSerial: maskSerial(w.serialNumber),
      maskedName: maskName(w.customerName),
      modelName: w.modelName,
      purchaseDate: w.purchaseDate,
      warrantyExpiry: w.warrantyExpiry,
      scope: w.scope,
      status: w.status,
      isDemo: true,
      updatedAt: serverTimestamp(),
    });
  }
  for (const s of params.serials.slice(0, 2)) {
    batch.set(doc(db, 'serial_numbers', s.serial), {
      serial: s.serial,
      modelCode: s.modelCode,
      sku: s.sku,
      receivedDate: s.receivedDate,
      supplier: s.supplier || 'Nhà cung cấp Demo',
      status: s.status,
      orderCode: s.orderCode || '',
      isDemo: true,
      updatedAt: serverTimestamp(),
    });
  }
  for (const d of params.dealers.slice(0, 1)) {
    batch.set(doc(db, 'dealer_requests', d.code), {
      code: d.code,
      businessName: d.businessName,
      contactName: d.contactName,
      phone: d.phone,
      region: d.region,
      productInterest: d.productInterest || '',
      proposal: d.proposal || '',
      status: 'Mới tiếp nhận',
      emailStatus: d.emailStatus,
      isDemo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    await logAdminAction('Khởi tạo bản ghi mẫu Demo', 'firestore', '10 bản ghi kiểm thử có nhãn Demo');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'demo_seed_batch');
  }
}
