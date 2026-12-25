"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"

type Category = "All" | "Strategy" | "Sales" | "Channels" | "Automation"

interface AgentCardItem {
  id: string
  name: string
  description: string
  category: Exclude<Category, "All">
  tool: string
  accent: string
  badge: string
}

const AGENTS: AgentCardItem[] = [
  { id: "ai-ceo", name: "AI CEO", description: "Strategic oversight and executive decision making", category: "Strategy", tool: "analytics + reports", accent: "from-cyan-400 to-blue-500", badge: "text-cyan-300 border-cyan-400/30 bg-cyan-500/10" },
  { id: "ai-business-analyst", name: "AI Business Analyst", description: "Deep business intelligence and KPI insights", category: "Strategy", tool: "analytics + database", accent: "from-blue-400 to-purple-500", badge: "text-blue-300 border-blue-400/30 bg-blue-500/10" },
  { id: "ai-growth-strategist", name: "AI Growth Strategist", description: "High-leverage acquisition & expansion plans", category: "Strategy", tool: "analytics + crm", accent: "from-purple-400 to-pink-500", badge: "text-purple-300 border-purple-400/30 bg-purple-500/10" },
  { id: "ai-lead-intelligence", name: "AI Lead Intelligence", description: "Automated lead scoring and buyer qualification", category: "Sales", tool: "crm + leads", accent: "from-cyan-400 to-emerald-400", badge: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10" },
  { id: "ai-revenue-optimizer", name: "AI Revenue Optimizer", description: "Pricing, deal velocity, and pipeline maximization", category: "Strategy", tool: "analytics + deals", accent: "from-pink-400 to-purple-500", badge: "text-pink-300 border-pink-400/30 bg-pink-500/10" },
  { id: "ai-sales", name: "AI Sales", description: "End-to-end outbound pitching & deal closing", category: "Sales", tool: "crm + email + calendar", accent: "from-pink-500 to-orange-400", badge: "text-pink-300 border-pink-400/30 bg-pink-500/10" },
  { id: "ai-receptionist", name: "AI Receptionist", description: "24/7 front desk, routing & instant inquiry reply", category: "Channels", tool: "crm + email", accent: "from-cyan-400 to-sky-500", badge: "text-cyan-300 border-cyan-400/30 bg-cyan-500/10" },
  { id: "ai-support", name: "AI Support", description: "Instant customer resolution & ticket triage", category: "Channels", tool: "crm + email", accent: "from-emerald-400 to-teal-500", badge: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10" },
  { id: "ai-followup", name: "AI Follow-up", description: "Persistent multi-touch lead nurturing sequences", category: "Sales", tool: "email + crm", accent: "from-purple-400 to-cyan-400", badge: "text-purple-300 border-purple-400/30 bg-purple-500/10" },
  { id: "ai-appointment", name: "AI Appointment", description: "Smart calendar booking & zero-conflict slots", category: "Sales", tool: "calendar + crm", accent: "from-blue-400 to-cyan-400", badge: "text-blue-300 border-blue-400/30 bg-blue-500/10" },
  { id: "ai-voice", name: "AI Voice", description: "Real-time STT / TTS conversational voice agent", category: "Channels", tool: "voice + crm", accent: "from-fuchsia-500 to-pink-500", badge: "text-pink-300 border-pink-400/30 bg-pink-500/10" },
  { id: "ai-email", name: "AI Email", description: "Personalized cold & lifecycle email automation", category: "Channels", tool: "email + crm", accent: "from-sky-400 to-indigo-500", badge: "text-sky-300 border-sky-400/30 bg-sky-500/10" },
  { id: "ai-whatsapp", name: "AI WhatsApp", description: "Verified Cloud API messaging & instant replies", category: "Channels", tool: "whatsapp + crm", accent: "from-emerald-400 to-green-500", badge: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10" },
  { id: "ai-crm", name: "AI CRM", description: "Clean contacts, deals & tenant-safe sync", category: "Automation", tool: "crm", accent: "from-violet-400 to-purple-600", badge: "text-purple-300 border-purple-400/30 bg-purple-500/10" },
  { id: "ai-workflow", name: "AI Workflow", description: "Event-driven multi-step business automations", category: "Automation", tool: "workflow + crm", accent: "from-cyan-400 to-purple-500", badge: "text-cyan-300 border-cyan-400/30 bg-cyan-500/10" },
  { id: "ai-marketing-agent", name: "AI Marketing Agent", description: "Campaign copy, outreach & demand generation", category: "Sales", tool: "email + crm", accent: "from-pink-400 to-rose-500", badge: "text-pink-300 border-pink-400/30 bg-pink-500/10" },
  { id: "ai-analytics", name: "AI Analytics", description: "Live dashboards, conversion & revenue tracking", category: "Strategy", tool: "analytics + database", accent: "from-emerald-400 to-cyan-400", badge: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10" },
  { id: "ai-agent-architect", name: "AI Agent Architect", description: "Designs & tunes custom agent workflows", category: "Automation", tool: "agents", accent: "from-indigo-400 to-cyan-400", badge: "text-indigo-300 border-indigo-400/30 bg-indigo-500/10" },
  { id: "ai-autonomous-orchestrator", name: "AI Autonomous Orchestrator", description: "Coordinates all 20 agents in parallel", category: "Automation", tool: "workflow + agents + crm", accent: "from-cyan-400 via-purple-500 to-pink-500", badge: "text-cyan-200 border-cyan-400/40 bg-cyan-500/15" },
  { id: "ai-review-manager", name: "AI Review Manager", description: "Reputation monitoring & sentiment automation", category: "Channels", tool: "crm + database", accent: "from-amber-400 to-pink-500", badge: "text-amber-200 border-amber-400/30 bg-amber-500/10" },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const filtered = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)

  return (
    <section id="workforce" className="relative py-28 px-6 scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-xs font-bold uppercase tracking-widest text-cyan mb-3">
            Live Autonomous Workforce
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold aurora-text mb-4">
            20 AI Agents. One Talking Brain.
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Every agent executes real tenant-safe tools — pick your team and deploy instantly in USD.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition ${
                selected === cat
                  ? "aurora-button text-white"
                  : "glass text-gray-300 hover:text-white hover:border-cyan/50"
              }`}
            >
              {cat === "All" ? `All (${AGENTS.length})` : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(index * 0.03, 0.35) }}
              className="group glass rounded-2xl p-5 flex flex-col gap-3 hover:border-cyan/60 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
            >
              <div className={`h-1 w-full rounded-full bg-gradient-to-r ${agent.accent} opacity-80 group-hover:opacity-100`} />

              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-white text-base leading-tight">{agent.name}</div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-300 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
                  Live
                </span>
              </div>

              <p className="text-gray-300/85 text-xs leading-relaxed flex-1">
                {agent.description}
              </p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <span className={`text-[10px] px-2 py-0.5 rounded-md border font-medium truncate ${agent.badge}`}>
                  {agent.tool}
                </span>
                <Link
                  href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                  className="text-[11px] font-semibold text-cyan hover:text-white transition shrink-0"
                >
                  Buy Plan →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
