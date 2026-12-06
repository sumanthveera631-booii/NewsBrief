import { useId } from 'react';

const SIZE_CLASSES = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-14 h-14'
};

export default function BrandLoader({ size = 'md', label = '', className = '' }) {
  const gradientId = useId();
  const iconSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full bg-[#D96B38]/25 blur-md nb-aura-pulse`}
        />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`relative ${iconSize}`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D96B38" />
              <stop offset="55%" stopColor="#F0A535" />
              <stop offset="100%" stopColor="#F5EFE6" />
            </linearGradient>
          </defs>

          {/* Subtle warm cream monogram track */}
          <path
            d="M17 50V14L47 50V14"
            stroke="#F5EFE6"
            strokeOpacity="0.18"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Editorial serif caps */}
          <path
            d="M12 14H22M12 50H22M42 14H52M42 50H52"
            stroke="#F5EFE6"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Animated terracotta-to-amber-to-cream N draw */}
          <path
            d="M17 50V14L47 50V14"
            stroke={`url(#${gradientId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="nb-draw-n"
          />
        </svg>
      </div>

      {label ? (
        <span className="text-xs text-[#8E8980] font-sans font-bold uppercase tracking-wider text-center">
          {label}
        </span>
      ) : null}
    </div>
  );
}
