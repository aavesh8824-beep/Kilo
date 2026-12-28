"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

const SESSION_KEY = "growthai_logo_intro_seen_v2"
const INTRO_DURATION_MS = 6200

const STORY_BEATS = [
  { text: "20 Autonomous AI Agents", sub: "Sales · Support · Outreach · Analytics" },
  { text: "Voice · Gmail · WhatsApp · CRM", sub: "Built Into One Live Workspace" },
  { text: "1 Prompt Launches Your Team", sub: "Starting at $79/mo USD" },
]

/**
 * Hyper-cinematic 6.2s 60fps GPU GrowthAI Twin-Wing Diamond Logo Intro.
 * Designed to look unforgettable both on first visit AND in marketing Reels/Shorts.
 * - Normal visitors: plays once per tab session (with Skip ->).
 * - Video recording replay: visit https://growthai.pages.dev/?intro=1 anytime!
 * - Keeps hero DOM mounted underneath so SEO, CLS & PageSpeed stay clean.
 */
export function LogoIntroSplash() {
  const [visible, setVisible] = useState(false)
  const [beatIndex, setBeatIndex] = useState(-1)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const forceReplay = new URLSearchParams(window.location.search).get("intro") === "1"
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (reduced && !forceReplay) return
      if (!forceReplay && window.sessionStorage.getItem(SESSION_KEY) === "1") return
      window.sessionStorage.setItem(SESSION_KEY, "1")
    } catch {
      return
    }

    setVisible(true)
    setBeatIndex(-1)

    const t1 = window.setTimeout(() => setBeatIndex(0), 2350)
    const t2 = window.setTimeout(() => setBeatIndex(1), 3550)
    const t3 = window.setTimeout(() => setBeatIndex(2), 4750)
    const tEnd = window.setTimeout(() => setVisible(false), INTRO_DURATION_MS)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(tEnd)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="growthai-logo-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.07 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#030108] select-none"
          aria-label="GrowthAI Hyper Logo Animation"
          role="presentation"
        >
          {/* Deep volumetric radial spotlights */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{
              opacity: [0, 0.9, 0.72, 0.95, 0.78],
              scale: [0.6, 1.15, 1.05, 1.25, 1.12],
            }}
            transition={{ duration: 5.8, ease: "easeInOut" }}
            className="pointer-events-none absolute h-[580px] w-[580px] sm:h-[780px] sm:w-[780px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(124,58,237,0.48) 0%, rgba(225,29,72,0.22) 38%, rgba(76,29,149,0.08) 62%, transparent 76%)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: [0, 0.65, 0.35, 0.6, 0.25],
              scale: [0.4, 1.35, 1.15, 1.48, 1.55],
            }}
            transition={{ duration: 5.4, delay: 0.7, ease: "easeInOut" }}
            className="pointer-events-none absolute h-[360px] w-[360px] sm:h-[460px] sm:w-[460px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(254,240,138,0.44) 0%, rgba(232,121,249,0.22) 48%, transparent 74%)",
            }}
          />

          {/* Subtle rising hyper-speed light streaks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { left: "14%", delay: 0.2, h: "120px" },
              { left: "27%", delay: 0.9, h: "160px" },
              { left: "73%", delay: 0.5, h: "150px" },
              { left: "86%", delay: 1.2, h: "130px" },
              { left: "50%", delay: 0.1, h: "200px" },
            ].map((beam, i) => (
              <motion.span
                key={i}
                initial={{ y: "110vh", opacity: 0 }}
                animate={{ y: "-35vh", opacity: [0, 0.45, 0] }}
                transition={{ duration: 2.3, delay: beam.delay, repeat: 1, ease: "easeInOut" }}
                className="absolute w-[1.5px] rounded-full bg-gradient-to-t from-transparent via-purple-300/70 to-amber-200/80"
                style={{ left: beam.left, height: beam.h }}
              />
            ))}
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute top-5 right-5 z-20 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-purple-100 backdrop-blur-md hover:bg-white/20 transition"
          >
            Skip →
          </button>

          {/* Subtle brand stamp top-left */}
          <div className="absolute top-5 left-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-purple-200/85 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            Official Showcase
          </div>

          {/* Centerpiece Hyper Emblem Assembly */}
          <div className="relative flex flex-col items-center justify-center px-6">
            {/* Triple concentric hyper orbital rings */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotate: -60 }}
              animate={{ opacity: [0, 0.65, 0.42], scale: 1, rotate: 240 }}
              transition={{ duration: 5.8, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute -top-9 sm:-top-11 h-[240px] w-[240px] sm:h-[300px] sm:w-[300px] rounded-full border border-purple-300/40"
              style={{
                boxShadow: "0 0 44px rgba(168,85,247,0.28), inset 0 0 28px rgba(192,132,252,0.14)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 1.45, rotate: 45 }}
              animate={{ opacity: [0, 0.5, 0.28], scale: 1, rotate: -210 }}
              transition={{ duration: 5.6, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute -top-16 sm:-top-20 h-[300px] w-[300px] sm:h-[375px] sm:w-[375px] rounded-full border border-dashed border-amber-200/35"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.7, rotate: 0 }}
              animate={{ opacity: [0, 0.35, 0.18], scale: [0.7, 1.08, 1], rotate: 360 }}
              transition={{ duration: 6.0, ease: "linear" }}
              className="pointer-events-none absolute -top-24 sm:-top-28 h-[360px] w-[360px] sm:h-[445px] sm:w-[445px] rounded-full border border-rose-400/20"
            />

            {/* Dual shockwave rings when crystal wings lock + during flare */}
            <motion.div
              initial={{ opacity: 0, scale: 0.45 }}
              animate={{ opacity: [0, 0.95, 0], scale: [0.45, 2.35] }}
              transition={{ duration: 1.15, delay: 1.1, ease: "easeOut" }}
              className="pointer-events-none absolute top-4 h-36 w-36 rounded-full border-2 border-white/80"
              style={{
                boxShadow: "0 0 46px rgba(254,240,138,0.65), inset 0 0 24px rgba(192,132,252,0.55)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 0.75, 0], scale: [0.5, 2.6] }}
              transition={{ duration: 1.2, delay: 2.35, ease: "easeOut" }}
              className="pointer-events-none absolute top-4 h-36 w-36 rounded-full border border-amber-200/75"
            />

            {/* Hyper-detailed metallic glass GrowthAI Twin-Wing Diamond Emblem */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0, rotate: -6 }}
              animate={{
                scale: [0.7, 1.06, 1, 1.03, 1],
                opacity: 1,
                rotate: [ -6, 0, 0, 0, 0 ],
                y: [0, 0, -5, 0, -3],
              }}
              transition={{ duration: 4.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[40px] sm:rounded-[46px]"
              style={{
                boxShadow:
                  "0 40px 120px rgba(124,58,237,0.62), 0 0 75px rgba(225,29,72,0.32), 0 0 32px rgba(254,240,138,0.22), 0 2px 0 rgba(255,255,255,0.26) inset",
              }}
            >
              <svg
                width="168"
                height="168"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="block h-[142px] w-[142px] sm:h-[172px] sm:w-[172px]"
              >
                <defs>
                  <linearGradient id="hyper-bg" x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#2C125C" />
                    <stop offset="50%" stopColor="#0E0522" />
                    <stop offset="100%" stopColor="#030108" />
                  </linearGradient>
                  <radialGradient id="hyper-inner-glow" cx="50%" cy="46%" r="54%">
                    <stop offset="0%" stopColor="#D8B4FE" stopOpacity="0.52" />
                    <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#030108" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="hyper-left" x1="12" y1="52" x2="34" y2="10" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4C1D95" />
                    <stop offset="40%" stopColor="#7C3AED" />
                    <stop offset="76%" stopColor="#D8B4FE" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                  <linearGradient id="hyper-left-facet" x1="18" y1="48" x2="32" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
                    <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
                  </linearGradient>
                  <linearGradient id="hyper-right" x1="52" y1="52" x2="30" y2="10" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9F1239" />
                    <stop offset="40%" stopColor="#E11D48" />
                    <stop offset="74%" stopColor="#F9A8D4" />
                    <stop offset="100%" stopColor="#FEF08A" />
                  </linearGradient>
                  <linearGradient id="hyper-right-facet" x1="46" y1="48" x2="32" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.1" />
                    <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="hyper-core" x1="32" y1="24" x2="32" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#F5F3FF" />
                    <stop offset="100%" stopColor="#C084FC" />
                  </linearGradient>
                  <linearGradient id="hyper-rim" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
                    <stop offset="35%" stopColor="#C084FC" stopOpacity="0.32" />
                    <stop offset="68%" stopColor="#FDE047" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.6" />
                  </linearGradient>
                </defs>

                {/* Sculpted titanium squircle housing */}
                <rect width="64" height="64" rx="17" fill="url(#hyper-bg)" />
                <rect width="64" height="64" rx="17" fill="url(#hyper-inner-glow)" />
                <rect
                  x="1"
                  y="1"
                  width="62"
                  height="62"
                  rx="16"
                  stroke="url(#hyper-rim)"
                  strokeWidth="1.35"
                />

                {/* Left swept crystal blade flying in dramatically */}
                <motion.g
                  initial={{ x: -22, y: 16, opacity: 0, rotate: -14 }}
                  animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.95, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "32px 35px" }}
                >
                  <path
                    d="M32 10C21.5 18 14 30.5 14 44.5C14 48.2 15 50.8 16.5 52C20.5 46.8 25.5 39.2 32 35.5C27 31 24.5 23.5 32 10Z"
                    fill="url(#hyper-left)"
                  />
                  <path
                    d="M32 10C24 17.5 18 28.5 17 42.5C21.2 37.2 26 32.8 30.2 30.2C26.5 25.2 26.2 18.8 32 10Z"
                    fill="url(#hyper-left-facet)"
                  />
                </motion.g>

                {/* Right swept mirror crystal blade flying in dramatically */}
                <motion.g
                  initial={{ x: 22, y: 16, opacity: 0, rotate: 14 }}
                  animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.95, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "32px 35px" }}
                >
                  <path
                    d="M32 10C42.5 18 50 30.5 50 44.5C50 48.2 49 50.8 47.5 52C43.5 46.8 38.5 39.2 32 35.5C37 31 39.5 23.5 32 10Z"
                    fill="url(#hyper-right)"
                  />
                  <path
                    d="M32 10C40 17.5 46 28.5 47 42.5C42.8 37.2 38 32.8 33.8 30.2C37.5 25.2 37.8 18.8 32 10Z"
                    fill="url(#hyper-right-facet)"
                  />
                </motion.g>

                {/* Luminous floating diamond prism core snapping & pulsing */}
                <motion.path
                  initial={{ opacity: 0, scale: 0.15 }}
                  animate={{ opacity: 1, scale: [0.15, 1.32, 0.96, 1.12, 1] }}
                  transition={{ duration: 1.4, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "32px 33px" }}
                  d="M32 25L37.5 33L32 41L26.5 33L32 25Z"
                  fill="url(#hyper-core)"
                />
                <motion.path
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.7, 1] }}
                  transition={{ duration: 1.2, delay: 1.35 }}
                  d="M32 25L35 33L32 33L32 25Z"
                  fill="#FFFFFF"
                />
              </svg>

              {/* Double diagonal metallic glass specular light-flare sweeps */}
              <motion.div
                initial={{ x: "-140%", skewX: -24 }}
                animate={{ x: "250%", skewX: -24 }}
                transition={{ duration: 1.05, delay: 1.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-[55%]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.52) 50%, rgba(254,240,138,0.34) 65%, transparent 100%)",
                }}
              />
              <motion.div
                initial={{ x: "-140%", skewX: -24 }}
                animate={{ x: "250%", skewX: -24 }}
                transition={{ duration: 1.05, delay: 3.65, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-[42%]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(216,180,254,0.48) 50%, rgba(255,255,255,0.42) 64%, transparent 100%)",
                }}
              />
            </motion.div>

            {/* Luxury brand wordmark reveal */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 text-center"
            >
              <div className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
                Growth
                <span className="bg-gradient-to-r from-[#D8B4FE] via-[#FFFFFF] to-[#FDE047] bg-clip-text text-transparent">
                  AI
                </span>
              </div>
              <motion.p
                initial={{ opacity: 0, letterSpacing: "0.45em" }}
                animate={{ opacity: 0.9, letterSpacing: "0.28em" }}
                transition={{ duration: 0.7, delay: 1.55, ease: "easeOut" }}
                className="mt-2 text-[10px] sm:text-xs font-semibold uppercase text-purple-200"
              >
                Autonomous AI Workforce
              </motion.p>
            </motion.div>

            {/* Dynamic story beats (explains EXACTLY what GrowthAI is during the video intro!) */}
            <div className="mt-6 h-14 flex items-center justify-center text-center">
              <AnimatePresence mode="wait">
                {beatIndex >= 0 && (
                  <motion.div
                    key={beatIndex}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.97 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-1"
                  >
                    <div className="inline-flex items-center gap-2 rounded-full border border-purple-300/35 bg-white/10 backdrop-blur-md px-5 py-1.5 text-sm sm:text-base font-bold text-white shadow-[0_10px_30px_rgba(124,58,237,0.3)]">
                      <span className="h-2 w-2 rounded-full bg-amber-300 shrink-0" />
                      <span>{STORY_BEATS[beatIndex].text}</span>
                    </div>
                    <p className="text-[11px] sm:text-xs font-medium text-purple-200/85">
                      {STORY_BEATS[beatIndex].sub}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Sleek cinema progress bar along bottom edge */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: INTRO_DURATION_MS / 1000, ease: "linear" }}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full bg-gradient-to-r from-[#7C3AED] via-[#E879F9] to-[#FDE047]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
