import React, { useId } from 'react';

export interface CampusLaunchLogoProps {
  /**
   * 'full': Icon mark + "CampusLaunch" + tagline
   * 'compact': Icon mark + "CampusLaunch" without tagline
   * 'icon': Icon mark only
   */
  variant?: 'full' | 'compact' | 'icon';
  /**
   * 'light': Dark wordmark text on light background
   * 'dark': White wordmark text for dark backgrounds
   */
  theme?: 'light' | 'dark';
  height?: number;
  className?: string;
  showTagline?: boolean;
}

/**
 * CampusLaunch emblem (2026 brand artwork, recreated as vector):
 * a violet→cyan ribbon "C" with a graduation cap, a rocket launching
 * from its opening, and an orbit swoosh. Wordmark: "Campus" in solid,
 * "Launch" in the violet→cyan brand gradient.
 */
function Emblem({ p }: { p: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}c`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="45%" stopColor="#2563EB" />
          <stop offset="80%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id={`${p}cap`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="55%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`${p}band`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id={`${p}rocket`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#C7D2FE" />
        </linearGradient>
        <linearGradient id={`${p}trail`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="55%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={`${p}orbit`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      {/* Orbit swoosh */}
      <ellipse
        cx="58"
        cy="68"
        rx="51"
        ry="16.5"
        transform="rotate(-22 58 68)"
        fill="none"
        stroke={`url(#${p}orbit)`}
        strokeWidth="2.6"
        opacity="0.9"
      />

      {/* Ribbon "C" (soft shadow pass, then gradient pass) */}
      <path
        d="M81 49 A30 30 0 1 0 81 87"
        fill="none"
        stroke="#4C1D95"
        strokeWidth="16.5"
        strokeLinecap="round"
        opacity="0.35"
        transform="translate(2.5 3.5)"
      />
      <path
        d="M81 47 A30 30 0 1 0 81 85"
        fill="none"
        stroke={`url(#${p}c)`}
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M81 47 A30 30 0 1 0 81 85"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.1"
        transform="translate(-3 -3.5)"
      />

      {/* Graduation cap */}
      <path d="M40 34 L40 47 C48 53 64 53 72 47 L72 34 C64 39.5 48 39.5 40 34 Z" fill={`url(#${p}band)`} />
      <polygon points="10,32 56,15 102,32 56,49" fill={`url(#${p}cap)`} />
      <polygon points="56,15 102,32 56,49" fill="#A78BFA" opacity="0.28" />
      <polygon points="10,32 56,49 56,15" fill="#2E1065" opacity="0.25" />
      <line x1="13" y1="33.5" x2="53" y2="47" stroke="#C4B5FD" strokeWidth="1.6" opacity="0.65" strokeLinecap="round" />
      {/* Tassel */}
      <path d="M17 34 C14.5 42 14.5 48 16.5 54" fill="none" stroke="#A78BFA" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16.5" cy="57" r="3.2" fill="#8B5CF6" />
      <path d="M12.8 59.5 L20.2 59.5 L18.6 67 L14.4 67 Z" fill="#7C3AED" />

      {/* Rocket launching from the C opening */}
      <g transform="translate(96 29) rotate(42) scale(0.92)">
        <path d="M-4.5 10 C-3 20.5 3 20.5 4.5 10 C2.5 14.5 -2.5 14.5 -4.5 10 Z" fill={`url(#${p}trail)`} />
        <path d="M-5 1 L-12.5 12 L-4 11 Z" fill="#8B5CF6" />
        <path d="M5 1 L12.5 12 L4 11 Z" fill="#7C3AED" />
        <path
          d="M0 -18 C6 -10 7.5 -2 6 8 L4 12 L-4 12 L-6 8 C-7.5 -2 -6 -10 0 -18 Z"
          fill={`url(#${p}rocket)`}
          stroke="#A5B4FC"
          strokeWidth="0.9"
        />
        <path d="M0 -18 C3.4 -13.5 5 -10 5.6 -5.5 L-5.6 -5.5 C-5 -10 -3.4 -13.5 0 -18 Z" fill="#7C3AED" />
        <circle cx="0" cy="-0.5" r="3.5" fill="#164E63" stroke="#E0E7FF" strokeWidth="1.5" />
        <circle cx="-1.1" cy="-1.8" r="1" fill="#A5F3FC" opacity="0.9" />
      </g>
    </>
  );
}

export const CampusLaunchLogo: React.FC<CampusLaunchLogoProps> = ({
  variant = 'compact',
  theme = 'light',
  height = variant === 'full' ? 46 : 38,
  className = '',
  showTagline = variant === 'full',
}) => {
  const isDark = theme === 'dark';
  const p = `cl${useId().replace(/[^a-zA-Z0-9]/g, '')}_`;

  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 120 120"
        height={height}
        width={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="CampusLaunch logo"
      >
        <Emblem p={p} />
      </svg>
    );
  }

  const viewW = showTagline ? 560 : 520;
  const viewH = showTagline ? 124 : 92;
  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      height={height}
      width={(height * viewW) / viewH}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 overflow-visible ${className}`}
      role="img"
      aria-label="CampusLaunch logo"
    >
      <defs>
        <linearGradient id={`${p}word`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <g transform={`translate(0 2) scale(${showTagline ? 0.95 : 0.72})`}>
        <Emblem p={p} />
      </g>
      <text
        x="124"
        y={showTagline ? 58 : 56}
        fontFamily="'Space Grotesk', system-ui, sans-serif"
        fontSize="44"
        fontWeight="700"
        letterSpacing="-1"
        fill={isDark ? '#FFFFFF' : '#0F172A'}
        textLength="172"
        lengthAdjust="spacingAndGlyphs"
      >
        Campus
      </text>
      <text
        x="302"
        y={showTagline ? 58 : 56}
        fontFamily="'Space Grotesk', system-ui, sans-serif"
        fontSize="44"
        fontWeight="700"
        letterSpacing="-1"
        fill={`url(#${p}word)`}
        textLength="152"
        lengthAdjust="spacingAndGlyphs"
      >
        Launch
      </text>
      {showTagline && (
        <text
          x="126"
          y="92"
          fontFamily="'Space Grotesk', system-ui, sans-serif"
          fontSize="12.5"
          fontWeight="500"
          letterSpacing="2.2"
          fill={isDark ? '#94A3B8' : '#64748B'}
          textLength="400"
          lengthAdjust="spacingAndGlyphs"
        >
          INTERNSHIPS &amp; PRACTICAL STUDENT PROJECTS
        </text>
      )}
    </svg>
  );
};
