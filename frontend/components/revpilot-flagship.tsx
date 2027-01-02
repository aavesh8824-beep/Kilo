"use client"

import { FormEvent, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { AnimatePresence, motion } from "framer-motion"
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Database,
  Globe,
  Headphones,
  Lock,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Mic,
  Minus,
  Play,
  Plus,
  ScanSearch,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  X,
} from "lucide-react"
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

const NeuralCore3D = dynamic(
  () => import("@/components/neural-core-3d").then((m) => m.NeuralCore3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="h-44 w-44 rounded-full border border-emerald-400/30 bg-emerald-500/5 animate-pulse" />
      </div>
    ),
  }
)

/* -------------------------------------------------------------------------- */
/*  VERTICAL SEGMENT PLAYBOOKS (Lindy Pattern: Instant Relevance!)             */
/* -------------------------------------------------------------------------- */
const VERTICALS = [
  {
    id: "dental",
    label: "Dental Clinics",
    icon: Stethoscope,
    href: "/solutions/dental-clinics",
    headline: "Capture every patient inquiry before they call another clinic.",
    summary: "Audit your booking funnel, follow up missed WhatsApp leads instantly, and send appointment reminders under your own Gmail.",
    workers: [
      { code: "SL", role: "Intake Closer", task: "Replies to new patient leads & qualifies treatments" },
      { code: "WA", role: "Reminder Agent", task: "1-click WhatsApp confirmations & recall notes" },
      { code: "EM", role: "Inbox Manager", task: "Follow-up drafts inside your verified Gmail OAuth" },
    ],
    workflow: ["Scan clinic website", "Spot missed mobile booking CTA", "Draft patient recall flow", "Human approves & sends"],
  },
  {
    id: "realestate",
    label: "Real Estate",
    icon: Building2,
    href: "/solutions/real-estate",
    headline: "Turn investor traffic into booked viewings 24/7 across Dubai & US.",
    summary: "Qualify buyer budgets, catch WhatsApp source mismatches, and sync every lead across English and Arabic (RTL) automatically.",
    workers: [
      { code: "LI", role: "Investor Scout", task: "Drafts tailored outbound messages from real site data" },
      { code: "VC", role: "Voice Qualifier", task: "Handles 10 languages incl. English & Arabic (RTL)" },
      { code: "CR", role: "Deal Pipeline", task: "Tracks hot inquiries, follow-ups & CRM status" },
    ],
    workflow: ["Audit property hub URL", "Detect lead-tracking gaps", "Score high-intent buyers", "Route hot viewing requests"],
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    icon: ShoppingBag,
    href: "/solutions/ecommerce",
    headline: "Plug checkout leaks and recover abandoned buyers automatically.",
    summary: "Deep-scan product pages for trust & CTA gaps, generate recovery email drafts, and monitor revenue velocity in one private dashboard.",
    workers: [
      { code: "AN", role: "Site Auditor", task: "Deterministic 0–100 conversion & CTA gap scoring" },
      { code: "EM", role: "Recovery Writer", task: "Drafts win-back & follow-up outreach sequences" },
      { code: "SP", role: "Support Concierge", task: "Answers pre-purchase questions before drop-off" },
    ],
    workflow: ["Crawl storefront CTAs", "Flag checkout friction", "Generate draft email copy", "Approve & launch recovery"],
  },
  {
    id: "agency",
    label: "B2B Agencies",
    icon: Target,
    href: "/analyze",
    headline: "Audit 50 prospects in minutes. Walk into every call with proof.",
    summary: "Run read-only deep audits on target websites, extract real conversion gaps, and generate client-ready outreach drafts instantly.",
    workers: [
      { code: "CEO", role: "Fleet Director", task: "Coordinates all 20 specialist AI agents per campaign" },
      { code: "AN", role: "Prospect Scanner", task: "Pulls real gaps, scores & deterministic email drafts" },
      { code: "SL", role: "Outbound Lead", task: "Manages sequence timing, reminders & pipeline stages" },
    ],
    workflow: ["Scan prospect domain", "Extract concrete UX gaps", "Build tailored pitch draft", "Review & send via Gmail"],
  },
]

/* -------------------------------------------------------------------------- */
/*  20 DIGITAL WORKERS ROSTER (11x Pattern: Hire Roles, Not Feature Bullets!) */
/* -------------------------------------------------------------------------- */
type Dept = "all" | "sales" | "marketing" | "ops"
const ROSTER: Array<{ code: string; name: string; dept: Exclude<Dept, "all">; job: string; gate: string }> = [
  { code: "CEO", name: "AI CEO", dept: "ops", job: "Orchestrates team priorities & daily execution map", gate: "Owner Review" },
  { code: "SL", name: "AI Sales Closer", dept: "sales", job: "Qualifies inbound leads & tracks follow-up timing", gate: "Human Send" },
  { code: "LI", name: "AI LinkedIn", dept: "sales", job: "Crafts tailored outbound notes from live site audits", gate: "Draft Only" },
  { code: "EM", name: "AI Email (Gmail)", dept: "sales", job: "Writes outreach & follow-ups in your Gmail OAuth", gate: "Draft Only" },
  { code: "WA", name: "AI WhatsApp", dept: "sales", job: "Builds 1-click reminders & instant buyer replies", gate: "1-Click Open" },
  { code: "VC", name: "AI Voice Agent", dept: "ops", job: "21 neural voices across 10 languages (incl. Hindi/RTL)", gate: "Live Toggle" },
  { code: "CR", name: "AI CRM Analyst", dept: "ops", job: "Logs pipeline stages, notes & saved audit scores", gate: "Private DB" },
  { code: "AN", name: "Site Auditor", dept: "marketing", job: "Read-only deep scan extracting CTAs & lead leaks", gate: "Read-Only" },
  { code: "SE", name: "SEO Strategist", dept: "marketing", job: "Maps search intent, meta gaps & landing structure", gate: "Draft Plan" },
  { code: "CT", name: "Content Writer", dept: "marketing", job: "Creates landing copy, hooks & trust summaries", gate: "Editable" },
  { code: "AD", name: "Ad Copywriter", dept: "marketing", job: "Drafts conversion angles for US & UAE audiences", gate: "Editable" },
  { code: "PR", name: "Proposal Builder", dept: "sales", job: "Turns audit gaps into client-ready scope outlines", gate: "Review PDF" },
  { code: "FU", name: "Follow-Up Engine", dept: "sales", job: "Tracks quiet threads & nudges at optimal intervals", gate: "Draft Only" },
  { code: "SP", name: "Support Desk", dept: "ops", job: "Answers FAQs & routes urgent tickets cleanly", gate: "Escalates" },
  { code: "PM", name: "Payment Chaser", dept: "ops", job: "Prepares polite due-date & invoice reminder drafts", gate: "Human Send" },
  { code: "RS", name: "Market Researcher", dept: "marketing", job: "Summarizes competitor offers & positioning angles", gate: "Read-Only" },
  { code: "SC", name: "Lead Scorer", dept: "sales", job: "Prioritizes prospects with deterministic 0–100 score", gate: "Transparent" },
  { code: "OB", name: "Onboarding Guide", dept: "ops", job: "Sets up niche, voice, language & Gmail preferences", gate: "Guided" },
  { code: "QA", name: "Brand Guard", dept: "marketing", job: "Checks tone consistency & removes risky claims", gate: "Guardrail" },
  { code: "RP", name: "Revenue Reporter", dept: "ops", job: "Compiles private workspace graphs & pipeline status", gate: "Per-Tenant" },
]

/* -------------------------------------------------------------------------- */
/*  PRICING (Goldilocks 3-Tier Small Biz + 4-Tier Big Biz + USD/AED Ref!)     */
/* -------------------------------------------------------------------------- */
const PLANS = [
  { id: "mini_starter", seg: "small", name: "Mini Starter", agents: 1, monthly: 99, promo: 79.2, annual: 950, note: "Solo founders · 250 leads" },
  { id: "small_biz", seg: "small", name: "Small Biz", agents: 2, monthly: 299, promo: 239.2, annual: 2870, note: "Clinics & local · 1,000 leads", popular: true },
  { id: "growth_lite", seg: "small", name: "Growth Lite", agents: 3, monthly: 599, promo: 479.2, annual: 5750, note: "Scaling teams · Proposal PDF" },
  { id: "agency_starter", seg: "big", name: "Agency Starter", agents: 8, monthly: 1999, promo: 1599.2, annual: 19190, note: "8 agents · 10k leads" },
  { id: "agency_pro", seg: "big", name: "Agency Pro", agents: 12, monthly: 2999, promo: 2399.2, annual: 28790, note: "12 agents · Priority queue", popular: true },
  { id: "business_os", seg: "big", name: "Business OS", agents: 16, monthly: 3999, promo: 3199.2, annual: 38390, note: "16 agents · Multi-brand" },
  { id: "full_fleet", seg: "big", name: "Full Fleet 20", agents: 20, monthly: 5999, promo: 4799.2, annual: 57590, note: "All 20 agents · Full suite" },
]

const AED_RATE = 3.6725

const FAQS = [
  {
    q: "How is RevPilot different from a generic AI chatbot?",
    a: "RevPilot gives you 20 specialized digital workers with clear roles — from scanning live prospect websites and scoring conversion gaps (0–100) to drafting Gmail OAuth emails, WhatsApp reminders, and tracking CRM stages with human-in-the-loop approval before anything sends.",
  },
  {
    q: "Do I stay in control of my emails and data?",
    a: "Yes. Every account is multi-tenant isolated and connects to your own Gmail OAuth inbox. Outreach defaults to read-only scans and draft-first approval — zero spam blasts from shared servers.",
  },
  {
    q: "What should I configure in /settings right after signing up?",
    a: "Connect Gmail OAuth, choose your language (10 languages including English, Hindi, and Arabic RTL), pick your Target Business Niche, test your Studio Neural Voice (Edge TTS), and optionally add your own Twilio/Telnyx/Plivo/Vobiz phone credentials.",
  },
  {
    q: "How does USD / AED billing and the 7-day refund work?",
    a: "All plans are billed securely in USD via PayPal (with an approximate AED conversion toggle for UAE/Dubai teams). First 2 months include 20% off launch pricing, and every plan carries a 7-day refund guarantee.",
  },
]

/* -------------------------------------------------------------------------- */
/*  COMPONENT — Original 2026 Flagship: Obsidian x Alabaster x Emerald/Sapphire*/
/* -------------------------------------------------------------------------- */
export function RevPilotFlagship() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [verticalId, setVerticalId] = useState("dental")
  const [dept, setDept] = useState<Dept>("all")
  const [consoleMode, setConsoleMode] = useState<"scan" | "voice">("scan")
  const [segment, setSegment] = useState<"small" | "big">("small")
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")
  const [currency, setCurrency] = useState<"USD" | "AED">("USD")

  // Live audit state
  const [scanUrl, setScanUrl] = useState("")
  const [scanLoading, setScanLoading] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<WebsiteAnalysisResult | null>(null)
  const [copied, setCopied] = useState(false)

  const syncAuth = useCallback(async () => {
    setUser(getCachedUser())
    try {
      setUser(await authApi.me())
    } catch {
      setUser(getCachedUser())
    }
  }, [])

  useEffect(() => {
    syncAuth()
    const fn = () => syncAuth()
    window.addEventListener(AUTH_CHANGE_EVENT, fn)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, fn)
  }, [syncAuth])

  async function runScan(e: FormEvent) {
    e.preventDefault()
    const target = scanUrl.trim()
    if (!target) {
      setScanError("Enter a website URL like https://yourbusiness.com")
      return
    }
    setScanError(null)
    setScanResult(null)
    setScanLoading(true)
    const section = document.getElementById("console")
    section?.scrollIntoView({ behavior: "smooth", block: "start" })
    try {
      const res = user
        ? await dashboardApi.analyzeWebsite(target)
        : await dashboardApi.analyzeWebsitePublic(target)
      setScanResult(res)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        try {
          setScanResult(await dashboardApi.analyzeWebsitePublic(target))
          return
        } catch (fb) {
          setScanError(fb instanceof ApiError ? fb.message : "Live scan failed.")
          return
        }
      }
      setScanError(err instanceof ApiError ? err.message : "Scan unavailable on preview host. Try on revpilothq.pages.dev.")
    } finally {
      setScanLoading(false)
    }
  }

  const activeVertical = VERTICALS.find((v) => v.id === verticalId) || VERTICALS[0]
  const filteredRoster = dept === "all" ? ROSTER : ROSTER.filter((a) => a.dept === dept)
  const visiblePlans = PLANS.filter((p) => p.seg === segment)

  function formatMoney(usd: number) {
    const val = currency === "USD" ? usd : usd * AED_RATE
    const formatted = val.toLocaleString("en-US", {
      minimumFractionDigits: currency === "USD" && usd % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: currency === "USD" && usd % 1 !== 0 ? 2 : 0,
    })
    return currency === "USD" ? `$${formatted}` : `AED ${formatted}`
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#070A0F] text-[#F8FAFC]">
      {/* Architectural Faint Grid Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
        aria-hidden="true"
      />

      {/* ================================================================= */}
      {/*  0. FLOATING ARCHITECTURAL GLASS NAVBAR                            */}
      {/* ================================================================= */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070A0F]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0" aria-label="RevPilot Home">
            <img
              src="/revpilot-mark.jpg?v=11"
              alt="RevPilot Logo"
              width={30}
              height={30}
              className="h-[30px] w-[30px] rounded-[24%] object-cover ring-1 ring-emerald-400/40"
            />
            <span className="text-[15px] font-bold tracking-tight text-white">
              Rev<span className="text-emerald-400">Pilot</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            <a href="#playbooks" className="hover:text-white transition">Industries</a>
            <a href="#console" className="hover:text-white transition">Action Canvas</a>
            <a href="#roster" className="hover:text-white transition">20 AI Workers</a>
            <a href="#demo" className="hover:text-white transition">Demo &amp; Trust</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex items-center text-xs font-semibold text-slate-200 hover:text-white px-3 py-1.5"
            >
              {user ? "Dashboard" : "Sign In"}
            </Link>
            <Link
              href={user ? "/settings" : "/signup"}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#04130D] px-4 py-2 text-xs font-bold transition shadow-[0_0_24px_rgba(16,185,129,0.32)]"
            >
              <span>{user ? "Settings" : "Deploy Free"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden h-9 w-9 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center text-white"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden border-t border-white/10 bg-[#0D121B] px-5 py-4 flex flex-col gap-3 text-sm font-medium text-slate-200"
            >
              <a href="#playbooks" onClick={() => setMenuOpen(false)}>Industries</a>
              <a href="#console" onClick={() => setMenuOpen(false)}>Action Canvas</a>
              <a href="#roster" onClick={() => setMenuOpen(false)}>20 AI Workers</a>
              <a href="#demo" onClick={() => setMenuOpen(false)}>Demo &amp; Trust</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <Link href="/login" className="flex-1 text-center rounded-full border border-white/20 py-2 text-xs font-bold">Sign In</Link>
                <Link href={user ? "/dashboard" : "/signup"} className="flex-1 text-center rounded-full bg-emerald-500 text-[#04130D] py-2 text-xs font-bold">
                  {user ? "Dashboard" : "Deploy Free"}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ================================================================= */}
      {/*  1. HERO — Outcome Clarity + Inline Scan + Real 3D Neural Core     */}
      {/* ================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-12 sm:pt-16 pb-16 lg:pb-24">
        {/* Ambient Sapphire + Emerald Radial Glow */}
        <div
          className="pointer-events-none absolute -top-20 right-0 w-[560px] h-[560px] rounded-full opacity-30 blur-[120px]"
          style={{ background: "radial-gradient(circle, #3B82F6 0%, #10B981 50%, transparent 75%)" }}
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left: High-Conviction 3-Second Outcome Copy */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold text-emerald-300"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              20 Specialized AI Workers · Draft-First Safety
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-6xl font-extrabold tracking-[-0.035em] leading-[1.03] text-white"
            >
              Hire the AI team that{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                never misses a lead.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.6 }}
              className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl"
            >
              Audit any website in seconds, score real conversion gaps, draft Gmail OAuth &amp; WhatsApp outreach, and manage your pipeline across 10 languages — with human approval before anything sends.
            </motion.p>

            {/* Primary Above-the-Fold Interactive Proof Input (Linear/Clay Pattern!) */}
            <motion.form
              onSubmit={runScan}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl bg-[#0D121B] border border-white/15 focus-within:border-emerald-400/60 shadow-[0_20px_50px_rgba(0,0,0,0.45)] max-w-xl transition"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5">
                <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                <input
                  type="text"
                  inputMode="url"
                  value={scanUrl}
                  onChange={(e) => setScanUrl(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  aria-label="Website URL to audit free"
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={scanLoading}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04130D] px-5 py-3 text-xs font-extrabold uppercase tracking-wider transition shrink-0 disabled:opacity-60"
              >
                {scanLoading ? "Scanning..." : "Scan Free →"}
              </button>
            </motion.form>

            {/* Secondary Action + Honest Trust Micro-Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <a href="#demo" className="inline-flex items-center gap-1.5 text-slate-200 hover:text-emerald-300 font-semibold transition">
                <Play className="w-3.5 h-3.5 fill-current" />
                Watch 24s Demo
              </a>
              <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> No credit card for scan</span>
              <span className="inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-sky-400" /> Your own Gmail OAuth</span>
            </div>
          </div>

          {/* Right: Real 60fps Three.js 3D Revenue Neural Core + Floating Mission Card */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[470px] flex items-center justify-center">
            <NeuralCore3D />

            {/* Floating Live Autonomy Hand-Off Card (2026 Sierra/Linear Pattern!) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="hidden sm:flex flex-col gap-2 absolute bottom-4 left-2 w-64 rounded-2xl border border-white/15 bg-[#0D121B]/90 backdrop-blur-xl p-4 shadow-2xl"
            >
              <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-wider">
                <span className="text-emerald-400 font-bold">● Sample Workflow</span>
                <span className="text-slate-500">Demo</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-200">
                <div className="flex items-center justify-between">
                  <span>01 · Site Scan</span>
                  <span className="font-mono-tech text-sky-300">92/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>02 · Gap Detected</span>
                  <span className="font-mono-tech text-amber-300">WhatsApp CTA</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>03 · Gmail Draft</span>
                  <span className="font-mono-tech text-emerald-400">Ready ✓</span>
                </div>
              </div>
            </motion.div>

            {/* Floating Role Counter Pill */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="hidden sm:flex items-center gap-2.5 absolute top-6 right-2 rounded-2xl border border-white/15 bg-[#0D121B]/90 backdrop-blur-xl px-4 py-2.5 shadow-2xl"
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              <div className="text-left">
                <div className="font-mono-tech text-xs font-bold text-white tabular-nums">20 Agents</div>
                <div className="text-[10px] text-slate-400">10 Languages · 21 Voices</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  2. VERTICAL PLAYBOOK SWITCHER (Lindy Winning Pattern!)            */}
      {/* ================================================================= */}
      <section id="playbooks" className="relative z-10 border-t border-white/10 bg-[#0A0E16] py-16 sm:py-20 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                Built for Your Vertical
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                Pick your business. See your exact AI team.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#070A0F] p-1">
              {VERTICALS.map((v) => {
                const Icon = v.icon
                const active = v.id === verticalId
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVerticalId(v.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-emerald-500 text-[#04130D] shadow-sm"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{v.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeVertical.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border border-white/10 bg-[#0D121B] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
                  {activeVertical.headline}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{activeVertical.summary}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeVertical.workflow.map((step, idx) => (
                    <span
                      key={step}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono-tech text-[10.5px] text-slate-200"
                    >
                      <span className="text-emerald-400 font-bold">0{idx + 1}</span> {step}
                    </span>
                  ))}
                </div>
                <div className="pt-2">
                  <Link
                    href={activeVertical.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    Explore {activeVertical.label} playbook <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {activeVertical.workers.map((w) => (
                  <div
                    key={w.code}
                    className="rounded-2xl border border-white/10 bg-[#070A0F] p-5 flex flex-col gap-3 hover:border-emerald-400/40 transition"
                  >
                    <span className="w-fit rounded-lg bg-blue-500/15 border border-blue-400/30 px-2.5 py-1 font-mono-tech text-[10.5px] font-bold text-sky-300">
                      {w.code}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{w.role}</div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{w.task}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  3. LIVE ACTION CANVAS — Real Audit Scanner + Voice AI Command     */}
      {/* ================================================================= */}
      <section id="console" className="relative z-10 border-t border-white/10 bg-[#070A0F] py-20 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">
                Action Canvas · Live Proof
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                Scan any site or command your AI live.
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-[#0D121B] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setConsoleMode("scan")}
                className={`px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
                  consoleMode === "scan" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                <ScanSearch className="w-3.5 h-3.5" />
                Deep Audit Scanner
              </button>
              <button
                type="button"
                onClick={() => setConsoleMode("voice")}
                className={`px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
                  consoleMode === "voice" ? "bg-emerald-500 text-[#04130D]" : "text-slate-300 hover:text-white"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Voice AI Agent
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Interactive Console */}
            <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0D121B] p-5 sm:p-7 space-y-5">
              {consoleMode === "voice" ? (
                <VoiceCommandAgent dark />
              ) : (
                <>
                  <form onSubmit={runScan} className="flex flex-col sm:flex-row gap-2.5">
                    <div className="flex-1 flex items-center gap-2.5 rounded-xl bg-[#070A0F] border border-white/15 px-3.5 py-3">
                      <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                      <input
                        type="text"
                        inputMode="url"
                        value={scanUrl}
                        onChange={(e) => setScanUrl(e.target.value)}
                        placeholder="https://example-business.com"
                        aria-label="Enter website URL"
                        className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={scanLoading}
                      className="rounded-xl bg-blue-500 hover:bg-blue-400 text-white px-5 py-3 text-xs font-bold uppercase tracking-wider transition disabled:opacity-60 shrink-0"
                    >
                      {scanLoading ? "Auditing..." : "Run Audit →"}
                    </button>
                  </form>

                  {scanError && (
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100 flex items-center justify-between gap-3">
                      <span>{scanError}</span>
                      <Link href="/analyze" className="underline text-white shrink-0">Open /analyze →</Link>
                    </div>
                  )}

                  {scanResult ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-[#070A0F] p-5 space-y-4 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-mono-tech text-[10px] uppercase text-emerald-400">Live Read-Only Audit</div>
                          <div className="text-base font-bold text-white mt-0.5">{scanResult.business_name || scanResult.url}</div>
                        </div>
                        {scanResult.deep_audit && (
                          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2 text-center font-mono-tech tabular-nums">
                            <span className="text-2xl font-bold text-white">{scanResult.deep_audit.overall_score}</span>
                            <span className="text-emerald-300 text-[10px]"> /100</span>
                          </div>
                        )}
                      </div>

                      {scanResult.deep_audit?.draft_outreach_email && (
                        <div className="rounded-xl bg-[#0D121B] border border-white/10 p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tech text-[10px] uppercase text-sky-400">Draft Outreach Email</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(scanResult.deep_audit?.draft_outreach_email || "")
                                setCopied(true)
                                setTimeout(() => setCopied(false), 1800)
                              }}
                              className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-300 hover:text-white"
                            >
                              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              {copied ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <p className="text-slate-200 whitespace-pre-line leading-relaxed">
                            {scanResult.deep_audit.draft_outreach_email}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/analyze?url=${encodeURIComponent(scanResult.url || scanUrl.trim())}`}
                          className="rounded-full border border-white/20 px-4 py-1.5 text-[11px] font-bold text-white hover:bg-white/10 transition"
                        >
                          Full Deep Report →
                        </Link>
                        <Link
                          href={user ? "/dashboard" : "/signup"}
                          className="rounded-full bg-emerald-500 px-4 py-1.5 text-[11px] font-bold text-[#04130D] hover:bg-emerald-400 transition"
                        >
                          {user ? "Open Dashboard →" : "Launch My AI Team →"}
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-white/15 bg-[#070A0F]/60 p-6 text-xs text-slate-400 space-y-2">
                      <div className="font-semibold text-slate-200">What our read-only scan extracts automatically:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {["Booking & mobile CTA friction", "WhatsApp / lead-source mismatch", "Deterministic 0–100 score", "Ready-to-edit outreach draft"].map((t) => (
                          <div key={t} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{t}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Autonomous Hand-Off Flow (Shows exact Human Oversight Gate!) */}
            <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0D121B] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-wider text-slate-300">
                  How Execution Works
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 font-mono-tech text-[9.5px] text-emerald-300 font-bold">
                  Human Gate
                </span>
              </div>

              <div className="space-y-3">
                {[
                  { n: "01", title: "Autonomous Scan", desc: "Checks real HTML, CTAs, tracking & contact paths (read-only).", color: "text-sky-400 border-sky-400/30 bg-sky-500/10" },
                  { n: "02", title: "Deterministic Score", desc: "Grades conversion health 0–100 with transparent gap reasons.", color: "text-emerald-400 border-emerald-400/30 bg-emerald-500/10" },
                  { n: "03", title: "Draft-First Outreach", desc: "Prepares Gmail OAuth & 1-click WhatsApp drafts in your tone.", color: "text-blue-300 border-blue-400/30 bg-blue-500/10" },
                  { n: "04", title: "You Approve & Track", desc: "Nothing blasts blindly — review, approve & monitor live graphs.", color: "text-white border-white/25 bg-white/10" },
                ].map((st) => (
                  <div key={st.n} className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#070A0F] p-4">
                    <span className={`font-mono-tech text-xs font-bold rounded-lg border px-2 py-1 shrink-0 ${st.color}`}>
                      {st.n}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{st.title}</div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{st.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  4. 20 DIGITAL WORKERS ROSTER (11x.ai Pattern!)                    */}
      {/* ================================================================= */}
      <section id="roster" className="relative z-10 border-t border-white/10 bg-[#0A0E16] py-20 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                Digital Headcount · 20 Roles
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                Every role your growth team needs.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#070A0F] p-1 text-xs font-bold">
              {([
                ["all", "All 20"],
                ["sales", "Sales"],
                ["marketing", "Marketing"],
                ["ops", "Ops & Voice"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDept(key)}
                  className={`rounded-full px-3.5 py-1.5 transition ${
                    dept === key ? "bg-white text-[#070A0F]" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredRoster.map((a) => (
              <motion.div
                layout
                key={a.code}
                className="rounded-2xl border border-white/10 bg-[#0D121B] p-4 flex flex-col gap-2.5 hover:border-emerald-400/40 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10.5px] font-bold rounded-md bg-blue-500/15 border border-blue-400/30 text-sky-300 px-2 py-0.5">
                    {a.code}
                  </span>
                  <span className="font-mono-tech text-[9.5px] text-emerald-300 uppercase tracking-wider">
                    {a.gate}
                  </span>
                </div>
                <div className="text-sm font-bold text-white">{a.name}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{a.job}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  5. 24s HD DEMO + ENTERPRISE GUARDRAILS (Sierra Trust Pattern!)    */}
      {/* ================================================================= */}
      <section id="demo" className="relative z-10 border-t border-white/10 bg-[#070A0F] py-20 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-[#0D121B] p-3 shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between px-2 pb-2.5 text-[10.5px] font-mono-tech text-slate-400">
              <span>● 24s Product Walkthrough (720p HD)</span>
              <span className="text-emerald-400">Turn Sound On 🔊</span>
            </div>
            <div className="overflow-hidden rounded-2xl bg-black">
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

          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                Trust &amp; Guardrails
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">
                Built for real businesses, not blind spam.
              </h2>
            </div>

            <div className="space-y-3">
              {[
                { icon: ShieldCheck, title: "Multi-Tenant Isolation", desc: "Private dashboard graphs, CRM leads & audits separated strictly per account." },
                { icon: Mail, title: "Your Own Gmail OAuth", desc: "Send verified outreach from your own domain with full draft-first control." },
                { icon: Headphones, title: "10 Languages & Neural Voice", desc: "English, Hindi, Arabic (RTL) + optional BYO Twilio/Telnyx/Plivo/Vobiz keys." },
                { icon: Sparkles, title: "Founder-Backed & Transparent", desc: "Built by Aavesh Khan (Jodhpur, India) · 7-day refund guarantee · PayPal USD." },
              ].map((t) => {
                const Icon = t.icon
                return (
                  <div key={t.title} className="flex items-start gap-3.5">
                    <span className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{t.title}</div>
                      <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  6. ALABASTER HIGH-TRUST PRICING (US/UAE High-Ticket Psychology!)  */}
      {/* ================================================================= */}
      <section id="pricing" className="relative z-10 bg-[#F6F7F9] text-[#0F172A] py-20 px-4 sm:px-8 border-t border-slate-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-600">
                Launch Pricing · 20% Off First 2 Months
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] mt-1">
                Simple plans. Clear ROI.
              </h2>
              <p className="text-xs text-slate-600 mt-1.5">
                Billed in USD via PayPal · 7-day refund guarantee · Cancel anytime.
                {currency === "AED" && " (AED figures are approximate reference rates.)"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-full bg-white border border-slate-200 p-1 text-xs font-bold shadow-sm">
                {(["small", "big"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSegment(s)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      segment === s ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    {s === "small" ? "Small Biz" : "Big Biz"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-full bg-white border border-slate-200 p-1 text-xs font-bold shadow-sm">
                {(["promo", "monthly", "annual"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCycle(c)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      cycle === c ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    {c === "promo" ? "20% Off" : c === "monthly" ? "Monthly" : "Annual"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-full bg-white border border-slate-200 p-1 text-xs font-bold shadow-sm">
                {(["USD", "AED"] as const).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-3 py-1.5 rounded-full transition ${
                      currency === cur ? "bg-blue-600 text-white" : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 gap-4 ${visiblePlans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"}`}>
            {visiblePlans.map((p) => {
              const rawUsd = cycle === "promo" ? p.promo : cycle === "monthly" ? p.monthly : p.annual
              const suffix = cycle === "annual" ? "/yr" : "/mo"
              const annualSaveUsd = p.monthly * 12 - p.annual
              return (
                <div
                  key={p.id}
                  className={`rounded-3xl border p-6 flex flex-col gap-4 transition ${
                    p.popular
                      ? "bg-[#0F172A] text-white border-emerald-500 shadow-[0_24px_60px_rgba(15,23,42,0.22)] ring-1 ring-emerald-500/40"
                      : "bg-white text-[#0F172A] border-slate-200 shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">{p.name}</h3>
                    {p.popular && (
                      <span className="rounded-full bg-emerald-500 text-[#04130D] text-[10px] font-extrabold uppercase px-2.5 py-0.5">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 font-mono-tech tabular-nums">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">{formatMoney(rawUsd)}</span>
                    <span className={`text-xs ${p.popular ? "text-slate-400" : "text-slate-500"}`}>{suffix}</span>
                  </div>
                  <p className={`text-xs font-medium ${p.popular ? "text-slate-200" : "text-slate-700"}`}>
                    {p.agents} AI {p.agents === 1 ? "Agent" : "Agents"} · {p.note}
                  </p>
                  <p className={`text-[11px] font-mono-tech ${p.popular ? "text-emerald-300" : "text-emerald-700"}`}>
                    {cycle === "annual"
                      ? `Save ${formatMoney(annualSaveUsd)}/yr vs monthly`
                      : cycle === "promo"
                        ? `Reg. ${formatMoney(p.monthly)}/mo · 2 mo promo`
                        : "Flexible monthly · 7-day refund"}
                  </p>
                  <Link
                    href={user ? `/billing?plan=${p.id}` : `/signup?plan=${p.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                    className={`mt-auto rounded-full py-2.5 text-center text-xs font-bold transition ${
                      p.popular
                        ? "bg-emerald-500 text-[#04130D] hover:bg-emerald-400"
                        : "bg-[#0F172A] text-white hover:bg-blue-600"
                    }`}
                  >
                    Start {p.name} →
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  7. FAQ & CLOSING DEPLOY CTA                                       */}
      {/* ================================================================= */}
      <section id="faq" className="relative z-10 bg-[#070A0F] border-t border-white/10 py-20 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="border-t border-white/10">
            {FAQS.map((item) => (
              <details key={item.q} className="group border-b border-white/10 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-white">
                  <span>{item.q}</span>
                  <span className="shrink-0 text-slate-400">
                    <Plus className="w-5 h-5 group-open:hidden" />
                    <Minus className="w-5 h-5 hidden group-open:block text-emerald-400" />
                  </span>
                </summary>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-3xl">{item.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-16 rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-[#0D1A18] via-[#0D121B] to-[#0B1629] p-8 sm:p-12 text-center space-y-5 shadow-2xl">
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Deploy your first AI worker in 60 seconds.
            </h3>
            <p className="text-sm text-slate-300 max-w-xl mx-auto">
              Start with a free read-only website scan, unlock your private workspace graphs &amp; CRM, and connect your own Gmail OAuth when ready.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#04130D] px-8 py-3 text-xs font-extrabold uppercase tracking-wider transition shadow-[0_0_28px_rgba(16,185,129,0.35)]"
              >
                {user ? "Open Dashboard →" : "Create Free Account →"}
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white px-6 py-3 text-xs font-bold transition"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Settings Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 bg-[#05070B] border-t border-white/10 px-5 pt-10 pb-24 text-[11px] text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-white font-semibold">
            <img
              src="/revpilot-mark.jpg?v=11"
              alt="RevPilot Logo"
              width={20}
              height={20}
              className="h-5 w-5 rounded-[24%] object-cover ring-1 ring-emerald-400/40"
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
