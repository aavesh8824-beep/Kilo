"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Crosshair } from "lucide-react"

type Pose = "up" | "down" | "dive"

const POSE_SRC: Record<Pose, string> = {
  up: "/eagle/eagle-flight-up.webp",
  down: "/eagle/eagle-flight-down.webp",
  dive: "/eagle/eagle-flight-dive.webp",
}

// Exact pixel-verified eye coordinates (%) inside each 900x900 transparent sprite
const EYE_POS: Record<Pose, { x: number; y: number }> = {
  up: { x: 72.5, y: 59.5 },
  down: { x: 60.5, y: 29.5 },
  dive: { x: 82.5, y: 54.0 },
}

const MINI_TARGETS = [
  { id: "t1", label: "Lead #1", startX: 58, startY: 74, endX: 70, endY: 75 },
  { id: "t2", label: "Hot Email", startX: 44, startY: 66, endX: 62, endY: 70 },
  { id: "t3", label: "Your Customer", startX: 28, startY: 80, endX: 74, endY: 79 },
]

/**
 * Full-motion 4.5s opening sequence (skippable anytime via Skip Intro ->):
 * - Real 3-pose flapping eagle (up <-> down -> dive) flying across moving sky mist
 * - Twin cobalt laser beams measured in LIVE PIXELS straight from the eagle's eye dot to each target!
 * - Saves "YOUR CUSTOMER" before it slips into the dark "ANOTHER BRAND" burrow trap.
 */
export function EagleIntroCut() {
  const [visible, setVisible] = useState(true)
  const [pose, setPose] = useState<Pose>("up")
  const [step, setStep] = useState<number>(0) // 0=fly in, 1=laser t1, 2=laser t2, 3=dive+rescue customer
  const [line, setLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)

  const stageRef = useRef<HTMLDivElement>(null)
  const eyeRef = useRef<HTMLSpanElement>(null)
  const targetRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    let f = 0
    const flap = window.setInterval(() => {
      f += 1
      setPose((prev) => {
        if (prev === "dive") return "dive"
        return f % 2 === 0 ? "up" : "down"
      })
    }, 240)

    const t1 = window.setTimeout(() => setStep(1), 820)
    const t2 = window.setTimeout(() => setStep(2), 1520)
    const t3 = window.setTimeout(() => {
      setStep(3)
      setPose("dive")
    }, 2220)
    const t4 = window.setTimeout(() => setPose("up"), 3350)
    const tDone = window.setTimeout(() => setVisible(false), 4550)

    return () => {
      window.clearInterval(flap)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
      window.clearTimeout(tDone)
    }
  }, [])

  const targetIdx = step >= 3 ? 2 : step >= 2 ? 1 : step >= 1 ? 0 : -1
  const activeTargetId = targetIdx >= 0 ? MINI_TARGETS[targetIdx].id : null

  // Track exact pixel center of Eagle's eye dot -> active target reticle center at 60fps
  useEffect(() => {
    if (!visible || !activeTargetId) {
      setLine(null)
      return
    }
    let raf = 0
    const update = () => {
      const stage = stageRef.current
      const eye = eyeRef.current
      const tgt = targetRefs.current[activeTargetId]
      if (stage && eye && tgt) {
        const sr = stage.getBoundingClientRect()
        const er = eye.getBoundingClientRect()
        const tr = tgt.getBoundingClientRect()
        setLine({
          x1: er.left + er.width / 2 - sr.left,
          y1: er.top + er.height / 2 - sr.top,
          x2: tr.left + tr.width / 2 - sr.left,
          y2: tr.top + tr.height / 2 - sr.top,
        })
      }
      raf = window.requestAnimationFrame(update)
    }
    raf = window.requestAnimationFrame(update)
    return () => window.cancelAnimationFrame(raf)
  }, [visible, activeTargetId])

  const eagleAnchor =
    step === 0
      ? { left: "26%", top: "40%", scale: 0.82, rotate: -6 }
      : step === 1
        ? { left: "36%", top: "38%", scale: 0.9, rotate: -2 }
        : step === 2
          ? { left: "44%", top: "38%", scale: 0.95, rotate: 4 }
          : { left: "50%", top: "42%", scale: 1.0, rotate: -3 }

  const caption =
    step >= 3
      ? "Laser-locked. Your customer rescued before Another Brand."
      : step >= 1
        ? "Scanning & locking every live target in flight..."
        : "Watch RevPilot intercept leads before they vanish."

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eagle-intro-v3"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] overflow-hidden select-none flex flex-col justify-between"
          style={{
            background:
              "radial-gradient(circle at 52% 36%, #EEF5FA 0%, #DCEAF2 34%, #A9C4D8 68%, #8CA9BE 100%)",
          }}
        >
          {/* Soft Moving Sky Mist */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[14, 34, 58, 78].map((topPct, i) => (
              <motion.div
                key={topPct}
                initial={{ x: "110vw" }}
                animate={{ x: "-40vw" }}
                transition={{ duration: 3.4 + i * 0.7, repeat: Infinity, ease: "linear", delay: i * -0.9 }}
                style={{ top: `${topPct}%` }}
                className="absolute h-8 sm:h-12 w-56 sm:w-80 rounded-full bg-white/35 blur-xl"
              />
            ))}
          </div>

          {/* Skip Button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="fixed top-5 right-5 z-[120] inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-white px-4 py-1.5 text-xs font-bold text-[#18181B] shadow-lg hover:bg-[#0070F3] hover:text-white transition"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Editorial Top Caption */}
          <div className="relative z-20 pt-10 sm:pt-14 px-5 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 border border-white px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#0070F3]">
              <Crosshair className="w-3 h-3" />
              RevPilot · Live Flight Sequence
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#18181B] mt-2">
              {caption}
            </h2>
          </div>

          {/* Live Flight Stage */}
          <div ref={stageRef} className="relative flex-1 w-full overflow-hidden">
            {/* Giant Translucent Serif Watermark */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <span
                style={{ fontSize: "clamp(3.2rem, 16vw, 13.5rem)" }}
                className="font-serif-editorial uppercase tracking-[0.04em] text-white/55 font-medium"
              >
                REVPILOT
              </span>
            </div>

            {/* Pixel-Exact Live Laser Beam SVG Overlay */}
            {line && (
              <svg className="pointer-events-none absolute inset-0 z-30 w-full h-full" aria-hidden="true">
                <defs>
                  <filter id="introLaserGlowPx" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#0070F3"
                  strokeWidth="9"
                  strokeOpacity="0.6"
                  filter="url(#introLaserGlowPx)"
                  strokeLinecap="round"
                />
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#60BCFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx={line.x2} cy={line.y2} r="10" fill="#60BCFF" opacity="0.45" />
                <circle cx={line.x2} cy={line.y2} r="4.5" fill="#FFFFFF" />
              </svg>
            )}

            {/* Centered Multi-Pose Flapping Eagle Sprite (translate via Framer x/y so scale/rotate never break centering!) */}
            <motion.div
              animate={{
                left: eagleAnchor.left,
                top: eagleAnchor.top,
                x: "-50%",
                y: "-50%",
                scale: eagleAnchor.scale,
                rotate: eagleAnchor.rotate,
              }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute z-20 w-[250px] sm:w-[390px] lg:w-[440px] aspect-square pointer-events-none"
            >
              {(["up", "down", "dive"] as Pose[]).map((p) => (
                <img
                  key={p}
                  src={POSE_SRC[p]}
                  alt="RevPilot fierce flying eagle hunting leads"
                  style={{ opacity: pose === p ? 1 : 0 }}
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_28px_46px_rgba(8,22,42,0.34)] transition-opacity duration-75"
                />
              ))}

              {/* Exact Eye Anchor Ref Dot */}
              <span
                ref={eyeRef}
                style={{
                  left: `${EYE_POS[pose].x}%`,
                  top: `${EYE_POS[pose].y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className={`absolute rounded-full transition-all duration-100 ${
                  step >= 1
                    ? "h-3.5 w-3.5 bg-white shadow-[0_0_20px_7px_#0070F3,0_0_8px_3px_#60BCFF]"
                    : "h-2 w-2 bg-[#60BCFF]/90"
                }`}
              />

              <span className="absolute top-[12%] left-[8%] rounded-full bg-white/90 border border-white px-2.5 py-0.5 font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#18181B] shadow-md">
                ● Your RevPilot
              </span>
            </motion.div>

            {/* Moving Mini Target Reticles Heading Toward Competitor Burrow */}
            {MINI_TARGETS.map((t, idx) => {
              const isLocked = step >= idx + 1
              const isSaved = idx === 2 && step >= 3
              return (
                <motion.div
                  key={t.id}
                  initial={{ left: `${t.startX}%`, top: `${t.startY}%`, x: "-50%", y: "-50%", opacity: 0.9 }}
                  animate={
                    isSaved
                      ? { left: "66%", top: "62%", x: "-50%", y: "-50%", scale: 1.12, opacity: 1 }
                      : { left: `${t.endX}%`, top: `${t.endY}%`, x: "-50%", y: "-50%", opacity: isLocked ? 1 : 0.78 }
                  }
                  transition={{ duration: isSaved ? 0.9 : 2.1, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute z-20 flex flex-col items-center gap-1"
                >
                  <div
                    ref={(el) => {
                      targetRefs.current[t.id] = el
                    }}
                    className={`h-8 w-8 sm:h-10 sm:w-10 rounded-full border-2 flex items-center justify-center transition ${
                      isLocked
                        ? "border-[#0070F3] bg-[#0070F3]/25 shadow-[0_0_20px_rgba(0,112,243,0.75)]"
                        : "border-white/80 bg-[#18181B]/70"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${isLocked ? "bg-white animate-ping" : "bg-[#60BCFF]"}`} />
                  </div>
                  <span className="rounded-full bg-[#18181B]/90 border border-white/25 px-2.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-wider text-white whitespace-nowrap">
                    {isSaved ? "Saved by RevPilot" : t.label}
                  </span>
                </motion.div>
              )
            })}

            {/* Dark Burrow Trap: "ANOTHER BRAND" at bottom-right */}
            <div className="absolute bottom-5 right-4 sm:right-10 z-10 flex flex-col items-center">
              <div
                className="relative w-32 sm:w-44 h-12 sm:h-14 rounded-[100%] border-2 border-white/60 shadow-[inset_0_12px_28px_rgba(0,0,0,0.95),0_14px_30px_rgba(8,20,38,0.45)] flex items-center justify-center"
                style={{ background: "radial-gradient(ellipse at center, #020407 40%, #18181B 100%)" }}
              >
                <span className="font-mono-tech text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                  Another Brand
                </span>
              </div>
              <span className="text-[10px] font-semibold text-[#18181B]/80 mt-1">Competitor Trap</span>
            </div>
          </div>

          {/* Bottom Progress Rail */}
          <div className="relative z-20 pb-8 flex flex-col items-center gap-2">
            <div className="w-56 h-1.5 rounded-full bg-white/45 overflow-hidden border border-white/60">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 4.45, ease: "linear" }}
                style={{ transformOrigin: "0% 50%" }}
                className="h-full bg-[#0070F3]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
