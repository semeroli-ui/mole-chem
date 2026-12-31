export default function Logo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ecff9a" />
          <stop offset="45%" stopColor="#b6f03c" />
          <stop offset="100%" stopColor="#2b8a38" />
        </linearGradient>
        <radialGradient id="logo-halo" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#b6f03c" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#b6f03c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="logo-flask-clip">
          <path d="M28.6 15 V20.3 L14.6 50.2 C12.8 54 15.1 57.4 18.8 57.4 H45.2 C48.9 57.4 51.2 54 49.4 50.2 L35.4 20.3 V15 Z" />
        </clipPath>
      </defs>
      <rect width="64" height="64" rx="14" fill="#050806" />
      <rect x="1" y="1" width="62" height="62" rx="13" fill="none" stroke="#1c2a1e" strokeWidth="1.5" />
      <circle cx="32" cy="38" r="27" fill="url(#logo-halo)" />

      {/* 四角刻度 */}
      <g stroke="#2c4430" strokeWidth="1" opacity="0.9">
        <line x1="5" y1="11" x2="9" y2="11" />
        <line x1="5" y1="15" x2="8" y2="15" />
        <line x1="55" y1="52" x2="59" y2="52" />
        <line x1="56" y1="48" x2="59" y2="48" />
      </g>

      {/* 锥形瓶 */}
      <path
        d="M26 8.5 H38 V11.8 H36.2 V20.4 L50.8 50.2 C53.2 55 50.3 59 45.6 59 H18.4 C13.7 59 10.8 55 13.2 50.2 L27.8 20.4 V11.8 H26 Z"
        fill="rgba(255,255,255,0.035)"
        stroke="#d9ffcf"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* 溶液 */}
      <g clipPath="url(#logo-flask-clip)">
        <rect x="8" y="35" width="48" height="30" fill="url(#logo-liquid)" />
        <path d="M8 35 Q16 32 24 35 T40 35 T56 35" fill="none" stroke="#f4ffc4" strokeWidth="1.4" opacity="0.85" />
        <g stroke="#0c1c08" strokeWidth="1" opacity="0.45">
          <line x1="42" y1="42" x2="46" y2="42" />
          <line x1="43.5" y1="46.5" x2="48.5" y2="46.5" />
          <line x1="40.5" y1="51" x2="47" y2="51" />
        </g>
        <circle cx="29" cy="46" r="2.6" fill="#f6ffe0" opacity="0.92" />
        <circle cx="37" cy="50.5" r="1.7" fill="#f6ffe0" opacity="0.85" />
        <circle cx="24.5" cy="51" r="1.4" fill="#f6ffe0" opacity="0.8" />
        <circle cx="33.5" cy="39.5" r="1.3" fill="#f6ffe0" opacity="0.9" />
        <circle cx="40" cy="40" r="1" fill="#f6ffe0" opacity="0.7" />
      </g>

      {/* 瓶身高光与瓶口 */}
      <path d="M22.5 48 L31.5 28" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.26" />
      <path d="M25 8.5 H39" stroke="#f0ffe8" strokeWidth="2.4" strokeLinecap="round" />

      {/* 荧光星点 */}
      <path d="M51 10 L52 13.2 L55.2 14.2 L52 15.2 L51 18.4 L50 15.2 L46.8 14.2 L50 13.2 Z" fill="#e9ff9a" opacity="0.95" />
      <circle cx="11.5" cy="17" r="1" fill="#b6f03c" opacity="0.9" />
      <circle cx="15" cy="11" r="0.7" fill="#b6f03c" opacity="0.6" />
    </svg>
  )
}
