import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  HelpCircle,
  Info,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CATALOGUE_SOURCE_DISCLAIMER,
  CATALOGUE_VERIFICATION_ITEMS,
  TECH_GLOSSARY,
} from '../data/catalog.ts';
import type { SpecStatus, TechSpecValue } from '../types/hakasi.ts';

interface TechnicalSpecificationsProps {
  specs: TechSpecValue[];
  modelName: string;
  pdfDocUrl: string | null;
}

function getStatusBadge(status: SpecStatus) {
  switch (status) {
    case 'Catalogue đối tác cung cấp':
      return {
        cls: 'bg-[#DDF3FF] text-[#073A9B] border-[#008CE5]/30',
        label: 'Catalogue đối tác',
      };
    case 'Chờ xác nhận (Pending Verification)':
      return {
        cls: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40',
        label: 'Chờ xác nhận',
      };
    case 'Dữ liệu doanh nghiệp cung cấp':
    case 'Đã kiểm tra':
    case 'Đã phê duyệt xuất bản':
      return {
        cls: 'bg-[#EAF7DF] text-[#2B7300] border-[#389500]/30',
        label: status,
      };
    case 'Dữ liệu Demo kiểm thử':
      return {
        cls: 'bg-[#F3E8FF] text-[#6B21A8] border-[#A855F7]/30',
        label: 'Dữ liệu Demo',
      };
    default:
      return {
        cls: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
        label: 'Chưa cập nhật',
      };
  }
}

export function TechnicalSpecifications({
  specs,
  modelName,
  pdfDocUrl,
}: TechnicalSpecificationsProps) {
  const [openGlossary, setOpenGlossary] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'catalogue' | 'pending'>('all');

  const catalogueCount = specs.filter(
    (s) => s.status === 'Catalogue đối tác cung cấp' || s.status === 'Dữ liệu doanh nghiệp cung cấp',
  ).length;
  const pendingCount = specs.filter(
    (s) => s.status === 'Chờ xác nhận (Pending Verification)' || s.status === 'Chưa cập nhật',
  ).length;

  const filteredSpecs = specs.filter((row) => {
    if (statusFilter === 'catalogue') {
      return row.status === 'Catalogue đối tác cung cấp' || row.status === 'Dữ liệu doanh nghiệp cung cấp';
    }
    if (statusFilter === 'pending') {
      return row.status === 'Chờ xác nhận (Pending Verification)' || row.status === 'Chưa cập nhật';
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#142D49]">
            Bảng thông số kỹ thuật {specs.length} tiêu chí – {modelName}
          </h2>
          <p className="text-xs text-[#4B6478] mt-1">{CATALOGUE_SOURCE_DISCLAIMER}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {pdfDocUrl && (
            <a
              href={pdfDocUrl}
              download
              className="h-10 px-4 rounded-lg bg-[#073A9B] hover:bg-[#005BCB] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Tải Catalogue gốc</span>
            </a>
          )}
          <Link
            to="/catalogue-xe-lan-dien-hakasi"
            className="h-10 px-3.5 rounded-lg border border-[#D8E6F3] text-[#073A9B] hover:border-[#008CE5] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>Thư viện 6 Catalogue</span>
          </Link>
        </div>
      </div>

      {/* Compact filter bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-[#073A9B] text-white border-[#073A9B]'
              : 'bg-[#F5F8FC] text-[#142D49] border-[#D8E6F3] hover:border-[#008CE5]'
          }`}
        >
          Tất cả ({specs.length})
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('catalogue')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            statusFilter === 'catalogue'
              ? 'bg-[#005BCB] text-white border-[#005BCB]'
              : 'bg-[#F5F8FC] text-[#073A9B] border-[#D8E6F3] hover:border-[#008CE5]'
          }`}
        >
          Đã có trên Catalogue ({catalogueCount})
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('pending')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            statusFilter === 'pending'
              ? 'bg-[#92400E] text-white border-[#92400E]'
              : 'bg-[#F5F8FC] text-[#92400E] border-[#D8E6F3] hover:border-[#F59E0B]'
          }`}
        >
          Chờ xác nhận / Chưa cập nhật ({pendingCount})
        </button>
      </div>

      {/* Spec Table */}
      <div className="overflow-x-auto rounded-xl border border-[#D8E6F3]">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#073A9B] text-white text-xs">
              <th className="py-3 px-4 font-semibold w-[30%]">Tiêu chí kỹ thuật</th>
              <th className="py-3 px-4 font-semibold w-[32%]">Giá trị công bố</th>
              <th className="py-3 px-4 font-semibold w-[20%]">Trạng thái dữ liệu</th>
              <th className="py-3 px-4 font-semibold w-[18%]">Nguồn đối chiếu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EEF6]">
            {filteredSpecs.map((row, idx) => {
              const badge = getStatusBadge(row.status);
              const glossaryDef = row.glossaryTerm ? TECH_GLOSSARY[row.glossaryTerm] : undefined;
              const isOpen = openGlossary === row.key;
              const isPending = row.status === 'Chờ xác nhận (Pending Verification)';
              const isEmpty = row.status === 'Chưa cập nhật';

              return (
                <tr
                  key={row.key}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FBFE]'}
                >
                  <td className="py-3 px-4 font-medium text-[#142D49] align-top">
                    <div className="flex items-start gap-1.5">
                      <span>{row.label}</span>
                      {glossaryDef && (
                        <button
                          type="button"
                          onClick={() => setOpenGlossary(isOpen ? null : row.key)}
                          aria-label={`Giải thích thuật ngữ ${row.label}`}
                          aria-expanded={isOpen}
                          className="text-[#008CE5] hover:text-[#073A9B] mt-0.5 shrink-0 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {isOpen && glossaryDef && (
                      <p className="mt-1.5 p-2 rounded-md bg-[#DDF3FF]/60 text-[11px] text-[#142D49] leading-relaxed font-normal">
                        {glossaryDef}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top">
                    <span
                      className={`font-mono-tabular ${
                        isEmpty
                          ? 'text-[#64748B] italic'
                          : isPending
                            ? 'font-semibold text-[#92400E]'
                            : 'font-semibold text-[#142D49]'
                      }`}
                    >
                      {row.value}
                      {row.unit && !isEmpty ? ` ${row.unit}` : ''}
                    </span>
                  </td>
                  <td className="py-3 px-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${badge.cls}`}
                    >
                      {isPending ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : row.status === 'Catalogue đối tác cung cấp' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Info className="w-3 h-3" />
                      )}
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4B6478] align-top">{row.source}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Collapsible 13-item Pending Verification checklist */}
      <details className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] overflow-hidden group">
        <summary className="px-4 py-3 text-xs sm:text-sm font-bold text-[#92400E] flex items-center justify-between gap-2 cursor-pointer select-none list-none">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Danh mục {CATALOGUE_VERIFICATION_ITEMS.length} hạng mục thông số đang chờ HAKASI xác nhận thực tế (Pending Verification)
          </span>
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4 pt-1 border-t border-[#F59E0B]/25 space-y-2">
          <p className="text-xs text-[#78350F]">
            Để đảm bảo minh bạch, HAKASI giữ nguyên dữ liệu gốc từ Catalogue đối tác và gắn nhãn chờ kiểm tra cho các mục có sai khác in ấn, thiếu trục đo hoặc chưa công bố chính thức.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {CATALOGUE_VERIFICATION_ITEMS.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-white border border-[#F59E0B]/30 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[#142D49]">
                    <span className="font-mono-tabular text-[#92400E] mr-1.5">{item.code}</span>
                    {item.field}
                  </strong>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      item.severity === 'high'
                        ? 'bg-[#FEE2E2] text-[#991B1B]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {item.severity === 'high' ? 'Ưu tiên cao' : 'Cần bổ sung'}
                  </span>
                </div>
                <p className="text-[11px] text-[#4B6478]">
                  <strong>Áp dụng:</strong> {item.models} · <strong>Catalogue ghi:</strong> {item.catalogueValue}
                </p>
                <p className="text-[11px] text-[#385166] leading-relaxed">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}
