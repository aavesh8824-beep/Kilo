"use client"

import { useState } from "react"
import Link from "next/link"

type Category = "All" | "Strategy" | "Sales" | "Channels" | "Automation"

const AGENTS: Array<{ id: string; name: string; desc: string; category: Exclude<Category, "All">; tool: string }> = [
  { id: "ai-ceo", name: "AI CEO", desc: "Executive strategy & decision oversight", category: "Strategy", tool: "analytics" },
  { id: "ai-business-analyst", name: "AI Business Analyst", desc: "KPI tracking & growth insights", category: "Strategy", tool: "analytics" },
  { id: "ai-growth-strategist", name: "AI Growth Strategist", desc: "Acquisition & expansion playbooks", category: "Strategy", tool: "crm" },
  { id: "ai-revenue-optimizer", name: "AI Revenue Optimizer", desc: "Deal velocity & pipeline lift", category: "Strategy", tool: "deals" },
  { id: "ai-analytics", name: "AI Analytics", desc: "Real-time revenue & conversion dashboards", category: "Strategy", tool: "reports" },
  { id: "ai-lead-intelligence", name: "AI Lead Intelligence", desc: "Scores & qualifies every inbound lead", category: "Sales", tool: "leads" },
  { id: "ai-sales", name: "AI Sales", desc: "Outbound pitches & deal closing", category: "Sales", tool: "email" },
  { id: "ai-followup", name: "AI Follow-up", desc: "Persistent automated follow-ups", category: "Sales", tool: "email" },
  { id: "ai-appointment", name: "AI Appointment", desc: "Smart calendar booking & reminders", category: "Sales", tool: "calendar" },
  { id: "ai-marketing-agent", name: "AI Marketing", desc: "Campaign copy & demand generation", category: "Sales", tool: "email" },
  { id: "ai-voice", name: "AI Voice", desc: "Voice commands, STT & phone replies", category: "Channels", tool: "voice" },
  { id: "ai-email", name: "AI Email", desc: "Sends from your own Gmail (500–2k/day)", category: "Channels", tool: "gmail" },
  { id: "ai-whatsapp", name: "AI WhatsApp", desc: "Business Cloud API instant replies", category: "Channels", tool: "whatsapp" },
  { id: "ai-receptionist", name: "AI Receptionist", desc: "24/7 front-desk inquiry routing", category: "Channels", tool: "crm" },
  { id: "ai-support", name: "AI Support", desc: "Fast customer issue resolution", category: "Channels", tool: "email" },
  { id: "ai-review-manager", name: "AI Review Manager", desc: "Reputation & feedback tracking", category: "Channels", tool: "crm" },
  { id: "ai-crm", name: "AI CRM", desc: "Clean tenant-safe contacts & deals", category: "Automation", tool: "crm" },
  { id: "ai-workflow", name: "AI Workflow", desc: "Event-driven task automation", category: "Automation", tool: "workflow" },
  { id: "ai-agent-architect", name: "AI Agent Architect", desc: "Designs custom agent pipelines", category: "Automation", tool: "agents" },
  { id: "ai-autonomous-orchestrator", name: "AI Orchestrator", desc: "Coordinates all 20 agents together", category: "Automation", tool: "workflow" },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const list = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)

  return (
    <section id="workforce" className="px-5 py-20 scroll-mt-20 border-t border-white/5">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400 mb-2">
              20 AI Agents
            </p>
            <h2 className="text-3xl font-bold text-white">One team. Hire in 1 click.</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                  selected === cat
                    ? "bg-sky-400 text-[#07090f]"
                    : "bg-white/5 text-slate-300 border border-white/10 hover:text-white"
                }`}
              >
                {cat === "All" ? "All (20)" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {list.map((agent) => (
            <div key={agent.id} className="card-modern rounded-xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" title="Active" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed flex-1">{agent.desc}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-[11px] uppercase tracking-wide text-slate-400">{agent.tool}</span>
                <Link
                  href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                  className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  Hire →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
