import { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQS } from '../data/content.ts';
import type { FaqItem } from '../types/hakasi.ts';

interface FAQAccordionProps {
  items?: FaqItem[];
  showCategories?: boolean;
  heading?: string;
  compact?: boolean;
}

export function FAQAccordion({
  items = FAQS,
  showCategories = true,
  heading = 'Câu hỏi thường gặp về xe lăn điện HAKASI',
  compact = false,
}: FAQAccordionProps) {
  const visibleItems = useMemo(() => items.filter((f) => f.visible), [items]);
  const categories = useMemo(
    () => ['Tất cả', ...Array.from(new Set(visibleItems.map((f) => f.category)))],
    [visibleItems],
  );
  const [activeCat, setActiveCat] = useState('Tất cả');
  const [openId, setOpenId] = useState<string | null>(visibleItems[0]?.id ?? null);

  const filtered = useMemo(
    () => (activeCat === 'Tất cả' ? visibleItems : visibleItems.filter((f) => f.category === activeCat)),
    [visibleItems, activeCat],
  );

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">Giải đáp minh bạch</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#082B49] mt-1">{heading}</h2>
        </div>
      )}

      {showCategories && categories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Nhóm câu hỏi">
          {categories.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveCat(cat);
                  const first = (cat === 'Tất cả' ? visibleItems : visibleItems.filter((f) => f.category === cat))[0];
                  setOpenId(first?.id ?? null);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#005B96] border-[#005B96] text-white'
                    : 'bg-white border-[#DCE8F0] text-[#385166] hover:border-[#007BC4]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="divide-y divide-[#DCE8F0] border border-[#DCE8F0] rounded-xl bg-white overflow-hidden">
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          const panelId = `faq-panel-${faq.id}`;
          const btnId = `faq-btn-${faq.id}`;
          return (
            <div key={faq.id}>
              <h3 className="m-0">
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F8FA] transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-[15px] font-semibold text-[#082B49] leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-md shrink-0 inline-flex items-center justify-center border transition-colors ${
                      isOpen
                        ? 'bg-[#005B96] border-[#005B96] text-white'
                        : 'bg-white border-[#DCE8F0] text-[#005B96]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                hidden={!isOpen}
                className="px-5 pb-5 pt-1 text-sm text-[#385166] leading-relaxed bg-[#F5F8FA]/50"
              >
                {faq.answer}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
