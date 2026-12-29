interface BrandMarkProps {
  size?: number;
  animated?: boolean;
  idPrefix?: string;
  className?: string;
}

const GRID_LINES = [19.4, 27.8, 36.2, 44.6] as const;

export function BrandMark({
  size = 36,
  animated = false,
  idPrefix = 'brand-mark',
  className = '',
}: BrandMarkProps) {
  const clipId = `${idPrefix}-clip`;
  const gradForestId = `${idPrefix}-forest`;
  const gradEmeraldId = `${idPrefix}-emerald`;
  const gradMintId = `${idPrefix}-mint`;
  const gradPlateId = `${idPrefix}-plate`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="2" y="2" width="60" height="60" rx="15" />
        </clipPath>

        {/* Subtle ambient emerald wash on rounded emblem plate */}
        <linearGradient id={gradPlateId} x1="4" y1="60" x2="60" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#024C34" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.14" />
        </linearGradient>

        {/* Tier 1: Deep Forest */}
        <linearGradient id={gradForestId} x1="10" y1="53" x2="26" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#024C34" />
          <stop offset="100%" stopColor="#046A49" />
        </linearGradient>

        {/* Tier 2: Core Emerald */}
        <linearGradient id={gradEmeraldId} x1="21" y1="49" x2="40" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        {/* Tier 3: Luminous Mint */}
        <linearGradient id={gradMintId} x1="33" y1="44" x2="54" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="58%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Rounded-square plate */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="15"
          className="fill-[#FFFFFF] dark:fill-[#0B1713]"
        />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="15"
          fill={`url(#${gradPlateId})`}
        />

        {/* Base 5x5 calendar grid lines with subtle micro-offsets */}
        <g className={animated ? 'brand-grid-ignite' : ''}>
          <rect
            x="11"
            y="11"
            width="42"
            height="42"
            rx="6"
            stroke="#059669"
            strokeOpacity="0.22"
            strokeWidth="1"
          />

          {GRID_LINES.map((pos, idx) => (
            <line
              key={`v-${pos}`}
              x1={pos + (idx % 2 === 0 ? -0.25 : 0.25)}
              y1="11"
              x2={pos + (idx % 2 === 0 ? -0.25 : 0.25)}
              y2="53"
              stroke="#059669"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
          ))}

          {GRID_LINES.map((pos, idx) => (
            <line
              key={`h-${pos}`}
              x1="11"
              y1={pos + (idx % 2 === 0 ? 0.25 : -0.25)}
              x2="53"
              y2={pos + (idx % 2 === 0 ? 0.25 : -0.25)}
              stroke="#059669"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
          ))}

          {/* Subtle top-left calendar dots */}
          <rect x="13" y="13" width="4.4" height="4.4" rx="1.2" fill="#059669" fillOpacity="0.16" />
          <rect x="21.4" y="13" width="4.4" height="4.4" rx="1.2" fill="#059669" fillOpacity="0.11" />
          <rect x="13" y="21.4" width="4.4" height="4.4" rx="1.2" fill="#059669" fillOpacity="0.11" />
        </g>

        {/* Tier 1: Bottom-left stepped compound panel (Deep Forest #024C34) */}
        <g className={animated ? 'brand-ribbon-1' : ''}>
          <path
            d="M11 43.5 L26 32.5 L26 42.5 L11 53.5 Z"
            fill={`url(#${gradForestId})`}
            fillOpacity="0.93"
          />
          <path
            d="M11 43.5 L26 32.5 L26 35.2 L11 46.2 Z"
            fill="#10B981"
            fillOpacity="0.22"
          />
        </g>

        {/* Tier 2: Center overlapping ascending panel (Deep Emerald #059669) */}
        <g className={animated ? 'brand-ribbon-2' : ''}>
          <path
            d="M22.5 36.5 L39.5 22 L39.5 35.5 L22.5 50 Z"
            fill={`url(#${gradEmeraldId})`}
            fillOpacity="0.88"
          />
          <path
            d="M22.5 36.5 L39.5 22 L39.5 24.8 L22.5 39.3 Z"
            fill="#6EE7B7"
            fillOpacity="0.30"
          />
        </g>

        {/* Tier 3: Top-right soaring compound apex panel (Luminous Mint #10B981) */}
        <g className={animated ? 'brand-ribbon-3' : ''}>
          <path
            d="M34.5 29.5 L53 11 L53 29.5 L34.5 48 Z"
            fill={`url(#${gradMintId})`}
            fillOpacity="0.90"
          />
          <path
            d="M34.5 29.5 L53 11 L53 14.2 L34.5 32.7 Z"
            fill="#ECFDF5"
            fillOpacity="0.42"
          />
          {/* Subtle top-right compound apex triangle highlight */}
          <path
            d="M44.5 19.5 L53 11 L53 20.5 Z"
            fill="#FFFFFF"
            fillOpacity="0.18"
          />
        </g>
      </g>

      {/* Crisp hairline rounded frame */}
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="14.5"
        stroke="#059669"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
    </svg>
  );
}
