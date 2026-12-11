import type {
  Article,
  CategoryItem,
  FinderCriteria,
  FinderRecommendation,
  Product,
  ProductFilterState,
} from '../types/hakasi.ts';
import { PRICE_RANGES, SEARCH_QUICK_KEYWORDS } from '../data/catalog.ts';

export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function normalizeSkuCompact(input: string): string {
  return normalizeVietnamese(input).replace(/[\s\-_./]+/g, '');
}

export const DEFAULT_FILTERS: ProductFilterState = {
  categories: [],
  models: [],
  priceRanges: [],
  motorCounts: [],
  motorPowers: [],
  frameMaterials: [],
  batteryTypes: [],
  foldableOnly: false,
  removableArmrestOnly: false,
  removableFootrestOnly: false,
  highBackrestOnly: false,
  brakeSystems: [],
  environments: [],
  rearWheelSizes: [],
  inStockOnly: false,
  hideDemo: false,
  sortBy: 'featured',
};

export interface GroupedSearchResults {
  query: string;
  products: Product[];
  categories: CategoryItem[];
  articles: Article[];
  keywords: string[];
}

export function searchCatalog(
  rawQuery: string,
  products: Product[],
  categories: CategoryItem[],
  articles: Article[],
): GroupedSearchResults {
  const query = rawQuery.trim();
  const norm = normalizeVietnamese(query);
  const compact = normalizeSkuCompact(query);

  if (norm.length < 2) {
    return { query, products: [], categories: [], articles: [], keywords: [] };
  }

  const scoredProducts = products
    .map((p) => {
      const codeNorm = normalizeVietnamese(p.code);
      const codeCompact = normalizeSkuCompact(p.code);
      const nameNorm = normalizeVietnamese(p.name);
      const nameCompact = normalizeSkuCompact(p.name);
      const descNorm = normalizeVietnamese(p.shortDescription);
      const specsText = normalizeVietnamese(
        p.specs
          .filter((s) => s.status !== 'Chưa cập nhật')
          .map((s) => `${s.label} ${s.value} ${s.unit ?? ''}`)
          .join(' '),
      );

      let score = 0;
      if (codeCompact === compact || codeNorm === norm) score += 1000;
      else if (codeCompact.startsWith(compact) || codeNorm.startsWith(norm)) score += 600;
      else if (nameCompact.includes(compact)) score += 400;
      else if (nameNorm.includes(norm)) score += 320;
      else if (specsText.includes(norm)) score += 180;
      else if (descNorm.includes(norm)) score += 100;
      else {
        const tokens = norm.split(/\s+/).filter(Boolean);
        const haystack = `${codeNorm} ${nameNorm} ${descNorm} ${specsText}`;
        if (tokens.length > 1 && tokens.every((t) => haystack.includes(t))) {
          score += 140;
        }
      }

      if (
        score === 0 &&
        (norm.includes('xe lan dien') ||
          norm.includes('xe lan chay dien') ||
          norm.includes('xe lan tu dong') ||
          norm.includes('catalogue'))
      ) {
        score += 90;
      }

      if (score > 0 && !p.isDemo) score += 25;

      return { product: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (a.product.displayOrder ?? 99) - (b.product.displayOrder ?? 99))
    .map((entry) => entry.product);

  const matchedCategories = categories.filter((c) => {
    const hay = normalizeVietnamese(`${c.name} ${c.synonyms.join(' ')} ${c.description}`);
    return hay.includes(norm) || normalizeSkuCompact(c.name).includes(compact);
  });

  const matchedArticles = articles
    .filter((a) => a.status === 'Xuất bản')
    .filter((a) => {
      const hay = normalizeVietnamese(`${a.title} ${a.summary} ${a.metaDescription}`);
      const tokens = norm.split(/\s+/).filter(Boolean);
      return hay.includes(norm) || (tokens.length > 1 && tokens.every((t) => hay.includes(t)));
    })
    .slice(0, 5);

  const matchedKeywords = SEARCH_QUICK_KEYWORDS.filter((kw) => {
    const kwNorm = normalizeVietnamese(kw);
    return kwNorm.includes(norm) || normalizeSkuCompact(kw).includes(compact);
  }).slice(0, 6);

  return {
    query,
    products: scoredProducts.slice(0, 8),
    categories: matchedCategories.slice(0, 4),
    articles: matchedArticles,
    keywords: matchedKeywords,
  };
}

export function filterProducts(products: Product[], filters: ProductFilterState): Product[] {
  const result = products.filter((p) => {
    if (filters.hideDemo && p.isDemo) return false;

    if (filters.categories.length > 0 && !filters.categories.includes('xe-lan-dien')) {
      const matchesCat = filters.categories.some((slug) => p.categorySlugs.includes(slug));
      if (!matchesCat) return false;
    }

    if (filters.models.length > 0 && !filters.models.includes(p.code)) return false;

    const activePrice = p.promoPrice ?? p.price;
    if (filters.priceRanges.length > 0) {
      if (activePrice === null) return false;
      const inAnyBracket = filters.priceRanges.some((rangeId) => {
        const bracket = PRICE_RANGES.find((r) => r.id === rangeId);
        return bracket ? activePrice >= bracket.min && activePrice <= bracket.max : false;
      });
      if (!inAnyBracket) return false;
    }

    if (typeof filters.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
      if (activePrice === null || activePrice < filters.minPrice) return false;
    }

    if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
      if (activePrice === null || activePrice > filters.maxPrice) return false;
    }

    if (filters.motorCounts.length > 0) {
      if (p.structured.motorCount === null || !filters.motorCounts.includes(p.structured.motorCount)) {
        return false;
      }
    }

    if (filters.motorPowers.length > 0) {
      const mW = p.structured.motorPowerW;
      const tW = p.structured.totalPowerW;
      if (!filters.motorPowers.some((w) => mW === w || tW === w)) return false;
    }

    if (filters.frameMaterials.length > 0) {
      const mat = p.structured.frameMaterial;
      if (!mat) return false;
      const matNorm = normalizeVietnamese(mat);
      const matchesMat = filters.frameMaterials.some((selected) => {
        const selNorm = normalizeVietnamese(selected);
        return matNorm === selNorm || (selNorm === 'thep carbon' && matNorm.includes('carbon'));
      });
      if (!matchesMat) return false;
    }

    if (typeof filters.minLoadKg === 'number' && filters.minLoadKg > 0) {
      if (p.structured.maxLoadKg === null || p.structured.maxLoadKg < filters.minLoadKg) return false;
    }

    if (filters.batteryTypes.length > 0) {
      const supported =
        p.structured.batteryTypes && p.structured.batteryTypes.length > 0
          ? p.structured.batteryTypes
          : p.structured.batteryType
            ? [p.structured.batteryType]
            : [];
      if (
        supported.length === 0 ||
        !filters.batteryTypes.some((bt) => supported.includes(bt as 'Pin Lithium' | 'Ắc quy 24V'))
      ) {
        return false;
      }
    }

    if (filters.foldableOnly && p.structured.foldable !== true) return false;
    if (filters.removableArmrestOnly && p.structured.removableArmrest !== true) return false;
    if (filters.removableFootrestOnly && p.structured.removableFootrest !== true) return false;
    if (filters.highBackrestOnly && p.structured.highBackrest !== true) return false;

    if (filters.brakeSystems.length > 0) {
      if (!p.structured.brakeSystem || !filters.brakeSystems.includes(p.structured.brakeSystem)) return false;
    }

    if (filters.environments.length > 0) {
      if (
        !p.structured.environment ||
        !filters.environments.some((env) =>
          p.structured.environment?.includes(env as 'Trong nhà' | 'Ngoài trời' | 'Cả hai'),
        )
      ) {
        return false;
      }
    }

    if (filters.rearWheelSizes && filters.rearWheelSizes.length > 0) {
      if (p.structured.rearWheelInch === null || !filters.rearWheelSizes.includes(p.structured.rearWheelInch)) {
        return false;
      }
    }

    if (typeof filters.rearWheelMin === 'number' && filters.rearWheelMin > 0) {
      if (p.structured.rearWheelInch === null || p.structured.rearWheelInch < filters.rearWheelMin) return false;
    }

    if (filters.inStockOnly && !p.inStockForCart) return false;

    return true;
  });

  const sorted = [...result];
  if (filters.sortBy === 'featured') {
    sorted.sort(
      (a, b) => Number(a.isDemo) - Number(b.isDemo) || (a.displayOrder ?? 99) - (b.displayOrder ?? 99),
    );
  } else if (filters.sortBy === 'name_asc') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  } else if (filters.sortBy === 'price_asc') {
    sorted.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
  } else if (filters.sortBy === 'price_desc') {
    sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  }
  return sorted;
}

export function recommendProducts(
  criteria: FinderCriteria,
  products: Product[],
): {
  matches: FinderRecommendation[];
  needsConsultation: FinderRecommendation[];
  hasStrictConstraints: boolean;
} {
  const reqLoad = Number(criteria.requiredLoadKg) || 0;
  const reqSeat = Number(criteria.seatWidthCm) || 0;
  const minDoor = Number(criteria.minDoorWidthCm) || 0;
  const minTurn = Number(criteria.turningSpaceCm) || 0;
  const hasStrictConstraints = reqLoad > 0 || reqSeat > 0 || minDoor > 0 || minTurn > 0;

  const evaluated: FinderRecommendation[] = products.map((product) => {
    const matchedReasons: string[] = [];
    const unknownCriteria: string[] = [];
    const failedSafetyChecks: string[] = [];
    let score = 0;

    const supportedBatteries =
      product.structured.batteryTypes && product.structured.batteryTypes.length > 0
        ? product.structured.batteryTypes
        : product.structured.batteryType
          ? [product.structured.batteryType]
          : [];

    if (reqLoad > 0) {
      if (product.structured.maxLoadKg === null) {
        unknownCriteria.push(`Tải trọng tối đa (yêu cầu ≥ ${reqLoad} kg)`);
      } else if (product.structured.maxLoadKg < reqLoad) {
        failedSafetyChecks.push(
          `Tải trọng Catalogue ${product.structured.maxLoadKg} kg thấp hơn mức yêu cầu ${reqLoad} kg`,
        );
      } else {
        matchedReasons.push(`Đáp ứng tải trọng công bố (${product.structured.maxLoadKg} kg ≥ ${reqLoad} kg)`);
        score += 30;
      }
    }

    if (minDoor > 0) {
      if (product.structured.openWidthCm === null) {
        unknownCriteria.push(`Chiều rộng xe khi mở (cửa nhỏ nhất ${minDoor} cm)`);
      } else if (product.structured.openWidthCm + 2 > minDoor) {
        failedSafetyChecks.push(
          `Chiều rộng mở ${product.structured.openWidthCm} cm không đảm bảo khe hở tối thiểu 2 cm qua cửa ${minDoor} cm`,
        );
      } else {
        matchedReasons.push(`Chiều rộng mở ${product.structured.openWidthCm} cm phù hợp cửa ${minDoor} cm`);
        score += 25;
      }
    }

    if (reqSeat > 0) {
      if (product.structured.seatWidthCm === null) {
        unknownCriteria.push(`Bề rộng ghế ngồi (mong muốn ${reqSeat} cm)`);
      } else if (product.structured.seatWidthCm < reqSeat) {
        failedSafetyChecks.push(
          `Bề rộng ghế ${product.structured.seatWidthCm} cm nhỏ hơn mức mong muốn ${reqSeat} cm`,
        );
      } else {
        matchedReasons.push(`Bề rộng ghế ${product.structured.seatWidthCm} cm đáp ứng nhu cầu`);
        score += 15;
      }
    }

    if (minTurn > 0) {
      if (product.structured.turningRadiusCm === null) {
        unknownCriteria.push(`Bán kính quay đầu (không gian ${minTurn} cm)`);
      } else if (product.structured.turningRadiusCm > minTurn) {
        failedSafetyChecks.push(
          `Bán kính quay đầu công bố ≤ ${product.structured.turningRadiusCm} cm lớn hơn không gian ${minTurn} cm`,
        );
      } else {
        matchedReasons.push(`Bán kính quay đầu ≤ ${product.structured.turningRadiusCm} cm phù hợp`);
        score += 15;
      }
    }

    if (criteria.environment === 'Thường xuyên vận chuyển bằng ô tô') {
      if (product.structured.frameMaterial === 'Hợp kim nhôm' && product.structured.weightKg) {
        matchedReasons.push(`Khung hợp kim nhôm trọng lượng tịnh ${product.structured.weightKg} kg`);
        score += 18;
      }
      if (product.structured.foldedDimensionsPending) {
        unknownCriteria.push('Kích thước gấp thực tế đang chờ xác nhận — cần nhân viên đối chiếu cốp ô tô');
      } else if (product.structured.foldedDimensions) {
        matchedReasons.push(`Kích thước gấp Catalogue: ${product.structured.foldedDimensions}`);
        unknownCriteria.push('Khuyến nghị kiểm tra kích thước cốp xe và khả năng nâng thực tế trước khi chốt');
        score += 14;
      }
    } else if (criteria.environment && criteria.environment !== 'Chưa xác định') {
      if (product.structured.environment === null) {
        unknownCriteria.push(`Môi trường sử dụng (${criteria.environment})`);
      } else if (
        product.structured.environment.includes(criteria.environment as 'Trong nhà' | 'Ngoài trời' | 'Cả hai')
      ) {
        matchedReasons.push(`Phù hợp nhóm môi trường: ${criteria.environment}`);
        score += 14;
      }
    }

    if (
      (criteria.purpose === 'Hỗ trợ sau tai biến' || criteria.purpose === 'Hỗ trợ sau chấn thương') &&
      product.structured.highBackrest
    ) {
      matchedReasons.push('Thiết kế tựa lưng cao kèm đệm tựa đầu và đệm đỡ bắp chân');
      score += 12;
    }

    for (const feat of criteria.desiredFeatures) {
      if (feat === 'Khung hợp kim nhôm' && product.structured.frameMaterial === 'Hợp kim nhôm') {
        matchedReasons.push(`Khung hợp kim nhôm (${product.structured.weightKg ?? '—'} kg tịnh)`);
        score += 20;
      } else if (feat === 'Bánh sau 24 inch' && product.structured.rearWheelInch === 24) {
        matchedReasons.push('Bánh sau lớn 24 inch có vòng lăn tay');
        score += 18;
      } else if (feat === 'Công suất 700W (350W × 2)' && product.structured.totalPowerW === 700) {
        matchedReasons.push('Động cơ kép 350W × 2 (700W danh định)');
        score += 20;
      } else if (feat === 'Tựa lưng cao' && product.structured.highBackrest === true) {
        matchedReasons.push('Tựa lưng cao kèm đệm tựa đầu & đệm đỡ bắp chân');
        score += 20;
      } else if (feat === 'Pin Lithium' && supportedBatteries.includes('Pin Lithium')) {
        matchedReasons.push('Hỗ trợ Pin Lithium 24V (sạc 2 – 3 tiếng)');
        score += 12;
      } else if (feat === 'Ắc quy 24V' && supportedBatteries.includes('Ắc quy 24V')) {
        matchedReasons.push('Hỗ trợ Ắc quy 24V (20 – 30 km theo Catalogue)');
        score += 12;
      } else if (feat === 'Gấp gọn' && product.structured.foldable === true) {
        matchedReasons.push('Có thiết kế gấp gọn');
        if (product.structured.foldedDimensionsPending) {
          unknownCriteria.push('Kích thước gấp chính xác cần nhân viên xác nhận thực tế');
        }
        score += 10;
      } else if (feat === 'Bánh lớn' && product.structured.rearWheelInch !== null && product.structured.rearWheelInch >= 22) {
        matchedReasons.push(`Bánh sau lớn ${product.structured.rearWheelInch} inch`);
        score += 12;
      } else if (feat === 'Tay vịn tháo rời') {
        if (product.structured.removableArmrest === true) {
          matchedReasons.push('Tay vịn có thể linh hoạt tháo rời');
          score += 12;
        } else if (product.structured.removableArmrest === null) {
          unknownCriteria.push('Khả năng tháo rời tay vịn (Catalogue chưa ghi rõ)');
        }
      } else if (feat === 'Chỗ để chân tháo rời') {
        if (product.structured.removableFootrest === true) {
          matchedReasons.push('Chỗ để chân có thể linh hoạt tháo rời');
          score += 12;
        } else if (product.structured.removableFootrest === null) {
          unknownCriteria.push('Khả năng tháo rời chỗ để chân (Catalogue chưa ghi rõ)');
        }
      }
    }

    if (criteria.budgetRange && criteria.budgetRange !== 'consult') {
      const bracket = PRICE_RANGES.find((r) => r.id === criteria.budgetRange);
      if (bracket) {
        if (product.price === null) {
          unknownCriteria.push('Giá bán chính thức (Liên hệ báo giá)');
        } else if (product.price >= bracket.min && product.price <= bracket.max) {
          matchedReasons.push(`Nằm trong mức ngân sách ${bracket.label}`);
          score += 15;
        }
      }
    }

    if (!product.isDemo && score > 0) score += 2;

    const canVerifyMatch =
      failedSafetyChecks.length === 0 &&
      matchedReasons.length > 0 &&
      unknownCriteria.filter((u) => u.startsWith('Tải trọng') || u.startsWith('Chiều rộng xe')).length === 0;

    return {
      product,
      status: canVerifyMatch ? 'match' : 'needs_consultation',
      matchedReasons,
      unknownCriteria: Array.from(new Set(unknownCriteria)),
      failedSafetyChecks,
      score,
    };
  });

  const matches = evaluated
    .filter((r) => r.status === 'match')
    .sort((a, b) => b.score - a.score || (a.product.displayOrder ?? 99) - (b.product.displayOrder ?? 99))
    .slice(0, 6);

  const needsConsultation = evaluated
    .filter((r) => r.status === 'needs_consultation' && r.failedSafetyChecks.length === 0)
    .sort(
      (a, b) =>
        Number(a.product.isDemo) - Number(b.product.isDemo) ||
        (a.product.displayOrder ?? 99) - (b.product.displayOrder ?? 99),
    )
    .slice(0, 6);

  return { matches, needsConsultation, hasStrictConstraints };
}

export function validateVietnamesePhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s.\-()]/g, '');
  return /^(0|\+84)(3|5|7|8|9|2)\d{8,9}$/.test(cleaned) || /^0900\d{6}$/.test(cleaned);
}

export function validateEmail(raw: string): boolean {
  if (!raw.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

export function formatVnd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return 'Liên hệ báo giá';
  return `${amount.toLocaleString('vi-VN')} ₫`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '****';
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return `${parts[0].slice(0, 1)}***`;
  return parts
    .map((part, idx) => (idx === parts.length - 1 ? part : `${part.slice(0, 1)}.`))
    .join(' ');
}

export function maskSerial(serial: string): string {
  const clean = serial.trim();
  if (clean.length <= 5) return '*****';
  return `${clean.slice(0, 3)}****${clean.slice(-4)}`;
}

export function generateRequestCode(prefix: 'HKS-REQ' | 'HKS-ORD' | 'HKS-SRV' | 'HKS-DLR'): string {
  const randomNum = Math.floor(10000 + Math.random() * 89999);
  return `${prefix}-2027-${randomNum}`;
}

export function countActiveFilters(f: ProductFilterState): number {
  let count = 0;
  count += f.categories.filter((c) => c !== 'xe-lan-dien').length;
  count += f.models.length;
  count += f.priceRanges.length;
  if (typeof f.minPrice === 'number') count += 1;
  if (typeof f.maxPrice === 'number') count += 1;
  count += f.motorCounts.length;
  count += f.motorPowers.length;
  count += f.frameMaterials.length;
  if (typeof f.minLoadKg === 'number' && f.minLoadKg > 0) count += 1;
  count += f.batteryTypes.length;
  if (f.foldableOnly) count += 1;
  if (f.removableArmrestOnly) count += 1;
  if (f.removableFootrestOnly) count += 1;
  if (f.highBackrestOnly) count += 1;
  count += f.brakeSystems.length;
  count += f.environments.length;
  count += f.rearWheelSizes?.length ?? 0;
  if (typeof f.rearWheelMin === 'number' && f.rearWheelMin > 0) count += 1;
  if (f.inStockOnly) count += 1;
  if (f.hideDemo) count += 1;
  return count;
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
