"use client"

import { useId } from "react"

export function GrowthLogo({
  size = 28,
  showText = true,
  darkText = false,
}: {
  size?: number
  showText?: boolean
  darkText?: boolean
}) {
  const reactId = useId()
  const gradA = `growth-star-a-${reactId.replace(/:/g, "")}`
  const gradB = `growth-star-b-${reactId.replace(/:/g, "")}`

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
          <linearGradient id={gradA} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#5B21B6" : "#FFFFFF"} />
            <stop offset="55%" stopColor={darkText ? "#9333EA" : "#E9D5FF"} />
            <stop offset="100%" stopColor={darkText ? "#E879F9" : "#F5D0FE"} />
          </linearGradient>
          <radialGradient id={gradB} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor={darkText ? "#A855F7" : "#F5D0FE"} />
            <stop offset="100%" stopColor={darkText ? "#6D28D9" : "#C084FC"} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Deep sleek rounded emblem on dark/light cleanly without outer blue ring */}
        <rect
          width="64"
          height="64"
          rx="18"
          fill={darkText ? "#120726" : "rgba(255,255,255,0.12)"}
        />

        {/* Radiant 6-point sculpted star-swirl petals */}
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <path
            key={angle}
            d="M32 10C37.5 18 41.5 24 41.5 30C37 26.5 34 25.5 32 25.5C30 25.5 27 26.5 22.5 30C22.5 24 26.5 18 32 10Z"
            fill={`url(#${gradA})`}
            opacity={i % 2 === 0 ? 1 : 0.78}
            transform={`rotate(${angle} 32 32)`}
          />
        ))}

        {/* Luminous pearl core star glow */}
        <circle cx="32" cy="32" r="9.5" fill={`url(#${gradB})`} opacity="0.95" />
        <path
          d="M32 24.5L34.1 29.9L39.5 32L34.1 34.1L32 39.5L29.9 34.1L24.5 32L29.9 29.9L32 24.5Z"
          fill="#FFFFFF"
        />
      </svg>
      {showText && (
        <span
          className={`text-[18px] font-bold tracking-tight ${
            darkText ? "text-[#120726]" : "text-white"
          }`}
        >
          GrowthAI
        </span>
      )}
    </span>
  )
}
