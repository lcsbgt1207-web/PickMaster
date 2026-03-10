export default function CrownLogo({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size * 0.7}
      viewBox="0 0 100 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Crown base */}
      <path
        d="M8 60 L8 38 L32 52 L50 8 L68 52 L92 38 L92 60 Z"
        fill="url(#crownGrad)"
        stroke="#C89B3C"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Crown base rectangle */}
      <rect x="8" y="58" width="84" height="8" rx="2" fill="url(#crownGrad)" />
      {/* Crown gems */}
      <circle cx="50" cy="8" r="5" fill="#F0E6D2" opacity="0.9" />
      <circle cx="8" cy="38" r="4" fill="#F0E6D2" opacity="0.9" />
      <circle cx="92" cy="38" r="4" fill="#F0E6D2" opacity="0.9" />
      {/* Inner highlights */}
      <path
        d="M18 57 L32 47 L50 18 L68 47 L82 57"
        stroke="#F0E6D2"
        strokeWidth="1"
        strokeOpacity="0.3"
        fill="none"
      />
      <defs>
        <linearGradient id="crownGrad" x1="8" y1="8" x2="92" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C89B3C" />
          <stop offset="50%" stopColor="#F0E6D2" />
          <stop offset="100%" stopColor="#785A28" />
        </linearGradient>
      </defs>
    </svg>
  )
}
