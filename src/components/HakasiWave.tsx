import { useId } from 'react';

interface HakasiWaveProps {
  variant?: 'bottom' | 'top' | 'subtle-bottom';
  className?: string;
  fill?: string;
}

/**
 * Reusable decorative curved wave echoing the HAKASI circular logo sweep
 * (Royal Blue #073A9B -> Sky Cyan #00B9E8 -> Lime Green #65C900).
 * Reserved exclusively for Hero, Category Banner, Technology, Contact, and Footer bands.
 */
export function HakasiWave({ variant = 'bottom', className = '', fill = '#FFFFFF' }: HakasiWaveProps) {
  const gradientId = useId();

  if (variant === 'top') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none w-full overflow-hidden leading-none ${className}`}
      >
        <svg
          viewBox="0 0 1440 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-7 sm:h-10 lg:h-12"
        >
          <path
            d="M0 0H1440V22C1160 54 780 6 420 34C230 48 95 44 0 32V0Z"
            fill="#65C900"
            fillOpacity="0.88"
          />
          <path
            d="M0 0H1440V14C1140 44 770 0 400 28C215 41 90 34 0 22V0Z"
            fill="#00B9E8"
            fillOpacity="0.92"
          />
          <path
            d="M0 0H1440V8C1120 30 760 -4 390 19C210 30 85 24 0 14V0Z"
            fill={fill}
          />
        </svg>
      </div>
    );
  }

  if (variant === 'subtle-bottom') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none w-full overflow-hidden leading-none ${className}`}
      >
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-5 sm:h-7"
        >
          <path
            d="M0 44H1440V14C1160 38 820 4 460 22C250 32 105 30 0 18V44Z"
            fill="#008CE5"
            fillOpacity="0.22"
          />
          <path
            d="M0 44H1440V24C1170 42 840 16 480 30C270 38 115 36 0 28V44Z"
            fill="#65C900"
            fillOpacity="0.65"
          />
          <path
            d="M0 44H1440V34C1180 44 855 29 495 38C285 43 130 43 0 39V44Z"
            fill={fill}
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden leading-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block w-full h-7 sm:h-11 lg:h-14"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#073A9B" />
            <stop offset="55%" stopColor="#008CE5" />
            <stop offset="100%" stopColor="#00B9E8" />
          </linearGradient>
        </defs>
        <path
          d="M0 68H1440V16C1180 56 830 8 470 38C255 56 105 48 0 28V68Z"
          fill={`url(#${gradientId})`}
          fillOpacity="0.92"
        />
        <path
          d="M0 68H1440V32C1195 62 860 24 510 48C295 62 125 56 0 42V68Z"
          fill="#65C900"
          fillOpacity="0.95"
        />
        <path
          d="M0 68H1440V50C1210 68 880 44 530 60C315 68 140 66 0 58V68Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
