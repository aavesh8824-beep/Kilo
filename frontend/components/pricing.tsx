"use client"

import { useState } from "react"
import Link from "next/link"

const PLANS = [
  {
    id: "standard",
    name: "Standard",
    monthly: 1999,
    promoMonthly: 1599,
    annual: 25000,
    agents: 4,
    features: ["4 AI Agents", "CRM & Lead Scoring", "Gmail OAuth (500–2k/day)", "7-Day Trial"],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 2999,
    promoMonthly: 2399,
    annual: 35000,
    agents: 7,
    popular: true,
    features: ["7 AI Agents", "Gmail + WhatsApp + Calendar", "Priority Support", "Workflows"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: 3999,
    promoMonthly: 3199,
    annual: 45000,
    agents: 13,
    features: ["13 AI Agents", "Full Sales Workforce", "Dedicated Support", "Custom Integrations"],
  },
  {
    id: "autonomous",
    name: "Autonomous",
    monthly: 5999,
    promoMonthly: 4799,
    annual: 59999,
    agents: 20,
    features: ["All 20 AI Agents", "Voice + Full Autonomy", "White Label", "Dedicated Infra"],
  },
]

export function Pricing() {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")

  return (
    <section id="pricing" className="px-5 py-20 scroll-mt-20 border-t border-white/5">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
              20% Off First 2 Months • USD
            </p>
            <h2 className="text-3xl font-bold text-white">Simple Pricing. Clear Value.</h2>
          </div>

          <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1 gap-1 w-fit">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                cycle === "monthly" ? "bg-white text-[#07090f]" : "text-slate-300"
              }`}
            >
              Monthly (20% Off)
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                cycle === "annual" ? "bg-white text-[#07090f]" : "text-slate-300"
              }`}
            >
              Annual
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`card-modern rounded-2xl p-6 flex flex-col ${
                plan.popular ? "border-sky-400/60" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                {plan.popular && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-400/20 text-sky-300">
                    Popular
                  </span>
                )}
              </div>

              {cycle === "monthly" ? (
                <>
                  <div className="text-3xl font-bold text-white">
                    ${plan.promoMonthly.toLocaleString("en-US")}
                    <span className="text-sm font-normal text-slate-400">/mo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    2 mo promo, then ${plan.monthly.toLocaleString("en-US")}/mo · or ${plan.annual.toLocaleString("en-US")}/yr
                  </p>
                </>
              ) : (
                <>
                  <div className="text-3xl font-bold text-white">
                    ${plan.annual.toLocaleString("en-US")}
                    <span className="text-sm font-normal text-slate-400">/yr</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Monthly promo: ${plan.promoMonthly.toLocaleString("en-US")}/mo (2 mo)
                  </p>
                </>
              )}

              <ul className="space-y-2 my-6 text-xs text-slate-300 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-emerald-400">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={`/signup?plan=${plan.id}&cycle=${cycle}`}
                className="w-full py-2.5 rounded-xl btn-primary text-xs font-semibold text-center"
              >
                Hire {plan.name} ({plan.agents} Agents)
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-6 card-modern rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">GrowthAI Membership Club</h3>
            <p className="text-xs text-slate-400">
              AI templates, playbooks & early features — $150/mo · $700/6 mo · $1,000/yr (USD)
            </p>
          </div>
          <Link
            href="/signup?plan=membership"
            className="px-5 py-2 rounded-xl border border-sky-400/40 bg-sky-400/10 text-sky-300 text-xs font-semibold hover:bg-sky-400/20 shrink-0"
          >
            Join Club
          </Link>
        </div>
      </div>
    </section>
  )
}
