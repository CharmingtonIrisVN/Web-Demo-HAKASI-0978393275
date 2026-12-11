import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Loader2,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { ARTICLE_CATEGORIES } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import { normalizeVietnamese } from '../lib/searchAndFilter.ts';
import { adminSaveCmsArticle } from '../services/firestoreService.ts';
import type { Article, ArticleBlock, ArticleBlockType, ArticleStatus } from '../types/hakasi.ts';

interface CMSBlockEditorProps {
  initialDraft?: {
    id?: string;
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
    version?: number;
  } | null;
  existingArticles: Article[];
  onSaved: () => Promise<void>;
}

const WORKFLOW_STATUSES: ArticleStatus[] = [
  'Bản nháp',
  'Kiểm tra dữ liệu',
  'Kiểm duyệt chuyên môn',
  'Phê duyệt',
  'Xuất bản',
];

const BLOCK_TYPES: { type: ArticleBlockType; label: string }[] = [
  { type: 'h2', label: '+ Tiêu đề H2' },
  { type: 'h3', label: '+ Tiêu đề H3' },
  { type: 'paragraph', label: '+ Đoạn văn' },
  { type: 'list', label: '+ Danh sách' },
  { type: 'note', label: '+ Ghi chú' },
  { type: 'summary', label: '+ Tóm tắt' },
  { type: 'product_card', label: '+ Thẻ sản phẩm' },
  { type: 'faq', label: '+ Hỏi đáp FAQ' },
  { type: 'cta', label: '+ Khối CTA' },
];

function slugify(input: string): string {
  return normalizeVietnamese(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function CMSBlockEditor({ initialDraft, existingArticles, onSaved }: CMSBlockEditorProps) {
  const { products, pushToast, refreshPublicData, user } = useApp();

  const [docId, setDocId] = useState(initialDraft?.id || `cms-${Date.now()}`);
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [slug, setSlug] = useState(initialDraft?.slug || '');
  const [metaDescription, setMetaDescription] = useState(initialDraft?.metaDescription || '');
  const [categorySlug, setCategorySlug] = useState(initialDraft?.categorySlug || ARTICLE_CATEGORIES[0].slug);
  const [summary, setSummary] = useState(initialDraft?.summary || '');
  const [reviewerName, setReviewerName] = useState(initialDraft?.reviewerName || '');
  const [status, setStatus] = useState<ArticleStatus>(initialDraft?.status || 'Bản nháp');
  const [isAiDraft, setIsAiDraft] = useState(Boolean(initialDraft?.isAiDraft));
  const [version, setVersion] = useState(initialDraft?.version || 1);
  const [blocks, setBlocks] = useState<ArticleBlock[]>(
    initialDraft?.blocks?.length
      ? initialDraft.blocks
      : [
          { id: 'b-init-1', type: 'h2', text: 'Tiêu đề mục đầu tiên', headingId: 'muc-dau-tien' },
          { id: 'b-init-2', type: 'paragraph', text: 'Nhập nội dung đã xác minh tại đây...' },
        ],
  );
  const [previewMode, setPreviewMode] = useState<'edit' | 'desktop' | 'mobile'>('edit');
  const [saving, setSaving] = useState(false);

  const loadArticle = (art: Article) => {
    setDocId(art.id);
    setTitle(art.title);
    setSlug(art.slug);
    setMetaDescription(art.metaDescription);
    setCategorySlug(art.categorySlug);
    setSummary(art.summary);
    setReviewerName(art.reviewerName || '');
    setStatus(art.status);
    setIsAiDraft(Boolean(art.isAiDraft));
    setVersion(art.version || 1);
    setBlocks(art.blocks.length ? art.blocks : []);
    setPreviewMode('edit');
  };

  const resetNew = () => {
    setDocId(`cms-${Date.now()}`);
    setTitle('');
    setSlug('');
    setMetaDescription('');
    setCategorySlug(ARTICLE_CATEGORIES[0].slug);
    setSummary('');
    setReviewerName('');
    setStatus('Bản nháp');
    setIsAiDraft(false);
    setVersion(1);
    setBlocks([{ id: `b-${Date.now()}`, type: 'h2', text: 'Mở đầu', headingId: 'mo-dau' }]);
    setPreviewMode('edit');
  };

  const addBlock = (type: ArticleBlockType) => {
    const id = `blk-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    setBlocks((prev) => [
      ...prev,
      {
        id,
        type,
        text: type === 'product_card' ? 'Tham khảo dòng sản phẩm trọng tâm' : '',
        items: type === 'list' || type === 'faq' ? [''] : undefined,
        productSlug: type === 'product_card' ? 'hakasi-hks-06' : undefined,
        headingId: type === 'h2' || type === 'h3' ? `muc-${prev.length + 1}` : undefined,
      },
    ]);
  };

  const updateBlock = (id: string, patch: Partial<ArticleBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    setBlocks((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const clone = [...prev];
      const [item] = clone.splice(index, 1);
      clone.splice(target, 0, item);
      return clone;
    });
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleSave = async () => {
    const cleanTitle = title.trim();
    const cleanSlug = (slug.trim() || slugify(cleanTitle)).toLowerCase();
    if (cleanTitle.length < 4 || cleanSlug.length < 3) {
      pushToast({ title: 'Vui lòng nhập tiêu đề và đường dẫn slug hợp lệ', tone: 'warning' });
      return;
    }
    if (isAiDraft && status === 'Xuất bản' && !reviewerName.trim()) {
      pushToast({
        title: 'Yêu cầu ghi tên người kiểm duyệt',
        description: 'Bản nháp có sự hỗ trợ của AI bắt buộc phải có biên tập viên kiểm duyệt trước khi xuất bản.',
        tone: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const normalizedBlocks = blocks.map((b, idx) => ({
        ...b,
        headingId: b.type === 'h2' || b.type === 'h3' ? slugify(b.text) || `sec-${idx + 1}` : b.headingId,
      }));
      await adminSaveCmsArticle({
        id: docId,
        slug: cleanSlug,
        title: cleanTitle,
        metaDescription: metaDescription.trim() || summary.trim().slice(0, 160),
        categorySlug,
        summary: summary.trim() || cleanTitle,
        authorName: user?.displayName || user?.email || 'Biên tập viên HAKASI',
        reviewerName: reviewerName.trim() || undefined,
        status,
        blocks: normalizedBlocks,
        isAiDraft,
        version: version + 1,
      });
      setSlug(cleanSlug);
      setVersion((v) => v + 1);
      await onSaved();
      await refreshPublicData();
      pushToast({ title: 'Đã lưu bài viết CMS vào Firestore', description: `${cleanSlug} (${status})`, tone: 'success' });
    } catch {
      pushToast({ title: 'Không thể lưu bài viết CMS', tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#082B49]">CMS Block Editor (Không HTML thô)</h2>
          <p className="text-xs text-[#4B6478]">
            Soạn thảo theo từng khối cấu trúc an toàn XSS. Hỗ trợ quy trình 5 bước duyệt trước khi xuất bản ra /kien-thuc.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetNew}
            className="h-9 px-3 rounded-lg border border-[#DCE8F0] bg-white text-xs font-semibold text-[#082B49] inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Bài mới</span>
          </button>
          <div className="inline-flex rounded-lg border border-[#DCE8F0] bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPreviewMode('edit')}
              className={`px-2.5 py-1 rounded ${previewMode === 'edit' ? 'bg-[#005B96] text-white font-semibold' : 'text-[#385166]'}`}
            >
              Soạn thảo
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`px-2.5 py-1 rounded inline-flex items-center gap-1 ${previewMode === 'desktop' ? 'bg-[#005B96] text-white font-semibold' : 'text-[#385166]'}`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`px-2.5 py-1 rounded inline-flex items-center gap-1 ${previewMode === 'mobile' ? 'bg-[#005B96] text-white font-semibold' : 'text-[#385166]'}`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="h-9 px-4 rounded-lg bg-[#008F59] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#007246] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Lưu Firestore (v{version})</span>
          </button>
        </div>
      </div>

      {existingArticles.length > 0 && (
        <div className="bg-white border border-[#DCE8F0] rounded-xl p-3 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="font-semibold text-[#5E768A] shrink-0">Bài CMS đã lưu:</span>
          {existingArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => loadArticle(art)}
              className={`px-3 py-1.5 rounded-lg border whitespace-nowrap shrink-0 ${
                docId === art.id ? 'bg-[#EAF5FC] border-[#005B96] text-[#082B49] font-semibold' : 'border-[#DCE8F0] text-[#385166]'
              }`}
            >
              {art.title.slice(0, 36)} · {art.status}
            </button>
          ))}
        </div>
      )}

      {isAiDraft && (
        <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/45 text-xs text-[#92400E] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
          <span>
            <strong>Cảnh báo bản nháp AI:</strong> Kiểm tra lại mọi số liệu, xóa ghi chú chưa xác minh và điền tên biên tập viên kiểm duyệt trước khi chuyển sang trạng thái <strong>Xuất bản</strong>.
          </span>
        </div>
      )}

      {previewMode === 'edit' ? (
        <div className="space-y-4">
          <div className="bg-white border border-[#DCE8F0] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block font-semibold text-[#082B49] mb-1">Tiêu đề bài viết (H1)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slug) setSlug(slugify(e.target.value));
                }}
                placeholder="Nhập tiêu đề bài viết..."
                className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#082B49] mb-1">Slug URL (/kien-thuc/...)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#082B49] mb-1">Chuyên mục</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] bg-white"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#082B49] mb-1">Trạng thái biên tập</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] bg-white font-semibold text-[#005B96]"
              >
                {WORKFLOW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#082B49] mb-1">Người kiểm duyệt chuyên môn</label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Bắt buộc nếu xuất bản bản nháp AI"
                className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-[#082B49] mb-1">Tóm tắt &amp; Meta Description</label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setMetaDescription(e.target.value.slice(0, 160));
                }}
                className="w-full p-2.5 rounded-lg border border-[#DCE8F0]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {blocks.map((block, idx) => (
              <div key={block.id} className="bg-white border border-[#DCE8F0] rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-bold uppercase text-[#005B96]">
                    #{idx + 1} · {block.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Di chuyển lên"
                      className="w-7 h-7 rounded border border-[#DCE8F0] inline-flex items-center justify-center disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      aria-label="Di chuyển xuống"
                      className="w-7 h-7 rounded border border-[#DCE8F0] inline-flex items-center justify-center disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      aria-label="Xóa khối"
                      className="w-7 h-7 rounded border border-[#DCE8F0] text-[#DC2626] inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {block.type === 'product_card' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={block.text}
                      onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                      placeholder="Tiêu đề nhỏ trên thẻ"
                      className="h-9 px-3 rounded-lg border border-[#DCE8F0]"
                    />
                    <select
                      value={block.productSlug || 'hakasi-hks-06'}
                      onChange={(e) => updateBlock(block.id, { productSlug: e.target.value })}
                      className="h-9 px-3 rounded-lg border border-[#DCE8F0] bg-white"
                    >
                      {products.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <>
                    <textarea
                      rows={block.type === 'h2' || block.type === 'h3' ? 1 : 2}
                      value={block.text}
                      onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                      placeholder={block.type === 'faq' ? 'Nhập câu hỏi...' : 'Nhập nội dung khối...'}
                      className="w-full p-2.5 rounded-lg border border-[#DCE8F0] text-sm"
                    />
                    {(block.type === 'list' || block.type === 'faq') && (
                      <textarea
                        rows={3}
                        value={(block.items || []).join('\n')}
                        onChange={(e) => updateBlock(block.id, { items: e.target.value.split('\n') })}
                        placeholder={
                          block.type === 'faq'
                            ? 'Nhập câu trả lời...'
                            : 'Mỗi dòng tương ứng một gạch đầu dòng...'
                        }
                        className="w-full p-2.5 rounded-lg border border-[#DCE8F0] bg-[#F5F8FA]"
                      />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 bg-white border border-dashed border-[#007BC4]/50 rounded-xl p-4">
            {BLOCK_TYPES.map((bt) => (
              <button
                key={bt.type}
                type="button"
                onClick={() => addBlock(bt.type)}
                className="px-3 py-1.5 rounded-lg bg-[#F5F8FA] border border-[#DCE8F0] text-xs font-semibold text-[#082B49] hover:border-[#005B96] hover:text-[#005B96] cursor-pointer"
              >
                {bt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#EAF5FC] p-4 rounded-xl flex justify-center">
          <article
            className={`bg-white border border-[#DCE8F0] rounded-xl p-6 space-y-4 ${
              previewMode === 'mobile' ? 'w-[375px]' : 'w-full max-w-3xl'
            }`}
          >
            <p className="text-xs font-semibold text-[#008F59]">{status} · /kien-thuc/{slug}</p>
            <h1 className="text-2xl font-bold text-[#082B49]">{title || '(Chưa nhập tiêu đề)'}</h1>
            <p className="text-sm text-[#4B6478]">{summary}</p>
            <div className="space-y-3 text-sm text-[#172B3A]">
              {blocks.map((b) => {
                if (b.type === 'h2') return <h2 key={b.id} className="text-lg font-bold text-[#082B49] pt-2">{b.text}</h2>;
                if (b.type === 'h3') return <h3 key={b.id} className="text-base font-bold text-[#005B96]">{b.text}</h3>;
                if (b.type === 'list') {
                  return (
                    <div key={b.id}>
                      {b.text && <p className="font-semibold">{b.text}</p>}
                      <ul className="list-disc pl-5 space-y-1">
                        {(b.items || []).filter(Boolean).map((li, i) => <li key={i}>{li}</li>)}
                      </ul>
                    </div>
                  );
                }
                if (b.type === 'product_card') {
                  return (
                    <div key={b.id} className="p-3 rounded-lg bg-[#EAF5FC] text-xs font-semibold text-[#005B96]">
                      [Thẻ sản phẩm đồng bộ: {b.productSlug}] — {b.text}
                    </div>
                  );
                }
                return <p key={b.id} className={b.type === 'note' ? 'p-3 bg-[#F5F8FA] rounded-lg border border-[#DCE8F0]' : ''}>{b.text}</p>;
              })}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
