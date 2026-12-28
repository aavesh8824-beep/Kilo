"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

const SESSION_KEY = "growthai_logo_intro_seen_v1"

/**
 * Cinema-grade, 60fps GPU-composited realistic GrowthAI Twin-Wing Diamond Logo Intro.
 * Plays automatically once per tab session before revealing the full-size Hero Intro.
 * Keeps hero DOM mounted underneath so SEO, CLS & PageSpeed stay unaffected.
 */
export function LogoIntroSplash() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (reduced) return
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return
      window.sessionStorage.setItem(SESSION_KEY, "1")
    } catch {
      return
    }

    setVisible(true)
    const timer = window.setTimeout(() => {
      setVisible(false)
    }, 2550)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="growthai-logo-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#04020A] select-none"
          aria-label="GrowthAI Logo Animation"
          role="presentation"
        >
          {/* Volumetric studio radial spotlights (GPU-only) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 0.85, 0.7], scale: [0.7, 1.15, 1] }}
            transition={{ duration: 1.8, ease: "easeOut" }}
            className="pointer-events-none absolute h-[520px] w-[520px] sm:h-[680px] sm:w-[680px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(124,58,237,0.42) 0%, rgba(225,29,72,0.16) 42%, transparent 72%)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.55, 0.25], scale: [0.5, 1.25, 1.4] }}
            transition={{ duration: 1.7, delay: 0.65, ease: "easeOut" }}
            className="pointer-events-none absolute h-[320px] w-[320px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(254,240,138,0.42) 0%, rgba(192,132,252,0.18) 50%, transparent 75%)",
            }}
          />

          {/* Skip button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute top-5 right-5 z-20 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-purple-100 backdrop-blur-md hover:bg-white/20 transition"
          >
            Skip →
          </button>

          {/* Center 3D-feel realistic emblem assembly */}
          <div className="relative flex flex-col items-center justify-center">
            {/* Orbital precision rings */}
            <motion.div
              initial={{ opacity: 0, scale: 0.65, rotate: -40 }}
              animate={{ opacity: [0, 0.55, 0.3], scale: 1, rotate: 140 }}
              transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute h-[230px] w-[230px] sm:h-[280px] sm:w-[280px] rounded-full border border-purple-300/35"
              style={{
                boxShadow: "0 0 36px rgba(168,85,247,0.22), inset 0 0 24px rgba(192,132,252,0.1)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 1.35, rotate: 30 }}
              animate={{ opacity: [0, 0.45, 0.2], scale: 1, rotate: -130 }}
              transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute h-[285px] w-[285px] sm:h-[345px] sm:w-[345px] rounded-full border border-dashed border-amber-200/30"
            />

            {/* Impact shockwave ring when twin blades lock */}
            <motion.div
              initial={{ opacity: 0, scale: 0.45 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.45, 1.95] }}
              transition={{ duration: 0.85, delay: 0.82, ease: "easeOut" }}
              className="pointer-events-none absolute h-36 w-36 rounded-full border-2 border-white/75"
              style={{
                boxShadow: "0 0 40px rgba(254,240,138,0.6), inset 0 0 20px rgba(192,132,252,0.5)",
              }}
            />

            {/* Ultra-realistic metallic + glass GrowthAI Twin-Wing Diamond Emblem */}
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: [0.78, 1.04, 1], opacity: 1 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[36px] sm:rounded-[42px]"
              style={{
                boxShadow:
                  "0 36px 95px rgba(124,58,237,0.55), 0 0 60px rgba(225,29,72,0.24), 0 2px 0 rgba(255,255,255,0.22) inset",
              }}
            >
              <svg
                width="148"
                height="148"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="block h-[126px] w-[126px] sm:h-[152px] sm:w-[152px]"
              >
                <defs>
                  <linearGradient id="intro-bg" x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#26114E" />
                    <stop offset="52%" stopColor="#0E0521" />
                    <stop offset="100%" stopColor="#04020A" />
                  </linearGradient>
                  <radialGradient id="intro-inner-glow" cx="50%" cy="46%" r="52%">
                    <stop offset="0%" stopColor="#C084FC" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#6D28D9" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#04020A" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="intro-left" x1="12" y1="52" x2="34" y2="10" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4C1D95" />
                    <stop offset="42%" stopColor="#7C3AED" />
                    <stop offset="78%" stopColor="#D8B4FE" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                  <linearGradient id="intro-left-facet" x1="18" y1="48" x2="32" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                    <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  </linearGradient>
                  <linearGradient id="intro-right" x1="52" y1="52" x2="30" y2="10" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9F1239" />
                    <stop offset="42%" stopColor="#E11D48" />
                    <stop offset="76%" stopColor="#F9A8D4" />
                    <stop offset="100%" stopColor="#FEF08A" />
                  </linearGradient>
                  <linearGradient id="intro-right-facet" x1="46" y1="48" x2="32" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.08" />
                    <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0.72" />
                  </linearGradient>
                  <linearGradient id="intro-core" x1="32" y1="24" x2="32" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#F5F3FF" />
                    <stop offset="100%" stopColor="#C084FC" />
                  </linearGradient>
                  <linearGradient id="intro-rim" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                    <stop offset="40%" stopColor="#C084FC" stopOpacity="0.25" />
                    <stop offset="72%" stopColor="#FDE047" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.45" />
                  </linearGradient>
                </defs>

                {/* Sculpted titanium squircle housing */}
                <rect width="64" height="64" rx="17" fill="url(#intro-bg)" />
                <rect width="64" height="64" rx="17" fill="url(#intro-inner-glow)" />
                <rect
                  x="1"
                  y="1"
                  width="62"
                  height="62"
                  rx="16"
                  stroke="url(#intro-rim)"
                  strokeWidth="1.25"
                />

                {/* Left swept crystal blade flying in from bottom-left */}
                <motion.g
                  initial={{ x: -16, y: 12, opacity: 0 }}
                  animate={{ x: 0, y: 0, opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <path
                    d="M32 10C21.5 18 14 30.5 14 44.5C14 48.2 15 50.8 16.5 52C20.5 46.8 25.5 39.2 32 35.5C27 31 24.5 23.5 32 10Z"
                    fill="url(#intro-left)"
                  />
                  <path
                    d="M32 10C24 17.5 18 28.5 17 42.5C21.2 37.2 26 32.8 30.2 30.2C26.5 25.2 26.2 18.8 32 10Z"
                    fill="url(#intro-left-facet)"
                  />
                </motion.g>

                {/* Right swept mirror crystal blade flying in from bottom-right */}
                <motion.g
                  initial={{ x: 16, y: 12, opacity: 0 }}
                  animate={{ x: 0, y: 0, opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <path
                    d="M32 10C42.5 18 50 30.5 50 44.5C50 48.2 49 50.8 47.5 52C43.5 46.8 38.5 39.2 32 35.5C37 31 39.5 23.5 32 10Z"
                    fill="url(#intro-right)"
                  />
                  <path
                    d="M32 10C40 17.5 46 28.5 47 42.5C42.8 37.2 38 32.8 33.8 30.2C37.5 25.2 37.8 18.8 32 10Z"
                    fill="url(#intro-right-facet)"
                  />
                </motion.g>

                {/* Luminous floating diamond prism core snapping into focus */}
                <motion.path
                  initial={{ opacity: 0, scale: 0.25 }}
                  animate={{ opacity: 1, scale: [0.25, 1.22, 1] }}
                  transition={{ duration: 0.58, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "32px 33px" }}
                  d="M32 25L37.5 33L32 41L26.5 33L32 25Z"
                  fill="url(#intro-core)"
                />
                {/* Crisp diamond top glint */}
                <motion.path
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.85] }}
                  transition={{ duration: 0.45, delay: 0.95 }}
                  d="M32 25L35 33L32 33L32 25Z"
                  fill="#FFFFFF"
                />
              </svg>

              {/* Diagonal metallic glass specular light-flare sweep */}
              <motion.div
                initial={{ x: "-130%", skewX: -24 }}
                animate={{ x: "230%", skewX: -24 }}
                transition={{ duration: 0.95, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-[55%]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.48) 50%, rgba(254,240,138,0.28) 65%, transparent 100%)",
                }}
              />
            </motion.div>

            {/* Luxury brand wordmark reveal */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 text-center"
            >
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                Growth
                <span className="bg-gradient-to-r from-[#D8B4FE] via-[#FFFFFF] to-[#FDE047] bg-clip-text text-transparent">
                  AI
                </span>
              </div>
              <motion.p
                initial={{ opacity: 0, letterSpacing: "0.42em" }}
                animate={{ opacity: 0.85, letterSpacing: "0.28em" }}
                transition={{ duration: 0.65, delay: 1.25, ease: "easeOut" }}
                className="mt-2 text-[10px] sm:text-[11px] font-semibold uppercase text-purple-200"
              >
                Autonomous AI Workforce
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
