import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Hero } from "@/components/hero"
import { AgentsGrid } from "@/components/agents-grid"
import { Pricing } from "@/components/pricing"
import { GrowthLogo } from "@/components/growth-logo"

const STEPS = [
  {
    num: "01",
    title: "Talk or type your goal",
    desc: "Use the built-in Voice & Chat Agent in Hindi or English to describe your business.",
  },
  {
    num: "02",
    title: "Connect Gmail in 1 click",
    desc: "Send 500–2,000 emails/day directly from your own Gmail with zero shared limits.",
  },
  {
    num: "03",
    title: "Hire & go live 24/7",
    desc: "Choose 4 to 20 AI agents in USD — track leads, outcomes & revenue from one dashboard.",
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#07090f] text-white">
      <Navigation />
      <Hero />

      {/* Simple 3-Step Hire Flow */}
      <section className="px-5 py-16 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STEPS.map((step) => (
              <div key={step.num} className="card-modern rounded-2xl p-6">
                <div className="text-xs font-bold text-sky-400 mb-2">{step.num}</div>
                <h2 className="text-lg font-bold text-white mb-1.5">{step.title}</h2>
                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AgentsGrid />
      <Pricing />

      <footer className="border-t border-white/10 px-5 py-10 mt-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <GrowthLogo size={24} />
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/analyze" className="hover:text-white">Analyze</Link>
            <Link href="/billing" className="hover:text-white">Billing</Link>
            <Link href="/settings" className="hover:text-white">Settings</Link>
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
          </div>
          <span>© 2026 GrowthAI</span>
        </div>
      </footer>
    </main>
  )
}
