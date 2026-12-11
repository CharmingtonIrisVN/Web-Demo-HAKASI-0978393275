import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Pause, Play, RotateCcw } from 'lucide-react';

const MAX_KNOB_RADIUS = 44;
const ARENA_HALF_W = 148;
const ARENA_HALF_H = 88;

export function JoystickSimulator() {
  const [running, setRunning] = useState(true);
  const [speedLevel, setSpeedLevel] = useState(2);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [pose, setPose] = useState({ x: 0, y: 0, angle: 0 });
  const [statusLabel, setStatusLabel] = useState('Đang dừng (vị trí trung tâm)');
  const [hitBoundary, setHitBoundary] = useState(false);

  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const vectorRef = useRef({ x: 0, y: 0 });
  const runningRef = useRef(running);
  const speedRef = useRef(speedLevel);

  runningRef.current = running;
  speedRef.current = speedLevel;

  const updateStatusFromVector = useCallback((vx: number, vy: number, bounded: boolean) => {
    if (!runningRef.current) {
      setStatusLabel('Đang tạm dừng mô phỏng');
      return;
    }
    const mag = Math.hypot(vx, vy);
    if (mag < 0.1) {
      setStatusLabel('Đã nhả cần – Dừng tại chỗ (minh họa)');
      return;
    }
    const parts: string[] = [];
    if (vy < -0.25) parts.push('Tiến thẳng');
    else if (vy > 0.25) parts.push('Lùi chậm');
    if (vx < -0.25) parts.push('Rẽ trái');
    else if (vx > 0.25) parts.push('Rẽ phải');
    setStatusLabel(
      `${parts.join(' · ') || 'Đang điều hướng'}${bounded ? ' (chạm giới hạn khung)' : ''}`,
    );
  }, []);

  const syncKeyboardVector = useCallback(() => {
    if (draggingRef.current) return;
    const keys = keysRef.current;
    let vx = 0;
    let vy = 0;
    if (keys.has('arrowup') || keys.has('w')) vy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) vy += 1;
    if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
    if (keys.has('arrowright') || keys.has('d')) vx += 1;
    const mag = Math.hypot(vx, vy);
    if (mag > 1) {
      vx /= mag;
      vy /= mag;
    }
    vectorRef.current = { x: vx, y: vy };
    setKnob({ x: vx * MAX_KNOB_RADIUS, y: vy * MAX_KNOB_RADIUS });
    if (mag < 0.05) {
      updateStatusFromVector(0, 0, false);
    }
  }, [updateStatusFromVector]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (runningRef.current) {
        const { x: vx, y: vy } = vectorRef.current;
        const mag = Math.hypot(vx, vy);
        if (mag >= 0.08) {
          const factor = 42 + speedRef.current * 18;
          setPose((prev) => {
            const nextAngle = prev.angle + vx * 115 * dt;
            const rad = (nextAngle * Math.PI) / 180;
            const forward = -vy * factor * dt;
            const rawX = prev.x + Math.sin(rad) * forward;
            const rawY = prev.y - Math.cos(rad) * forward;
            const clampedX = Math.max(-ARENA_HALF_W, Math.min(ARENA_HALF_W, rawX));
            const clampedY = Math.max(-ARENA_HALF_H, Math.min(ARENA_HALF_H, rawY));
            const bounded = clampedX !== rawX || clampedY !== rawY;
            setHitBoundary(bounded);
            updateStatusFromVector(vx, vy, bounded);
            return { x: clampedX, y: clampedY, angle: nextAngle };
          });
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [updateStatusFromVector]);

  const applyPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(MAX_KNOB_RADIUS, dist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clampedDist;
    const ky = Math.sin(angle) * clampedDist;
    const vx = kx / MAX_KNOB_RADIUS;
    const vy = ky / MAX_KNOB_RADIUS;
    vectorRef.current = { x: vx, y: vy };
    setKnob({ x: kx, y: ky });
    if (!runningRef.current) setRunning(true);
    updateStatusFromVector(vx, vy, hitBoundary);
  };

  const releaseKnob = () => {
    draggingRef.current = false;
    vectorRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    setHitBoundary(false);
    updateStatusFromVector(0, 0, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      if (!runningRef.current) setRunning(true);
      keysRef.current.add(k);
      syncKeyboardVector();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    keysRef.current.delete(e.key.toLowerCase());
    syncKeyboardVector();
  };

  const handleReset = () => {
    keysRef.current.clear();
    draggingRef.current = false;
    vectorRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    setPose({ x: 0, y: 0, angle: 0 });
    setHitBoundary(false);
    setRunning(true);
    setStatusLabel('Đã đặt lại vị trí trung tâm');
  };

  return (
    <div className="bg-white border border-[#DCE8F0] rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#007BC4]">
            Demo tương tác trên trình duyệt
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#082B49] mt-1">
            Mô phỏng hướng điều khiển Joystick 360°
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !running;
              setRunning(next);
              runningRef.current = next;
              updateStatusFromVector(vectorRef.current.x, vectorRef.current.y, hitBoundary);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center gap-1.5 hover:border-[#007BC4] whitespace-nowrap"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Tạm dừng' : 'Bắt đầu'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#DCE8F0] text-xs font-semibold text-[#082B49] inline-flex items-center gap-1.5 hover:border-[#007BC4] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Track preview */}
        <div className="lg:col-span-8">
          <div className="relative h-[260px] w-full rounded-xl bg-[#F5F8FA] border border-[#DCE8F0] overflow-hidden flex items-center justify-center">
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-45"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="hakasi-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#CBDCE8" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hakasi-grid)" />
              <rect
                x="18"
                y="18"
                width="calc(100% - 36px)"
                height="calc(100% - 36px)"
                rx="10"
                fill="none"
                stroke="#007BC4"
                strokeDasharray="6 6"
                strokeOpacity="0.45"
              />
            </svg>

            {/* Top-down wheelchair marker */}
            <div
              role="img"
              aria-label={`Vị trí biểu tượng xe minh họa: ${statusLabel}`}
              style={{
                transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.angle}deg)`,
              }}
              className="relative z-10 w-14 h-16 flex items-center justify-center transition-transform duration-75"
            >
              <svg viewBox="0 0 56 64" className="w-full h-full drop-shadow-md">
                {/* Direction nose indicator */}
                <polygon points="28,2 34,11 22,11" fill="#008F59" />
                {/* Front caster wheels */}
                <rect x="8" y="14" width="5" height="10" rx="2" fill="#082B49" />
                <rect x="43" y="14" width="5" height="10" rx="2" fill="#082B49" />
                {/* Rear main wheels */}
                <rect x="4" y="34" width="7" height="22" rx="3" fill="#082B49" />
                <rect x="45" y="34" width="7" height="22" rx="3" fill="#082B49" />
                {/* Seat frame */}
                <rect x="13" y="18" width="30" height="34" rx="6" fill="#005B96" />
                <rect x="17" y="23" width="22" height="20" rx="4" fill="#EAF5FC" />
                {/* Backrest */}
                <rect x="13" y="45" width="30" height="8" rx="3" fill="#00A6C8" />
                {/* Joystick accent right arm */}
                <circle cx="42" cy="24" r="3" fill="#F97316" />
              </svg>
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="text-xs font-medium text-[#082B49] bg-white/95 border border-[#DCE8F0] px-3 py-1 rounded-md">
                Trạng thái: {statusLabel}
              </span>
              <span className="text-[11px] font-mono-tabular text-[#4B6478] bg-white/95 border border-[#DCE8F0] px-2.5 py-1 rounded-md">
                Mức mô phỏng {speedLevel}/5
              </span>
            </div>
          </div>
        </div>

        {/* Interactive pad */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-4 bg-[#F5F8FA] border border-[#DCE8F0] rounded-xl p-5">
          <div
            ref={padRef}
            tabIndex={0}
            role="application"
            aria-label="Cần điều khiển Joystick mô phỏng. Kéo bằng chuột/chạm hoặc dùng phím mũi tên / W A S D."
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onBlur={() => {
              keysRef.current.clear();
              releaseKnob();
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              draggingRef.current = true;
              applyPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              applyPointer(e.clientX, e.clientY);
            }}
            onPointerUp={releaseKnob}
            onPointerCancel={releaseKnob}
            className="relative w-36 h-36 rounded-full bg-white border-2 border-[#005B96]/35 shadow-inner flex items-center justify-center touch-none cursor-grab active:cursor-grabbing select-none"
          >
            <span className="absolute top-2 text-[10px] font-bold text-[#4B6478]">TIẾN</span>
            <span className="absolute bottom-2 text-[10px] font-bold text-[#4B6478]">LÙI</span>
            <span className="absolute left-2.5 text-[10px] font-bold text-[#4B6478]">TRÁI</span>
            <span className="absolute right-2 text-[10px] font-bold text-[#4B6478]">PHẢI</span>

            <div
              style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#007BC4] to-[#082B49] border-4 border-[#EAF5FC] shadow-lg flex items-center justify-center pointer-events-none"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#00A6C8]" />
            </div>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Mức tốc độ mô phỏng">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSpeedLevel(lvl)}
                aria-pressed={speedLevel === lvl}
                className={`w-8 h-8 rounded-md text-xs font-bold font-mono-tabular border transition-colors ${
                  speedLevel === lvl
                    ? 'bg-[#008F59] border-[#008F59] text-white'
                    : 'bg-white border-[#DCE8F0] text-[#385166] hover:border-[#007BC4]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[#4B6478] text-center">
            Kéo cần gạt bằng chuột / ngón tay, hoặc nhấn vào vùng tròn rồi dùng phím mũi tên / W-A-S-D. Nhả tay để dừng.
          </p>
        </div>
      </div>

      <p className="mt-4 pt-4 border-t border-[#EAF5FC] text-xs text-[#4B6478] flex items-start gap-2 leading-relaxed">
        <Info className="w-4 h-4 text-[#005B96] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong>Lưu ý giới hạn mô phỏng:</strong> Đây chỉ là tính năng tương tác minh họa hướng di chuyển trên web, KHÔNG điều khiển xe thật và KHÔNG mô phỏng quãng đường phanh, tốc độ thực tế, độ ổn định hay khả năng leo dốc của bất kỳ model nào.
        </span>
      </p>
    </div>
  );
}
