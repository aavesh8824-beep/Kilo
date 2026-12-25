"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  BarChart3,
  Bot,
  Calendar,
  Crown,
  Database,
  Headphones,
  LineChart,
  Mail,
  Megaphone,
  MessageSquare,
  Mic,
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  UserCheck,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react"

type Category = "All" | "Strategy" | "Sales" | "Channels" | "Automation"

interface AgentItem {
  id: string
  name: string
  desc: string
  category: Exclude<Category, "All">
  tool: string
  icon: LucideIcon
}

const CATEGORY_STYLE: Record<Exclude<Category, "All">, string> = {
  Strategy: "from-[#6D28D9] to-[#4F46E5]",
  Sales: "from-[#9333EA] to-[#C026D3]",
  Channels: "from-[#7C3AED] to-[#A855F7]",
  Automation: "from-[#4C1D95] to-[#7C3AED]",
}

const AGENTS: AgentItem[] = [
  { id: "ai-ceo", name: "AI CEO", desc: "Executive strategy & decision oversight", category: "Strategy", tool: "analytics", icon: Crown },
  { id: "ai-business-analyst", name: "AI Business Analyst", desc: "KPI tracking & growth insights", category: "Strategy", tool: "analytics", icon: LineChart },
  { id: "ai-growth-strategist", name: "AI Growth Strategist", desc: "Acquisition & expansion playbooks", category: "Strategy", tool: "crm", icon: TrendingUp },
  { id: "ai-revenue-optimizer", name: "AI Revenue Optimizer", desc: "Deal velocity & pipeline lift", category: "Strategy", tool: "deals", icon: Sparkles },
  { id: "ai-analytics", name: "AI Analytics", desc: "Real-time revenue & conversion dashboards", category: "Strategy", tool: "reports", icon: BarChart3 },
  { id: "ai-lead-intelligence", name: "AI Lead Intelligence", desc: "Scores & qualifies every inbound lead", category: "Sales", tool: "leads", icon: Target },
  { id: "ai-sales", name: "AI Sales", desc: "Outbound pitches & deal closing", category: "Sales", tool: "email", icon: Zap },
  { id: "ai-followup", name: "AI Follow-up", desc: "Persistent automated follow-ups", category: "Sales", tool: "email", icon: Repeat },
  { id: "ai-appointment", name: "AI Appointment", desc: "Smart calendar booking & reminders", category: "Sales", tool: "calendar", icon: Calendar },
  { id: "ai-marketing-agent", name: "AI Marketing", desc: "Campaign copy & demand generation", category: "Sales", tool: "email", icon: Megaphone },
  { id: "ai-voice", name: "AI Voice", desc: "Voice commands, STT & phone replies", category: "Channels", tool: "voice", icon: Mic },
  { id: "ai-email", name: "AI Email", desc: "Sends from your own Gmail (500–2k/day)", category: "Channels", tool: "gmail", icon: Mail },
  { id: "ai-whatsapp", name: "AI WhatsApp", desc: "Business Cloud API instant replies", category: "Channels", tool: "whatsapp", icon: MessageSquare },
  { id: "ai-receptionist", name: "AI Receptionist", desc: "24/7 front-desk inquiry routing", category: "Channels", tool: "crm", icon: UserCheck },
  { id: "ai-support", name: "AI Support", desc: "Fast customer issue resolution", category: "Channels", tool: "email", icon: Headphones },
  { id: "ai-review-manager", name: "AI Review Manager", desc: "Reputation & feedback tracking", category: "Channels", tool: "crm", icon: Star },
  { id: "ai-crm", name: "AI CRM", desc: "Clean tenant-safe contacts & deals", category: "Automation", tool: "crm", icon: Database },
  { id: "ai-workflow", name: "AI Workflow", desc: "Event-driven task automation", category: "Automation", tool: "workflow", icon: Workflow },
  { id: "ai-agent-architect", name: "AI Agent Architect", desc: "Designs custom agent pipelines", category: "Automation", tool: "agents", icon: Bot },
  { id: "ai-autonomous-orchestrator", name: "AI Orchestrator", desc: "Coordinates all 20 agents together", category: "Automation", tool: "workflow", icon: ShieldCheck },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const list = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)

  // Group into rows of 4 for opposing diagonal entrance animations
  const rows: AgentItem[][] = []
  for (let i = 0; i < list.length; i += 4) {
    rows.push(list.slice(i, i + 4))
  }

  const rowA = AGENTS.slice(0, 10)
  const rowB = AGENTS.slice(10, 20)

  return (
    <section id="workforce" className="relative z-10 py-20 scroll-mt-20 overflow-hidden">
      {/* Opposing diagonal crossing marquee ribbons showcasing live agents */}
      <div className="mb-14 space-y-2.5 overflow-hidden py-3" aria-hidden="true">
        <div className="-rotate-[1.2deg] bg-gradient-to-r from-[#120726] via-[#5B21B6] to-[#120726] py-2.5 shadow-lg">
          <div className="marquee-left gap-3">
            {[...rowA, ...rowA].map((a, i) => {
              const Icon = a.icon
              return (
                <span
                  key={`a-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3.5 py-1 text-xs font-semibold text-white whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5 text-purple-200" />
                  {a.name}
                </span>
              )
            })}
          </div>
        </div>
        <div className="rotate-[1.2deg] bg-gradient-to-r from-[#2E1065] via-[#9333EA] to-[#2E1065] py-2.5 shadow-lg">
          <div className="marquee-right gap-3">
            {[...rowB, ...rowB].map((a, i) => {
              const Icon = a.icon
              return (
                <span
                  key={`b-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-xs font-semibold text-white whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5 text-purple-100" />
                  {a.name}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              20 Specialized AI Agents
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
              Hire your team in 1 click.
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selected === cat
                    ? "bg-[#0A0A0A] text-white shadow-md"
                    : "bg-white text-[#374151] border border-[#EDE9FE] hover:border-[#C4B5FD]"
                }`}
              >
                {cat === "All" ? "All (20)" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Diagonal opposing row entrance animations: left-down & right-down */}
        <div className="space-y-3.5">
          {rows.map((rowItems, rowIdx) => {
            const fromLeft = rowIdx % 2 === 0
            return (
              <motion.div
                key={`${selected}-row-${rowIdx}`}
                initial={{
                  opacity: 0,
                  x: fromLeft ? -48 : 48,
                  y: -26,
                  rotate: fromLeft ? -1.4 : 1.4,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotate: 0,
                }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
              >
                {rowItems.map((agent) => {
                  const Icon = agent.icon
                  return (
                    <div
                      key={agent.id}
                      className="card-modern rounded-2xl p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${CATEGORY_STYLE[agent.category]} text-white shadow-sm`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full badge-shimmer border border-purple-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5B21B6]">
                          <Zap className="w-2.5 h-2.5" />
                          Live
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-[#1E0A5E]">{agent.name}</h3>
                        <p className="text-xs text-[#6B7280] leading-relaxed mt-1">{agent.desc}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-purple-50">
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9]">
                          {agent.tool}
                        </span>
                        <Link
                          href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                          className="text-xs font-semibold text-[#6D28D9] hover:text-[#1E0A5E] transition"
                        >
                          Hire →
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
