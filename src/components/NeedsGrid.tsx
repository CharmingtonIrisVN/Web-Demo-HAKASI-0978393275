import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NEED_GROUPS } from '../data/catalog.ts';
import { SafeImage } from './SafeImage.tsx';

export function NeedsGrid() {
  return (
    <section aria-labelledby="needs-grid-heading" className="w-full bg-[#F5F8FC] border-y border-[#DCE9F7] py-14 lg:py-20">
      <div className="hakasi-container">
        <div className="max-w-2xl mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#005BCB] mb-1.5">
            Tư vấn theo tình huống sinh hoạt
          </p>
          <h2 id="needs-grid-heading" className="text-2xl lg:text-3xl font-bold text-[#073A9B] text-balance">
            Giải pháp hỗ trợ di chuyển theo nhu cầu
          </h2>
          <p className="text-sm text-[#47607B] mt-2 leading-relaxed">
            Mỗi trang tổng hợp tiêu chí đo đạc thực tế và câu hỏi cần chuẩn bị trước khi chọn mua. Xe lăn điện là thiết bị hỗ trợ di chuyển, không thay thế tư vấn hay chỉ định y khoa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {NEED_GROUPS.map((group, idx) => {
            const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
            return (
              <Link
                key={group.slug}
                to={`/giai-phap/${group.slug}`}
                className={`group rounded-2xl overflow-hidden flex flex-col bg-white border border-[#DCE9F7] hover:-translate-y-1 hover:border-[#008CE5] hover:shadow-[0_14px_30px_rgba(7,58,155,0.1)] transition-all duration-300 ${spanClass}`}
              >
                <div className="relative h-48 sm:h-52 bg-gradient-to-br from-white via-[#F6FBFF] to-[#DDF3FF]/65 p-4 flex items-center justify-center border-b border-[#EEF4FB]">
                  <SafeImage
                    src={group.image}
                    alt={group.title}
                    fallbackLabel={group.shortTitle}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.05]"
                  />
                  <span className="absolute top-3 left-3 text-[11px] font-mono-tabular font-bold text-[#073A9B]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#073A9B] group-hover:text-[#008CE5] transition-colors leading-snug">
                      {group.shortTitle}
                    </h3>
                    <p className="text-sm text-[#47607B] mt-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#389500]">
                    <span>Tìm hiểu tiêu chí chọn xe</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
