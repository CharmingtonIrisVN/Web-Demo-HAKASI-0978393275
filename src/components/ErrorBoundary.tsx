import React from 'react';
import { BUSINESS_INFO } from '../data/catalog.ts';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Đã xảy ra lỗi hiển thị không mong muốn.' };
  }

  componentDidCatch(error: Error) {
    console.error('HAKASI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE8F0] rounded-xl p-8 text-center">
            <h1 className="text-xl font-bold text-[#082B49] mb-2">Đã xảy ra gián đoạn hiển thị</h1>
            <p className="text-sm text-[#4B6478] mb-5">
              Hệ thống vừa gặp lỗi khi xử lý dữ liệu. Quý khách có thể tải lại trang hoặc liên hệ trực tiếp hotline{' '}
              <a href={BUSINESS_INFO.telHref} className="font-semibold text-[#005B96] underline">
                {BUSINESS_INFO.hotlineDisplay}
              </a>
              .
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#005B96] text-white text-sm font-semibold hover:bg-[#082B49] transition-colors"
              >
                Tải lại trang
              </button>
              <a
                href="/"
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg border border-[#DCE8F0] text-[#172B3A] text-sm font-medium hover:bg-[#F5F8FA] transition-colors"
              >
                Về trang chủ
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
