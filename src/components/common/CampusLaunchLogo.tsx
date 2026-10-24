import React from 'react';

export interface CampusLaunchLogoProps {
  /**
   * 'full': Icon mark + "CampusLaunch" + tagline "Discover. Build. Launch."
   * 'compact': Icon mark + "CampusLaunch" without tagline
   * 'icon': Icon mark only
   */
  variant?: 'full' | 'compact' | 'icon';
  /**
   * 'light': Dark text on light background
   * 'dark': White text for dark/navy backgrounds
   */
  theme?: 'light' | 'dark';
  /**
   * Custom height in pixels (default 40 for full, 36 for compact, 36 for icon)
   */
  height?: number;
  className?: string;
  showTagline?: boolean;
}

export const CampusLaunchLogo: React.FC<CampusLaunchLogoProps> = ({
  variant = 'compact',
  theme = 'light',
  height = variant === 'full' ? 44 : 38,
  className = '',
  showTagline = variant === 'full',
}) => {
  const isDark = theme === 'dark';
  const idPrefix = isDark ? 'cldark_' : 'cllight_';

  // If icon-only variant
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 115 115"
        height={height}
        width={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="CampusLaunch Logo"
      >
        <defs>
          <linearGradient id={`${idPrefix}cap`} x1="15" y1="10" x2="85" y2="40" gradientUnits="userSpaceOnUse">
            {isDark ? (
              <>
                <stop offset="0%" stop-color="#38bdf8" />
                <stop offset="50%" stop-color="#2563eb" />
                <stop offset="100%" stop-color="#7c3aed" />
              </>
            ) : (
              <>
                <stop offset="0%" stop-color="#0a192f" />
                <stop offset="55%" stop-color="#0f2b5c" />
                <stop offset="100%" stop-color="#1d4ed8" />
              </>
            )}
          </linearGradient>

          <linearGradient id={`${idPrefix}band`} x1="25" y1="26" x2="75" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color={isDark ? '#1e1b4b' : '#071326'} />
            <stop offset="100%" stop-color={isDark ? '#312e81' : '#0f2142'} />
          </linearGradient>

          <linearGradient id={`${idPrefix}c`} x1="14" y1="34" x2="85" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color={isDark ? '#38bdf8' : '#00b4d8'} />
            <stop offset="25%" stop-color={isDark ? '#0284c7' : '#0077b6'} />
            <stop offset="50%" stop-color="#2563eb" />
            <stop offset="75%" stop-color="#6366f1" />
            <stop offset="100%" stop-color={isDark ? '#a855f7' : '#8b5cf6'} />
          </linearGradient>

          <linearGradient id={`${idPrefix}rLeft`} x1="42" y1="74" x2="92" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color={isDark ? '#7dd3fc' : '#38bdf8'} />
            <stop offset="50%" stop-color="#2563eb" />
            <stop offset="100%" stop-color="#1e40af" />
          </linearGradient>

          <linearGradient id={`${idPrefix}rRight`} x1="52" y1="84" x2="92" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#6366f1" />
            <stop offset="60%" stop-color={isDark ? '#a855f7' : '#7c3aed'} />
            <stop offset="100%" stop-color={isDark ? '#c084fc' : '#9333ea'} />
          </linearGradient>

          <linearGradient id={`${idPrefix}tassel`} x1="16" y1="26" x2="16" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color={isDark ? '#38bdf8' : '#0f2b5c'} />
            <stop offset="100%" stop-color={isDark ? '#0284c7' : '#071326'} />
          </linearGradient>
        </defs>

        <g transform="translate(6, 4)">
          <path d="M28 28 C34 40, 70 40, 78 26 C70 36, 34 36, 28 28 Z" fill={`url(#${idPrefix}band)`} />
          <polygon points="53,10 92,23 53,36 14,23" fill={`url(#${idPrefix}cap)`} />
          <polygon points="53,36 92,23 89,25 53,37" fill={isDark ? '#ffffff' : '#3b82f6'} opacity="0.6" />
          <polygon points="14,23 53,36 53,37 16,25" fill="#1e3a8a" opacity="0.8" />
          <ellipse cx="53" cy="23" rx="2.4" ry="1.4" fill={isDark ? '#ffffff' : '#071326'} />
          <path d="M53 23 C30 21, 18 25, 14 32 L14 46" stroke={`url(#${idPrefix}tassel)`} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="48" r="3" fill={isDark ? '#38bdf8' : '#071326'} />
          <path d="M11.5 49 L16.5 49 L17.5 56 L10.5 56 Z" fill={isDark ? '#38bdf8' : '#071326'} />
          <path
            d="M48 38 C29 38, 14 51, 14 70 C14 89, 29 103, 50 103 C70 103, 83 92, 86 80 C80 83, 71 88, 58 88 C39 88, 27 78, 27 69 C27 57, 35 50, 47 48 C54 47, 61 49, 65 52 L71 42 C64 39, 56 38, 48 38 Z"
            fill={`url(#${idPrefix}c)`}
          />
          <path d="M27 69 C27 82, 40 94, 58 94 C71 94, 80 87, 84 79 C76 85, 64 88, 54 87 C39 85, 29 77, 27 69 Z" fill="#6d28d9" opacity="0.75" />
          <polygon points="93,44 44,76 57,68" fill={`url(#${idPrefix}rLeft)`} />
          <polygon points="93,44 57,68 65,89" fill={`url(#${idPrefix}rRight)`} />
          <polygon points="44,76 57,68 52,74" fill="#1e3a8a" />
          <polygon points="57,68 65,89 59,78" fill="#4338ca" />
          <line x1="57" y1="68" x2="93" y2="44" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        </g>
      </svg>
    );
  }

  // Full / Compact Horizontal Logo with typography
  const aspectRatio = showTagline ? 480 / 110 : 470 / 84;
  const computedWidth = height * aspectRatio;

  return (
    <svg
      viewBox={showTagline ? '0 0 480 110' : '0 0 470 84'}
      height={height}
      width={computedWidth}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 overflow-visible ${className}`}
      aria-label="CampusLaunch Logo"
    >
      <defs>
        <linearGradient id={`${idPrefix}cap`} x1="15" y1="10" x2="85" y2="40" gradientUnits="userSpaceOnUse">
          {isDark ? (
            <>
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="50%" stop-color="#2563eb" />
              <stop offset="100%" stop-color="#7c3aed" />
            </>
          ) : (
            <>
              <stop offset="0%" stop-color="#0a192f" />
              <stop offset="55%" stop-color="#0f2b5c" />
              <stop offset="100%" stop-color="#1d4ed8" />
            </>
          )}
        </linearGradient>

        <linearGradient id={`${idPrefix}band`} x1="25" y1="26" x2="75" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color={isDark ? '#1e1b4b' : '#071326'} />
          <stop offset="100%" stop-color={isDark ? '#312e81' : '#0f2142'} />
        </linearGradient>

        <linearGradient id={`${idPrefix}c`} x1="14" y1="34" x2="85" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color={isDark ? '#38bdf8' : '#00b4d8'} />
          <stop offset="25%" stop-color={isDark ? '#0284c7' : '#0077b6'} />
          <stop offset="50%" stop-color="#2563eb" />
          <stop offset="75%" stop-color="#6366f1" />
          <stop offset="100%" stop-color={isDark ? '#a855f7' : '#8b5cf6'} />
        </linearGradient>

        <linearGradient id={`${idPrefix}rLeft`} x1="42" y1="74" x2="92" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color={isDark ? '#7dd3fc' : '#38bdf8'} />
          <stop offset="50%" stop-color="#2563eb" />
          <stop offset="100%" stop-color="#1e40af" />
        </linearGradient>

        <linearGradient id={`${idPrefix}rRight`} x1="52" y1="84" x2="92" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366f1" />
          <stop offset="60%" stop-color={isDark ? '#a855f7' : '#7c3aed'} />
          <stop offset="100%" stop-color={isDark ? '#c084fc' : '#9333ea'} />
        </linearGradient>

        <linearGradient id={`${idPrefix}tassel`} x1="16" y1="26" x2="16" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color={isDark ? '#38bdf8' : '#0f2b5c'} />
          <stop offset="100%" stop-color={isDark ? '#0284c7' : '#071326'} />
        </linearGradient>

        <linearGradient id={`${idPrefix}wordmark`} x1="280" y1="62" x2="430" y2="62" gradientUnits="userSpaceOnUse">
          {isDark ? (
            <>
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="50%" stop-color="#818cf8" />
              <stop offset="100%" stop-color="#c084fc" />
            </>
          ) : (
            <>
              <stop offset="0%" stop-color="#2563eb" />
              <stop offset="50%" stop-color="#6366f1" />
              <stop offset="100%" stop-color="#8b5cf6" />
            </>
          )}
        </linearGradient>
      </defs>

      {/* ICON MARK */}
      <g transform={showTagline ? 'translate(4, 2)' : 'translate(4, -10)'}>
        <path d="M28 28 C34 40, 70 40, 78 26 C70 36, 34 36, 28 28 Z" fill={`url(#${idPrefix}band)`} />
        <polygon points="53,10 92,23 53,36 14,23" fill={`url(#${idPrefix}cap)`} />
        <polygon points="53,36 92,23 89,25 53,37" fill={isDark ? '#ffffff' : '#3b82f6'} opacity="0.6" />
        <polygon points="14,23 53,36 53,37 16,25" fill="#1e3a8a" opacity="0.8" />
        <ellipse cx="53" cy="23" rx="2.4" ry="1.4" fill={isDark ? '#ffffff' : '#071326'} />
        <path d="M53 23 C30 21, 18 25, 14 32 L14 46" stroke={`url(#${idPrefix}tassel)`} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="14" cy="48" r="3" fill={isDark ? '#38bdf8' : '#071326'} />
        <path d="M11.5 49 L16.5 49 L17.5 56 L10.5 56 Z" fill={isDark ? '#38bdf8' : '#071326'} />
        <path
          d="M48 38 C29 38, 14 51, 14 70 C14 89, 29 103, 50 103 C70 103, 83 92, 86 80 C80 83, 71 88, 58 88 C39 88, 27 78, 27 69 C27 57, 35 50, 47 48 C54 47, 61 49, 65 52 L71 42 C64 39, 56 38, 48 38 Z"
          fill={`url(#${idPrefix}c)`}
        />
        <path d="M27 69 C27 82, 40 94, 58 94 C71 94, 80 87, 84 79 C76 85, 64 88, 54 87 C39 85, 29 77, 27 69 Z" fill="#6d28d9" opacity="0.75" />
        <polygon points="93,44 44,76 57,68" fill={`url(#${idPrefix}rLeft)`} />
        <polygon points="93,44 57,68 65,89" fill={`url(#${idPrefix}rRight)`} />
        <polygon points="44,76 57,68 52,74" fill="#1e3a8a" />
        <polygon points="57,68 65,89 59,78" fill="#4338ca" />
        <line x1="57" y1="68" x2="93" y2="44" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* TYPOGRAPHY */}
      <g transform={showTagline ? 'translate(0, 0)' : 'translate(0, -12)'}>
        {/* Campus */}
        <text
          x="114"
          y="66"
          fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          fontSize="44"
          fontWeight="900"
          letterSpacing="-0.03em"
          fill={isDark ? '#ffffff' : '#0f172a'}
        >
          Campus
        </text>

        {/* Launch */}
        <text
          x="286"
          y="66"
          fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          fontSize="44"
          fontWeight="900"
          letterSpacing="-0.03em"
          fill={`url(#${idPrefix}wordmark)`}
        >
          Launch
        </text>

        {/* Tagline */}
        {showTagline && (
          <text
            x="118"
            y="92"
            fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
            fontSize="13"
            fontWeight="600"
            letterSpacing="0.32em"
            fill={isDark ? '#94a3b8' : '#64748b'}
          >
            DISCOVER. BUILD. LAUNCH.
          </text>
        )}
      </g>
    </svg>
  );
};
