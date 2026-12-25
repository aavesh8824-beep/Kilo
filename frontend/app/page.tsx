import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { SleekoStage } from "@/components/sleeko-stage"
import { AgentsGrid } from "@/components/agents-grid"
import { Pricing } from "@/components/pricing"
import { GrowthLogo } from "@/components/growth-logo"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAF5FF] text-[#111827]">
      {/* Exact Instagram reel black -> royal purple -> neon lilac -> lavender-white showcase wrapper */}
      <div className="sleeko-canvas">
        <Navigation />
        <SleekoStage />
      </div>

      <AgentsGrid />
      <Pricing />

      <footer className="bg-[#050507] text-purple-200 px-5 py-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <GrowthLogo size={24} />
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/analyze" className="hover:text-white">Analyze</Link>
            <Link href="/billing" className="hover:text-white">Billing</Link>
            <Link href="/settings" className="hover:text-white">Settings</Link>
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
          </div>
          <span className="text-purple-300/70">© 2026 GrowthAI</span>
        </div>
      </footer>
    </main>
  )
}
