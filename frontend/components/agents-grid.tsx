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
import { OnePromptBuilder } from "@/components/one-prompt-builder"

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
  Strategy: "bg-zinc-950 text-white",
  Sales: "bg-indigo-600 text-white",
  Channels: "bg-emerald-600 text-white",
  Automation: "bg-blue-600 text-white",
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
  { id: "ai-voice", name: "AI Voice", desc: "Browser Neural Voice + optional BYO Phone", category: "Channels", tool: "voice", icon: Mic },
  { id: "ai-email", name: "AI Email", desc: "Sends safely via your own Gmail OAuth", category: "Channels", tool: "gmail", icon: Mail },
  { id: "ai-whatsapp", name: "AI WhatsApp", desc: "1-click WhatsApp links · Optional Cloud API", category: "Channels", tool: "whatsapp", icon: MessageSquare },
  { id: "ai-receptionist", name: "AI Receptionist", desc: "24/7 front-desk inquiry routing", category: "Channels", tool: "crm", icon: UserCheck },
  { id: "ai-support", name: "AI Support", desc: "Fast customer issue resolution", category: "Channels", tool: "email", icon: Headphones },
  { id: "ai-review-manager", name: "AI Review Manager", desc: "Reputation & feedback tracking", category: "Channels", tool: "crm", icon: Star },
  { id: "ai-crm", name: "AI CRM", desc: "Clean tenant-safe contacts & deals", category: "Automation", tool: "crm", icon: Database },
  { id: "ai-workflow", name: "AI Workflow", desc: "Event-driven task automation", category: "Automation", tool: "workflow", icon: Workflow },
  { id: "ai-agent-architect", name: "AI Agent Architect", desc: "Designs custom agent pipelines", category: "Automation", tool: "agents", icon: Bot },
  { id: "ai-autonomous-orchestrator", name: "AI Orchestrator", desc: "Coordinates all 20 agents together", category: "Automation", tool: "workflow", icon: ShieldCheck },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

function AgentActivityMeter({ category, idx }: { category: Exclude<Category, "All">; idx: number }) {
  const baseDelay = (idx % 6) * 0.14
  if (category === "Strategy") {
    return (
      <div className="flex items-end gap-1 h-5 px-0.5" aria-hidden="true">
        {[0.45, 0.65, 0.55, 0.85, 0.72, 1.0, 0.82, 0.94].map((h, i) => (
          <span
            key={i}
            className="agent-mini-bar flex-1 rounded-t-sm bg-zinc-900"
            style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${baseDelay + i * 0.12}s` }}
          />
        ))}
      </div>
    )
  }
  if (category === "Sales") {
    return (
      <div className="flex items-center justify-between gap-1 h-5 px-1" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <span
            key={i}
            className="agent-dot-wave h-1.5 w-1.5 rounded-full bg-indigo-600"
            style={{ animationDelay: `${baseDelay + i * 0.1}s` }}
          />
        ))}
      </div>
    )
  }
  if (category === "Channels") {
    return (
      <div className="flex items-center gap-[3px] h-5 px-0.5" aria-hidden="true">
        {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.95, 0.55, 0.8, 0.5, 0.7].map((h, i) => (
          <span
            key={i}
            className="agent-mini-bar flex-1 rounded-full bg-emerald-500"
            style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${baseDelay + i * 0.08}s` }}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="relative h-5 flex items-center" aria-hidden="true">
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-zinc-200">
        <div
          className="agent-circuit-spark"
          style={{ animationDelay: `${baseDelay}s`, background: "linear-gradient(90deg, transparent, #2563EB, transparent)" }}
        />
      </div>
    </div>
  )
}

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const [showAll, setShowAll] = useState(false)
  const filtered = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)
  const list = selected === "All" && !showAll ? filtered.slice(0, 4) : filtered

  return (
    <section id="workforce" className="below-fold-perf relative z-10 px-5 py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 border border-zinc-200 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-700 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            20 Connected AI Agents
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-zinc-950 leading-tight">
            One calm workspace. Every revenue role synced.
          </h2>
          <p className="text-sm text-zinc-600 mt-2">
            Start with one real website scan, generate your tailored AI team in one prompt, and activate roles only as you grow.
          </p>
        </div>

        {/* Verified Live Sample Output Card (Clean White Editorial) */}
        <div className="mb-12 rounded-3xl bg-white border border-zinc-200 p-5 sm:p-7 shadow-[0_1px_2px_rgba(9,9,11,0.03),0_18px_46px_rgba(15,23,42,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                Real Output · Live Scan Sample
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold text-zinc-950">
                Real Workflow: Scan → Score → Draft Email
              </h3>
            </div>
            <Link
              href="/analyze"
              className="text-xs font-bold text-indigo-700 hover:text-zinc-950 underline underline-offset-4 transition"
            >
              Run On Your Own Site →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="rounded-2xl bg-[#F8F9FB] border border-zinc-200 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">1. Live Scan Output</div>
              <p className="font-semibold text-zinc-950">revpilothq.pages.dev (Next.js)</p>
              <p className="text-zinc-600 leading-relaxed">
                Found <strong>8 CTAs</strong>, <strong>12 items</strong>, email contact (<code className="text-zinc-900 bg-white px-1 rounded border border-zinc-200">supportrevpilot@gmail.com</code>), and JSON-LD schema.
              </p>
              <p className="text-amber-700 text-[11px] font-medium">Gap: No 1-click WhatsApp link detected.</p>
            </div>
            <div className="rounded-2xl bg-[#F8F9FB] border border-zinc-200 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">2. Deterministic Score</div>
              <p className="font-display text-2xl font-extrabold text-zinc-950 tabular-nums">
                75 <span className="text-sm font-semibold text-zinc-400">/ 100</span>
              </p>
              <p className="text-zinc-600 leading-relaxed">
                SEO/Meta: <strong>20/25</strong> · Trust/Legal: <strong>21/25</strong><br />
                Lead Capture: <strong>14/25</strong> · CTAs: <strong>20/25</strong>
              </p>
              <p className="text-zinc-500 text-[11px]">Calculated from live public HTML only.</p>
            </div>
            <div className="rounded-2xl bg-[#F8F9FB] border border-zinc-200 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">3. Draft Follow-Up Email</div>
              <p className="text-zinc-700 leading-relaxed italic">
                &ldquo;Hi team, ran a quick read-only scan on your Next.js site — 8 clear CTAs, great start! Adding a 1-click WhatsApp chat button could capture mobile buyers faster. Happy to share the full fix list.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Public 1-Prompt AI Team Builder (uses live /api/agents/autopilot-setup) */}
        <div className="mb-14">
          <OnePromptBuilder mode="public" />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950">Spotlight AI Agents</h3>
            <p className="text-xs text-zinc-600 mt-0.5">Showing {list.length} of {filtered.length} roles — pick a category or expand all 20.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelected(cat)
                  if (cat !== "All") setShowAll(true)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selected === cat
                    ? "bg-zinc-950 text-white shadow-sm"
                    : "bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-400"
                }`}
              >
                {cat === "All" ? "All (20)" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {list.map((agent, idx) => {
            const Icon = agent.icon
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.14) }}
                className="group rounded-2xl bg-white border border-zinc-200 p-4 flex flex-col gap-3 shadow-sm hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_14px_34px_rgba(79,70,229,0.08)] transition-all"
              >
                <div className="flex items-start justify-between gap-2 pt-0.5">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${CATEGORY_STYLE[agent.category]}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-zinc-950 tracking-tight">{agent.name}</h4>
                  <p className="text-xs text-zinc-600 leading-relaxed mt-1">{agent.desc}</p>
                </div>

                <AgentActivityMeter category={agent.category} idx={idx} />

                <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-zinc-100">
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700">
                    {agent.tool}
                  </span>
                  <Link
                    href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                    aria-label={`Hire ${agent.name} (${agent.category})`}
                    className="text-xs font-bold text-indigo-700 hover:text-zinc-950 transition"
                  >
                    Hire →
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>

        {selected === "All" && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-6 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-bold shadow-sm hover:bg-indigo-600 transition"
            >
              {showAll ? "Show Top 4 Spotlight Agents ↑" : "Browse All 20 AI Agents ↓"}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
