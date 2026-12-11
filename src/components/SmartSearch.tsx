import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileText, FolderOpen, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { CATEGORIES } from '../data/catalog.ts';
import { trackEvent } from '../lib/analytics.ts';
import { formatVnd, searchCatalog, type GroupedSearchResults } from '../lib/searchAndFilter.ts';
import { SafeImage } from './SafeImage.tsx';

interface SmartSearchProps {
  className?: string;
  onNavigate?: () => void;
}

export function SmartSearch({ className = '', onNavigate }: SmartSearchProps) {
  const { products, articles, openQuoteModal } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<GroupedSearchResults | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    const currentId = ++requestIdRef.current;
    const timer = window.setTimeout(() => {
      if (currentId !== requestIdRef.current) return;
      const computed = searchCatalog(trimmed, products, CATEGORIES, articles);
      setResults(computed);
      setOpen(true);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query, products, articles]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    trackEvent('search', { search_term: trimmed });
    setOpen(false);
    onNavigate?.();
    navigate(`/tim-kiem?q=${encodeURIComponent(trimmed)}`);
  };

  const go = (to: string) => {
    setOpen(false);
    onNavigate?.();
    navigate(to);
  };

  const hasAnyResult =
    results &&
    (results.products.length > 0 ||
      results.categories.length > 0 ||
      results.articles.length > 0 ||
      results.keywords.length > 0);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={submitSearch} role="search" aria-label="Tìm kiếm xe lăn điện HAKASI">
        <label htmlFor="hakasi-smart-search" className="sr-only">
          Bạn muốn tìm xe lăn điện nào?
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#4B6478] absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="hakasi-smart-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2 && results) setOpen(true);
            }}
            placeholder="Bạn muốn tìm xe lăn điện nào?"
            autoComplete="off"
            className="w-full h-11 pl-10 pr-20 rounded-lg border border-[#DCE8F0] bg-[#F5F8FA] text-sm text-[#172B3A] placeholder:text-[#5E768A] focus:bg-white focus:border-[#007BC4] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults(null);
                setOpen(false);
              }}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-11 p-1.5 text-[#4B6478] hover:text-[#082B49]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className="absolute right-1.5 h-8 px-3 rounded-md bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49] transition-colors"
          >
            Tìm
          </button>
        </div>
      </form>

      {open && results && (
        <div
          role="region"
          aria-label="Gợi ý tìm kiếm"
          className="animate-fade-slide absolute left-0 right-0 top-full mt-2 bg-white border border-[#DCE8F0] rounded-xl shadow-[0_18px_40px_rgba(8,43,73,0.12)] z-50 max-h-[72vh] overflow-y-auto p-4"
        >
          {!hasAnyResult ? (
            <div className="py-6 text-center">
              <p className="text-sm font-semibold text-[#082B49] mb-1">
                Không tìm thấy kết quả phù hợp cho “{results.query}”
              </p>
              <p className="text-xs text-[#4B6478] mb-4">
                Thử tìm theo mã HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus hoặc để HAKASI hỗ trợ trực tiếp.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openQuoteModal({ source: 'Smart Search không có kết quả' });
                }}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#005B96] text-white text-xs font-semibold hover:bg-[#082B49] transition-colors"
              >
                Nhờ HAKASI tư vấn
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.products.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#4B6478] mb-2">Sản phẩm</p>
                  <ul className="divide-y divide-[#EAF5FC]">
                    {results.products.slice(0, 5).map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => go(`/xe-lan-dien/${p.slug}`)}
                          className="w-full flex items-center gap-3 py-2 text-left hover:bg-[#F5F8FA] rounded-lg px-2 transition-colors"
                        >
                          <SafeImage
                            src={p.gallery[0]?.url || ''}
                            alt={p.name}
                            className="w-12 h-12 rounded-md object-contain bg-white border border-[#D8E6F3] p-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#082B49] truncate">{p.name}</p>
                            <p className="text-xs text-[#4B6478] truncate">
                              Mã: <span className="font-mono-tabular">{p.code}</span> · {formatVnd(p.price)}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#007BC4] shrink-0" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.categories.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#4B6478] mb-1.5">Danh mục</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {results.categories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() =>
                          go(cat.slug === 'xe-lan-dien' ? '/xe-lan-dien' : `/xe-lan-dien/${cat.slug}`)
                        }
                        className="flex items-center gap-2 text-left text-sm text-[#172B3A] hover:text-[#007BC4] hover:bg-[#F5F8FA] px-2.5 py-1.5 rounded-md transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-[#007BC4] shrink-0" aria-hidden="true" />
                        <span className="truncate">{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.articles.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#4B6478] mb-1.5">Bài viết & hướng dẫn</p>
                  <ul className="space-y-1">
                    {results.articles.slice(0, 3).map((art) => (
                      <li key={art.id}>
                        <button
                          type="button"
                          onClick={() => go(`/kien-thuc/${art.slug}`)}
                          className="w-full flex items-center gap-2 text-left text-sm text-[#172B3A] hover:text-[#007BC4] hover:bg-[#F5F8FA] px-2.5 py-1.5 rounded-md transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#008F59] shrink-0" aria-hidden="true" />
                          <span className="truncate">{art.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.keywords.length > 0 && (
                <div className="pt-2 border-t border-[#EAF5FC]">
                  <p className="text-xs font-semibold text-[#4B6478] mb-1.5">Từ khóa liên quan</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {results.keywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          setQuery(kw);
                          trackEvent('search', { search_term: kw });
                          go(`/tim-kiem?q=${encodeURIComponent(kw)}`);
                        }}
                        className="text-xs text-[#005B96] hover:text-[#007BC4] hover:underline"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#DCE8F0] flex justify-end">
                <button
                  type="button"
                  onClick={() => go(`/tim-kiem?q=${encodeURIComponent(results.query)}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#005B96] hover:text-[#007BC4]"
                >
                  Xem tất cả kết quả cho “{results.query}”
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
