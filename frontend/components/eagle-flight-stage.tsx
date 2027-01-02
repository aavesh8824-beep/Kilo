"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"

type Pose = "up" | "down" | "dive"

const POSE_SRC: Record<Pose, string> = {
  up: "/eagle/eagle-flight-up.webp",
  down: "/eagle/eagle-flight-down.webp",
  dive: "/eagle/eagle-flight-dive.webp",
}

const EYE_POS: Record<Pose, { x: number; y: number }> = {
  up: { x: 72.5, y: 59.5 },
  down: { x: 60.5, y: 29.5 },
  dive: { x: 82.5, y: 54.0 },
}

const TARGETS = [
  { id: "lead", label: "HOT LEAD", x: 92, y: 66 },
  { id: "email", label: "EMAIL DRAFT", x: 88, y: 24 },
  { id: "wa", label: "WHATSAPP", x: 86, y: 84 },
]

/**
 * Living animated Hero Eagle with pixel-exact live laser-eye targeting:
 * - Continuously flaps smoothly through real photorealistic transparent eagle sprites (up <-> down <-> occasional dive)
 * - Measures actual DOM eye & target pixel centers so every cobalt laser beam fires straight from the pupil!
 */
export function EagleFlightStage() {
  const [pose, setPose] = useState<Pose>("up")
  const [targetIdx, setTargetIdx] = useState<number>(0)
  const [firing, setFiring] = useState<boolean>(false)
  const [line, setLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)

  const stageRef = useRef<HTMLDivElement>(null)
  const eyeRef = useRef<HTMLSpanElement>(null)
  const targetRefs = useRef<Record<string, HTMLSpanElement | null>>({})

  useEffect(() => {
    let tick = 0
    const flap = window.setInterval(() => {
      tick += 1
      if (tick % 9 === 5) {
        setPose("dive")
      } else {
        setPose(tick % 2 === 0 ? "up" : "down")
      }
    }, 340)

    const laser = window.setInterval(() => {
      setFiring(true)
      window.setTimeout(() => setFiring(false), 700)
      setTargetIdx((i) => (i + 1) % TARGETS.length)
    }, 2400)

    return () => {
      window.clearInterval(flap)
      window.clearInterval(laser)
    }
  }, [])

  const target = TARGETS[targetIdx]

  useEffect(() => {
    if (!firing) {
      setLine(null)
      return
    }
    let raf = 0
    const sync = () => {
      const s = stageRef.current
      const e = eyeRef.current
      const t = targetRefs.current[target.id]
      if (s && e && t) {
        const sr = s.getBoundingClientRect()
        const er = e.getBoundingClientRect()
        const tr = t.getBoundingClientRect()
        setLine({
          x1: er.left + er.width / 2 - sr.left,
          y1: er.top + er.height / 2 - sr.top,
          x2: tr.left + tr.width / 2 - sr.left,
          y2: tr.top + tr.height / 2 - sr.top,
        })
      }
      raf = window.requestAnimationFrame(sync)
    }
    raf = window.requestAnimationFrame(sync)
    return () => window.cancelAnimationFrame(raf)
  }, [firing, target.id])

  return (
    <div ref={stageRef} className="relative w-full max-w-[360px] sm:max-w-[600px] lg:max-w-[740px] aspect-[16/10] flex items-center justify-center select-none">
      {/* Pixel-Exact Live Laser Targeting Beam */}
      {line && (
        <svg className="pointer-events-none absolute inset-0 z-20 w-full h-full" aria-hidden="true">
          <defs>
            <filter id="heroLaserGlowPx" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="b" />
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
            strokeWidth="7"
            strokeOpacity="0.65"
            filter="url(#heroLaserGlowPx)"
            strokeLinecap="round"
          />
          <line
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#60BCFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Flapping & Soaring Eagle */}
      <motion.div
        animate={{
          y: pose === "up" ? -8 : pose === "down" ? 6 : 12,
          rotate: pose === "dive" ? 5 : pose === "up" ? -2.5 : 1.5,
          scale: pose === "dive" ? 1.03 : 1,
        }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-[72%] aspect-square pointer-events-none"
      >
        {(["up", "down", "dive"] as Pose[]).map((p) => (
          <img
            key={p}
            src={POSE_SRC[p]}
            alt="RevPilot soaring eagle hunting and laser-locking live customer leads"
            style={{ opacity: pose === p ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_32px_50px_rgba(10,28,54,0.34)] transition-opacity duration-100"
          />
        ))}
        {/* Live Glowing Eagle Eye Core Ref */}
        <span
          ref={eyeRef}
          style={{
            left: `${EYE_POS[pose].x}%`,
            top: `${EYE_POS[pose].y}%`,
            transform: "translate(-50%, -50%)",
          }}
          className={`absolute rounded-full transition-all duration-150 ${
            firing
              ? "h-3.5 w-3.5 bg-white shadow-[0_0_20px_7px_#0070F3,0_0_8px_3px_#60BCFF]"
              : "h-2 w-2 bg-[#60BCFF] shadow-[0_0_10px_3px_#0070F3]"
          }`}
        />
      </motion.div>

      {/* Mini Floating Target Pips Around the Eagle */}
      {TARGETS.map((t, idx) => {
        const active = firing && idx === targetIdx
        return (
          <div
            key={t.id}
            style={{ left: `${t.x}%`, top: `${t.y}%`, transform: "translate(-50%, -50%)" }}
            className="absolute z-20 flex items-center gap-1.5"
          >
            <span
              ref={(el) => {
                targetRefs.current[t.id] = el
              }}
              className={`h-2.5 w-2.5 rounded-full border transition-all duration-200 ${
                active
                  ? "bg-white border-[#0070F3] shadow-[0_0_14px_4px_#0070F3] scale-125"
                  : "bg-[#0070F3]/80 border-white/80"
              }`}
            />
            <span
              className={`hidden sm:inline-block rounded-full px-2 py-0.5 font-mono-tech text-[8.5px] font-bold uppercase tracking-wider border transition ${
                active
                  ? "bg-[#0070F3] border-white text-white shadow-md"
                  : "bg-white/75 border-white text-[#18181B]"
              }`}
            >
              {t.label}
            </span>
          </div>
        )
      })}

      {/* Clean Label: YOUR REVPILOT */}
      <div className="absolute top-[10%] left-[3%] sm:left-[7%] z-20 rounded-full bg-white/85 backdrop-blur-md border border-white px-2.5 sm:px-3.5 py-1 shadow-[0_8px_24px_rgba(16,32,48,0.14)] inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[#0070F3] animate-pulse" />
        <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#18181B]">
          Your RevPilot
        </span>
      </div>

      {/* Clean Label: YOUR CUSTOMERS */}
      <div
        style={{ backgroundColor: "rgba(24, 24, 27, 0.90)" }}
        className="absolute bottom-[5%] right-[4%] sm:right-[14%] z-20 rounded-full backdrop-blur-md border border-white/30 px-2.5 sm:px-3.5 py-1 shadow-[0_10px_28px_rgba(8,20,38,0.34)] inline-flex items-center gap-1.5"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#60BCFF] animate-pulse" />
        <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
          Your Customers
        </span>
      </div>
    </div>
  )
}
