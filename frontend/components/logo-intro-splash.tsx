"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

const SESSION_KEY = "growthai_logo_intro_seen_v4"
const INTRO_DURATION_MS = 8200

const COMPARE_BEATS = [
  {
    otherLabel: "Other AI Companies",
    otherText: "Only 1 Basic Chatbot",
    headline: "20 AI Agents",
    accent: "Working Together",
  },
  {
    otherLabel: "Traditional Agencies",
    otherText: "$3,000+ / mo · 5 Paid Apps",
    headline: "1 Workspace",
    accent: "Starting at $79 / mo",
  },
  {
    otherLabel: "Manual Busywork",
    otherText: "Missed Leads & Slow Replies",
    headline: "Voice · Gmail",
    accent: "WhatsApp · CRM Live",
  },
  {
    otherLabel: "Complex Setup",
    otherText: "Weeks of Code & Tools",
    headline: "1 Single Prompt",
    accent: "Launches Your AI Team",
  },
]

/**
 * Cinema-grade 8.2s 60fps GPU RevPilot Apex Delta Logo Intro (Zero Purple!):
 * - Multi-tone luxury backdrop: Midnight Carbon-Navy + Electric Sapphire-Cyan + Rich Emerald + Gold sparks.
 * - Act 1 (0–1.95s): The BRAND-NEW solid Apex Delta logo starts shattered into 6 razor-sharp
 *   flying crystal shards and slams together magnetically with dual energy shockwaves & specular flare.
 * - Act 2 (2.05–8.1s): Ultra-clean top stage with ONE luminous glass showcase box animating
 *   GIANT kinetic comparison captions (Other Companies vs. RevPilot).
 * - Video replay URL: https://revpilothq.pages.dev/?intro=1
 */
export function LogoIntroSplash() {
  const [visible, setVisible] = useState(false)
  const [beatIndex, setBeatIndex] = useState(-1)
  const [showBox, setShowBox] = useState(false)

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
    setShowBox(false)

    const tBox = window.setTimeout(() => {
      setShowBox(true)
      setBeatIndex(0)
    }, 2100)
    const t2 = window.setTimeout(() => setBeatIndex(1), 3600)
    const t3 = window.setTimeout(() => setBeatIndex(2), 5100)
    const t4 = window.setTimeout(() => setBeatIndex(3), 6550)
    const tEnd = window.setTimeout(() => setVisible(false), INTRO_DURATION_MS)

    return () => {
      window.clearTimeout(tBox)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
      window.clearTimeout(tEnd)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="growthai-apex-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none px-4"
          style={{
            background:
              "linear-gradient(135deg, #071E36 0%, #030A16 48%, #042220 100%)",
          }}
          aria-label="RevPilot Apex Logo Animation"
          role="presentation"
        >
          {/* Multi-tone dynamic moving aurora spotlights (Cyan + Emerald + Warm Gold) */}
          <motion.div
            initial={{ opacity: 0, x: -90, scale: 0.7 }}
            animate={{
              opacity: [0, 0.9, 0.65, 0.85, 0.7],
              x: [-90, 40, -20, 60, 0],
              scale: [0.7, 1.2, 1.05, 1.28, 1.15],
            }}
            transition={{ duration: 7.8, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-24 -left-24 h-[560px] w-[560px] sm:h-[780px] sm:w-[780px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(14,165,233,0.42) 0%, rgba(29,78,216,0.18) 42%, transparent 72%)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, x: 90, scale: 0.7 }}
            animate={{
              opacity: [0, 0.85, 0.6, 0.88, 0.68],
              x: [90, -30, 30, -45, 0],
              scale: [0.7, 1.18, 1.08, 1.25, 1.12],
            }}
            transition={{ duration: 7.8, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-28 -right-24 h-[560px] w-[560px] sm:h-[780px] sm:w-[780px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(16,185,129,0.38) 0%, rgba(6,95,70,0.18) 44%, transparent 72%)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.45 }}
            animate={{
              opacity: [0, 0.55, 0.25, 0.5, 0.2],
              scale: [0.45, 1.35, 1.1, 1.45, 1.25],
            }}
            transition={{ duration: 7.2, delay: 0.8, ease: "easeInOut" }}
            className="pointer-events-none absolute h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(251,191,36,0.3) 0%, rgba(56,189,248,0.12) 48%, transparent 74%)",
            }}
          />

          {/* High-velocity vertical energy streaks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { left: "10%", delay: 0.1, h: "145px", c: "via-sky-300/80 to-white/90" },
              { left: "24%", delay: 0.65, h: "180px", c: "via-emerald-300/80 to-amber-200/85" },
              { left: "50%", delay: 0.2, h: "220px", c: "via-cyan-200/85 to-amber-200/90" },
              { left: "76%", delay: 0.42, h: "170px", c: "via-emerald-300/80 to-cyan-100/90" },
              { left: "90%", delay: 0.95, h: "150px", c: "via-sky-300/80 to-emerald-200/85" },
            ].map((beam, i) => (
              <motion.span
                key={i}
                initial={{ y: "110vh", opacity: 0 }}
                animate={{ y: "-35vh", opacity: [0, 0.55, 0] }}
                transition={{ duration: 2.3, delay: beam.delay, repeat: 2, ease: "easeInOut" }}
                className={`absolute w-[2px] rounded-full bg-gradient-to-t from-transparent ${beam.c}`}
                style={{ left: beam.left, height: beam.h }}
              />
            ))}
          </div>

          {/* Minimal Skip button only (top area completely clean!) */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute top-5 right-5 z-20 rounded-full border border-cyan-200/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-sky-50 backdrop-blur-md hover:bg-white/20 transition"
          >
            Skip →
          </button>

          {/* Main Stage */}
          <div className="relative flex w-full max-w-4xl flex-col items-center justify-center">
            {/* Act 1: Brand-New Apex Delta Logo — Shattered 6 Shards -> Magnetic Slam -> Crisp HD Emblem */}
            <motion.div
              animate={showBox ? { scale: 0.72, y: -12 } : { scale: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center"
            >
              {/* Dual powerful energy shockwave rings on impact */}
              <motion.div
                initial={{ opacity: 0, scale: 0.35 }}
                animate={{ opacity: [0, 0.95, 0], scale: [0.35, 3.0] }}
                transition={{ duration: 1.0, delay: 1.0, ease: "easeOut" }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full border-2 border-cyan-200/90"
                style={{
                  boxShadow: "0 0 58px rgba(56,189,248,0.75), inset 0 0 28px rgba(16,185,129,0.65)",
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.45 }}
                animate={{ opacity: [0, 0.85, 0], scale: [0.45, 3.35] }}
                transition={{ duration: 1.15, delay: 1.14, ease: "easeOut" }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full border border-amber-200/80"
              />

              {/* Rotating dual precision gyro rings behind emblem */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -60 }}
                animate={{ opacity: [0, 0.65, 0.4], scale: 1, rotate: 240 }}
                transition={{ duration: 7.8, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[220px] w-[220px] sm:h-[268px] sm:w-[268px] rounded-full border border-sky-300/40"
              />
              <motion.div
                initial={{ opacity: 0, scale: 1.4, rotate: 30 }}
                animate={{ opacity: [0, 0.45, 0.25], scale: 1, rotate: -190 }}
                transition={{ duration: 7.8, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[265px] w-[265px] sm:h-[322px] sm:w-[322px] rounded-full border border-dashed border-emerald-300/35"
              />

              {/* Impact burst spark rays (pure GPU scale/opacity!) */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                <motion.span
                  key={deg}
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: [0, 0.9, 0], scaleX: [0, 1.8, 0] }}
                  transition={{ duration: 0.58, delay: 1.0 + idx * 0.015, ease: "easeOut" }}
                  className="pointer-events-none absolute top-1/2 left-1/2 h-[2px] w-24 origin-left rounded-full bg-gradient-to-r from-amber-200 via-cyan-200 to-transparent"
                  style={{ transform: `rotate(${deg}deg)` }}
                />
              ))}

              {/* Brand-New Apex Delta Housing */}
              <motion.div
                initial={{ scale: 0.92 }}
                animate={{ scale: [0.92, 1.11, 0.98, 1.02, 1] }}
                transition={{ duration: 1.65, delay: 0.92, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-[146px] w-[146px] sm:h-[180px] sm:w-[180px] overflow-visible rounded-[36px] sm:rounded-[42px]"
              >
                {/* Brand-new sapphire-emerald glass backing frame fades in as shards lock */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0 rounded-[36px] sm:rounded-[42px] bg-[#061426]"
                  style={{
                    boxShadow:
                      "0 36px 115px rgba(14,165,233,0.52), 0 0 70px rgba(16,185,129,0.34), 0 2px 0 rgba(255,255,255,0.28) inset",
                  }}
                />

                {/* 6 Razor-Sharp Shards of the BRAND-NEW Apex Delta Logo (ZERO old purple logo!) */}
                <svg
                  width="180"
                  height="180"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="relative z-10 h-full w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="nx-left" x1="18" y1="78" x2="50" y2="15" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#1D4ED8" />
                      <stop offset="48%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#E0F2FE" />
                    </linearGradient>
                    <linearGradient id="nx-right" x1="82" y1="78" x2="50" y2="15" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#047857" />
                      <stop offset="48%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#ECFDF5" />
                    </linearGradient>
                    <linearGradient id="nx-gold" x1="61" y1="75" x2="50" y2="49" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#B45309" />
                      <stop offset="52%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#FEF9C3" />
                    </linearGradient>
                  </defs>

                  {/* Shard 1: Left Upper Ridge (slams from far top-left) */}
                  <motion.path
                    initial={{ x: -78, y: -56, rotate: -46, scale: 0.7, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "38px 34px" }}
                    d="M50 15L34 47L42 47L50 30V15Z"
                    fill="#E0F2FE"
                  />

                  {/* Shard 2: Left Main Cobalt-Cyan Blade (slams from bottom-left) */}
                  <motion.path
                    initial={{ x: -88, y: 54, rotate: 38, scale: 0.68, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "30px 60px" }}
                    d="M50 15L18.5 78H34.2L50 44V15Z"
                    fill="url(#nx-left)"
                  />

                  {/* Shard 3: Right Upper Ridge (slams from far top-right) */}
                  <motion.path
                    initial={{ x: 78, y: -56, rotate: 46, scale: 0.7, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "62px 34px" }}
                    d="M50 15L66 47L58 47L50 30V15Z"
                    fill="#ECFDF5"
                  />

                  {/* Shard 4: Right Main Emerald-Mint Blade (slams from bottom-right) */}
                  <motion.path
                    initial={{ x: 88, y: 54, rotate: -38, scale: 0.68, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "70px 60px" }}
                    d="M50 15L81.5 78H65.8L50 44V15Z"
                    fill="url(#nx-right)"
                  />

                  {/* Shard 5: Inner Platinum Chevron Half (launches up from below-left) */}
                  <motion.path
                    initial={{ x: -36, y: 68, rotate: -32, scale: 0.45, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.68, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "44px 62px" }}
                    d="M50 49.5L38.8 75.5L50 68.5V49.5Z"
                    fill="#FFFFFF"
                  />

                  {/* Shard 6: Inner Liquid Gold Chevron Half (launches up from below-right) */}
                  <motion.path
                    initial={{ x: 36, y: 68, rotate: 32, scale: 0.45, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.68, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "56px 62px" }}
                    d="M50 49.5L61.2 75.5L50 68.5V49.5Z"
                    fill="url(#nx-gold)"
                  />
                </svg>

                {/* Cross-fade seamlessly into the ultra-crisp 1024px HD Apex Delta image */}
                <motion.div
                  initial={{ opacity: 0, scale: 1.09 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1.08, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[36px] sm:rounded-[42px]"
                >
                  <img
                    src="/revpilot-logo.jpg?v=10"
                    alt="RevPilot Apex HD Emblem"
                    width={180}
                    height={180}
                    className="h-full w-full object-cover"
                  />
                  {/* Double diagonal chrome specular sweeps */}
                  <motion.div
                    initial={{ x: "-140%", skewX: -24 }}
                    animate={{ x: "260%", skewX: -24 }}
                    transition={{ duration: 0.9, delay: 1.22, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-[55%]"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.58) 50%, rgba(110,231,183,0.34) 68%, transparent 100%)",
                    }}
                  />
                  <motion.div
                    initial={{ x: "-140%", skewX: -24 }}
                    animate={{ x: "260%", skewX: -24 }}
                    transition={{ duration: 0.95, delay: 4.5, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-[44%]"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.45) 50%, rgba(255,255,255,0.42) 66%, transparent 100%)",
                    }}
                  />
                </motion.div>
              </motion.div>

              {/* Sleek Brand Wordmark */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 text-center"
              >
                <div className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                  Rev
                  <span className="bg-gradient-to-r from-[#38BDF8] via-[#34D399] to-[#FDE68A] bg-clip-text text-transparent">
                    Pilot
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Act 2: Clean Spacious Glass Showcase Box With GIANT Animated Comparison Captions */}
            <AnimatePresence>
              {showBox && (
                <motion.div
                  key="kinetic-caption-box"
                  initial={{ opacity: 0, y: 28, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.97 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative mt-2 w-full max-w-2xl overflow-hidden rounded-3xl border border-cyan-200/20 bg-slate-950/45 px-6 py-8 sm:px-10 sm:py-11 text-center backdrop-blur-xl shadow-[0_30px_100px_rgba(14,165,233,0.28),inset_0_1px_0_rgba(255,255,255,0.2)]"
                >
                  {/* Animated glowing top accent rail (Cyan -> Emerald -> Gold) */}
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: "center" }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-emerald-300"
                  />

                  <div className="min-h-[145px] sm:min-h-[175px] flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {beatIndex >= 0 && (
                        <motion.div
                          key={beatIndex}
                          initial={{ opacity: 0, y: 26, scale: 0.93 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -22, scale: 1.04 }}
                          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                          className="w-full space-y-4"
                        >
                          {/* Contrast pill */}
                          <motion.div
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.32, delay: 0.08 }}
                            className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/10 px-4 py-1 text-xs sm:text-sm font-semibold text-amber-100"
                          >
                            <span>{COMPARE_BEATS[beatIndex].otherLabel}:</span>
                            <span className="line-through decoration-amber-300/85 text-amber-50/85">
                              {COMPARE_BEATS[beatIndex].otherText}
                            </span>
                          </motion.div>

                          {/* GIANT Kinetic Headline */}
                          <div className="space-y-1">
                            <motion.h2
                              initial={{ opacity: 0, y: 18 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                              className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.05]"
                            >
                              {COMPARE_BEATS[beatIndex].headline}
                            </motion.h2>
                            <motion.p
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.38, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                              className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-[#38BDF8] via-[#6EE7B7] to-[#FDE68A] bg-clip-text text-transparent leading-tight"
                            >
                              {COMPARE_BEATS[beatIndex].accent}
                            </motion.p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Clean step progress dots */}
                  <div className="mt-6 flex items-center justify-center gap-2">
                    {COMPARE_BEATS.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === beatIndex
                            ? "w-8 bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-200"
                            : idx < beatIndex
                              ? "w-2.5 bg-emerald-300/65"
                              : "w-2.5 bg-white/15"
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom cinema progress bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: INTRO_DURATION_MS / 1000, ease: "linear" }}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full bg-gradient-to-r from-[#0EA5E9] via-[#10B981] to-[#FDE047]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
