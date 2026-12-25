export function GrowthLogo({ size = 32, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="growthai-grad" x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="#0c101a" stroke="url(#growthai-grad)" strokeWidth="2.5" />
        {/* Clean upward growth chevron + AI spark */}
        <path
          d="M18 42L29 31L36 37L46 21"
          stroke="url(#growthai-grad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 21H46V31"
          stroke="url(#growthai-grad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="21" r="3" fill="#34d399" />
      </svg>
      {showText && (
        <span className="text-lg font-bold tracking-tight text-white">
          Growth<span className="text-sky-400">AI</span>
        </span>
      )}
    </span>
  )
}
