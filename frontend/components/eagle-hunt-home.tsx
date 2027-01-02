"use client"

import { FormEvent, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Database,
  Globe,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  Minus,
  Play,
  Plus,
  ScanSearch,
  Settings2,
  Target,
  TrendingUp,
  X,
} from "lucide-react"
import { EagleIntroCut } from "@/components/eagle-intro-cut"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  dashboardApi,
  getCachedUser,
  UserProfile,
  WebsiteAnalysisResult,
} from "@/lib/api"

/* -------------------------------------------------------------------------- */
/*  DATA — 7 Tall CIRO-Style 3D Arc Agent Editions (Exact Reel Accents!)      */
/* -------------------------------------------------------------------------- */
const ARC_AGENTS = [
  {
    id: "ai-sales",
    code: "SL",
    name: "AI Sales",
    label: "CLOSER EDITION",
    metric: "24/7",
    metricLabel: "Lead Capture",
    accent: "#FF6A3D", // CIRO Pêche Blanche peach
    glow: "rgba(255, 106, 61, 0.52)",
    icon: TrendingUp,
    desc: "Qualifies inbound leads, tracks follow-up timing, and books sales calls before prospects cool off.",
  },
  {
    id: "ai-linkedin",
    code: "LI",
    name: "AI LinkedIn",
    label: "OUTBOUND EDITION",
    metric: "1.8s",
    metricLabel: "Lead Match",
    accent: "#0066FF", // CIRO / BLUEBIRD electric cobalt
    glow: "rgba(0, 102, 255, 0.55)",
    icon: Target,
    desc: "Drafts sharp, human outreach notes tailored to real prospect websites and business goals.",
  },
  {
    id: "ai-email",
    code: "EM",
    name: "AI Email",
    label: "INBOX EDITION",
    metric: "24/7",
    metricLabel: "Gmail OAuth",
    accent: "#FF0055", // CIRO Abricot Framboise crimson-magenta
    glow: "rgba(255, 0, 85, 0.52)",
    icon: Mail,
    desc: "Connects directly to your own Gmail inbox for safe, multi-tenant follow-ups and reply drafts.",
  },
  {
    id: "ai-ceo",
    code: "CEO",
    name: "AI CEO",
    label: "COMMAND EDITION",
    metric: "20",
    metricLabel: "Synced Roles",
    accent: "#38BDF8", // BLUEBIRD icy sky cyan
    glow: "rgba(56, 189, 248, 0.50)",
    icon: Crown,
    desc: "Coordinates all 20 specialist AI agents, tracks goals, and maps your daily revenue execution plan.",
  },
  {
    id: "ai-voice",
    code: "VC",
    name: "AI Voice",
    label: "NEURAL EDITION",
    metric: "10",
    metricLabel: "Languages",
    accent: "#D90452", // CIRO deep magenta
    glow: "rgba(217, 4, 82, 0.50)",
    icon: Mic,
    desc: "Hands-free command agent with studio neural voices across English, Hindi, Arabic (RTL) & more.",
  },
  {
    id: "ai-whatsapp",
    code: "WA",
    name: "AI WhatsApp",
    label: "REMINDER EDITION",
    metric: "<5s",
    metricLabel: "Draft Speed",
    accent: "#0070F3", // BLUEBIRD vivid cobalt
    glow: "rgba(0, 112, 243, 0.52)",
    icon: MessageSquare,
    desc: "Prepares instant WhatsApp reminders, appointment confirmations, and due-date follow-up notes.",
  },
  {
    id: "ai-crm",
    code: "CR",
    name: "AI CRM",
    label: "PIPELINE EDITION",
    metric: "92",
    metricLabel: "Sample Score",
    accent: "#FF6A3D", // CIRO peach
    glow: "rgba(255, 106, 61, 0.48)",
    icon: Database,
    desc: "Logs every scanned site, pipeline stage, live workspace graph, and outreach status cleanly.",
  },
]

const DEMO_BARS = [42, 58, 52, 74, 68, 86, 94, 82, 92, 100]

const PLANS = [
  { id: "mini_starter", seg: "small", name: "Mini Starter", agents: 1, monthly: 99, promo: 79.2, annual: 950, note: "Solo shops · 250 leads" },
  { id: "small_biz", seg: "small", name: "Small Biz", agents: 2, monthly: 299, promo: 239.2, annual: 2870, note: "Clinics & local · 1,000 leads", popular: true },
  { id: "growth_lite", seg: "small", name: "Growth Lite", agents: 3, monthly: 599, promo: 479.2, annual: 5750, note: "Growing teams · Proposal PDF" },
  { id: "agency_starter", seg: "big", name: "Agency Starter", agents: 8, monthly: 1999, promo: 1599.2, annual: 19190, note: "8 agents · 10k leads" },
  { id: "agency_pro", seg: "big", name: "Agency Pro", agents: 12, monthly: 2999, promo: 2399.2, annual: 28790, note: "12 agents · Priority queue", popular: true },
  { id: "business_os", seg: "big", name: "Business OS", agents: 16, monthly: 3999, promo: 3199.2, annual: 38390, note: "16 agents · Multi-brand" },
  { id: "full_fleet", seg: "big", name: "Full Fleet 20", agents: 20, monthly: 5999, promo: 4799.2, annual: 57590, note: "All 20 agents · Full suite" },
]

const FAQS = [
  {
    q: "Where is the AI Agent that scans sites & recommends plans?",
    a: "Right in Section 01 (Scan Any Site). Switch the toggle from Scan Site to Ask AI Agent to speak or type directly to the live RevPilot Voice Command Agent — no extra pages needed.",
  },
  {
    q: "What should I configure in /settings first?",
    a: "Open /settings after signing in to connect your own Gmail OAuth, pick your preferred language (10 options incl. Hindi & Arabic RTL), choose your Target Business Niche, test your Studio Neural Voice (Edge TTS), optionally attach Twilio/Telnyx/Plivo/Vobiz for calling, and review active login sessions.",
  },
  {
    q: "What unlocks after I log in?",
    a: "Logged-in users unlock their private /dashboard workspace with live pipeline graphs, CRM leads, AI chat, saved deep audits, Gmail OAuth sending, and billing controls — completely separated per account.",
  },
  {
    q: "How does USD pricing & the 7-day refund work?",
    a: "All plans are billed in USD via PayPal with a 20% launch discount on the first 2 months (Small Biz $79.20–$479.20/mo; Big Biz $1,599.20–$4,799.20/mo). Every plan includes a 7-day refund guarantee.",
  },
]

/* -------------------------------------------------------------------------- */
/*  COMPONENT — Exact 1:1 BLUEBIRD (Hero/Pricing) x CIRO (Arc/Story/FAQ/CTA)  */
/* -------------------------------------------------------------------------- */
export function EagleHuntHome() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [arcIndex, setArcIndex] = useState(1) // Starts centered on electric cobalt AI LinkedIn!
  const [segment, setSegment] = useState<"small" | "big">("small")
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")
  const [commandMode, setCommandMode] = useState<"scan" | "agent">("scan")
  const [activeRail, setActiveRail] = useState<1 | 2 | 3>(1)
  const [checkMorphed, setCheckMorphed] = useState(false)

  // Live website scan state
  const [scanUrl, setScanUrl] = useState("")
  const [scanLoading, setScanLoading] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<WebsiteAnalysisResult | null>(null)
  const [copied, setCopied] = useState(false)

  // Smooth spring mouse parallax on hero eagle
  const heroRef = useRef<HTMLElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 90, damping: 24 })
  const smy = useSpring(my, { stiffness: 90, damping: 24 })
  const eagleX = useTransform(smx, [-0.5, 0.5], [-18, 18])
  const eagleY = useTransform(smy, [-0.5, 0.5], [-12, 12])
  const eagleRot = useTransform(smx, [-0.5, 0.5], [-2.5, 2.5])
  const wordX = useTransform(smx, [-0.5, 0.5], [14, -14])

  // Sync auth cleanly
  const syncAuth = useCallback(async () => {
    const cached = getCachedUser()
    setUser(cached)
    try {
      const fresh = await authApi.me()
      setUser(fresh)
    } catch {
      setUser(getCachedUser())
    }
  }, [])

  useEffect(() => {
    syncAuth()
    const handler = () => syncAuth()
    window.addEventListener(AUTH_CHANGE_EVENT, handler)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, handler)
  }, [syncAuth])

  // Track active story band (1 / 2 / 3) for the exact CIRO right-edge vertical rail
  useEffect(() => {
    const ids: Array<[string, 1 | 2 | 3]> = [
      ["story-1", 1],
      ["story-2", 2],
      ["story-3", 3],
    ]
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const found = ids.find(([id]) => id === e.target.id)
            if (found) setActiveRail(found[1])
          }
        }
      },
      { threshold: 0.35 }
    )
    ids.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  function handleHeroMove(e: React.MouseEvent<HTMLElement>) {
    const rect = heroRef.current?.getBoundingClientRect()
    if (!rect) return
    mx.set((e.clientX - rect.left) / rect.width - 0.5)
    my.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  async function handleLiveScan(e: FormEvent) {
    e.preventDefault()
    const target = scanUrl.trim()
    if (!target) {
      setScanError("Enter a website URL like https://example.com")
      return
    }
    setScanError(null)
    setScanResult(null)
    setScanLoading(true)
    try {
      const res = user
        ? await dashboardApi.analyzeWebsite(target)
        : await dashboardApi.analyzeWebsitePublic(target)
      setScanResult(res)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        try {
          const teaser = await dashboardApi.analyzeWebsitePublic(target)
          setScanResult(teaser)
          return
        } catch (fallback) {
          setScanError(fallback instanceof ApiError ? fallback.message : "Live scan failed.")
          return
        }
      }
      setScanError(err instanceof ApiError ? err.message : "Live scan failed. Try again on revpilothq.pages.dev.")
    } finally {
      setScanLoading(false)
    }
  }

  const activeAgent = ARC_AGENTS[arcIndex]
  const visiblePlans = PLANS.filter((p) => p.seg === segment)

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#080406] text-white">
      {/* 1:1 BLUEBIRD Slide-1 Opening Eagle Swoop Intro */}
      <EagleIntroCut />

      {/* ================================================================= */}
      {/*  BAND 1 — EXACT 1:1 BLUEBIRD HERO (Icy Sky-Blue + Cobalt + Eagle)  */}
      {/* ================================================================= */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden px-4 sm:px-8 lg:px-12 pb-12 lg:pb-14"
        style={{
          background:
            "radial-gradient(circle at 52% 38%, #DCEAF2 0%, #A9C4D8 48%, #8CA9BE 100%)",
        }}
      >
        {/* Exact Minimal BLUEBIRD Top Navbar + Real RevPilot Logo */}
        <header className="relative z-40 max-w-7xl w-full mx-auto h-16 sm:h-20 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0" aria-label="RevPilot Home">
            <img
              src="/revpilot-mark.jpg?v=11"
              alt="RevPilot Logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-[24%] object-cover ring-1 ring-white/80 shadow-[0_6px_18px_rgba(16,32,48,0.22)]"
            />
            <span className="text-sm font-bold tracking-tight text-[#18181B]">RevPilot</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium lowercase text-[#3B4A5A]">
            <a href="#top" className="hover:text-[#0070F3] transition">home</a>
            <a href="#demo" className="hover:text-[#0070F3] transition">demo</a>
            <a href="#agents" className="hover:text-[#0070F3] transition">agents</a>
            <a href="#scanner" className="hover:text-[#0070F3] transition">scanner</a>
            <a href="#pricing" className="hover:text-[#0070F3] transition">pricing</a>
            <a href="#faq" className="hover:text-[#0070F3] transition">faq</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex items-center rounded-full bg-white text-[#18181B] px-4 py-2 text-xs font-semibold shadow-sm hover:bg-[#0070F3] hover:text-white transition"
            >
              {user ? "Dashboard" : "Sign In"}
            </Link>
            <Link
              href={user ? "/settings" : "/signup"}
              className="hidden sm:inline-flex items-center rounded-full bg-[#18181B] text-white px-5 py-2 text-xs font-semibold shadow-md hover:bg-[#0070F3] transition"
            >
              {user ? "Settings" : "Get Started"}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden h-9 w-9 rounded-full bg-white/85 text-[#18181B] flex items-center justify-center backdrop-blur-md border border-white"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden absolute top-16 left-4 right-4 z-50 rounded-2xl bg-white/95 backdrop-blur-xl border border-white p-4 shadow-2xl flex flex-col gap-3 text-sm font-semibold text-[#18181B]"
            >
              <a href="#demo" onClick={() => setMenuOpen(false)}>Demo Video</a>
              <a href="#agents" onClick={() => setMenuOpen(false)}>20 AI Agents Arc</a>
              <a href="#scanner" onClick={() => setMenuOpen(false)}>Scanner &amp; Live Agent</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing (USD)</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ &amp; Settings Guide</a>
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <Link href="/login" className="flex-1 text-center rounded-full border border-slate-300 py-2 text-xs">Sign In</Link>
                <Link href={user ? "/dashboard" : "/signup"} className="flex-1 text-center rounded-full bg-[#18181B] text-white py-2 text-xs">
                  {user ? "Dashboard" : "Get Started"}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Giant Translucent Serif Wordmark behind Eagle */}
        <div
          id="top"
          className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[10%] lg:top-[8%] z-[2] flex justify-center overflow-hidden select-none"
          aria-hidden="true"
        >
          <motion.span
            style={{ x: wordX, fontSize: "clamp(2.9rem, 15.5vw, 14.5rem)" }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-editorial font-medium uppercase leading-none tracking-[0.03em] text-white/90 whitespace-nowrap"
          >
            REVPILOT
          </motion.span>
        </div>

        {/* Centerpiece Smooth Cobalt Hunting Eagle Catching Snake (Exact BLUEBIRD Poise!) */}
        <div className="relative z-[4] flex-1 flex items-center justify-center min-h-[265px] sm:min-h-[370px] lg:min-h-[430px] my-1">
          <motion.div
            initial={{ opacity: 0, x: 48, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: eagleX, y: eagleY, rotate: eagleRot }}
            className="relative w-full max-w-[355px] sm:max-w-[590px] lg:max-w-[740px] flex items-center justify-center"
          >
            <img
              src="/eagle/eagle-hunt-hero.webp"
              alt="RevPilot cobalt-blue hunting eagle catching a dark snake representing captured customer leads"
              className="eagle-hover w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_32px_54px_rgba(10,28,54,0.34)]"
            />

            {/* Minimal Frosted Labels */}
            <div className="absolute top-[10%] left-[4%] sm:left-[8%] rounded-full bg-white/85 backdrop-blur-md border border-white px-2.5 sm:px-3.5 py-1 shadow-md inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0070F3]" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#18181B]">
                Your RevPilot
              </span>
            </div>

            <div
              style={{ backgroundColor: "rgba(24, 24, 27, 0.90)" }}
              className="absolute bottom-[4%] right-[4%] sm:right-[15%] rounded-full backdrop-blur-md border border-white/30 px-2.5 sm:px-3.5 py-1 shadow-lg inline-flex items-center gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
                Your Customers
              </span>
            </div>
          </motion.div>
        </div>

        {/* Exact BLUEBIRD Bottom Copy + 3 Glassmorphic Bento Cards */}
        <div className="relative z-20 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pt-2">
          <div className="lg:col-span-4 space-y-3 text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-[#18181B]">
              Precision &amp; <strong className="font-bold text-[#0070F3]">AI sales</strong>
            </h1>
            <p className="text-xs sm:text-[13px] text-[#3B4A5A] leading-relaxed max-w-xs mx-auto lg:mx-0">
              Catch high-intent customers before another brand does — real website scanning, 20 synced AI agents, and live workspace graphs.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <a
                href="#scanner"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0070F3] text-white px-5 py-2.5 text-xs font-semibold shadow-[0_10px_26px_rgba(0,112,243,0.34)] hover:bg-[#1E6BFF] transition"
              >
                <span>Scan Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#demo"
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#18181B] px-5 py-2.5 text-xs font-semibold shadow-sm hover:bg-[#DCEAF2] transition"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Watch Demo</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Dark Smoked Glass Card */}
            <div
              style={{ backgroundColor: "rgba(24, 24, 27, 0.86)" }}
              className="rounded-3xl backdrop-blur-xl border border-white/20 p-5 text-white flex flex-col justify-between min-h-[144px] shadow-[0_16px_38px_rgba(10,24,42,0.26)]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  Gmail OAuth
                </span>
                <Lock className="w-4 h-4 text-[#DCEAF2]" />
              </div>
              <div className="pt-4">
                <p className="text-sm font-semibold leading-snug">Your inbox stays private</p>
                <p className="text-[11px] text-white/70 mt-1">Read-only scan · multi-tenant safe</p>
              </div>
            </div>

            {/* Bright White Elevated Card */}
            <a
              href="#scanner"
              className="group rounded-3xl bg-white border border-white p-5 text-[#18181B] flex flex-col justify-between min-h-[144px] shadow-[0_18px_44px_rgba(16,32,48,0.14)] hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#0070F3] to-[#38BDF8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(0,112,243,0.34)]">
                  <Bot className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#0070F3] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="pt-3">
                <p className="text-sm font-bold leading-snug">Integrated AI Agent</p>
                <p className="text-[11px] text-[#3B4A5A] mt-1">Scans sites &amp; picks your best team</p>
              </div>
            </a>

            {/* Translucent Frosted Glass Stat Card */}
            <a
              href="#agents"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.42)" }}
              className="group rounded-3xl backdrop-blur-xl border border-white/80 p-5 text-[#18181B] flex flex-col justify-between min-h-[144px] shadow-[0_12px_32px_rgba(16,32,48,0.10)] hover:bg-white/65 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#3B4A5A]">Active Fleet</span>
                <span className="h-7 w-7 rounded-full border border-white bg-white/70 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#18181B]" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 pt-2">
                <span className="font-serif-editorial text-4xl font-semibold leading-none text-[#18181B]">20</span>
                <span className="text-[10.5px] leading-tight text-[#3B4A5A] text-right">
                  Autonomous AI<br />roles synced
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  BAND 2 — EXACT BLUEBIRD SLIDE-3 BAND + TABLET-FRAMED 24s DEMO     */}
      {/* ================================================================= */}
      <section
        id="demo"
        className="bg-gradient-to-b from-[#DCEAF2] to-[#EEF5F9] text-[#18181B] px-4 sm:px-8 py-16 sm:py-20 border-t border-white scroll-mt-12"
      >
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0070F3]">
                Built for Modern Growth Teams
              </span>
              <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#18181B] mt-1">
                20 AI Agents. One Live Walkthrough.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#3B4A5A]">
              <span className="rounded-full bg-white border border-white px-3.5 py-1.5 shadow-sm">Free Website Audit</span>
              <span className="rounded-full bg-white border border-white px-3.5 py-1.5 shadow-sm">10 Languages</span>
              <span className="rounded-full bg-[#0070F3] text-white px-3.5 py-1.5 shadow-sm">Turn Sound On 🔊</span>
            </div>
          </div>

          {/* Sleek Tablet-Framed HD Demo Video (Exact BLUEBIRD Slide-3 Feel!) */}
          <div className="rounded-[32px] bg-[#18181B] p-2.5 sm:p-4 shadow-[0_32px_70px_rgba(16,32,48,0.22)] border border-white/60">
            <div className="overflow-hidden rounded-[22px] bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                poster="/demo/revpilot-eagle-demo-poster.jpg?v=14"
                className="w-full h-auto aspect-video block bg-black"
              >
                <source src="/demo/revpilot-eagle-demo.mp4?v=14" type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>
            </div>
          </div>

          {/* Minimal Trust & Vertical Routing Strip (SEO + US/UAE Buyer Trust) */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-semibold text-[#3B4A5A]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5">
              <span>✓ 7-Day Refund Guarantee</span>
              <span>✓ PayPal USD Billing</span>
              <span>✓ Multi-Tenant Isolated</span>
              <span>✓ Built by Aavesh Khan</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link href="/solutions/dental-clinics" className="rounded-full bg-white/85 border border-white px-3 py-1 hover:bg-[#0070F3] hover:text-white transition shadow-sm">
                Dental Clinics
              </Link>
              <Link href="/solutions/ecommerce" className="rounded-full bg-white/85 border border-white px-3 py-1 hover:bg-[#0070F3] hover:text-white transition shadow-sm">
                E-Commerce
              </Link>
              <Link href="/solutions/real-estate" className="rounded-full bg-white/85 border border-white px-3 py-1 hover:bg-[#0070F3] hover:text-white transition shadow-sm">
                Real Estate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  BAND 3 — EXACT 1:1 CIRO ENERGY TALL 7-CARD 3D ARC CAROUSEL        */}
      {/* ================================================================= */}
      <section
        id="agents"
        className="relative overflow-hidden bg-[#080406] px-4 sm:px-8 py-20 sm:py-24 scroll-mt-12"
      >
        {/* Dynamic Studio Floor Glow matching Active Agent (CIRO Signature!) */}
        <motion.div
          animate={{ opacity: 0.72 }}
          transition={{ duration: 0.5 }}
          style={{
            background: `radial-gradient(ellipse 60% 45% at 50% 62%, ${activeAgent.glow} 0%, transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.24em] text-white/65">
                {activeAgent.label} · {arcIndex + 1} / {ARC_AGENTS.length}
              </span>
              <h2
                className="font-condensed-italic text-4xl sm:text-6xl font-black uppercase tracking-tight leading-none mt-1 transition-colors duration-300"
                style={{ color: "#FFFFFF", textShadow: `0 0 36px ${activeAgent.glow}` }}
              >
                {activeAgent.name}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous agent"
                onClick={() => setArcIndex((i) => (i - 1 + ARC_AGENTS.length) % ARC_AGENTS.length)}
                className="h-10 w-10 rounded-full border border-white/25 bg-white/5 hover:bg-white hover:text-[#080406] flex items-center justify-center transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next agent"
                onClick={() => setArcIndex((i) => (i + 1) % ARC_AGENTS.length)}
                className="h-10 w-10 rounded-full border border-white/25 bg-white/5 hover:bg-white hover:text-[#080406] flex items-center justify-center transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Exact CIRO Tall Sculpted 3D Arc Stage + Dual Brushed-Metal Pedestals */}
          <div className="relative h-[340px] sm:h-[395px] flex items-center justify-center" style={{ perspective: "1300px" }}>
            {/* Upper & Lower Glowing Metallic Pedestal Pucks */}
            <div
              className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-32 sm:w-40 h-4 rounded-full bg-gradient-to-b from-zinc-200/45 to-zinc-950 border border-white/25"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-40 sm:w-52 h-5 rounded-full bg-gradient-to-b from-zinc-300/45 to-black border border-white/30 transition-shadow duration-500"
              style={{ boxShadow: `0 0 48px ${activeAgent.glow}` }}
              aria-hidden="true"
            />

            {ARC_AGENTS.map((agent, i) => {
              let offset = i - arcIndex
              if (offset > ARC_AGENTS.length / 2) offset -= ARC_AGENTS.length
              if (offset < -ARC_AGENTS.length / 2) offset += ARC_AGENTS.length
              const abs = Math.abs(offset)
              if (abs > 3) return null
              const isCenter = offset === 0
              const Icon = agent.icon

              return (
                <motion.button
                  key={agent.id}
                  type="button"
                  onClick={() => setArcIndex(i)}
                  animate={{
                    x: offset * (abs === 1 ? 158 : abs === 2 ? 286 : 390),
                    z: -abs * 125,
                    rotateY: -offset * 24,
                    scale: isCenter ? 1.02 : abs === 1 ? 0.84 : abs === 2 ? 0.70 : 0.56,
                    opacity: isCenter ? 1 : abs === 1 ? 0.82 : abs === 2 ? 0.48 : 0.22,
                  }}
                  transition={{ type: "spring", stiffness: 125, damping: 22 }}
                  style={{
                    transformStyle: "preserve-3d",
                    zIndex: 20 - abs,
                    borderColor: isCenter ? `${agent.accent}E0` : "rgba(255,255,255,0.14)",
                    boxShadow: isCenter ? `0 28px 64px ${agent.glow}` : "0 16px 32px rgba(0,0,0,0.65)",
                    background: isCenter
                      ? `linear-gradient(175deg, #27272A 0%, #141418 55%, ${agent.accent}35 100%)`
                      : "linear-gradient(180deg, #1E1E22 0%, #0E0E11 100%)",
                  }}
                  className={`absolute w-[178px] sm:w-[206px] h-[276px] sm:h-[316px] rounded-[28px] border p-5 flex flex-col justify-between text-left overflow-hidden ${
                    abs >= 2 ? "hidden sm:flex" : "flex"
                  }`}
                >
                  {/* Vertical Metallic Highlight Stripe (Exact CIRO Can Sheen!) */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-6 w-8 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <div
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border"
                      style={{
                        backgroundColor: `${agent.accent}24`,
                        borderColor: `${agent.accent}90`,
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: agent.accent }} />
                      <span className="font-mono-tech text-[9.5px] font-bold tracking-wider text-white">
                        {agent.code}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[8.5px] uppercase tracking-wider text-white/50">
                      0{i + 1}
                    </span>
                  </div>

                  <div className="relative z-10 my-auto pt-4">
                    <div
                      className="font-condensed-italic text-5xl font-black leading-none"
                      style={{ color: isCenter ? agent.accent : "#FFFFFF" }}
                    >
                      {agent.metric}
                    </div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">
                      {agent.metricLabel}
                    </div>
                  </div>

                  <div className="relative z-10 border-t border-white/10 pt-3">
                    <div className="font-condensed-italic text-xl font-black uppercase tracking-tight text-white">
                      {agent.name}
                    </div>
                    <div className="text-[10px] text-white/65 line-clamp-2 mt-0.5 leading-snug">
                      {agent.desc}
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Exact CIRO Color-Shifting Bottom Progress Slider */}
          <div className="max-w-md mx-auto text-center mt-8 space-y-4">
            <p className="text-sm text-zinc-300 leading-relaxed">{activeAgent.desc}</p>
            <div className="flex items-center gap-2 justify-center">
              {ARC_AGENTS.map((a, idx) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`Select ${a.name}`}
                  onClick={() => setArcIndex(idx)}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: idx === arcIndex ? "38px" : "10px",
                    backgroundColor: idx === arcIndex ? a.accent : "rgba(255,255,255,0.22)",
                    boxShadow: idx === arcIndex ? `0 0 12px ${a.accent}` : "none",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  BANDS 4–6 — EXACT CIRO 3 FULL-HEIGHT STORY SCENES + 1/2/3 RAIL    */}
      {/* ================================================================= */}
      <div id="scanner" className="relative bg-[#080406] scroll-mt-12">
        {/* Exact CIRO Fixed/Sticky Right-Edge Circular Step Rail (`1 / 2 / 3`) */}
        <div
          className="hidden md:flex flex-col gap-3 fixed right-5 top-1/2 -translate-y-1/2 z-40"
          aria-label="Story section navigation"
        >
          {([1, 2, 3] as const).map((n) => (
            <a
              key={n}
              href={`#story-${n}`}
              aria-label={`Jump to story ${n}`}
              className={`h-8 w-8 rounded-full border text-[11px] font-bold flex items-center justify-center backdrop-blur-md transition ${
                activeRail === n
                  ? "bg-[#FF0066] border-white text-white shadow-[0_0_18px_rgba(255,0,102,0.75)] scale-110"
                  : "bg-[#18181B]/80 border-white/25 text-white/75 hover:border-white"
              }`}
            >
              {n}
            </a>
          ))}
        </div>

        {/* STORY 01 — SCAN ANY SITE (Obsidian -> Cobalt Radial Glow) */}
        <section
          id="story-1"
          className="relative px-4 sm:px-8 py-20 sm:py-28 border-t border-white/10 overflow-hidden"
          style={{
            background: "radial-gradient(ellipse 65% 55% at 72% 50%, rgba(0, 112, 243, 0.28) 0%, #080406 72%)",
          }}
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#38BDF8]">
                01 · Live Website Intelligence
              </span>
              <h2 className="font-condensed-italic text-5xl sm:text-6xl font-black uppercase text-white leading-[0.92]">
                Scan<br />Any Site
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-sm">
                Real read-only deep audit extracting CTAs, WhatsApp/email gaps, deterministic 0–100 score, and a draft outreach email — or switch to speak directly with your live AI Agent.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex rounded-full bg-white/10 border border-white/20 p-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setCommandMode("scan")}
                  className={`px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
                    commandMode === "scan" ? "bg-[#0070F3] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  <ScanSearch className="w-3.5 h-3.5" />
                  Scan Site
                </button>
                <button
                  type="button"
                  onClick={() => setCommandMode("agent")}
                  className={`px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
                    commandMode === "agent" ? "bg-[#FF0066] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  Ask AI Agent
                </button>
              </div>

              {commandMode === "agent" ? (
                <div className="rounded-3xl bg-[#18181B]/90 border border-white/20 p-4 backdrop-blur-xl">
                  <VoiceCommandAgent dark />
                </div>
              ) : (
                <div className="space-y-3">
                  <form
                    onSubmit={handleLiveScan}
                    className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-[#18181B]/90 border border-white/20 backdrop-blur-xl"
                  >
                    <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5">
                      <Globe className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <input
                        type="text"
                        inputMode="url"
                        value={scanUrl}
                        onChange={(e) => setScanUrl(e.target.value)}
                        placeholder="https://yourwebsite.com"
                        aria-label="Website URL to scan"
                        className="w-full bg-transparent text-sm text-white placeholder:text-zinc-400 outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={scanLoading}
                      className="rounded-xl bg-[#0070F3] hover:bg-[#1E6BFF] px-5 py-3 text-xs font-bold text-white uppercase tracking-wider transition disabled:opacity-60 shrink-0"
                    >
                      {scanLoading ? "Scanning..." : "Scan Now →"}
                    </button>
                  </form>

                  {scanError && (
                    <div className="rounded-2xl border border-white/20 bg-[#18181B]/90 p-4 text-xs text-zinc-200 flex items-center justify-between gap-3">
                      <span>{scanError}</span>
                      <Link href="/analyze" className="underline text-[#38BDF8] shrink-0">Open /analyze →</Link>
                    </div>
                  )}

                  {scanResult && (
                    <div className="rounded-2xl border border-white/20 bg-[#18181B]/90 backdrop-blur-xl p-5 space-y-4 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#38BDF8]">Live Scan Result</div>
                          <div className="text-base font-bold text-white mt-0.5">{scanResult.business_name || scanResult.url}</div>
                        </div>
                        {scanResult.deep_audit && (
                          <div className="rounded-xl bg-[#080406] border border-[#0070F3] px-3.5 py-2 text-center">
                            <span className="font-condensed-italic text-2xl font-black text-white">
                              {scanResult.deep_audit.overall_score}
                            </span>
                            <span className="text-white/60 text-[10px]"> /100</span>
                          </div>
                        )}
                      </div>

                      {scanResult.deep_audit?.draft_outreach_email && (
                        <div className="rounded-xl bg-black/60 border border-white/15 p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tech text-[10px] uppercase text-[#38BDF8]">Draft Outreach Email</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(scanResult.deep_audit?.draft_outreach_email || "")
                                setCopied(true)
                                setTimeout(() => setCopied(false), 1800)
                              }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-white/80 hover:text-white"
                            >
                              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              {copied ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <p className="text-zinc-200 whitespace-pre-line leading-relaxed">
                            {scanResult.deep_audit.draft_outreach_email}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Link
                          href={`/analyze?url=${encodeURIComponent(scanResult.url || scanUrl.trim())}`}
                          className="rounded-full bg-white/10 border border-white/20 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 transition"
                        >
                          Full Deep Report →
                        </Link>
                        <Link
                          href={user ? "/dashboard" : "/signup"}
                          className="rounded-full bg-[#0070F3] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E6BFF] transition"
                        >
                          {user ? "Open Dashboard →" : "Launch My AI Team →"}
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* STORY 02 — CAPTURE EVERY LEAD (Exact CIRO Crimson-Magenta Studio Glow!) */}
        <section
          id="story-2"
          className="relative px-4 sm:px-8 py-20 sm:py-28 border-t border-white/10 overflow-hidden"
          style={{
            background: "radial-gradient(ellipse 68% 58% at 70% 50%, rgba(230, 0, 92, 0.34) 0%, rgba(138, 0, 56, 0.16) 45%, #080406 80%)",
          }}
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#FF0066]">
                02 · Lead Capture &amp; Velocity
              </span>
              <h2 className="font-condensed-italic text-5xl sm:text-6xl font-black uppercase text-white leading-[0.92]">
                Capture<br />Every Lead
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-sm">
                Demo telemetry preview of RevPilot&apos;s lead radar and velocity pipeline. Sign in to unlock your own real private workspace graphs and CRM.
              </p>
              <Link
                href={user ? "/dashboard" : "/login"}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#080406] px-5 py-2.5 text-xs font-bold hover:bg-[#FF0066] hover:text-white transition"
              >
                {user ? "Open Live Dashboard →" : "Sign In for Live Data →"}
              </Link>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-white/20 bg-[#18181B]/75 backdrop-blur-xl p-5 sm:p-6 shadow-[0_24px_70px_rgba(230,0,92,0.18)] space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-zinc-200">
                  Demo Telemetry Preview
                </span>
                <span className="rounded-full bg-[#FF0066]/20 border border-[#FF0066]/60 px-2.5 py-0.5 font-mono-tech text-[9.5px] font-bold text-white uppercase">
                  {user ? "Live Unlocked" : "Demo"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Tactical Radar */}
                <div className="sm:col-span-5 flex items-center justify-center">
                  <div className="relative h-40 w-40 rounded-full border-2 border-[#FF0066]/65 bg-[#080406] flex items-center justify-center overflow-hidden shadow-[0_0_40px_rgba(255,0,102,0.35)]">
                    <div className="absolute inset-3 rounded-full border border-white/15" />
                    <div className="absolute inset-8 rounded-full border border-white/20" />
                    <div className="absolute inset-14 rounded-full border border-white/25" />
                    <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-white/15" />
                    <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-white/15" />
                    <div
                      className="radar-spin absolute inset-0"
                      style={{
                        background:
                          "conic-gradient(from 0deg, transparent 0deg, transparent 260deg, rgba(255,0,102,0.45) 340deg, rgba(255,255,255,0.92) 360deg)",
                      }}
                    />
                    <span className="relative z-10 h-3 w-3 rounded-full bg-white shadow-[0_0_16px_#FF0066]" />
                    <span className="absolute top-6 right-8 h-2.5 w-2.5 rotate-45 bg-[#FF0066] border border-white animate-pulse" />
                    <span className="absolute bottom-8 left-7 h-2 w-2 rotate-45 bg-white animate-ping" />
                  </div>
                </div>

                {/* Animated Velocity Bars + White Trend Spline */}
                <div className="sm:col-span-7 relative h-40 rounded-2xl bg-[#080406]/90 border border-white/15 p-3 pt-5 flex flex-col justify-end overflow-hidden">
                  <div className="relative z-10 flex items-end gap-1.5 h-full">
                    {DEMO_BARS.map((val, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ scaleY: 0.14 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{ duration: 0.55, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          height: `${val}%`,
                          transformOrigin: "50% 100%",
                          background:
                            idx >= 7
                              ? "linear-gradient(180deg, #FFFFFF 0%, #FF0066 35%, #8A0038 100%)"
                              : "linear-gradient(180deg, #FF0066 0%, rgba(138,0,56,0.35) 100%)",
                        }}
                        className="flex-1 rounded-t-md"
                      />
                    ))}
                  </div>
                  <svg
                    className="pointer-events-none absolute inset-x-3 top-5 bottom-3 z-20 w-[calc(100%-24px)] h-[calc(100%-32px)] overflow-visible"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M 5 57 L 15 41 L 25 47 L 35 24 L 45 29 L 55 12 L 65 4 L 75 15 L 85 7 L 95 2"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STORY 03 — CLOSE 24/7 (Obsidian -> Cobalt Glow) */}
        <section
          id="story-3"
          className="relative px-4 sm:px-8 py-20 sm:py-24 border-t border-white/10 overflow-hidden"
          style={{
            background: "radial-gradient(ellipse 65% 55% at 72% 50%, rgba(0, 102, 255, 0.28) 0%, #080406 76%)",
          }}
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#38BDF8]">
                03 · Your Own Connected Workspace
              </span>
              <h2 className="font-condensed-italic text-5xl sm:text-6xl font-black uppercase text-white leading-[0.92]">
                Close<br />24 / 7
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-sm">
                Everything runs under your own Gmail, language, and neural voice settings — multi-tenant safe with full user control.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {[
                { title: "Gmail OAuth", desc: "Send drafts directly from your own verified inbox.", icon: Mail },
                { title: "10 Languages", desc: "English, Hindi, Arabic (RTL) & global markets.", icon: Globe },
                { title: "Studio Voice", desc: "Edge Neural TTS + optional BYO phone keys.", icon: Mic },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl bg-[#18181B]/85 border border-white/15 p-5 flex flex-col gap-3 backdrop-blur-xl"
                  >
                    <span className="h-9 w-9 rounded-full bg-[#0070F3]/20 border border-[#0070F3]/60 flex items-center justify-center text-[#38BDF8]">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      {/* ================================================================= */}
      {/*  BAND 7 — EXACT BLUEBIRD PRICING (Icy Sky + White + Cobalt)        */}
      {/* ================================================================= */}
      <section
        id="pricing"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, #DCEAF2 0%, #A9C4D8 58%, #8CA9BE 100%)",
        }}
        className="relative px-4 sm:px-8 py-20 border-t border-white/60 scroll-mt-12 text-[#18181B]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0070F3]">
                Launch Sale · 20% Off First 2 Months (USD)
              </span>
              <h2 className="font-condensed-italic text-4xl sm:text-5xl font-black text-[#18181B] mt-1">
                Pick Your AI Fleet
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-full bg-white/75 border border-white p-1 text-xs font-bold shadow-sm backdrop-blur-md">
                {(["small", "big"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSegment(s)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      segment === s ? "bg-[#0070F3] text-white shadow-sm" : "text-[#3B4A5A] hover:text-[#18181B]"
                    }`}
                  >
                    {s === "small" ? "Small Biz" : "Big Biz"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-full bg-white/75 border border-white p-1 text-xs font-bold shadow-sm backdrop-blur-md">
                {(["promo", "monthly", "annual"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCycle(c)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      cycle === c ? "bg-[#18181B] text-white shadow-sm" : "text-[#3B4A5A] hover:text-[#18181B]"
                    }`}
                  >
                    {c === "promo" ? "20% Off" : c === "monthly" ? "Monthly" : "Annual"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 gap-4 ${visiblePlans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"}`}>
            {visiblePlans.map((p) => {
              const displayPrice =
                cycle === "promo"
                  ? `$${p.promo.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : cycle === "monthly"
                    ? `$${p.monthly.toLocaleString("en-US")}`
                    : `$${p.annual.toLocaleString("en-US")}`
              const suffix = cycle === "annual" ? "/yr" : "/mo"

              return (
                <div
                  key={p.id}
                  style={{
                    backgroundColor: p.popular ? "#0070F3" : "rgba(255, 255, 255, 0.88)",
                  }}
                  className={`rounded-3xl border p-6 flex flex-col gap-4 transition backdrop-blur-xl ${
                    p.popular
                      ? "border-white text-white shadow-[0_22px_54px_rgba(0,112,243,0.34)]"
                      : "border-white text-[#18181B] shadow-[0_14px_34px_rgba(59,74,90,0.14)] hover:-translate-y-1"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className={`text-lg font-bold ${p.popular ? "text-white" : "text-[#18181B]"}`}>{p.name}</h3>
                    {p.popular && (
                      <span className="rounded-full bg-white text-[#0070F3] text-[10px] font-bold uppercase px-2.5 py-0.5">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className={`font-condensed-italic text-4xl font-black tabular-nums ${p.popular ? "text-white" : "text-[#18181B]"}`}>
                      {displayPrice}
                    </span>
                    <span className={`text-xs ${p.popular ? "text-white/80" : "text-[#3B4A5A]"}`}>{suffix}</span>
                  </div>
                  <p className={`text-xs ${p.popular ? "text-white/90" : "text-[#3B4A5A]"}`}>
                    {p.agents} AI {p.agents === 1 ? "Agent" : "Agents"} · {p.note}
                  </p>
                  <p className={`text-[11px] ${p.popular ? "text-white/75" : "text-[#3B4A5A]/80"}`}>
                    {cycle === "promo"
                      ? `Reg. $${p.monthly.toLocaleString("en-US")}/mo · 7-day refund`
                      : cycle === "annual"
                        ? `Save 20% vs monthly · 7-day refund`
                        : "USD via PayPal · Cancel anytime · 7-day refund"}
                  </p>
                  <Link
                    href={user ? `/billing?plan=${p.id}` : `/signup?plan=${p.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                    className={`mt-auto rounded-full py-2.5 text-center text-xs font-bold transition ${
                      p.popular
                        ? "bg-white text-[#0070F3] hover:bg-[#18181B] hover:text-white"
                        : "bg-[#18181B] text-white hover:bg-[#0070F3]"
                    }`}
                  >
                    Get {p.name} →
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  BAND 8 — EXACT CIRO 3D-EXTRUDED FAQ ACCORDION                     */}
      {/* ================================================================= */}
      <section
        id="faq"
        className="relative bg-gradient-to-b from-[#080406] via-[#121216] to-[#080406] px-4 sm:px-8 py-24 scroll-mt-12"
      >
        <div className="max-w-4xl mx-auto">
          {/* Exact CIRO Stacked 3D-Extruded Heading */}
          <h2
            style={{
              textShadow: "0 3px 0 #27272A, 0 6px 0 #18181B, 0 14px 34px rgba(0,0,0,0.8)",
            }}
            className="font-condensed-italic text-5xl sm:text-7xl font-black uppercase text-white text-center leading-[0.88] tracking-tight mb-14"
          >
            Frequently<br />Asked Questions
          </h2>

          {/* Minimalist Horizontal Divider Rows (Exact CIRO Style!) */}
          <div className="border-t border-white/15">
            {FAQS.map((item) => (
              <details key={item.q} className="group border-b border-white/15 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base sm:text-lg font-semibold text-white">
                  <span>{item.q}</span>
                  <span className="shrink-0 text-white/75">
                    <Plus className="w-5 h-5 group-open:hidden" />
                    <Minus className="w-5 h-5 hidden group-open:block text-[#FF0066]" />
                  </span>
                </summary>
                <p className="mt-3 text-sm text-zinc-400 leading-relaxed max-w-3xl">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  BAND 9 — EXACT CIRO `!` -> `✓` WHITE SQUARE + `JOIN US` BAR       */}
      {/* ================================================================= */}
      <section className="relative bg-gradient-to-b from-[#080406] via-[#18181B] to-[#DCEAF2] px-4 sm:px-8 pt-16 pb-20">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-8">
          {/* Stark White Square Card morphing `!` -> `✓` on scroll/hover */}
          <motion.button
            type="button"
            onClick={() => setCheckMorphed((v) => !v)}
            onViewportEnter={() => {
              window.setTimeout(() => setCheckMorphed(true), 650)
            }}
            viewport={{ once: true, amount: 0.4 }}
            whileHover={{ scale: 1.04 }}
            aria-label="Toggle confirmation mark"
            className="h-36 w-36 sm:h-44 sm:w-44 rounded-3xl bg-white text-[#080406] shadow-[0_28px_70px_rgba(0,0,0,0.45)] flex items-center justify-center border border-white"
          >
            <AnimatePresence mode="wait">
              {checkMorphed ? (
                <motion.span
                  key="check-mark"
                  initial={{ scale: 0.6, rotate: -18, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 18 }}
                >
                  <CheckCircle2 className="w-20 h-20 sm:w-24 sm:h-24 stroke-[1.75] text-[#080406]" />
                </motion.span>
              ) : (
                <motion.span
                  key="excl-mark"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="font-condensed-italic text-8xl sm:text-9xl font-black leading-none text-[#080406]"
                >
                  !
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Bold Condensed JOIN US Bar (Exact CIRO Close!) */}
          <div className="space-y-4 w-full max-w-2xl">
            <h2 className="font-condensed-italic text-5xl sm:text-6xl font-black uppercase text-[#080406] tracking-tight">
              Join Us
            </h2>
            <p className="text-sm text-[#18181B]/80 font-medium">
              Claim your leads before another brand does — free audit, live workspace graphs &amp; your own Gmail OAuth.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="w-full sm:w-auto rounded-full bg-[#080406] hover:bg-[#0070F3] text-white px-8 py-3 text-xs font-bold uppercase tracking-wider transition shadow-lg"
              >
                {user ? "Open Live Dashboard →" : "Create Free Account →"}
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto rounded-full bg-white border border-[#18181B]/20 text-[#080406] hover:border-[#0070F3] px-7 py-3 text-xs font-bold transition shadow-sm"
              >
                Sign In
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] hover:text-[#0070F3] px-3 py-2"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Settings
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer with Real RevPilot Logo */}
      <footer className="bg-[#080406] border-t border-white/10 px-5 pt-10 pb-24 text-[11px] text-zinc-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-white font-semibold">
            <img
              src="/revpilot-mark.jpg?v=11"
              alt="RevPilot Logo"
              width={22}
              height={22}
              className="h-5 w-5 rounded-[24%] object-cover ring-1 ring-white/40"
            />
            <span>© 2026 RevPilot · Built by Aavesh Khan (Jodhpur, India)</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <a href="mailto:supportrevpilot@gmail.com" className="hover:text-white">supportrevpilot@gmail.com</a>
            <a href="https://x.com/RevPilot20" target="_blank" rel="noopener noreferrer" className="hover:text-white">@RevPilot20</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
