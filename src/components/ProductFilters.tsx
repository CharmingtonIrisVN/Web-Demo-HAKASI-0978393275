import { RotateCcw, X } from 'lucide-react';
import { CATEGORIES, PRICE_RANGES } from '../data/catalog.ts';
import type { ProductFilterState } from '../types/hakasi.ts';

interface ProductFiltersProps {
  filters: ProductFilterState;
  onChange: (next: ProductFilterState) => void;
  onReset: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  totalCount: number;
}

const OFFICIAL_AND_DEMO_MODELS = [
  'HKS 06',
  'HKS 03',
  'HKS 02 Plus',
  'HKS 01 Plus',
  'HKS 02',
  'HKS 01',
  'DEMO-M1',
  'DEMO-M2',
  'DEMO-M3',
];
const FRAME_OPTIONS = ['Hợp kim nhôm', 'Thép hợp kim Carbon', 'Thép Carbon', 'Thép sơn tĩnh điện'];
const BATTERY_OPTIONS = ['Pin Lithium', 'Ắc quy 24V'];
const BRAKE_OPTIONS = ['Phanh điện tử', 'Phanh điện từ'];
const REAR_WHEEL_SIZES = [12, 22, 24];
const ENV_OPTIONS = ['Trong nhà', 'Ngoài trời', 'Cả hai'];

function toggleInArray<T>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export function ProductFilters({
  filters,
  onChange,
  onReset,
  mobileOpen,
  onCloseMobile,
  totalCount,
}: ProductFiltersProps) {
  const content = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[#DCE8F0]">
        <h2 className="text-base font-bold text-[#082B49]">Bộ lọc kỹ thuật</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#005B96] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Xóa tất cả</span>
        </button>
      </div>

      <p className="text-xs text-[#4B6478] bg-[#F5F8FA] border border-[#DCE8F0] rounded-lg p-3 leading-relaxed">
        Trong cùng nhóm áp dụng điều kiện <strong>HOẶC</strong>, giữa các nhóm là <strong>VÀ</strong>. Thông số ở trạng thái <em>Chưa cập nhật</em> sẽ không tự động khớp bộ lọc kỹ thuật.
      </p>

      <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#172B3A]">
        <input
          type="checkbox"
          checked={filters.hideDemo}
          onChange={(e) => onChange({ ...filters, hideDemo: e.target.checked })}
          className="w-4 h-4 accent-[#005B96]"
        />
        <span>Chỉ hiển thị 6 model HAKASI (ẩn mẫu Demo)</span>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Mã sản phẩm</legend>
        {OFFICIAL_AND_DEMO_MODELS.map((code) => (
          <label key={code} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.models.includes(code)}
              onChange={() => onChange({ ...filters, models: toggleInArray(filters.models, code) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span className="font-mono-tabular">{code}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Loại sản phẩm</legend>
        {CATEGORIES.filter((c) => c.slug !== 'xe-lan-dien').map((cat) => (
          <label key={cat.slug} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.categories.includes(cat.slug)}
              onChange={() => onChange({ ...filters, categories: toggleInArray(filters.categories, cat.slug) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span>{cat.name}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Khoảng giá</legend>
        {PRICE_RANGES.map((range) => (
          <label key={range.id} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.priceRanges.includes(range.id)}
              onChange={() => onChange({ ...filters, priceRanges: toggleInArray(filters.priceRanges, range.id) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span className="tabular-nums">{range.label}</span>
          </label>
        ))}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-[11px] text-[#5E768A] mb-1">
              Từ (VNĐ)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              step={500000}
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChange({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="0"
              className="w-full h-9 px-2.5 rounded-md border border-[#DCE8F0] text-xs font-mono-tabular"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-[11px] text-[#5E768A] mb-1">
              Đến (VNĐ)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              step={500000}
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChange({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="30000000"
              className="w-full h-9 px-2.5 rounded-md border border-[#DCE8F0] text-xs font-mono-tabular"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Động cơ &amp; công suất</legend>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={filters.motorCounts.includes(2)}
            onChange={() => onChange({ ...filters, motorCounts: toggleInArray(filters.motorCounts, 2) })}
            className="w-4 h-4 accent-[#005B96]"
          />
          <span>2 động cơ độc lập</span>
        </label>
        {[250, 350, 500, 700].map((w) => (
          <label key={w} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.motorPowers.includes(w)}
              onChange={() => onChange({ ...filters, motorPowers: toggleInArray(filters.motorPowers, w) })}
              className="w-4 h-4 accent-[#073A9B]"
            />
            <span className="font-mono-tabular">
              {w}W{w === 500 ? ' (250W × 2)' : w === 700 ? ' (350W × 2)' : ' / động cơ'}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Nguồn điện</legend>
        {BATTERY_OPTIONS.map((bat) => (
          <label key={bat} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.batteryTypes.includes(bat)}
              onChange={() => onChange({ ...filters, batteryTypes: toggleInArray(filters.batteryTypes, bat) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span>{bat}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Chất liệu khung</legend>
        {FRAME_OPTIONS.map((mat) => (
          <label key={mat} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.frameMaterials.includes(mat)}
              onChange={() => onChange({ ...filters, frameMaterials: toggleInArray(filters.frameMaterials, mat) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span>{mat}</span>
          </label>
        ))}
      </fieldset>

      <div className="border-t border-[#EAF5FC] pt-4">
        <label htmlFor="filter-load" className="block text-xs font-bold text-[#082B49] mb-2">
          Tải trọng tối thiểu (kg)
        </label>
        <input
          id="filter-load"
          type="number"
          min={40}
          max={250}
          value={filters.minLoadKg ?? ''}
          onChange={(e) => onChange({ ...filters, minLoadKg: e.target.value ? Number(e.target.value) : undefined })}
          placeholder="Ví dụ: 100 hoặc 120"
          className="w-full h-9 px-3 rounded-md border border-[#DCE8F0] text-xs font-mono-tabular"
        />
      </div>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Thiết kế &amp; an toàn</legend>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={filters.foldableOnly}
            onChange={(e) => onChange({ ...filters, foldableOnly: e.target.checked })}
            className="w-4 h-4 accent-[#005B96]"
          />
          <span>Có thể gấp gọn</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={filters.removableArmrestOnly}
            onChange={(e) => onChange({ ...filters, removableArmrestOnly: e.target.checked })}
            className="w-4 h-4 accent-[#005B96]"
          />
          <span>Tay vịn tháo rời / lật lên</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={filters.removableFootrestOnly}
            onChange={(e) => onChange({ ...filters, removableFootrestOnly: e.target.checked })}
            className="w-4 h-4 accent-[#005B96]"
          />
          <span>Chỗ để chân tháo rời</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={Boolean(filters.highBackrestOnly)}
            onChange={(e) => onChange({ ...filters, highBackrestOnly: e.target.checked })}
            className="w-4 h-4 accent-[#073A9B]"
          />
          <span>Tựa lưng cao có tựa đầu</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
          <input
            type="checkbox"
            checked={(filters.rearWheelMin ?? 0) >= 22}
            onChange={(e) => onChange({ ...filters, rearWheelMin: e.target.checked ? 22 : undefined })}
            className="w-4 h-4 accent-[#073A9B]"
          />
          <span>Bánh sau lớn (≥ 22 inch)</span>
        </label>
        <div className="pt-1 flex flex-wrap gap-1.5">
          {REAR_WHEEL_SIZES.map((sz) => {
            const active = (filters.rearWheelSizes ?? []).includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    rearWheelSizes: toggleInArray(filters.rearWheelSizes ?? [], sz),
                  })
                }
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-md border text-xs font-mono-tabular font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#073A9B] border-[#073A9B] text-white'
                    : 'bg-[#F5F8FC] border-[#D8E6F3] text-[#142D49] hover:border-[#008CE5]'
                }`}
              >
                {sz}&Prime;
              </button>
            );
          })}
        </div>
        {BRAKE_OPTIONS.map((br) => (
          <label key={br} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.brakeSystems.includes(br)}
              onChange={() => onChange({ ...filters, brakeSystems: toggleInArray(filters.brakeSystems, br) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span>{br}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2 border-t border-[#EAF5FC] pt-4">
        <legend className="text-xs font-bold text-[#082B49] mb-2">Môi trường sử dụng</legend>
        {ENV_OPTIONS.map((env) => (
          <label key={env} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#172B3A]">
            <input
              type="checkbox"
              checked={filters.environments.includes(env)}
              onChange={() => onChange({ ...filters, environments: toggleInArray(filters.environments, env) })}
              className="w-4 h-4 accent-[#005B96]"
            />
            <span>{env}</span>
          </label>
        ))}
      </fieldset>

      <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-medium text-[#172B3A] border-t border-[#EAF5FC] pt-4">
        <input
          type="checkbox"
          checked={filters.inStockOnly}
          onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
          className="w-4 h-4 accent-[#005B96]"
        />
        <span>Chỉ hiện sản phẩm có giá &amp; sẵn giỏ hàng</span>
      </label>
    </div>
  );

  return (
    <>
      <aside aria-label="Bộ lọc sản phẩm" className="hidden lg:block w-[280px] shrink-0">
        <div className="sticky top-24 bg-white border border-[#DCE8F0] rounded-xl p-5 max-h-[calc(100vh-7rem)] overflow-y-auto">
          {content}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Bộ lọc di động">
          <div className="fixed inset-0 bg-[#082B49]/50" onClick={onCloseMobile} aria-hidden="true" />
          <div className="relative z-10 w-[88%] max-w-sm bg-white h-full flex flex-col shadow-2xl">
            <div className="h-14 px-4 border-b border-[#DCE8F0] flex items-center justify-between">
              <span className="text-sm font-bold text-[#082B49]">Lọc sản phẩm</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng bộ lọc"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-[#F5F8FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{content}</div>
            <div className="p-4 border-t border-[#DCE8F0] bg-white">
              <button
                type="button"
                onClick={onCloseMobile}
                className="min-h-[46px] w-full rounded-lg bg-[#005B96] text-white text-sm font-semibold hover:bg-[#082B49]"
              >
                Áp dụng ({totalCount} kết quả)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
