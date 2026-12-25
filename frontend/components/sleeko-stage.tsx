"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { GrowthLogo } from "@/components/growth-logo"
import { VoiceCommandAgent } from "@/components/voice-command-agent"

type TabId = "intro" | "problem" | "use-case" | "cta"

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "intro", label: "Intro" },
  { id: "problem", label: "Problem" },
  { id: "use-case", label: "Use Case" },
  { id: "cta", label: "Call to Action" },
]

const TICKS = Array.from({ length: 36 })

export function SleekoStage() {
  const [activeTab, setActiveTab] = useState<TabId>("intro")
  const [autoPlay, setAutoPlay] = useState(true)

  useEffect(() => {
    if (!autoPlay) return
    const timer = window.setInterval(() => {
      setActiveTab((prev) => {
        const idx = TABS.findIndex((t) => t.id === prev)
        return TABS[(idx + 1) % TABS.length].id
      })
    }, 6500)
    return () => window.clearInterval(timer)
  }, [autoPlay])

  function selectTab(id: TabId) {
    setAutoPlay(false)
    setActiveTab(id)
  }

  return (
    <section className="px-4 sm:px-6 pt-3 pb-16">
      <div className="max-w-5xl mx-auto">
        {/* Subtle centered brand label above stage (matches "sleeko" reel top mark) */}
        <div className="flex justify-center mb-3 opacity-85">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-purple-200">
            <GrowthLogo size={16} showText={false} />
            GrowthAI Interactive Showcase
          </span>
        </div>

        {/* Main Rounded Showcase Stage */}
        <div className="sleeko-stage overflow-hidden relative min-h-[430px] sm:min-h-[480px] flex flex-col">
          {activeTab === "intro" && (
            <div className="mesh-pastel flex-1 flex flex-col items-center justify-center px-6 py-12 text-center relative">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6D28D9] mb-4">
                Autonomous AI Workforce
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#1E0A5E] leading-[1.06] mb-4 max-w-3xl">
                Run Everything With{" "}
                <span className="text-[#7C3AED]">GrowthAI</span>
              </h1>
              <p className="text-sm sm:text-base text-[#4B5563] max-w-xl mb-7">
                20 specialized AI agents that talk by voice, send emails from your own Gmail, score leads, and book meetings 24/7.
              </p>

              {/* Frosted glass command bar mirroring HowDo hero */}
              <div className="w-full max-w-2xl rounded-2xl bg-white/75 border border-white shadow-[0_12px_40px_rgba(109,40,217,0.14)] p-2">
                <VoiceCommandAgent />
              </div>
            </div>
          )}

          {activeTab === "problem" && (
            <div className="wireframe-grid flex-1 flex flex-col items-center justify-center px-6 py-14 text-center relative">
              {/* Stretched editorial grid word mirroring the reel's "S im  pl e" frame */}
              <div className="w-full max-w-3xl flex items-center justify-between text-4xl sm:text-6xl md:text-7xl font-medium text-[#2E1065] tracking-wide mb-8 select-none">
                <span>S</span>
                <span>i</span>
                <span>m</span>
                <span className="w-6 sm:w-12" />
                <span>p</span>
                <span>l</span>
                <span>e</span>
              </div>
              <p className="text-base sm:text-lg font-medium text-[#2E1065] max-w-xl mb-6">
                Other agencies charge <span className="font-bold text-[#6D28D9]">$1,500+/mo</span> for a single AI bot.
                GrowthAI replaces the entire manual chase with <span className="font-bold">4–20 real agents</span> in one workspace.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl w-full text-left">
                {[
                  { label: "Missed Leads", value: "0%", note: "Instant voice & chat reply" },
                  { label: "Email Limit", value: "Your Gmail", note: "500–2,000/day free" },
                  { label: "Setup Steps", value: "1 Click", note: "No coding required" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white/85 border border-purple-200 p-4 shadow-sm"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-purple-600 font-semibold">{stat.label}</div>
                    <div className="text-xl font-bold text-[#1E0A5E] mt-1">{stat.value}</div>
                    <div className="text-xs text-[#6B7280]">{stat.note}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "use-case" && (
            <div className="mesh-pastel flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center px-6 sm:px-10 py-10">
              <div className="text-left space-y-4">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-100 text-[#6D28D9]">
                  Live Split-Screen Workflow
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E] leading-tight">
                  One voice command launches your whole sales team.
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Speak in Hindi or English → AI Lead Intelligence scores every website → AI Email sends from your own Gmail → AI Calendar books the deal.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/dashboard"
                    className="px-5 py-2.5 rounded-full bg-[#6D28D9] text-white text-xs font-semibold hover:bg-[#5B21B6] transition"
                  >
                    Open Live Dashboard
                  </Link>
                  <Link
                    href="/analyze"
                    className="px-5 py-2.5 rounded-full bg-white text-[#1E0A5E] border border-purple-200 text-xs font-semibold hover:bg-purple-50 transition"
                  >
                    Scan a Website
                  </Link>
                </div>
              </div>

              {/* Clean mobile-style product details card mirroring step_14.png */}
              <div className="rounded-3xl bg-white border border-[#EDE9FE] shadow-[0_18px_50px_rgba(46,16,101,0.16)] p-5 max-w-sm mx-auto w-full text-left">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                  <span className="text-sm font-bold text-[#111827]">Live Agent Run</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    Active
                  </span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-gray-50">
                    <span className="text-gray-500">AI Brain</span>
                    <span className="font-semibold text-[#111827]">OpenRouter + Groq</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-50">
                    <span className="text-gray-500">Email Engine</span>
                    <span className="font-semibold text-[#111827]">Gmail OAuth Ready</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-50">
                    <span className="text-gray-500">Agents Active</span>
                    <span className="font-semibold text-[#6D28D9]">20 / 20 Live</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Starting Promo</span>
                    <span className="font-semibold text-[#111827]">$1,599/mo (2 mo)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-5">
                  <Link
                    href="/settings"
                    className="py-2 rounded-full bg-[#F3F4F6] text-[#111827] text-xs font-semibold text-center hover:bg-gray-200"
                  >
                    Settings
                  </Link>
                  <Link
                    href="/billing"
                    className="py-2 rounded-full bg-[#6D28D9] text-white text-xs font-semibold text-center hover:bg-[#5B21B6]"
                  >
                    Hire Team
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === "cta" && (
            <div className="sky-cloud-stage flex-1 flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="spin-slow mb-6">
                <GrowthLogo size={76} showText={false} />
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#1E0A5E] tracking-tight mb-3">
                Ready to deploy GrowthAI?
              </h2>
              <p className="text-sm sm:text-base text-[#1F2937] max-w-md mb-7">
                20% off your first 2 months in USD. Connect Gmail, launch 4–20 AI agents, and install on mobile or desktop.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signup?plan=standard"
                  className="px-7 py-3 rounded-full bg-[#6D28D9] text-white text-sm font-semibold shadow-lg hover:bg-[#5B21B6] transition"
                >
                  Try For Free →
                </Link>
                <Link
                  href="/billing"
                  className="px-7 py-3 rounded-full bg-white text-[#111827] text-sm font-semibold shadow-md hover:bg-gray-50 transition"
                >
                  See USD Pricing
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Exact 4 Bottom Progress Tabs: Intro | Problem | Use Case | Call to Action */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-5">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`relative overflow-hidden h-12 rounded-[12px] text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#0A0A0A] text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
                    : "bg-white text-[#0A0A0A] shadow-[0_6px_20px_rgba(46,16,101,0.14)] hover:bg-purple-50"
                }`}
              >
                {active && <span className="tab-beam" aria-hidden="true" />}
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Minimalist Vertical Tick Scrubber Bar */}
        <div className="flex items-center justify-between px-2 mt-4 opacity-50" aria-hidden="true">
          {TICKS.map((_, i) => (
            <span
              key={i}
              className="w-[1.5px] rounded-full bg-[#581C87]"
              style={{ height: i % 6 === 0 ? "12px" : "7px" }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
