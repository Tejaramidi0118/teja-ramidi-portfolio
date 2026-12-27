import type { SVGProps } from 'react';

interface TRMonogramProps extends SVGProps<SVGSVGElement> {
  size?: number;
  animated?: boolean;
}

export function TRMonogram({ size = 36, animated = false, className = '', ...props }: TRMonogramProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Runic hexagonal frame in royal gold */}
      <path
        d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
        stroke="#D4AF64"
        strokeOpacity="0.55"
        strokeWidth="1.25"
        className={animated ? 'transition-all duration-500' : undefined}
      />
      <path
        d="M32 9L51 20V44L32 55L13 44V20L32 9Z"
        stroke="#25432D"
        strokeWidth="1"
      />
      {/* T glyph in Loki green */}
      <path
        d="M18 22H35M26.5 22V44"
        stroke="#A3FF85"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* R glyph in crisp mint-white */}
      <path
        d="M35 22H41.5C44.8 22 47 24 47 27C47 30 44.8 32 41.5 32H35V44M41 32L46.5 44"
        stroke="#F2FFF3"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top & bottom gold/emerald nodes */}
      <circle cx="32" cy="4" r="2" fill="#A3FF85" />
      <circle cx="32" cy="60" r="1.75" fill="#D4AF64" />
    </svg>
  );
}
