import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Minus, Phone, Send, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BUSINESS_INFO } from '../data/catalog.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackEvent } from '../lib/analytics.ts';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    text: `Xin chào! Tôi là Trợ lý tự động HAKASI (không phải nhân viên đang trực hoặc bác sĩ). Tôi có thể giải đáp thông tin chung về 6 dòng xe HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02, HKS 01 hoặc mở nhanh thư viện Catalogue bạn cần.`,
  },
];

export function ChatWidget() {
  const { chatOpen, setChatOpen, openQuoteModal } = useApp();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (chatOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [chatOpen, messages]);

  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChatOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [chatOpen, setChatOpen]);

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const nextHistory = messages
      .filter((m): m is { id: string; role: 'user' | 'assistant'; text: string } => m.role !== 'error')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history: nextHistory }),
      });
      const data = (await resp.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text:
              data.error ||
              `Trợ lý tự động hiện chưa phản hồi được. Quý khách vui lòng gọi trực tiếp ${BUSINESS_INFO.hotlineDisplay} hoặc sử dụng biểu mẫu Nhận báo giá.`,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply! },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: `Không thể kết nối máy chủ trợ lý tự động lúc này. Vui lòng gọi trực tiếp ${BUSINESS_INFO.hotlineDisplay}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: 'Chọn xe (Finder)', onClick: () => { navigate('/#mobility-finder'); setChatOpen(false); } },
    { label: 'Bảng giá HAKASI', onClick: () => { navigate('/bang-gia-xe-lan-dien'); setChatOpen(false); } },
    { label: 'So sánh 6 mẫu', onClick: () => { navigate('/so-sanh-xe-lan-dien'); setChatOpen(false); } },
    { label: 'Xem Catalogue', onClick: () => { navigate('/catalogue-xe-lan-dien-hakasi'); setChatOpen(false); } },
    { label: 'Người cao tuổi', onClick: () => { navigate('/giai-phap/nguoi-cao-tuoi'); setChatOpen(false); } },
    { label: 'Giao hàng', onClick: () => { navigate('/chinh-sach/giao-hang'); setChatOpen(false); } },
    { label: 'Tra cứu bảo hành', onClick: () => { navigate('/tra-cuu-bao-hanh'); setChatOpen(false); } },
    { label: 'Đặt lịch kỹ thuật', onClick: () => { navigate('/bao-hanh-ky-thuat'); setChatOpen(false); } },
    {
      label: 'Nhận báo giá',
      onClick: () => {
        setChatOpen(false);
        openQuoteModal({ source: 'ChatWidget' });
      },
    },
  ];

  if (!chatOpen) {
    return (
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        aria-label="Mở hộp thoại tư vấn tự động HAKASI"
        className="hidden md:inline-flex fixed right-5 bottom-5 z-40 h-12 px-4 rounded-xl bg-[#005B96] text-white text-xs font-semibold items-center gap-2 shadow-[0_10px_28px_rgba(8,43,73,0.25)] hover:bg-[#082B49] transition-colors cursor-pointer whitespace-nowrap"
      >
        <MessageSquare className="w-4 h-4" aria-hidden="true" />
        <span>Hỏi đáp HAKASI</span>
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label="Tư vấn xe lăn điện HAKASI"
      className="fixed right-3 sm:right-5 bottom-16 md:bottom-5 z-50 w-[calc(100vw-1.5rem)] max-w-[390px] h-[520px] max-h-[calc(100vh-5.5rem)] bg-white border border-[#DCE8F0] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
    >
      <header className="bg-gradient-to-r from-[#082B49] to-[#005B96] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-bold truncate">Tư vấn xe lăn điện HAKASI</h2>
          <p className="text-[11px] text-[#B8DDF5] truncate">Trợ lý tự động · Hotline {BUSINESS_INFO.hotlineDisplay}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            aria-label="Thu gọn hộp thoại"
            className="w-8 h-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            aria-label="Đóng hộp thoại"
            className="w-8 h-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Quick navigation chips */}
      <div className="px-3 py-2 bg-[#F5F8FA] border-b border-[#DCE8F0] flex items-center gap-1.5 overflow-x-auto shrink-0">
        {quickActions.map((act) => (
          <button
            key={act.label}
            type="button"
            onClick={act.onClick}
            className="px-2.5 py-1 rounded-md bg-white border border-[#DCE8F0] text-[11px] font-medium text-[#082B49] hover:border-[#007BC4] hover:text-[#005B96] whitespace-nowrap shrink-0"
          >
            {act.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs leading-relaxed">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] px-3.5 py-2.5 rounded-xl whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#005B96] text-white'
                  : m.role === 'error'
                    ? 'bg-[#FEF2F2] border border-[#DC2626]/30 text-[#991B1B]'
                    : 'bg-[#F5F8FA] border border-[#DCE8F0] text-[#172B3A]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-3.5 py-2 rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] text-[#4B6478] inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang soạn phản hồi...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#DCE8F0] bg-white space-y-2 shrink-0">
        <form onSubmit={sendMessage} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi về xe lăn điện HAKASI..."
            maxLength={600}
            className="flex-1 h-10 px-3 rounded-lg border border-[#DCE8F0] text-xs"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Gửi tin nhắn"
            className="w-10 h-10 rounded-lg bg-[#008F59] text-white inline-flex items-center justify-center hover:bg-[#007246] disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center justify-between text-[11px] text-[#5E768A]">
          <span>Không chia sẻ bệnh án trong khung chat</span>
          <a
            href={BUSINESS_INFO.telHref}
            onClick={() => trackEvent('click_call', { source: 'chat_widget' })}
            className="inline-flex items-center gap-1 font-semibold text-[#005B96] hover:underline whitespace-nowrap"
          >
            <Phone className="w-3 h-3" />
            <span>{BUSINESS_INFO.hotlineDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
