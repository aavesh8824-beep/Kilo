"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Globe,
  HardDrive,
  Lock,
  Mail,
  Mic,
  ScanSearch,
  Smartphone,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react"

const PIPELINE = [
  {
    step: "01",
    title: "Speak or Type",
    desc: "Tell the Voice Command Agent your goal in Hindi, English, or any of 6 languages.",
    icon: Mic,
    badge: "Voice + Chat",
  },
  {
    step: "02",
    title: "Scan & Strategize",
    desc: "Website Intelligence finds bottlenecks, scores leads, and maps quick wins.",
    icon: ScanSearch,
    badge: "Real Analysis",
  },
  {
    step: "03",
    title: "Execute Automatically",
    desc: "20 agents run workflows, send emails from your own Gmail, and reply 24/7.",
    icon: Workflow,
    badge: "12 Live Tools",
  },
  {
    step: "04",
    title: "Track & Close",
    desc: "Every booked meeting, deal stage, and outcome updates live in your dashboard.",
    icon: TrendingUp,
    badge: "USD Revenue",
  },
]

const STACK_PILLARS = [
  { icon: Mail, title: "Your Own Gmail", note: "500–2,000 emails/day free per user via OAuth" },
  { icon: Lock, title: "Owner Security Center", note: "HTTP-only cookies, session revoke & audit logs" },
  { icon: HardDrive, title: "Browser Chat Privacy", note: "IndexedDB stores chat history on your device" },
  { icon: Smartphone, title: "Installable PWA App", note: "Runs like a native app on phone & desktop" },
  { icon: Globe, title: "6 Global Languages", note: "EN, HI, ES, AR (RTL), FR & DE built-in" },
  { icon: Sparkles, title: "Zero Vendor Lock-in", note: "Bring your own WhatsApp & Voice keys anytime" },
]

export function CinematicStory() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF5FF] via-white to-[#FAF5FF] px-5 py-20 border-t border-purple-100/80">
      <div className="max-w-5xl mx-auto space-y-20">
        {/* 4-Step Animated Cinematic Pipeline */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9] mb-3">
              <Sparkles className="w-3 h-3" />
              How GrowthAI Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E] tracking-tight">
              From one voice prompt to autonomous revenue.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {PIPELINE.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.28, delay: idx * 0.04 }}
                  className="card-modern rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#A855F7] text-white shadow-md">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-purple-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1E0A5E]">{item.title}</h3>
                  <p className="text-xs text-[#6B7280] leading-relaxed flex-1">{item.desc}</p>
                  <span className="inline-flex w-fit items-center rounded-full badge-shimmer border border-purple-200/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#5B21B6]">
                    {item.badge}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Cinematic Competitor ROI Comparison Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B0617] via-[#2E1065] to-[#6D28D9] p-7 sm:p-10 text-white shadow-[0_28px_80px_rgba(46,16,101,0.32)]"
        >
          <div className="aurora-orb-a pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C084FC]/35 blur-[90px]" aria-hidden="true" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-100 mb-3">
                Value Advantage
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight mb-3">
                Competitors sell 1 agent for $1,500/mo. GrowthAI gives you 4–20 real agents.
              </h3>
              <p className="text-sm text-purple-100/90 mb-6">
                Lower cost per agent, full multi-tenant security, and your own Gmail sending built right in — billed transparently in USD.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/#pricing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1E0A5E] hover:bg-purple-50 transition"
                >
                  <span>Compare All Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/analyze"
                  className="rounded-full bg-white/10 border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  Try Free Website Scan
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-black/35 border border-white/10 p-5">
                <div className="text-[11px] uppercase tracking-wider text-purple-200">Typical Agency</div>
                <div className="text-3xl font-bold mt-2 line-through opacity-75">$1,500</div>
                <div className="text-xs text-purple-200 mt-1">per single AI bot / month</div>
                <ul className="mt-4 space-y-1.5 text-xs text-purple-100/80">
                  <li>× Shared email limits</li>
                  <li>× No full workforce sync</li>
                  <li>× Extra setup retainers</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-white text-[#1E0A5E] p-5 shadow-xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">GrowthAI Autonomous</div>
                <div className="text-3xl font-bold mt-2">$240</div>
                <div className="text-xs text-[#6B7280] mt-1">per agent / mo (promo, 20 agents)</div>
                <ul className="mt-4 space-y-1.5 text-xs text-[#374151] font-medium">
                  <li>✓ Own Gmail OAuth included</li>
                  <li>✓ Voice + CRM + Workflows</li>
                  <li>✓ 20% off first 2 months</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Built-In Security & Included Stack Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {STACK_PILLARS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.24, delay: idx * 0.025 }}
                className="flex items-start gap-3 rounded-2xl bg-white border border-purple-100 p-4 shadow-sm"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#6D28D9]">
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-[#1E0A5E]">{item.title}</h4>
                  <p className="text-xs text-[#6B7280] mt-0.5">{item.note}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
