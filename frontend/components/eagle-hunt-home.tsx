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
  ChevronDown,
  Copy,
  Crown,
  Database,
  Globe,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  ScanSearch,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react"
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
/*  DATA — Agents for CIRO-style 3D Perspective Arc Carousel                  */
/* -------------------------------------------------------------------------- */
const ARC_AGENTS = [
  {
    id: "ai-lead-intelligence",
    name: "AI Lead Intel",
    role: "HUNTS & SCORES",
    desc: "Scans live websites & inbound signals, scoring every buyer 0–100 before competitors react.",
    metric: "0–100",
    metricLabel: "Deep Audit Score",
    accent: "#0070F3",
    glow: "rgba(0,112,243,0.42)",
    icon: Target,
  },
  {
    id: "ai-sales",
    name: "AI Sales",
    role: "CLOSES FAST",
    desc: "Turns cold website gaps into personalized USD outreach pitches that win booked calls.",
    metric: "24/7",
    metricLabel: "Pipeline Active",
    accent: "#FF0066",
    glow: "rgba(255,0,102,0.46)",
    icon: Zap,
  },
  {
    id: "ai-email",
    name: "AI Email",
    role: "GMAIL OAUTH",
    desc: "Sends drafts safely from your own Gmail account — zero shared pools, zero password storage.",
    metric: "100%",
    metricLabel: "Your Own Inbox",
    accent: "#38BDF8",
    glow: "rgba(56,189,248,0.40)",
    icon: Mail,
  },
  {
    id: "ai-voice",
    name: "AI Voice",
    role: "10 LANGUAGES",
    desc: "Human-sounding neural voice intros and commands across English, Hindi, Arabic RTL & more.",
    metric: "21",
    metricLabel: "Neural Voices",
    accent: "#FF6A3D",
    glow: "rgba(255,106,61,0.42)",
    icon: Mic,
  },
  {
    id: "ai-whatsapp",
    name: "AI WhatsApp",
    role: "INSTANT REPLY",
    desc: "Generates 1-click WhatsApp outreach links & automated reminders for clinics and stores.",
    metric: "<10s",
    metricLabel: "Draft Speed",
    accent: "#10B981",
    glow: "rgba(16,185,129,0.40)",
    icon: MessageSquare,
  },
  {
    id: "ai-crm",
    name: "AI CRM",
    role: "LIVE GRAPHS",
    desc: "Tenant-isolated contacts, deal stages, and conversion analytics inside your logged-in dashboard.",
    metric: "LIVE",
    metricLabel: "Dashboard Sync",
    accent: "#A855F7",
    glow: "rgba(168,85,247,0.42)",
    icon: Database,
  },
  {
    id: "ai-ceo",
    name: "AI CEO",
    role: "FULL SUITE",
    desc: "Coordinates all 20 specialized AI agents across strategy, outreach, voice & tracking.",
    metric: "20",
    metricLabel: "Synced Agents",
    accent: "#E5C158",
    glow: "rgba(229,193,88,0.42)",
    icon: Crown,
  },
]

const PLANS = [
  { id: "micro", seg: "small", name: "Mini Starter", agents: 1, monthly: 99, promo: 79.2, annual: 950, note: "Solo shops · 250 leads" },
  { id: "small", seg: "small", name: "Small Biz", agents: 2, monthly: 299, promo: 239.2, annual: 2870, note: "Clinics & local · 1,000 leads", popular: true },
  { id: "growth_sb", seg: "small", name: "Growth Lite", agents: 3, monthly: 599, promo: 479.2, annual: 5750, note: "Growing teams · Proposal PDF" },
  { id: "standard", seg: "big", name: "Standard", agents: 4, monthly: 1999, promo: 1599.2, annual: 19190, note: "Agencies · CRM & OAuth" },
  { id: "premium", seg: "big", name: "Premium", agents: 7, monthly: 2999, promo: 2399.2, annual: 28790, note: "Scaling brands · Priority", popular: true },
  { id: "enterprise", seg: "big", name: "Enterprise", agents: 13, monthly: 3999, promo: 3199.2, annual: 38390, note: "Multi-team · Custom ops" },
  { id: "autonomous", seg: "big", name: "Autonomous", agents: 20, monthly: 5999, promo: 4799.2, annual: 57590, note: "All 20 agents · Full suite" },
]

const FAQS = [
  {
    q: "What do I unlock after signing in?",
    a: "Logged-in members unlock the full private workspace (/dashboard) with live lead & revenue graphs, CRM pipeline, Gmail OAuth drafting, AI chat, and security controls.",
  },
  {
    q: "Is the website scanner actually real?",
    a: "Yes. Paste any public website URL into the Scanner section below (or /analyze) to run a real read-only scan extracting CTAs, contact links, deterministic 0–100 score, and a draft outreach email.",
  },
  {
    q: "How does Gmail sending stay safe?",
    a: "Every customer connects their own Gmail through Google OAuth Limited Use. RevPilot never stores passwords and stays inside your own Gmail quota.",
  },
  {
    q: "How does USD pricing & refund work?",
    a: "20% off your first 2 months (Small Biz $79.20–$479.20/mo, Big Biz $1,599.20–$4,799.20/mo) in USD via PayPal with a 7-day refund guarantee.",
  },
]

const DEMO_BARS = [38, 54, 49, 72, 68, 86, 94, 82, 91, 98]

export function EagleHuntHome() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [arcIndex, setArcIndex] = useState(1) // Start on AI Sales (glowing magenta center!)
  const [activeRail, setActiveRail] = useState<1 | 2 | 3>(1)
  const [segment, setSegment] = useState<"small" | "big">("small")
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")
  const [emblemReady, setEmblemReady] = useState(false)

  // Real Inline Scanner State
  const [scanUrl, setScanUrl] = useState("")
  const [scanLoading, setScanLoading] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<WebsiteAnalysisResult | null>(null)
  const [copied, setCopied] = useState(false)

  // Mouse-reactive 3D spring parallax for the Hunting Eagle hero
  const heroRef = useRef<HTMLDivElement | null>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 110, damping: 20 })
  const sy = useSpring(my, { stiffness: 110, damping: 20 })
  const eagleX = useTransform(sx, [-0.5, 0.5], [-16, 16])
  const eagleY = useTransform(sy, [-0.5, 0.5], [-10, 10])
  const eagleRot = useTransform(sx, [-0.5, 0.5], [-2.2, 2.2])
  const wordX = useTransform(sx, [-0.5, 0.5], [14, -14])

  const handleHeroMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!heroRef.current) return
      const r = heroRef.current.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    [mx, my]
  )

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) setUser(cached)
    const onAuth = (ev: Event) => {
      if (!active) return
      setUser((ev as CustomEvent<UserProfile | null>).detail ?? null)
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuth)
    authApi
      .me()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {})
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuth)
    }
  }, [])

  // Update right-edge step rail based on scroll position
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const h = document.documentElement.scrollHeight
      if (y < 900) setActiveRail(1)
      else if (y < 2000) setActiveRail(2)
      else setActiveRail(3)
      if (y + window.innerHeight > h - 520) setEmblemReady((prev) => prev || true)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  async function handleLiveScan(e: FormEvent) {
    e.preventDefault()
    const raw = scanUrl.trim()
    if (!raw) return
    const target = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    try {
      const u = new URL(target)
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        setScanError("Please enter a valid http:// or https:// URL.")
        return
      }
    } catch {
      setScanError("Please enter a valid website URL (e.g. https://example.com).")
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
      {/* ================================================================= */}
      {/*  SECTION 1 — BLUEBIRD (1:1) SKY-BLUE + FIERCE HUNTING EAGLE HERO  */}
      {/* ================================================================= */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden px-4 sm:px-8 lg:px-12 pb-6 sm:pb-8"
        style={{
          background:
            "radial-gradient(circle at 52% 40%, #E7F2F8 0%, #CEE1EE 32%, #A9C4D8 68%, #88A6BC 100%)",
        }}
      >
        {/* Minimal BLUEBIRD-style Top Navbar */}
        <header className="relative z-40 max-w-7xl w-full mx-auto h-16 sm:h-20 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 shrink-0 group" aria-label="RevPilot Home">
            <span className="h-8 w-8 rounded-full bg-[#0070F3] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(0,112,243,0.35)]">
              <Zap className="w-4 h-4 fill-current" />
            </span>
            <span className="text-sm font-bold tracking-tight text-[#102030]">RevPilot</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium lowercase text-[#2A3F54]">
            <a href="#top" className="hover:text-[#0070F3] transition">home</a>
            <a href="#agents" className="hover:text-[#0070F3] transition">agents</a>
            <a href="#scanner" className="hover:text-[#0070F3] transition">scanner</a>
            <a href="#pricing" className="hover:text-[#0070F3] transition">pricing</a>
            <a href="#faq" className="hover:text-[#0070F3] transition">faq</a>
            <Link href="/login" className="hover:text-[#0070F3] transition">
              {user ? "account" : "sign in"}
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white text-[#102030] px-5 py-2 text-xs font-bold shadow-[0_8px_24px_rgba(16,32,48,0.12)] hover:bg-[#0070F3] hover:text-white transition"
            >
              {user ? "Dashboard" : "Get Started"}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden h-9 w-9 rounded-full bg-white/80 text-[#102030] flex items-center justify-center backdrop-blur-md border border-white"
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
              className="md:hidden absolute top-16 left-4 right-4 z-50 rounded-2xl bg-white/95 backdrop-blur-xl border border-white p-4 shadow-2xl flex flex-col gap-3 text-sm font-semibold text-[#102030]"
            >
              <a href="#agents" onClick={() => setMenuOpen(false)}>Agents</a>
              <a href="#scanner" onClick={() => setMenuOpen(false)}>Live Scanner</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing (USD)</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <Link href="/login" className="flex-1 text-center rounded-full border border-slate-300 py-2 text-xs">Sign In</Link>
                <Link href={user ? "/dashboard" : "/signup"} className="flex-1 text-center rounded-full bg-[#0070F3] text-white py-2 text-xs">
                  {user ? "Dashboard" : "Get Started"}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* GIANT BLUEBIRD-STYLE TRANSLUCENT SERIF WORDMARK BEHIND THE EAGLE */}
        <div
          id="top"
          className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[10%] lg:top-[8%] z-[2] flex justify-center overflow-hidden select-none"
          aria-hidden="true"
        >
          <motion.span
            style={{ x: wordX, fontSize: "clamp(2.85rem, 15.2vw, 14.5rem)" }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-editorial font-medium uppercase leading-none tracking-[0.02em] text-white/85 whitespace-nowrap drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]"
          >
            REVPILOT
          </motion.span>
        </div>

        {/* CENTERPIECE — FIERCE HUNTING EAGLE CATCHING REALISTIC SNAKE (MID-SWOOP!) */}
        <div className="relative z-[4] flex-1 flex items-center justify-center min-h-[270px] sm:min-h-[380px] lg:min-h-[430px] my-1">
          <motion.div
            initial={{ opacity: 0, x: 90, y: -40, scale: 0.88 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: eagleX, y: eagleY, rotate: eagleRot }}
            className="relative w-full max-w-[360px] sm:max-w-[600px] lg:max-w-[740px] flex items-center justify-center"
          >
            <img
              src="/eagle/eagle-hunt-hero.webp"
              alt="Fierce cobalt-blue RevPilot eagle swooping mid-hunt catching a snake representing captured leads"
              className="eagle-hover w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_32px_52px_rgba(10,28,54,0.34)]"
            />

            {/* Clean Frosted Identity Callout: Eagle = YOUR REVPILOT */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.45 }}
              className="absolute top-[10%] left-[4%] sm:left-[8%] rounded-full bg-white/80 backdrop-blur-md border border-white px-2.5 sm:px-3.5 py-1 shadow-[0_8px_24px_rgba(16,32,48,0.14)] inline-flex items-center gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#0070F3] animate-pulse" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#102030]">
                Your RevPilot
              </span>
            </motion.div>

            {/* Clean Frosted Prey Callout: Snake = YOUR CUSTOMERS / LEADS */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.45 }}
              style={{ backgroundColor: "rgba(12, 24, 38, 0.88)" }}
              className="absolute bottom-[4%] right-[4%] sm:right-[16%] rounded-full backdrop-blur-md border border-white/25 px-2.5 sm:px-3.5 py-1 shadow-[0_10px_28px_rgba(8,20,38,0.34)] inline-flex items-center gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF0066] animate-pulse" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
                Your Customers
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* BOTTOM BLUEBIRD-STYLE LAYER: Left Headline/CTAs + Right 3 Glassmorphic Bento Cards */}
        <div className="relative z-20 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pt-2 pb-12 lg:pb-14">
          {/* Bottom-Left Editorial Copy & Dual Pill CTAs */}
          <div className="lg:col-span-4 space-y-3 text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-[#0E2235]">
              Precision &amp; <strong className="font-bold text-[#0059C9]">AI hunting</strong>
            </h1>
            <p className="text-xs sm:text-[13px] text-[#22374B] leading-relaxed max-w-xs mx-auto lg:mx-0">
              Autonomous AI agents built to scan sites, capture high-intent customers, and close revenue worldwide.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <a
                href="#scanner"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0070F3] text-white px-5 py-2.5 text-xs font-bold shadow-[0_10px_26px_rgba(0,112,243,0.38)] hover:bg-[#0059C9] transition"
              >
                <span>Scan Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <Link
                href={user ? "/dashboard" : "/login"}
                className="inline-flex items-center rounded-full bg-white text-[#102030] px-5 py-2.5 text-xs font-bold shadow-[0_8px_20px_rgba(16,32,48,0.12)] hover:bg-[#102030] hover:text-white transition"
              >
                {user ? "Open Dashboard" : "Sign In"}
              </Link>
            </div>
          </div>

          {/* Bottom-Right 3 Frosted Glassmorphic Bento Cards (Exact BLUEBIRD layout) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Card 1: Dark Smoked Frosted Glass */}
            <div
              style={{ backgroundColor: "rgba(15, 27, 42, 0.84)" }}
              className="rounded-3xl backdrop-blur-xl border border-white/25 p-5 text-white flex flex-col justify-between min-h-[146px] shadow-[0_16px_38px_rgba(10,24,42,0.30)]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
                  Gmail OAuth
                </span>
                <Lock className="w-4 h-4 text-[#60A5FA]" />
              </div>
              <div className="pt-4">
                <p className="text-sm font-semibold leading-snug">
                  AI ensures total protection
                </p>
                <p className="text-[11px] text-white/70 mt-1">
                  Your own inbox · multi-tenant safe
                </p>
              </div>
            </div>

            {/* Card 2: Bright White-Frosted Elevated Card */}
            <a
              href="#scanner"
              className="group rounded-3xl bg-white/90 backdrop-blur-xl border border-white p-5 text-[#102030] flex flex-col justify-between min-h-[146px] shadow-[0_18px_44px_rgba(16,32,48,0.16)] hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#0070F3] to-[#38BDF8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(0,112,243,0.35)]">
                  <Bot className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#0070F3] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="pt-3">
                <p className="text-sm font-bold leading-snug">Integrated AI Agent</p>
                <p className="text-[11px] text-[#4B6176] mt-1">
                  Live website scanner + draft outreach email
                </p>
              </div>
            </a>

            {/* Card 3: Translucent Glass Stat Card */}
            <a
              href="#agents"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.36)" }}
              className="group rounded-3xl backdrop-blur-xl border border-white/60 p-5 text-[#102030] flex flex-col justify-between min-h-[146px] shadow-[0_12px_32px_rgba(16,32,48,0.12)] hover:bg-white/50 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#1E3347]">Active Fleet</span>
                <span className="h-7 w-7 rounded-full border border-white/70 bg-white/40 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#102030]" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 pt-3">
                <span className="font-serif-editorial text-5xl font-semibold leading-none tracking-tight text-[#0E2235]">
                  20
                </span>
                <span className="text-[10.5px] font-medium text-[#1E3347] text-right leading-tight max-w-[115px]">
                  Specialized AI roles capturing leads
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  RIGHT-EDGE FIXED VERTICAL STEP RAIL (Exact CIRO Reel 2 detail)    */}
      {/* ================================================================= */}
      <div className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3 pointer-events-auto">
        {[
          { n: 1 as const, href: "#agents", label: "Agents" },
          { n: 2 as const, href: "#scanner", label: "Scanner & Graphs" },
          { n: 3 as const, href: "#pricing", label: "Pricing" },
        ].map((dot) => {
          const isAct = activeRail === dot.n
          return (
            <a
              key={dot.n}
              href={dot.href}
              title={dot.label}
              className={`h-8 w-8 rounded-full flex items-center justify-center font-mono-tech text-[10px] font-bold backdrop-blur-md transition-all ${
                isAct
                  ? "bg-[#FF0066] text-white border border-white/40 shadow-[0_0_18px_rgba(255,0,102,0.6)] scale-110"
                  : "bg-black/55 text-white/60 border border-white/15 hover:text-white"
              }`}
            >
              {dot.n}
            </a>
          )
        })}
      </div>

      {/* Smooth Dramatic Sky -> Obsidian Blend Bridge */}
      <div
        className="h-20 sm:h-28 w-full"
        style={{ background: "linear-gradient(180deg, #88A6BC 0%, #1B1F2E 48%, #080406 100%)" }}
        aria-hidden="true"
      />

      {/* ================================================================= */}
      {/*  SECTION 2 — CIRO (1:1) 3D PERSPECTIVE ARC CAROUSEL OF AGENTS      */}
      {/* ================================================================= */}
      <section
        id="agents"
        className="relative overflow-hidden bg-[#080406] px-4 sm:px-8 pt-12 pb-20 sm:pb-28 scroll-mt-12"
      >
        {/* Dynamic Floor Spotlight synced to Active Agent */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px] transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse 68% 72% at 50% 82%, ${activeAgent.glow} 0%, rgba(8,4,6,0) 72%)`,
          }}
          aria-hidden="true"
        />

        {/* Giant Muted Watermark Behind Arc */}
        <div
          className="pointer-events-none absolute inset-x-0 top-12 flex justify-center overflow-hidden select-none"
          aria-hidden="true"
        >
          <span
            className="font-condensed-italic font-black text-white/[0.06] whitespace-nowrap leading-none"
            style={{ fontSize: "clamp(4rem, 16vw, 13rem)" }}
          >
            HUNTER FLEET
          </span>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/60">
                20 Autonomous Agents · Live Arc
              </span>
              <h2 className="font-condensed-italic text-4xl sm:text-6xl font-black text-white tracking-tight leading-[0.95] mt-1">
                {activeAgent.name}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous agent"
                onClick={() => setArcIndex((i) => (i - 1 + ARC_AGENTS.length) % ARC_AGENTS.length)}
                className="h-10 w-10 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next agent"
                onClick={() => setArcIndex((i) => (i + 1) % ARC_AGENTS.length)}
                className="h-10 w-10 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Curved 3D Arc Stage */}
          <div className="relative h-[300px] sm:h-[340px] flex items-center justify-center" style={{ perspective: "1200px" }}>
            {/* Glowing Dual Metallic Pedestals (CIRO signature!) */}
            <div
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-36 h-5 rounded-full bg-gradient-to-b from-zinc-500/40 to-zinc-900 border border-white/20 shadow-[0_0_24px_rgba(255,255,255,0.18)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-44 h-6 rounded-full bg-gradient-to-b from-zinc-700/70 to-black border border-white/25 transition-shadow duration-500"
              style={{ boxShadow: `0 0 38px ${activeAgent.glow}` }}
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
                    x: offset * (abs === 1 ? 158 : abs === 2 ? 280 : 375),
                    z: -abs * 120,
                    rotateY: -offset * 22,
                    scale: isCenter ? 1 : abs === 1 ? 0.8 : abs === 2 ? 0.66 : 0.54,
                    opacity: isCenter ? 1 : abs === 1 ? 0.68 : abs === 2 ? 0.36 : 0.16,
                  }}
                  transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  style={{
                    transformStyle: "preserve-3d",
                    zIndex: 20 - abs,
                    borderColor: isCenter ? `${agent.accent}BB` : "rgba(255,255,255,0.12)",
                    boxShadow: isCenter ? `0 24px 64px ${agent.glow}` : "0 12px 30px rgba(0,0,0,0.6)",
                  }}
                  className={`absolute w-[210px] sm:w-[238px] h-[230px] sm:h-[248px] rounded-[26px] border p-5 flex flex-col justify-between text-left overflow-hidden backdrop-blur-xl ${
                    abs >= 2 ? "hidden sm:flex" : "flex"
                  } bg-gradient-to-b from-[#1A1318] via-[#0E0A0D] to-[#050304]`}
                >
                  {/* Live Scanning Laser Sweep inside Active Center Agent */}
                  {isCenter && (
                    <div
                      className="laser-scan-beam pointer-events-none absolute left-0 right-0 top-6 h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${agent.accent}, transparent)`,
                        boxShadow: `0 0 14px ${agent.accent}`,
                      }}
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <span
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: `${agent.accent}28`, border: `1px solid ${agent.accent}80` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: agent.accent }} />
                    </span>
                    <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-white/60">
                      {agent.role}
                    </span>
                  </div>

                  <div>
                    <div
                      className="font-condensed-italic text-4xl font-black leading-none"
                      style={{ color: isCenter ? agent.accent : "#FFFFFF" }}
                    >
                      {agent.metric}
                    </div>
                    <div className="text-[10.5px] font-mono-tech text-white/55 uppercase tracking-wider mt-1">
                      {agent.metricLabel}
                    </div>
                    <div className="text-sm font-bold text-white mt-2">{agent.name}</div>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Selected Agent Copy + Color-Shifting Slider */}
          <div className="max-w-xl mx-auto text-center mt-8 space-y-4">
            <p className="text-sm text-white/80 leading-relaxed">{activeAgent.desc}</p>
            <div className="flex items-center justify-center gap-2">
              {ARC_AGENTS.map((a, idx) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`Select ${a.name}`}
                  onClick={() => setArcIndex(idx)}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: idx === arcIndex ? "36px" : "12px",
                    backgroundColor: idx === arcIndex ? a.accent : "rgba(255,255,255,0.22)",
                    boxShadow: idx === arcIndex ? `0 0 12px ${a.accent}` : "none",
                  }}
                />
              ))}
            </div>
            <div className="pt-1">
              <Link
                href={user ? "/dashboard" : `/signup?plan=small`}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
                style={{ backgroundColor: activeAgent.accent }}
              >
                <span>{user ? "Open Live Agents in Dashboard" : `Activate ${activeAgent.name}`}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 3 — REAL WORKING LIVE SCANNER + SCANNING GRAPHS           */}
      {/* ================================================================= */}
      <section
        id="scanner"
        className="relative overflow-hidden bg-[#06040A] px-4 sm:px-8 py-20 sm:py-28 border-t border-white/10 scroll-mt-12"
      >
        <div
          className="pointer-events-none absolute -top-20 right-0 w-[520px] h-[520px] rounded-full blur-[120px] opacity-35"
          style={{ background: "radial-gradient(circle, #FF0066 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 w-[480px] h-[480px] rounded-full blur-[120px] opacity-30"
          style={{ background: "radial-gradient(circle, #0070F3 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Real Working Website Scanner */}
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF4D94]">
              <ScanSearch className="w-3.5 h-3.5" />
              Real Live Website Scanner
            </span>
            <h2 className="font-condensed-italic text-4xl sm:text-5xl font-black text-white leading-[0.95]">
              Scan any site. Catch every lost lead.
            </h2>
            <p className="text-sm text-white/75 leading-relaxed max-w-lg">
              Enter any public website URL to run a live read-only deep audit — extracts CTAs, contact gaps, deterministic 0–100 score, and drafts an outreach email immediately.
            </p>

            <form
              onSubmit={handleLiveScan}
              className="flex flex-col sm:flex-row gap-2.5 p-1.5 rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-xl"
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
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/45 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={scanLoading}
                className="rounded-xl bg-[#FF0066] hover:bg-[#E00059] px-5 py-3 text-xs font-bold text-white uppercase tracking-wider transition disabled:opacity-60 shrink-0"
              >
                {scanLoading ? "Scanning..." : "Scan Now →"}
              </button>
            </form>

            {scanError && (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200 flex items-center justify-between gap-3">
                <span>{scanError}</span>
                <Link href="/analyze" className="underline text-white shrink-0">Open /analyze →</Link>
              </div>
            )}

            {scanResult && (
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">Live Scan Result</div>
                    <div className="text-base font-bold text-white mt-0.5">{scanResult.business_name || scanResult.url}</div>
                  </div>
                  {scanResult.deep_audit && (
                    <div className="rounded-xl bg-black/50 border border-[#0070F3]/50 px-3.5 py-2 text-center">
                      <span className="font-condensed-italic text-2xl font-black text-white">
                        {scanResult.deep_audit.overall_score}
                      </span>
                      <span className="text-white/60 text-[10px]"> /100</span>
                    </div>
                  )}
                </div>

                {scanResult.deep_audit?.draft_outreach_email && (
                  <div className="rounded-xl bg-black/45 border border-white/10 p-3.5 space-y-2">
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
                    <p className="text-white/80 leading-relaxed whitespace-pre-wrap line-clamp-4">
                      {scanResult.deep_audit.draft_outreach_email}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-white/60">CTAs found: <strong className="text-white">{scanResult.ctas.length}</strong> · Pages: <strong className="text-white">{scanResult.page_count}</strong></span>
                  <Link href={`/analyze?url=${encodeURIComponent(scanResult.url)}`} className="font-bold text-[#38BDF8] hover:underline">
                    Full Breakdown →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Live Scanning Radar + Animated Telemetry Graph (Signed-in unlocks real Dashboard) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 space-y-5 overflow-hidden relative">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#38BDF8]">
                    {user ? "Workspace Telemetry" : "Demo Telemetry Preview"}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#FF0066]" />
                    Lead Capture &amp; Scan Velocity
                  </h3>
                </div>
                <span className="rounded-full bg-[#FF0066]/20 border border-[#FF0066]/45 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#FF85B5]">
                  {user ? "Live" : "Demo"}
                </span>
              </div>

              {/* Animated Radar + Bar Chart Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Circular Radar Sweep */}
                <div className="sm:col-span-4 flex items-center justify-center">
                  <div className="relative h-32 w-32 rounded-full border border-[#0070F3]/40 bg-black/50 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-4 rounded-full border border-white/15" />
                    <div className="absolute inset-9 rounded-full border border-white/15" />
                    <div
                      className="radar-spin absolute inset-0"
                      style={{
                        background:
                          "conic-gradient(from 0deg, transparent 0deg, transparent 290deg, rgba(0,112,243,0.45) 355deg, rgba(255,0,102,0.85) 360deg)",
                      }}
                    />
                    <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
                    <span className="absolute top-6 right-8 h-2 w-2 rounded-full bg-[#FF0066] animate-ping" />
                    <span className="absolute bottom-8 left-7 h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                  </div>
                </div>

                {/* Animated Bar Graph */}
                <div className="sm:col-span-8 h-32 rounded-2xl bg-black/45 border border-white/10 p-3 flex items-end gap-1.5">
                  {DEMO_BARS.map((val, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ scaleY: 0.2 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.55, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: `${val}%`,
                        transformOrigin: "50% 100%",
                        background:
                          idx >= 7
                            ? "linear-gradient(180deg, #FF0066 0%, #0070F3 100%)"
                            : "linear-gradient(180deg, #38BDF8 0%, rgba(0,112,243,0.45) 100%)",
                      }}
                      className="flex-1 rounded-t-md"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
                <span className="text-white/65">
                  {user
                    ? "Your private graphs, CRM & AI chat are unlocked."
                    : "Sign in to unlock your own live graphs, CRM & AI chat."}
                </span>
                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#080406] px-4 py-1.5 text-[11px] font-bold hover:bg-[#38BDF8] transition shrink-0"
                >
                  {user ? "Open Live Dashboard" : "Sign In →"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 4 — COMPACT USD PRICING (Clean, Zero Extra Bloat)         */}
      {/* ================================================================= */}
      <section
        id="pricing"
        className="relative bg-[#080406] px-4 sm:px-8 py-20 border-t border-white/10 scroll-mt-12"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#FF4D94]">
                Launch Sale · 20% Off First 2 Months (USD)
              </span>
              <h2 className="font-condensed-italic text-4xl sm:text-5xl font-black text-white mt-1">
                Pick Your AI Fleet
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-full bg-white/10 border border-white/15 p-1 text-xs font-bold">
                {(["small", "big"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSegment(s)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      segment === s ? "bg-[#0070F3] text-white" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {s === "small" ? "Small Biz" : "Big Biz"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-full bg-white/10 border border-white/15 p-1 text-xs font-bold">
                {(["promo", "monthly", "annual"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCycle(c)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      cycle === c ? "bg-white text-[#080406]" : "text-white/70 hover:text-white"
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
                  className={`rounded-3xl border p-6 flex flex-col gap-4 transition ${
                    p.popular
                      ? "bg-gradient-to-b from-[#1E0814] to-[#0B0609] border-[#FF0066]/70 shadow-[0_18px_48px_rgba(255,0,102,0.22)]"
                      : "bg-white/[0.04] border-white/15 hover:border-white/35"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{p.name}</h3>
                    {p.popular && (
                      <span className="rounded-full bg-[#FF0066] text-white text-[10px] font-bold uppercase px-2.5 py-0.5">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-condensed-italic text-4xl font-black text-white tabular-nums">
                      {displayPrice}
                    </span>
                    <span className="text-xs text-white/60">{suffix}</span>
                  </div>
                  <p className="text-xs text-white/70">
                    {p.agents} AI {p.agents === 1 ? "Agent" : "Agents"} · {p.note}
                  </p>
                  <p className="text-[11px] text-white/50">
                    {cycle === "promo" ? `Reg. $${p.monthly.toLocaleString("en-US")}/mo · 7-day refund` : "USD via PayPal · 7-day refund"}
                  </p>
                  <Link
                    href={user ? `/billing?plan=${p.id}` : `/signup?plan=${p.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                    className={`mt-auto rounded-full py-2.5 text-center text-xs font-bold transition ${
                      p.popular
                        ? "bg-[#FF0066] text-white hover:bg-[#E00059]"
                        : "bg-white text-[#080406] hover:bg-[#0070F3] hover:text-white"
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
      {/*  SECTION 5 — CIRO (1:1) LAYERED EXTRUDED FAQ ACCORDION             */}
      {/* ================================================================= */}
      <section
        id="faq"
        className="relative overflow-hidden bg-gradient-to-b from-[#080406] via-[#13080F] to-[#080406] px-4 sm:px-8 py-20 scroll-mt-12"
      >
        <div className="max-w-4xl mx-auto">
          <h2 className="font-condensed-italic faq-extrude text-4xl sm:text-6xl font-black text-white text-center mb-12 tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-white/15 bg-white/[0.04] backdrop-blur-md px-5 py-4 open:border-[#FF0066]/60 transition"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-white">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#FF4D94] transition-transform group-open:rotate-180 shrink-0" />
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-white/75 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 6 — CIRO (1:1) WHITE SQUARE (! -> ✓) JOIN US EMBLEM       */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#080406] to-[#1A1619] px-4 sm:px-8 pt-12 pb-20">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <motion.button
            type="button"
            onClick={() => setEmblemReady((v) => !v)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Toggle confirmation mark"
            className="mx-auto h-40 w-40 sm:h-48 sm:w-48 rounded-2xl bg-white text-[#080406] flex items-center justify-center shadow-[0_24px_70px_rgba(255,0,102,0.22)] cursor-pointer"
          >
            <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-full border-[6px] border-[#080406] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {emblemReady ? (
                  <motion.div
                    key="check"
                    initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                  >
                    <Check className="w-16 h-16 stroke-[3]" />
                  </motion.div>
                ) : (
                  <motion.span
                    key="bang"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    className="font-condensed-italic text-6xl font-black leading-none"
                  >
                    !
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.button>

          <div>
            <h2 className="font-condensed-italic text-4xl sm:text-5xl font-black text-white">
              Join Us
            </h2>
            <p className="text-sm text-white/70 mt-2">
              Start with a free live website scan — sign in whenever you want live graphs &amp; AI chat.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="rounded-full bg-[#0070F3] hover:bg-[#0059C9] text-white px-7 py-3 text-xs font-bold uppercase tracking-wider transition shadow-[0_12px_30px_rgba(0,112,243,0.42)]"
            >
              {user ? "Go to Dashboard →" : "Create Free Account →"}
            </Link>
            <Link
              href="/analyze"
              className="rounded-full bg-white/10 border border-white/25 hover:bg-white/20 text-white px-6 py-3 text-xs font-bold uppercase tracking-wider transition"
            >
              Full Website Scanner
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#060406] border-t border-white/10 px-5 pt-10 pb-24 text-[11px] text-white/60">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <span className="h-5 w-5 rounded-full bg-[#0070F3] flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </span>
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
