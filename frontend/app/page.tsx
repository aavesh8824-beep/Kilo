import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  alternates: {
    canonical: "https://revpilothq.pages.dev/",
  },
}

import { WhiteMotionHero } from "@/components/white-motion-hero"
import { CinematicStory } from "@/components/cinematic-story"
import { AgentsGrid } from "@/components/agents-grid"
import { Pricing } from "@/components/pricing"
import { GrowthLogo } from "@/components/growth-logo"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-zinc-950">
      {/* Clean Gallery-White Kinetic Motion Graphic Hero (zero splash, zero Earth globe) */}
      <WhiteMotionHero />

      {/* Architectural white studio gallery */}
      <div className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8F9FB] to-white">
        <CinematicStory />
        <AgentsGrid />
        <Pricing />
      </div>

      <footer className="bg-[#F8F9FB] text-zinc-700 px-5 pt-14 pb-24 border-t border-zinc-200">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <GrowthLogo size={28} />
            <p className="text-zinc-600 max-w-sm leading-relaxed">
              Autonomous AI Workforce with 20 specialized agents, voice intro &amp; commands, Gmail OAuth sending, installable PWA app, and USD-only pricing.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold">
              <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700">PWA Ready</span>
              <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700">10 Languages (RTL)</span>
              <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700">Google Sign-In</span>
              <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700">USD Billing</span>
              <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-zinc-700">Gmail OAuth</span>
            </div>
            <div className="text-[11px] text-zinc-600 space-y-1 pt-1">
              <p><strong className="text-zinc-950">Built by:</strong> Aavesh Khan · Independent Founder Project (Jodhpur, Rajasthan, India)</p>
              <p><strong className="text-zinc-950">Support Window:</strong> Replies within 24–48 hrs IST · <strong className="text-zinc-950">Billing:</strong> PayPal USD · 7-day refund guarantee</p>
              <p>
                <strong className="text-zinc-950">Live API Health:</strong>{" "}
                <a href="https://growthai-backend-49mp.onrender.com/health" target="_blank" rel="noopener noreferrer" className="underline text-indigo-700 hover:text-zinc-950">
                  status/health check
                </a>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <a
                href="mailto:supportrevpilot@gmail.com?subject=RevPilot%20Inquiry"
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-600 transition"
              >
                Email Support: supportrevpilot@gmail.com
              </a>
              <a
                href="https://x.com/RevPilot20"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:border-zinc-500 transition"
              >
                Follow @RevPilot20 on X
              </a>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-zinc-950 uppercase tracking-wider text-[11px]">Product</h4>
            <div className="flex flex-col gap-2 text-zinc-600">
              <Link href="/#workforce" className="hover:text-zinc-950 transition">20 AI Agents</Link>
              <Link href="/#pricing" className="hover:text-zinc-950 transition">Pricing &amp; Annual USD</Link>
              <Link href="/analyze" className="hover:text-zinc-950 transition">Website Analyzer</Link>
              <Link href="/solutions/dental-clinics" className="hover:text-zinc-950 transition">For Dental Clinics</Link>
              <Link href="/solutions/real-estate" className="hover:text-zinc-950 transition">For Real Estate</Link>
              <Link href="/solutions/ecommerce" className="hover:text-zinc-950 transition">For E-Commerce</Link>
              <Link href="/dashboard" className="hover:text-zinc-950 transition">Live Dashboard</Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-zinc-950 uppercase tracking-wider text-[11px]">Account</h4>
            <div className="flex flex-col gap-2 text-zinc-600">
              <Link href="/billing" className="hover:text-zinc-950 transition">Billing &amp; Checkout</Link>
              <Link href="/settings" className="hover:text-zinc-950 transition">Security &amp; Gmail Settings</Link>
              <Link href="/login" className="hover:text-zinc-950 transition">Sign In</Link>
              <Link href="/signup" className="hover:text-zinc-950 transition">Create Account</Link>
              <Link href="/privacy" className="hover:text-zinc-950 transition">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-zinc-950 transition">Terms of Service</Link>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500">
          <span>© 2026 RevPilot. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-zinc-950 transition">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-950 transition">Terms</Link>
            <a href="mailto:supportrevpilot@gmail.com" className="hover:text-zinc-950 transition">supportrevpilot@gmail.com</a>
            <span>Small Biz $79.20–$479.20 · Big Biz $1,599.20–$4,799.20/mo promo (20% off 2 mo, USD)</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
