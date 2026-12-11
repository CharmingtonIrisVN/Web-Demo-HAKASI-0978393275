import React, { useState } from 'react';
import { AlertTriangle, ExternalLink, FilePlus2, Loader2, Sparkles } from 'lucide-react';
import { SEO_CLUSTERS } from '../data/content.ts';
import { useApp } from '../context/AppContext.tsx';
import type { ArticleBlock } from '../types/hakasi.ts';

interface AiSeoDraft {
  seoTitle?: string;
  metaDescription?: string;
  slug?: string;
  duplicateWarning?: string;
  quickSummary?: string;
  outline?: { level?: string; heading?: string; keyPoints?: string }[];
  faqs?: { question?: string; answer?: string }[];
  internalLinks?: string[];
  altTextSuggestions?: string[];
  ctaText?: string;
  facebookCopy?: string;
  zaloCopy?: string;
  dataClassification?: {
    verifiedFacts?: string[];
    businessSupplied?: string[];
    proposedForReview?: string[];
  };
}

interface SEOManagerProps {
  onSendDraftToCms: (draft: {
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
  }) => void;
}

export function SEOManager({ onSendDraftToCms }: SEOManagerProps) {
  const { user, pushToast } = useApp();
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [secondaryKeywords, setSecondaryKeywords] = useState('');
  const [modelCode, setModelCode] = useState('HKS 06');
  const [needGroup, setNeedGroup] = useState('Người cao tuổi');
  const [intent, setIntent] = useState('Tư vấn lựa chọn an toàn');
  const [lengthLabel, setLengthLabel] = useState<'Ngắn (~800 từ)' | 'Trung bình (~1.400 từ)' | 'Chuyên sâu (~2.200 từ)'>('Trung bình (~1.400 từ)');
  const [sourceMaterial, setSourceMaterial] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<AiSeoDraft | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Vui lòng đăng nhập tài khoản quản trị.');
      return;
    }
    if (primaryKeyword.trim().length < 2) {
      setError('Vui lòng nhập từ khóa chính (tối thiểu 2 ký tự).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/admin/ai-seo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          primaryKeyword: primaryKeyword.trim(),
          secondaryKeywords: secondaryKeywords.trim(),
          modelCode,
          needGroup,
          intent,
          lengthLabel,
          sourceMaterial: sourceMaterial.trim(),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as { draft?: AiSeoDraft; error?: string };
      if (!resp.ok || !data.draft) {
        setError(data.error || 'Không thể sinh bản nháp SEO từ máy chủ AI.');
        return;
      }
      setDraft(data.draft);
      pushToast({ title: 'Đã tạo bản nháp AI SEO (cần kiểm duyệt)', tone: 'success' });
    } catch {
      setError('Lỗi kết nối tới dịch vụ AI SEO Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const transferToCms = () => {
    if (!draft) return;
    const blocks: ArticleBlock[] = [];
    (draft.outline || []).forEach((item, idx) => {
      blocks.push({
        id: `ai-h-${idx}`,
        type: item.level?.toLowerCase() === 'h3' ? 'h3' : 'h2',
        text: item.heading || `Mục ${idx + 1}`,
        headingId: `muc-${idx + 1}`,
      });
      if (item.keyPoints) {
        blocks.push({
          id: `ai-p-${idx}`,
          type: 'paragraph',
          text: item.keyPoints,
        });
      }
    });
    (draft.faqs || []).forEach((f, idx) => {
      blocks.push({
        id: `ai-faq-${idx}`,
        type: 'faq',
        text: f.question || '',
        items: [f.answer || ''],
      });
    });
    if (draft.ctaText) {
      blocks.push({ id: 'ai-cta', type: 'cta', text: draft.ctaText });
    }
    onSendDraftToCms({
      slug: (draft.slug || 'ban-nhap-seo').replace(/[^a-z0-9-]/gi, '-').toLowerCase(),
      title: draft.seoTitle || primaryKeyword,
      metaDescription: draft.metaDescription || draft.quickSummary || '',
      categorySlug: 'tu-van-mua-xe-lan-dien',
      summary: draft.quickSummary || '',
      authorName: user?.displayName || 'Biên tập viên HAKASI',
      status: 'Bản nháp',
      blocks,
      isAiDraft: true,
      version: 1,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#082B49]">AI SEO Content Assistant &amp; Topic Clusters</h2>
          <p className="text-xs text-[#4B6478]">
            Hỗ trợ lập dàn ý và bản nháp tách rõ nguồn dữ liệu. Bản nháp AI không tự động xuất bản.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg border border-[#DCE8F0] bg-white font-semibold text-[#005B96] inline-flex items-center gap-1"
          >
            <span>robots.txt</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg border border-[#DCE8F0] bg-white font-semibold text-[#005B96] inline-flex items-center gap-1"
          >
            <span>sitemap.xml</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* AI SEO Generator Form */}
      <form onSubmit={handleGenerate} className="bg-white border border-[#DCE8F0] rounded-xl p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Từ khóa chính *</label>
            <input
              type="text"
              value={primaryKeyword}
              onChange={(e) => setPrimaryKeyword(e.target.value)}
              placeholder="Ví dụ: kinh nghiệm đo cửa khi mua xe lăn điện"
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Từ khóa phụ</label>
            <input
              type="text"
              value={secondaryKeywords}
              onChange={(e) => setSecondaryKeywords(e.target.value)}
              placeholder="cách nhau bằng dấu phẩy"
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Model liên quan</label>
            <select
              value={modelCode}
              onChange={(e) => setModelCode(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] bg-white"
            >
              <option value="Chung">Chung 6 dòng HAKASI</option>
              <option value="HKS 06">HAKASI HKS 06</option>
              <option value="HKS 03">HAKASI HKS 03</option>
              <option value="HKS 02 Plus">HAKASI HKS 02 Plus</option>
              <option value="HKS 01 Plus">HAKASI HKS 01 Plus</option>
              <option value="HKS 02">HAKASI HKS 02</option>
              <option value="HKS 01">HAKASI HKS 01</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Độ dài mong muốn</label>
            <select
              value={lengthLabel}
              onChange={(e) => setLengthLabel(e.target.value as typeof lengthLabel)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0] bg-white"
            >
              <option value="Ngắn (~800 từ)">Ngắn (~800 từ)</option>
              <option value="Trung bình (~1.400 từ)">Trung bình (~1.400 từ)</option>
              <option value="Chuyên sâu (~2.200 từ)">Chuyên sâu (~2.200 từ)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Nhóm nhu cầu</label>
            <input
              type="text"
              value={needGroup}
              onChange={(e) => setNeedGroup(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#082B49] mb-1">Ý định tìm kiếm</label>
            <input
              type="text"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE8F0]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#082B49] mb-1">
            Tài liệu xác nhận do doanh nghiệp cung cấp (nếu có)
          </label>
          <textarea
            rows={2}
            value={sourceMaterial}
            onChange={(e) => setSourceMaterial(e.target.value)}
            placeholder="Dán số liệu từ catalogue chính thức nếu muốn AI trích dẫn..."
            className="w-full p-3 rounded-lg border border-[#DCE8F0]"
          />
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/35 text-[#991B1B]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="min-h-[42px] px-5 py-2 rounded-lg bg-[#005B96] text-white font-semibold inline-flex items-center gap-2 hover:bg-[#082B49] disabled:opacity-60 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{loading ? 'Đang tạo dàn ý & bản nháp...' : 'Tạo bản nháp SEO với AI'}</span>
        </button>
      </form>

      {draft && (
        <div className="bg-white border border-[#005B96]/35 rounded-xl p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EAF5FC]">
            <div>
              <p className="font-semibold text-[#B45309]">Bản nháp AI đề xuất – Bắt buộc kiểm duyệt</p>
              <h3 className="text-base font-bold text-[#082B49] mt-0.5">{draft.seoTitle}</h3>
              <p className="text-[#4B6478] font-mono-tabular mt-0.5">/kien-thuc/{draft.slug}</p>
            </div>
            <button
              type="button"
              onClick={transferToCms}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#008F59] text-white font-semibold inline-flex items-center gap-1.5 hover:bg-[#007246] cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Chuyển sang CMS Block Editor (Bản nháp)</span>
            </button>
          </div>

          {draft.duplicateWarning && (
            <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/40 text-[#92400E] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span><strong>Kiểm tra trùng lặp:</strong> {draft.duplicateWarning}</span>
            </div>
          )}

          <p className="text-[#172B3A]"><strong>Meta description:</strong> {draft.metaDescription}</p>
          <p className="text-[#172B3A]"><strong>Tóm tắt nhanh:</strong> {draft.quickSummary}</p>

          {/* 3-column data classification */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-[#E7F5ED] border border-[#008F59]/30">
              <p className="font-bold text-[#082B49] mb-1">Dữ liệu đã xác minh</p>
              <ul className="list-disc pl-4 space-y-1">
                {(draft.dataClassification?.verifiedFacts || []).map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </div>
            <div className="p-3.5 rounded-lg bg-[#EAF5FC] border border-[#007BC4]/30">
              <p className="font-bold text-[#082B49] mb-1">Doanh nghiệp cung cấp</p>
              <ul className="list-disc pl-4 space-y-1">
                {(draft.dataClassification?.businessSupplied || []).map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/35">
              <p className="font-bold text-[#92400E] mb-1">Nội dung đề xuất cần kiểm duyệt</p>
              <ul className="list-disc pl-4 space-y-1">
                {(draft.dataClassification?.proposedForReview || []).map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </div>
          </div>

          {(draft.facebookCopy || draft.zaloCopy) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {draft.facebookCopy && (
                <div className="p-3.5 rounded-lg bg-[#F5F8FA] border border-[#DCE8F0]">
                  <p className="font-bold text-[#082B49] mb-1">Gợi ý bài đăng Facebook</p>
                  <p className="whitespace-pre-wrap text-[#385166]">{draft.facebookCopy}</p>
                </div>
              )}
              {draft.zaloCopy && (
                <div className="p-3.5 rounded-lg bg-[#F5F8FA] border border-[#DCE8F0]">
                  <p className="font-bold text-[#082B49] mb-1">Gợi ý tin nhắn Zalo</p>
                  <p className="whitespace-pre-wrap text-[#385166]">{draft.zaloCopy}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 10 SEO Topic Clusters Table */}
      <div className="bg-white border border-[#DCE8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#DCE8F0]">
          <h3 className="text-sm font-bold text-[#082B49]">Bản đồ 10 cụm chủ đề SEO HAKASI (Chống cannibalization)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F8FA] text-[#385166]">
                <th className="py-2.5 px-4 font-semibold">Cụm</th>
                <th className="py-2.5 px-4 font-semibold">Chủ đề trụ cột</th>
                <th className="py-2.5 px-4 font-semibold">URL đích</th>
                <th className="py-2.5 px-4 font-semibold">Từ khóa chính</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAF5FC]">
              {SEO_CLUSTERS.map((cl) => (
                <tr key={cl.code}>
                  <td className="py-2.5 px-4 font-mono-tabular font-bold text-[#005B96] whitespace-nowrap">{cl.code}</td>
                  <td className="py-2.5 px-4 font-semibold text-[#082B49]">{cl.name}</td>
                  <td className="py-2.5 px-4 font-mono-tabular text-[#4B6478]">{cl.pillarUrl}</td>
                  <td className="py-2.5 px-4 text-[#385166]">{cl.keywords.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
