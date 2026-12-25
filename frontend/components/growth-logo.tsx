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
  const bgId = `gai-bg-${reactId.replace(/:/g, "")}`
  const strokeA = `gai-sa-${reactId.replace(/:/g, "")}`
  const strokeB = `gai-sb-${reactId.replace(/:/g, "")}`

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
          <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#1A0A3A" : "#2E1065"} />
            <stop offset="100%" stopColor={darkText ? "#090414" : "#120726"} />
          </linearGradient>
          <linearGradient id={strokeA} x1="12" y1="12" x2="54" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#F0ABFC" />
          </linearGradient>
          <linearGradient id={strokeB} x1="18" y1="46" x2="50" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        <rect width="64" height="64" rx="18" fill={`url(#${bgId})`} />

        {/* Dynamic rising geometric "G" ribbon arc */}
        <path
          d="M45 21.5C41.8 17.5 36.8 15 31.2 15C21.7 15 14 22.6 14 32C14 41.4 21.7 49 31.2 49C40.5 49 48 42.1 48.9 33H33"
          stroke={`url(#${strokeA})`}
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Ascending growth slash arrow through the opening */}
        <path
          d="M34 33L47 20"
          stroke={`url(#${strokeB})`}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="48.5" cy="18.5" r="4" fill="#FFFFFF" />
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
