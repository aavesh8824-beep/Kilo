"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion"
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe,
  Mail,
  Mic,
  Play,
  ScanSearch,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react"
import { Navigation } from "@/components/navigation"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import { playStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

type Beat = 0 | 1 | 2 | 3

const BEAT_META = [
  { id: 0 as Beat, label: "Scan", icon: ScanSearch },
  { id: 1 as Beat, label: "Score", icon: Sparkles },
  { id: 2 as Beat, label: "Dispatch", icon: Bot },
  { id: 3 as Beat, label: "Reply", icon: Send },
]

const MARQUEE_ITEMS = [
  "20 Autonomous AI Agents",
  "0–100 Live Deep Audit",
  "10 Global Languages (RTL)",
  "Direct Gmail OAuth",
  "21 Studio Neural Voices",
  "1-Prompt AI Team Builder",
  "PayPal USD Billing",
  "7-Day Refund Guarantee",
]

function MotionWorkflowStage() {
  const [beat, setBeat] = useState<Beat>(0)
  const [mode, setMode] = useState<"flow" | "ask">("flow")
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || mode !== "flow") return
    const timer = window.setInterval(() => {
      setBeat((prev) => ((prev + 1) % 4) as Beat)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [paused, mode])

  const gaugeRadius = 38
  const gaugeCirc = 2 * Math.PI * gaugeRadius
  const targetScore = 92
  const dashOffset = gaugeCirc * (1 - targetScore / 100)

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative rounded-[28px] bg-white border border-zinc-200/90 shadow-[0_2px_6px_rgba(9,9,11,0.03),0_32px_72px_rgba(15,23,42,0.08)] overflow-hidden"
    >
      {/* Clean macOS-style minimal window bar */}
      <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-zinc-100 bg-zinc-50/70">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
            revpilot.workspace
          </span>
        </div>

        <div className="inline-flex rounded-full bg-zinc-200/70 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode("flow")}
            className={`px-3 py-1 rounded-full transition ${
              mode === "flow" ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            Live Flow
          </button>
          <button
            type="button"
            onClick={() => setMode("ask")}
            className={`px-3 py-1 rounded-full inline-flex items-center gap-1 transition ${
              mode === "ask" ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <Mic className="w-3 h-3" />
            Ask AI
          </button>
        </div>
      </div>

      {mode === "ask" ? (
        <div className="p-4 sm:p-5 bg-white">
          <VoiceCommandAgent compact dark={false} />
        </div>
      ) : (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Interactive 4-beat step strip */}
          <div className="grid grid-cols-4 gap-1.5">
            {BEAT_META.map((item) => {
              const Icon = item.icon
              const active = beat === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBeat(item.id)}
                  className={`relative overflow-hidden rounded-xl border px-2 py-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "bg-zinc-950 text-white border-zinc-950 shadow-sm"
                      : "bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {active && (
                    <motion.span
                      key={`bar-${beat}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused ? 0 : 2.75, ease: "linear" }}
                      style={{ transformOrigin: "0% 50%" }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-400 to-emerald-400"
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Animated Motion-Graphic Viewport */}
          <div className="relative min-h-[268px] sm:min-h-[276px] rounded-2xl bg-[#F8F9FB] border border-zinc-200/80 p-4 sm:p-5 overflow-hidden flex flex-col justify-center">
            {/* Subtle architectural grid behind stage */}
            <div
              className="pointer-events-none absolute inset-0 opacity-55"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(9,9,11,0.09) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
              aria-hidden="true"
            />

            <AnimatePresence mode="wait" initial={false}>
              {beat === 0 && (
                <motion.div
                  key="beat-scan"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 space-y-3"
                >
                  <div className="relative rounded-xl bg-white border border-zinc-200 p-4 shadow-sm overflow-hidden">
                    <motion.div
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: [0, 128, 0], opacity: [0.9, 0.9, 0] }}
                      transition={{ duration: 2.2, ease: "easeInOut" }}
                      className="pointer-events-none absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-600 to-transparent shadow-[0_0_16px_rgba(79,70,229,0.65)]"
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech font-semibold text-zinc-900">
                        <Globe className="w-3.5 h-3.5 text-indigo-600" />
                        brightsmile-clinic.com
                      </span>
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        Scanning
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2.5 w-3/4 rounded-full bg-zinc-200/80" />
                      <div className="h-2.5 w-1/2 rounded-full bg-zinc-100" />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {["8 CTAs found", "Next.js", "Email detected", "Missing WhatsApp"].map((tag, i) => (
                        <motion.span
                          key={tag}
                          initial={{ opacity: 0, scale: 0.85, y: 6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay: 0.25 + i * 0.14, duration: 0.28 }}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border ${
                            i === 3
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-zinc-50 text-zinc-700 border-zinc-200"
                          }`}
                        >
                          {tag}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                  <p className="font-mono-tech text-[10.5px] text-zinc-500 text-center">
                    Read-only public HTML scan · Simulated preview
                  </p>
                </motion.div>
              )}

              {beat === 1 && (
                <motion.div
                  key="beat-score"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 rounded-xl bg-white border border-zinc-200 p-4 sm:p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                >
                  <div className="sm:col-span-5 flex flex-col items-center">
                    <div className="relative h-28 w-28 flex items-center justify-center">
                      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r={gaugeRadius} fill="none" stroke="#E4E4E7" strokeWidth="8" />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r={gaugeRadius}
                          fill="none"
                          stroke="url(#scoreGrad)"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={gaugeCirc}
                          initial={{ strokeDashoffset: gaugeCirc }}
                          animate={{ strokeDashoffset: dashOffset }}
                          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <defs>
                          <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#4F46E5" />
                            <stop offset="100%" stopColor="#059669" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-2xl font-extrabold text-zinc-950 tabular-nums leading-none">
                          92
                        </span>
                        <span className="font-mono-tech text-[10px] text-zinc-500 mt-0.5">/100</span>
                      </div>
                    </div>
                    <span className="mt-1 text-[10.5px] font-semibold text-emerald-700">
                      Strong Lead Potential
                    </span>
                  </div>

                  <div className="sm:col-span-7 space-y-2.5 text-[11px]">
                    {[
                      { label: "SEO & Preview", pct: 92, score: "23/25" },
                      { label: "Trust & Legal", pct: 88, score: "22/25" },
                      { label: "Lead Capture", pct: 96, score: "24/25" },
                      { label: "Conversion CTAs", pct: 92, score: "23/25" },
                    ].map((bar, i) => (
                      <div key={bar.label}>
                        <div className="flex justify-between font-semibold text-zinc-700 mb-1">
                          <span>{bar.label}</span>
                          <span className="font-mono-tech text-zinc-950 tabular-nums">{bar.score}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: bar.pct / 100 }}
                            transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                            style={{ transformOrigin: "0% 50%" }}
                            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {beat === 2 && (
                <motion.div
                  key="beat-dispatch"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 space-y-2.5"
                >
                  {[
                    { icon: ScanSearch, name: "AI Lead Intelligence", action: "Qualified inbound dental lead (High Intent)", badge: "Done", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                    { icon: Zap, name: "AI Sales Agent", action: "Prepared personalized $239.20/mo pitch", badge: "Active", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
                    { icon: Mail, name: "AI Email (Gmail OAuth)", action: "Ready inside your own Gmail drafts", badge: "Synced", cls: "bg-zinc-100 text-zinc-700 border-zinc-200" },
                  ].map((row, idx) => {
                    const Icon = row.icon
                    return (
                      <motion.div
                        key={row.name}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.14, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-xl bg-white border border-zinc-200 p-3 flex items-center gap-3 shadow-sm"
                      >
                        <span className="h-9 w-9 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-zinc-950 truncate">{row.name}</div>
                          <div className="text-[11px] text-zinc-500 truncate">{row.action}</div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${row.cls}`}>
                          {row.badge}
                        </span>
                      </motion.div>
                    )
                  })}
                  <p className="font-mono-tech text-[10.5px] text-zinc-500 text-center pt-1">
                    Simulated agent handoff · Real OAuth inside dashboard
                  </p>
                </motion.div>
              )}

              {beat === 3 && (
                <motion.div
                  key="beat-reply"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 space-y-3"
                >
                  <div className="rounded-xl bg-white border border-zinc-200 p-4 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-zinc-950 inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-indigo-600" />
                        Draft Follow-Up Email
                      </span>
                      <span className="text-zinc-400 font-mono-tech">via Gmail OAuth</span>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      &ldquo;Hi Dr. Patel, ran a quick read-only scan on brightsmile-clinic.com — 8 clear CTAs! Adding a 1-click WhatsApp button helps mobile patients book faster. Happy to send the fix checklist.&rdquo;
                    </p>
                  </div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.32 }}
                    className="rounded-xl bg-zinc-950 text-white px-4 py-3 flex items-center justify-between gap-2 shadow-lg"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      Demo Outcome: Ready to send &amp; track
                    </span>
                    <span className="font-mono-tech text-[11px] font-bold text-emerald-300 tabular-nums shrink-0">
                      $239.20/mo
                    </span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Simulated Workflow Preview
            </span>
            <Link href="/#one-prompt" className="font-semibold text-zinc-950 hover:text-indigo-600 inline-flex items-center gap-1 transition">
              <span>Try 1-Prompt Builder</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export function WhiteMotionHero() {
  const router = useRouter()
  const [scanUrl, setScanUrl] = useState("")
  const [speaking, setSpeaking] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 })
  const sy = useSpring(my, { stiffness: 120, damping: 20 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4.5, 4.5])
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4])

  const { scrollYProgress } = useScroll()
  const railScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28 })

  const onMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!stageRef.current) return
      const r = stageRef.current.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    [mx, my]
  )

  const onLeave = useCallback(() => {
    mx.set(0)
    my.set(0)
  }, [mx, my])

  useEffect(() => {
    return () => {
      stopStudioVoice()
    }
  }, [])

  function toggleVoiceBrief() {
    if (speaking) {
      stopStudioVoice()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    void playStudioVoice({
      text: "Welcome to RevPilot. Twenty autonomous AI agents connect to your Gmail, scan any website in seconds, reply by voice in ten languages, and help close global revenue — starting at seventy-nine dollars twenty cents per month.",
      lang: "en",
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    })
  }

  return (
    <div className="relative bg-white text-zinc-950">
      {/* Hairline scroll-linked motion progress rail */}
      <motion.div
        style={{ scaleX: railScale, transformOrigin: "0% 50%" }}
        className="fixed top-0 left-0 right-0 z-[70] h-[2.5px] bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500 pointer-events-none"
        aria-hidden="true"
      />

      <Navigation tone="light" />

      <section
        ref={stageRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative overflow-hidden bg-white px-5 pt-10 sm:pt-16 pb-16 sm:pb-24"
      >
        {/* Clean architectural light dot-grid + subtle kinetic aura wash */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(9,9,11,0.075) 1px, transparent 1px), radial-gradient(ellipse 60% 55% at 74% 38%, rgba(79,70,229,0.08), transparent 72%), radial-gradient(ellipse 48% 45% at 18% 72%, rgba(16,185,129,0.07), transparent 70%)",
            backgroundSize: "28px 28px, 100% 100%, 100% 100%",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT EDITORIAL HEADLINE + REAL INLINE SCANNER */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-50 border border-zinc-200 px-3.5 py-1.5 text-[11px] font-semibold text-zinc-700 shadow-sm"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>20 AI Agents · Free Website Deep Audit</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-black tracking-[-0.04em] leading-[0.98] text-zinc-950"
              style={{ fontSize: "clamp(2.25rem, 5.1vw, 4.25rem)" }}
            >
              Turn missed leads into{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
                booked revenue.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Scan any website for free, deploy up to 20 AI sales, email, and voice agents, and reply from your own Gmail OAuth — zero coding required.
            </motion.p>

            {/* Real Working Inline Website Scan Form -> /analyze?url=... */}
            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={(e) => {
                e.preventDefault()
                const raw = scanUrl.trim()
                if (!raw) {
                  router.push("/analyze")
                  return
                }
                const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
                router.push(`/analyze?url=${encodeURIComponent(normalized)}`)
              }}
              className="max-w-xl mx-auto lg:mx-0 flex flex-col sm:flex-row gap-2.5 p-1.5 rounded-2xl bg-white border border-zinc-200 shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5">
                <Globe className="w-4 h-4 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  inputMode="url"
                  value={scanUrl}
                  onChange={(e) => setScanUrl(e.target.value)}
                  placeholder="Enter your website (e.g. yoursite.com)"
                  aria-label="Website URL to scan free"
                  className="w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-600 transition shrink-0 shadow-sm"
              >
                <span>{scanUrl.trim() ? "Run Free Scan" : "Scan Website Free"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>

            {/* Quick actions + honest USD pricing anchor */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2.5 text-xs font-semibold text-zinc-600"
            >
              <a
                href="#demo-video"
                className="inline-flex items-center gap-1.5 text-zinc-950 hover:text-indigo-600 transition"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 border border-zinc-200">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                Watch 24s Demo
              </a>
              <button
                type="button"
                onClick={toggleVoiceBrief}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-zinc-800 hover:border-zinc-400 transition"
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5 text-indigo-600" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-600" />}
                <span>{speaking ? "Stop Voice" : "Hear Voice Intro"}</span>
              </button>
              <span className="font-mono-tech text-[11px] text-zinc-500 tabular-nums">
                From $79.20/mo USD · 7-day refund
              </span>
            </motion.div>
          </div>

          {/* RIGHT KINETIC 3D-TILT WORKFLOW STAGE (Zero Earth!) */}
          <div className="lg:col-span-6 relative" style={{ perspective: "1200px" }}>
            {/* Floating subtle motion-graphic chips (desktop only, never overlap content) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex items-center gap-1.5 absolute -top-4 -left-3 z-20 rounded-full bg-white border border-zinc-200 px-3 py-1.5 text-[11px] font-semibold text-zinc-800 shadow-[0_10px_28px_rgba(15,23,42,0.08)]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Own Gmail OAuth
            </motion.div>

            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{ duration: 6.1, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="hidden sm:flex items-center gap-1.5 absolute -bottom-4 -right-2 z-20 rounded-full bg-white border border-zinc-200 px-3 py-1.5 text-[11px] font-semibold text-zinc-800 shadow-[0_10px_28px_rgba(15,23,42,0.08)]"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              10 Languages · RTL Ready
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.58, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              style={{ rotateX, rotateY }}
            >
              <MotionWorkflowStage />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Clean White Kinetic Capability Marquee */}
      <div className="relative overflow-hidden border-y border-zinc-200/80 bg-[#F8F9FB] py-3.5">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#F8F9FB] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#F8F9FB] to-transparent"
          aria-hidden="true"
        />
        <div className="cinema-marquee-track flex w-max items-center gap-9 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
