"use client"

import Link from "next/link"
import { VoiceCommandAgent } from "@/components/voice-command-agent"

export function Hero() {
  return (
    <section className="hero-glow px-5 pt-16 pb-20 md:pt-20 md:pb-24">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 mb-6">
          <span className="h-2 w-2 rounded-full bg-emerald-400 dot-live" />
          20 AI Agents • Voice & Chat Powered
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.08] mb-5">
          Run your entire business with{" "}
          <span className="text-sky-400">GrowthAI</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Talk by voice or chat in Hindi or English. One command builds your AI sales, email, WhatsApp, and CRM workforce — fast, simple, and ready 24/7.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <Link href="/billing" className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold">
            Hire Your AI Team →
          </Link>
          <Link
            href="/analyze"
            className="px-6 py-3 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            Free Website Scan
          </Link>
        </div>

        <VoiceCommandAgent />
      </div>
    </section>
  )
}
