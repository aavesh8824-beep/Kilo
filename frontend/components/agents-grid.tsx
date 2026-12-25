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
import { GrowthLogo } from "@/components/growth-logo"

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

const INNER_RING = [
  { label: "AI Voice", icon: Mic, angle: 0 },
  { label: "AI Email", icon: Mail, angle: 90 },
  { label: "AI Sales", icon: Zap, angle: 180 },
  { label: "AI CRM", icon: Database, angle: 270 },
]

const OUTER_RING = [
  { label: "AI CEO", icon: Crown, angle: 20 },
  { label: "Leads", icon: Target, angle: 80 },
  { label: "WhatsApp", icon: MessageSquare, angle: 140 },
  { label: "Calendar", icon: Calendar, angle: 200 },
  { label: "Workflow", icon: Workflow, angle: 260 },
  { label: "Analytics", icon: BarChart3, angle: 320 },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

function CircularAgentWheel() {
  return (
    <div className="relative mx-auto mb-14 flex h-[340px] w-[340px] sm:h-[400px] sm:w-[400px] items-center justify-center">
      {/* Ambient glowing halo behind wheel */}
      <div
        className="aurora-orb-a absolute inset-8 rounded-full bg-gradient-to-tr from-[#6D28D9]/35 via-[#A855F7]/30 to-[#E879F9]/30 blur-3xl"
        aria-hidden="true"
      />

      {/* Outer concentric ring orbiting smoothly */}
      <div className="wheel-orbit-reverse absolute h-[310px] w-[310px] sm:h-[370px] sm:w-[370px] rounded-full border border-dashed border-purple-400/50">
        {OUTER_RING.map((item) => {
          const Icon = item.icon
          const rad = (item.angle * Math.PI) / 180
          const x = Math.cos(rad) * 50 + 50
          const y = Math.sin(rad) * 50 + 50
          return (
            <div
              key={item.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="wheel-node-upright-reverse inline-flex items-center gap-1.5 rounded-full bg-white border border-purple-200 px-3 py-1.5 text-[11px] font-bold text-[#1E0A5E] shadow-[0_10px_28px_rgba(109,40,217,0.2)] whitespace-nowrap">
                <Icon className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>{item.label}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Inner concentric ring */}
      <div className="wheel-orbit absolute h-[200px] w-[200px] sm:h-[236px] sm:w-[236px] rounded-full border border-purple-500/40 bg-purple-100/20">
        {INNER_RING.map((item) => {
          const Icon = item.icon
          const rad = (item.angle * Math.PI) / 180
          const x = Math.cos(rad) * 50 + 50
          const y = Math.sin(rad) * 50 + 50
          return (
            <div
              key={item.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="wheel-node-upright inline-flex items-center gap-1 rounded-full bg-[#120726] border border-purple-400/50 px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg whitespace-nowrap">
                <Icon className="w-3 h-3 text-purple-300" />
                <span>{item.label}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Center glowing mobile GrowthAI hub */}
      <div className="relative z-10 flex h-28 w-24 sm:h-32 sm:w-28 flex-col items-center justify-center rounded-[24px] bg-gradient-to-b from-[#1E0A5E] to-[#0B0617] border border-purple-300/50 shadow-[0_20px_55px_rgba(109,40,217,0.45)] p-3 text-center">
        <div className="absolute top-2 h-1 w-7 rounded-full bg-white/25" />
        <GrowthLogo size={42} showText={false} />
        <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-purple-100">
          20 Agents
        </span>
      </div>
    </div>
  )
}

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const list = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)

  return (
    <section id="workforce" className="relative z-10 px-5 py-20 scroll-mt-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            20 Connected AI Agents
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
            One orbital hub. Every agent synced.
          </h2>
        </div>

        {/* Circular Orbital Agent Wheel (replaces tilted marquee ribbons) */}
        <CircularAgentWheel />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h3 className="text-2xl font-bold text-[#1E0A5E]">Hire your team in 1 click.</h3>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {list.map((agent, idx) => {
            const Icon = agent.icon
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.015, 0.14) }}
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
                  <h4 className="text-sm font-bold text-[#1E0A5E]">{agent.name}</h4>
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
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
