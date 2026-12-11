import { useMemo, useState } from 'react';
import { ChevronRight, Copy, FileText, Plus, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATALOGUE_SOURCE_DISCLAIMER, RANGE_DISCLAIMER } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../lib/searchAndFilter.ts';
import { usePageSeo } from '../lib/seo.ts';
import type { PowerOption, Product } from '../types/hakasi.ts';
import { SafeImage } from '../components/SafeImage.tsx';

function specVal(p: Product, key: string): string {
  const row = p.specs.find((s) => s.key === key);
  if (!row || row.status === 'Chưa cập nhật') return 'Chưa cập nhật';
  return row.unit ? `${row.value} ${row.unit}` : row.value;
}

const DEFAULT_COMPARE_SLUGS = [
  'hakasi-hks-06',
  'hakasi-hks-03',
  'hakasi-hks-02-plus',
  'hakasi-hks-01-plus',
];

const COMPARE_ROWS: {
  key: string;
  label: string;
  getValue: (p: Product, power?: PowerOption) => string;
}[] = [
  {
    key: 'price',
    label: 'Giá bán công bố',
    getValue: (p, power) => formatVnd(power?.price ?? p.promoPrice ?? p.price),
  },
  {
    key: 'frameMaterial',
    label: 'Chất liệu khung',
    getValue: (p) => p.structured.frameMaterial || specVal(p, 'frameMaterial'),
  },
  {
    key: 'motorCount',
    label: 'Số lượng động cơ',
    getValue: (p) => (p.structured.motorCount ? `${p.structured.motorCount} động cơ` : specVal(p, 'motorCount')),
  },
  {
    key: 'motorPower',
    label: 'Công suất từng động cơ',
    getValue: (p) => (p.structured.motorPowerW ? `${p.structured.motorPowerW}W` : specVal(p, 'motorPower')),
  },
  {
    key: 'totalPower',
    label: 'Tổng công suất danh định',
    getValue: (p) => (p.structured.totalPowerW ? `${p.structured.totalPowerW}W` : specVal(p, 'totalPower')),
  },
  {
    key: 'batteryType',
    label: 'Loại nguồn điện',
    getValue: (p, power) => power?.type ?? p.structured.batteryType ?? specVal(p, 'batteryType'),
  },
  {
    key: 'batteryCapacity',
    label: 'Dung lượng (Ah / Wh)',
    getValue: (p, power) =>
      power
        ? `${power.voltageV}V${power.capacityAh}Ah (~${power.capacityWh} Wh)`
        : specVal(p, 'batteryCapacity'),
  },
  {
    key: 'range',
    label: 'Quãng đường công bố',
    getValue: (p, power) => (power ? `${power.rangeKm} km / lần sạc` : specVal(p, 'range')),
  },
  {
    key: 'chargeTime',
    label: 'Thời gian sạc',
    getValue: (p, power) => power?.chargeTimeLabel ?? p.structured.chargeTimeLabel ?? specVal(p, 'chargeTime'),
  },
  {
    key: 'weight',
    label: 'Trọng lượng tịnh',
    getValue: (p) => (p.structured.weightKg ? `${p.structured.weightKg} kg (cần xác nhận pin)` : specVal(p, 'weight')),
  },
  {
    key: 'maxLoad',
    label: 'Tải trọng tối đa',
    getValue: (p) => (p.structured.maxLoadKg ? `${p.structured.maxLoadKg} kg` : specVal(p, 'maxLoad')),
  },
  {
    key: 'seatWidth',
    label: 'Chiều rộng ghế',
    getValue: (p) => (p.structured.seatWidthCm ? `${p.structured.seatWidthCm} cm` : specVal(p, 'seatWidth')),
  },
  {
    key: 'openDimensions',
    label: 'Kích thước mở (D × R × C)',
    getValue: (p) => p.structured.openDimensions || specVal(p, 'openDimensions'),
  },
  {
    key: 'foldedDimensions',
    label: 'Kích thước gấp gọn',
    getValue: (p) => {
      const raw = p.structured.foldedDimensions || specVal(p, 'foldedDimensions');
      if (p.structured.foldedDimensionsPending) return `${raw} (cần xác nhận)`;
      return raw;
    },
  },
  {
    key: 'frontWheel',
    label: 'Bánh trước',
    getValue: (p) =>
      p.structured.frontWheelDetail ||
      (p.structured.frontWheelInch ? `${p.structured.frontWheelInch} inch` : specVal(p, 'frontWheel')),
  },
  {
    key: 'rearWheel',
    label: 'Bánh sau',
    getValue: (p) =>
      p.structured.rearWheelDetail ||
      (p.structured.rearWheelInch ? `${p.structured.rearWheelInch} inch` : specVal(p, 'rearWheel')),
  },
  {
    key: 'brakeSystem',
    label: 'Hệ thống phanh',
    getValue: (p) => p.structured.brakeSystem || specVal(p, 'brakeSystem'),
  },
  {
    key: 'turningRadius',
    label: 'Bán kính quay đầu',
    getValue: (p) => specVal(p, 'turningRadius'),
  },
  {
    key: 'warranty',
    label: 'Chính sách bảo hành',
    getValue: (p) => specVal(p, 'warranty'),
  },
];

export function ProductCompare() {
  const { products, compareSlugs, toggleCompare, removeCompare, clearCompare, openQuoteModal, pushToast } =
    useApp();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [localSlugs, setLocalSlugs] = useState<string[] | null>(null);
  const [selectedPowerBySlug, setSelectedPowerBySlug] = useState<Record<string, string>>({});

  usePageSeo({
    title: 'So sánh 6 dòng xe lăn điện HAKASI (19 tiêu chí kỹ thuật)',
    description:
      'So sánh trung lập tối đa 4 trong 6 mẫu xe lăn điện HAKASI: HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02 và HKS 01 theo từng cấu hình pin/ắc quy.',
    canonicalPath: '/so-sanh-xe-lan-dien',
  });

  const sortedProducts = useMemo(
    () =>
      [...products].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)),
    [products],
  );
  const officialModels = useMemo(() => sortedProducts.filter((p) => !p.isDemo), [sortedProducts]);
  const demoModels = useMemo(() => sortedProducts.filter((p) => p.isDemo), [sortedProducts]);

  const activeSlugs = useMemo(() => {
    if (localSlugs) return localSlugs;
    if (compareSlugs.length >= 2) return compareSlugs.slice(0, 4);
    if (compareSlugs.length === 1) {
      const rest = DEFAULT_COMPARE_SLUGS.filter((s) => s !== compareSlugs[0]);
      return [compareSlugs[0], ...rest].slice(0, 4);
    }
    return DEFAULT_COMPARE_SLUGS;
  }, [localSlugs, compareSlugs]);

  const selected = useMemo(
    () =>
      activeSlugs
        .map((s) => products.find((p) => p.slug === s))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [activeSlugs, products],
  );

  const getPowerFor = (p: Product): PowerOption | undefined => {
    if (!p.powerOptions?.length) return undefined;
    const pickedId = selectedPowerBySlug[p.slug];
    return p.powerOptions.find((o) => o.id === pickedId) ?? p.powerOptions[0];
  };

  const handleToggleSlot = (slug: string) => {
    const current = [...activeSlugs];
    if (current.includes(slug)) {
      if (current.length <= 2) {
        pushToast({ title: 'Cần giữ tối thiểu 2 mẫu để so sánh', tone: 'info' });
        return;
      }
      const next = current.filter((s) => s !== slug);
      setLocalSlugs(next);
      if (compareSlugs.includes(slug)) removeCompare(slug);
      return;
    }
    if (current.length >= 4) {
      pushToast({
        title: 'Đã chọn tối đa 4 cột so sánh',
        description: 'Hãy bỏ bớt 1 mẫu trước khi thêm mẫu mới.',
        tone: 'warning',
      });
      return;
    }
    setLocalSlugs([...current, slug]);
    if (!compareSlugs.includes(slug) && compareSlugs.length < 4) toggleCompare(slug);
  };

  const handleReset = () => {
    setLocalSlugs(null);
    setSelectedPowerBySlug({});
    clearCompare();
  };

  const visibleRows = useMemo(() => {
    return COMPARE_ROWS.map((row) => {
      const values = selected.map((p) => row.getValue(p, getPowerFor(p)));
      const hasUnknown = values.some(
        (v) =>
          v.includes('Chưa cập nhật') ||
          v.includes('Liên hệ báo giá') ||
          v.includes('cần xác nhận'),
      );
      const isDifferent = new Set(values).size > 1;
      return { ...row, values, hasUnknown, isDifferent };
    }).filter((r) => (!onlyDiff ? true : r.isDifferent || r.hasUnknown));
  }, [selected, onlyDiff, selectedPowerBySlug]);

  const copySpecs = async () => {
    const header = [
      'Tiêu chí',
      ...selected.map((p) => {
        const pw = getPowerFor(p);
        return pw ? `${p.name} (${pw.shortLabel})` : p.name;
      }),
    ].join('\t');
    const body = visibleRows.map((r) => [r.label, ...r.values].join('\t')).join('\n');
    try {
      await navigator.clipboard.writeText(`${header}\n${body}`);
      pushToast({ title: 'Đã sao chép bảng so sánh 19 tiêu chí', tone: 'success' });
    } catch {
      pushToast({ title: 'Trình duyệt không hỗ trợ sao chép tự động', tone: 'warning' });
    }
  };

  return (
    <div className="bg-[#F5F8FC] min-h-[75vh] pb-16">
      <div className="bg-white border-b border-[#D8E6F3]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-7 space-y-4">
          <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-[#5E768A]">
            <Link to="/" className="hover:text-[#073A9B]">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#142D49] font-medium">So sánh xe lăn điện</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#142D49]">
                So sánh 6 dòng xe lăn điện HAKASI
              </h1>
              <p className="text-sm text-[#4B6478] mt-1 max-w-2xl">
                Chọn 2 – 4 mẫu để đối chiếu trung lập theo 19 tiêu chí kỹ thuật và đổi cấu hình pin/ắc quy ngay trong từng cột. Hệ thống không gắn nhãn xếp hạng chủ quan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#142D49] bg-[#F5F8FC] border border-[#D8E6F3] rounded-lg px-3.5 h-10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDiff}
                  onChange={(e) => setOnlyDiff(e.target.checked)}
                  className="w-4 h-4 accent-[#073A9B]"
                />
                <span>Chỉ giữ điểm khác biệt</span>
              </label>
              <button
                type="button"
                onClick={copySpecs}
                className="h-10 px-3.5 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] bg-white text-xs font-semibold text-[#142D49] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#073A9B]" />
                <span>Sao chép bảng</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-10 px-3 rounded-lg border border-[#D8E6F3] hover:border-[#008CE5] bg-white text-xs font-semibold text-[#4B6478] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mặc định</span>
              </button>
              <Link
                to="/catalogue-xe-lan-dien-hakasi"
                className="h-10 px-3.5 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>6 Catalogue gốc</span>
              </Link>
            </div>
          </div>

          {/* Model Picker Strip */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-[#4B6478]">
              Chọn model hiển thị ({selected.length}/4 cột):
            </p>
            <div className="flex flex-wrap gap-2">
              {officialModels.map((m) => {
                const picked = activeSlugs.includes(m.slug);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleToggleSlot(m.slug)}
                    aria-pressed={picked}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      picked
                        ? 'bg-[#073A9B] border-[#073A9B] text-white'
                        : 'bg-white border-[#D8E6F3] text-[#142D49] hover:border-[#008CE5]'
                    }`}
                  >
                    {picked ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    <span>{m.code}</span>
                  </button>
                );
              })}
              {demoModels.map((m) => {
                const picked = activeSlugs.includes(m.slug);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleToggleSlot(m.slug)}
                    aria-pressed={picked}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      picked
                        ? 'bg-[#92400E] border-[#92400E] text-white'
                        : 'bg-[#FFFBEB] border-[#F59E0B]/40 text-[#92400E] hover:border-[#F59E0B]'
                    }`}
                  >
                    {picked ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    <span>[DEMO] {m.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-6 space-y-4">
        <div className="bg-white border border-[#D8E6F3] rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#D8E6F3]">
                <th className="p-4 w-52 align-top bg-[#F5F8FC] text-xs font-bold text-[#073A9B] sticky left-0 z-10 border-r border-[#D8E6F3]">
                  Tiêu chí đối chiếu ({visibleRows.length}/{COMPARE_ROWS.length})
                  <span className="block font-normal text-[11px] text-[#5E768A] mt-1">
                    Các dòng &ldquo;Chưa cập nhật&rdquo;, &ldquo;Liên hệ báo giá&rdquo; hoặc &ldquo;cần xác nhận&rdquo; luôn được giữ lại để minh bạch.
                  </span>
                </th>
                {selected.map((p) => {
                  const currentPower = getPowerFor(p);
                  return (
                    <th
                      key={p.id}
                      className="p-4 align-top bg-white border-r last:border-r-0 border-[#E5EEF6] animate-col-in"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase text-[#008CE5]">
                            {p.isDemo ? 'Bản ghi Demo' : p.code}
                          </span>
                          {selected.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleToggleSlot(p.slug)}
                              aria-label={`Bỏ ${p.name} khỏi bảng so sánh`}
                              className="w-6 h-6 rounded-md text-[#5E768A] hover:text-[#DC2626] hover:bg-[#FEF2F2] inline-flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <Link
                          to={`/xe-lan-dien/${p.slug}`}
                          className="block aspect-square max-w-[170px] mx-auto bg-white rounded-xl p-1.5 border border-[#E5EEF6] hover:border-[#008CE5] transition-colors"
                        >
                          <SafeImage
                            src={p.gallery[0]?.thumbUrl || p.gallery[0]?.url || ''}
                            alt={p.name}
                            className="w-full h-full object-contain"
                            fallbackLabel={p.name}
                          />
                        </Link>

                        <Link
                          to={`/xe-lan-dien/${p.slug}`}
                          className="block text-sm font-bold text-[#142D49] hover:text-[#073A9B] leading-snug"
                        >
                          {p.name}
                        </Link>

                        {p.powerOptions && p.powerOptions.length > 0 && currentPower && (
                          <div className="space-y-1">
                            <label
                              htmlFor={`power-${p.slug}`}
                              className="block text-[11px] font-semibold text-[#4B6478]"
                            >
                              Cấu hình nguồn điện:
                            </label>
                            <select
                              id={`power-${p.slug}`}
                              value={currentPower.id}
                              onChange={(e) =>
                                setSelectedPowerBySlug((prev) => ({
                                  ...prev,
                                  [p.slug]: e.target.value,
                                }))
                              }
                              className="w-full h-9 px-2.5 rounded-lg border border-[#D8E6F3] bg-[#F5F8FC] text-xs font-medium text-[#142D49] focus:outline-none focus:border-[#073A9B]"
                            >
                              {p.powerOptions.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label} ({opt.rangeKm} km)
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            openQuoteModal({
                              productCode: p.code,
                              productName: p.name,
                              initialMessage: currentPower
                                ? `Tôi muốn nhận báo giá ${p.name} – cấu hình ${currentPower.label} (${currentPower.rangeKm} km theo Catalogue).`
                                : undefined,
                              source: 'Trang so sánh xe lăn điện',
                            })
                          }
                          className="w-full h-9 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Nhận báo giá
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EEF6]">
              {visibleRows.map((row) => (
                <tr
                  key={row.key}
                  className={row.isDifferent ? 'bg-[#F8FBFE]' : 'bg-white'}
                >
                  <th className="p-3.5 text-xs font-semibold text-[#142D49] bg-[#F5F8FC] sticky left-0 z-10 border-r border-[#D8E6F3] align-top">
                    {row.label}
                  </th>
                  {row.values.map((val, i) => {
                    const isPending = val.includes('cần xác nhận');
                    const isEmpty = val === 'Chưa cập nhật';
                    return (
                      <td
                        key={`${row.key}-${selected[i]?.id ?? i}`}
                        className={`p-3.5 text-xs border-r last:border-r-0 border-[#E5EEF6] align-top font-mono-tabular ${
                          isEmpty
                            ? 'text-[#64748B] italic'
                            : isPending
                              ? 'text-[#92400E] font-medium bg-[#FFFBEB]/60'
                              : row.key === 'price'
                                ? 'text-[#073A9B] font-bold'
                                : 'text-[#142D49]'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#D8E6F3] text-xs text-[#4B6478] space-y-1">
          <p>{CATALOGUE_SOURCE_DISCLAIMER}</p>
          <p>{RANGE_DISCLAIMER}</p>
        </div>
      </div>
    </div>
  );
}
