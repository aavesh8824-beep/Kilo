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
  const gradId = `growth-swirl-${reactId.replace(/:/g, "")}`
  const strokeColor = darkText ? "#111827" : "#FFFFFF"

  return (
    <span className="inline-flex items-center gap-2 select-none">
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
          <linearGradient id={gradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#6D28D9" : "#FFFFFF"} />
            <stop offset="100%" stopColor={darkText ? "#A855F7" : "#E9D5FF"} />
          </linearGradient>
        </defs>
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d="M32 8C42 8 50 14 53 23C46 19 39 18 32 22V8Z"
            fill={`url(#${gradId})`}
            opacity={angle % 120 === 0 ? 1 : 0.72}
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="10.5" fill="none" stroke={strokeColor} strokeOpacity="0.18" strokeWidth="1.5" />
      </svg>
      {showText && (
        <span
          className={`text-[17px] font-bold tracking-tight ${
            darkText ? "text-[#111827]" : "text-white"
          }`}
        >
          GrowthAI
        </span>
      )}
    </span>
  )
}
