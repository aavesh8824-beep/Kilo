import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { SleekoStage } from "@/components/sleeko-stage"
import { CinematicStory } from "@/components/cinematic-story"
import { AgentsGrid } from "@/components/agents-grid"
import { Pricing } from "@/components/pricing"
import { GrowthLogo } from "@/components/growth-logo"
import { CinematicBgCanvas } from "@/components/cinematic-bg-canvas"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAF5FF] text-[#111827]">
      {/* Signature black -> royal purple -> neon lilac -> lavender-white showcase wrapper with rich cinematic FX */}
      <div className="sleeko-canvas">
        <Navigation />
        <SleekoStage />
      </div>

      {/* Full-depth cinematic animated background (robots, circuits, data packets & growth bars) */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#FAF5FF] via-white to-[#F5F3FF]">
        <CinematicBgCanvas />
        <div className="relative z-10">
          {/* Scroll-revealed cinematic workflow pipeline, ROI comparison & security stack */}
          <CinematicStory />

          {/* Diagonal crossing agent marquee + opposing diagonal sliding rows */}
          <AgentsGrid />

          {/* Complete USD pricing: 20% promo, regular monthly, annual, 4 FREE bonuses & Membership Club */}
          <Pricing />
        </div>
      </div>

      <footer className="bg-[#050507] text-purple-100 px-5 py-14 border-t border-purple-900/40">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <GrowthLogo size={28} />
            <p className="text-purple-200/80 max-w-sm leading-relaxed">
              Autonomous AI Workforce with 20 specialized agents, voice intro & commands, Gmail OAuth sending, installable PWA app, and USD-only pricing.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold">
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">PWA Ready</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">10 Languages (RTL)</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">Google Sign-In</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">USD Billing</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">Gmail OAuth</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Product</h4>
            <div className="flex flex-col gap-2 text-purple-200/85">
              <Link href="/#workforce" className="hover:text-white transition">20 AI Agents</Link>
              <Link href="/#pricing" className="hover:text-white transition">Pricing & Annual USD</Link>
              <Link href="/analyze" className="hover:text-white transition">Website Analyzer</Link>
              <Link href="/dashboard" className="hover:text-white transition">Live Dashboard</Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Account</h4>
            <div className="flex flex-col gap-2 text-purple-200/85">
              <Link href="/billing" className="hover:text-white transition">Billing & Checkout</Link>
              <Link href="/settings" className="hover:text-white transition">Security & Gmail Settings</Link>
              <Link href="/login" className="hover:text-white transition">Owner / Account Sign In</Link>
              <Link href="/signup" className="hover:text-white transition">Start Free Trial</Link>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-purple-300/75">
          <span>© 2026 GrowthAI. All rights reserved.</span>
          <span>20% Off Launch Promo · Standard $1,999–Autonomous $5,999/mo · Annual $25,000–$59,999/yr USD</span>
        </div>
      </footer>
    </main>
  )
}
