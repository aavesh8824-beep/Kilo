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
    <section id="pricing" className="px-5 py-20 scroll-mt-20 bg-white border-t border-[#EDE9FE]">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-1.5">
              20% Off First 2 Months • USD
            </p>
            <h2 className="text-3xl font-bold text-[#1E0A5E]">Simple, transparent pricing.</h2>
          </div>

          <div className="inline-flex rounded-full bg-[#F5F3FF] border border-[#DDD6FE] p-1 gap-1 w-fit">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "monthly" ? "bg-[#0A0A0A] text-white" : "text-[#4B5563]"
              }`}
            >
              Monthly (20% Off)
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "annual" ? "bg-[#0A0A0A] text-white" : "text-[#4B5563]"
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
              className={`rounded-2xl p-6 flex flex-col border transition ${
                plan.popular
                  ? "bg-[#1E0A5E] text-white border-[#6D28D9] shadow-[0_20px_50px_rgba(109,40,217,0.28)]"
                  : "bg-[#FAF5FF] text-[#111827] border-[#EDE9FE]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold">{plan.name}</h3>
                {plan.popular && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#7C3AED] text-white">
                    Popular
                  </span>
                )}
              </div>

              {cycle === "monthly" ? (
                <>
                  <div className="text-3xl font-bold">
                    ${plan.promoMonthly.toLocaleString("en-US")}
                    <span className={`text-sm font-normal ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>/mo</span>
                  </div>
                  <p className={`text-xs mt-1 ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>
                    2 mo promo, then ${plan.monthly.toLocaleString("en-US")}/mo · ${plan.annual.toLocaleString("en-US")}/yr
                  </p>
                </>
              ) : (
                <>
                  <div className="text-3xl font-bold">
                    ${plan.annual.toLocaleString("en-US")}
                    <span className={`text-sm font-normal ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>/yr</span>
                  </div>
                  <p className={`text-xs mt-1 ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>
                    Promo: ${plan.promoMonthly.toLocaleString("en-US")}/mo (2 mo)
                  </p>
                </>
              )}

              <ul className={`space-y-2 my-6 text-xs flex-1 ${plan.popular ? "text-purple-100" : "text-[#374151]"}`}>
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className={plan.popular ? "text-purple-300" : "text-[#6D28D9]"}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={`/signup?plan=${plan.id}&cycle=${cycle}`}
                className={`w-full py-2.5 rounded-full text-xs font-semibold text-center transition ${
                  plan.popular
                    ? "bg-white text-[#1E0A5E] hover:bg-purple-50"
                    : "bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
                }`}
              >
                Try {plan.name} ({plan.agents} Agents)
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-[#FAF5FF] border border-[#DDD6FE] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#1E0A5E]">GrowthAI Membership Club</h3>
            <p className="text-xs text-[#6B7280]">
              AI templates, playbooks & early features — $150/mo · $700/6 mo · $1,000/yr (USD)
            </p>
          </div>
          <Link
            href="/signup?plan=membership"
            className="px-5 py-2 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-[#2E1065] shrink-0"
          >
            Join Club
          </Link>
        </div>
      </div>
    </section>
  )
}
