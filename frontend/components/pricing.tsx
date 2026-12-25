"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Check, Crown, Flame, ShieldCheck, Sparkles, Tag, Zap } from "lucide-react"

const PLANS = [
  {
    id: "standard",
    name: "Standard",
    monthly: 1999,
    promoMonthly: 1599,
    annual: 25000,
    agents: 4,
    trial: "7-Day Free Trial",
    features: [
      "4 AI Agents",
      "CRM & Lead Scoring",
      "Gmail OAuth (500–2k/day free)",
      "Basic Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 2999,
    promoMonthly: 2399,
    annual: 35000,
    agents: 7,
    popular: true,
    trial: "7-Day Free Trial",
    features: [
      "7 AI Agents",
      "Gmail + WhatsApp + Calendar",
      "Automated Workflows",
      "Priority Support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: 3999,
    promoMonthly: 3199,
    annual: 45000,
    agents: 13,
    trial: "5-Day Pilot",
    features: [
      "13 AI Agents",
      "Full Sales Workforce",
      "Custom Integrations",
      "Dedicated Support",
    ],
  },
  {
    id: "autonomous",
    name: "Autonomous",
    monthly: 5999,
    promoMonthly: 4799,
    annual: 59999,
    agents: 20,
    trial: "5-Day Pilot",
    features: [
      "All 20 AI Agents",
      "Voice + Full Autonomy",
      "White-Label Option",
      "Dedicated Infrastructure",
    ],
  },
]

const SMALL_DETAILS = [
  { label: "Launch Sale", value: "20% Off First 2 Months", note: "Applies automatically in USD" },
  { label: "Membership Club", value: "$150/mo · $700/6mo · $1,000/yr", note: "Templates, playbooks & early drops" },
  { label: "Checkout Options", value: "PayPal & Razorpay (USD)", note: "No INR / currency conversion surprises" },
  { label: "Extra Setup / White-Label", value: "Custom Quote", note: "Included in Autonomous tier" },
]

export function Pricing() {
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")

  return (
    <section id="pricing" className="relative z-10 px-5 py-20 scroll-mt-20 bg-white/70 backdrop-blur-[2px] border-t border-[#EDE9FE]">
      <div className="max-w-5xl mx-auto">
        {/* Limited-Time Sale Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="mb-8 rounded-2xl bg-gradient-to-r from-[#1E0A5E] via-[#6D28D9] to-[#9333EA] p-4 sm:px-6 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_14px_38px_rgba(109,40,217,0.26)]"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 shrink-0">
              <Flame className="w-4 h-4 text-amber-300" />
            </span>
            <span>
              Limited-Time Launch Sale: <span className="text-amber-200 font-bold">20% OFF</span> first 2 months — save $800 to $2,400 USD.
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wide shrink-0">
            <Tag className="w-3 h-3" />
            USD Only
          </span>
        </motion.div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Monthly · Promo · Annual Pricing (USD)
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
              Simple, transparent pricing.
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-full bg-[#F5F3FF] border border-[#DDD6FE] p-1 gap-1 w-fit">
            <button
              type="button"
              onClick={() => setCycle("promo")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "promo" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              20% Off Promo
            </button>
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "monthly" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              Regular Monthly
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "annual" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              Annual USD
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((plan) => {
            const savingsTwoMo = (plan.monthly - plan.promoMonthly) * 2
            const perAgent =
              cycle === "promo"
                ? Math.round(plan.promoMonthly / plan.agents)
                : cycle === "monthly"
                ? Math.round(plan.monthly / plan.agents)
                : Math.round(plan.annual / 12 / plan.agents)

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 flex flex-col border transition hover:-translate-y-1 ${
                  plan.popular
                    ? "bg-[#1E0A5E] text-white border-[#6D28D9] shadow-[0_22px_54px_rgba(109,40,217,0.3)]"
                    : "bg-[#FAF5FF] text-[#111827] border-[#EDE9FE] hover:border-[#C4B5FD]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  {plan.popular ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#7C3AED] text-white">
                      <Crown className="w-2.5 h-2.5" />
                      Popular
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-[#6D28D9]">
                      {plan.trial}
                    </span>
                  )}
                </div>

                {cycle === "promo" && (
                  <>
                    <div className="text-3xl font-bold">
                      ${plan.promoMonthly.toLocaleString("en-US")}
                      <span className={`text-sm font-normal ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>/mo</span>
                    </div>
                    <p className={`text-xs mt-1 ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>
                      <span className="line-through opacity-75">${plan.monthly.toLocaleString("en-US")}</span>{" "}
                      · Save ${savingsTwoMo.toLocaleString("en-US")} (2 mo)
                    </p>
                  </>
                )}

                {cycle === "monthly" && (
                  <>
                    <div className="text-3xl font-bold">
                      ${plan.monthly.toLocaleString("en-US")}
                      <span className={`text-sm font-normal ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>/mo</span>
                    </div>
                    <p className={`text-xs mt-1 ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>
                      Promo: ${plan.promoMonthly.toLocaleString("en-US")}/mo for first 2 months
                    </p>
                  </>
                )}

                {cycle === "annual" && (
                  <>
                    <div className="text-3xl font-bold">
                      ${plan.annual.toLocaleString("en-US")}
                      <span className={`text-sm font-normal ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>/yr</span>
                    </div>
                    <p className={`text-xs mt-1 ${plan.popular ? "text-purple-200" : "text-gray-500"}`}>
                      Billed annually in USD · Priority lock-in
                    </p>
                  </>
                )}

                <div
                  className={`mt-2.5 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                    plan.popular
                      ? "bg-white/15 text-purple-100"
                      : "bg-white border border-purple-200 text-[#6D28D9]"
                  }`}
                >
                  <Zap className="w-2.5 h-2.5 shrink-0" />
                  ~${perAgent}/agent · ${plan.annual.toLocaleString("en-US")}/yr
                </div>

                <ul className={`space-y-2 my-5 text-xs flex-1 ${plan.popular ? "text-purple-100" : "text-[#374151]"}`}>
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className={`w-3.5 h-3.5 shrink-0 ${plan.popular ? "text-purple-300" : "text-[#6D28D9]"}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/signup?plan=${plan.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                  className={`w-full py-2.5 rounded-full text-xs font-semibold text-center transition ${
                    plan.popular
                      ? "bg-white text-[#1E0A5E] hover:bg-purple-50"
                      : "bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
                  }`}
                >
                  Try {plan.name} ({plan.agents} Agents)
                </Link>
              </div>
            )
          })}
        </div>

        {/* 4 FREE Bonuses Included in Every Plan */}
        <div className="mt-7 rounded-2xl bg-gradient-to-br from-[#F5F3FF] via-white to-[#FAF5FF] border border-[#DDD6FE] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
                <Sparkles className="w-3.5 h-3.5" />
                Included Free With Every Plan
              </div>
              <h3 className="text-lg font-bold text-[#1E0A5E] mt-0.5">
                4 Bonus Growth Tools — $0 Extra API Cost
              </h3>
            </div>
            <span className="rounded-full bg-[#1E0A5E] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide">
              No Shared Limits
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { title: "Auto Proposal PDF", desc: "Instant branded USD PDF + Gmail delivery" },
              { title: "WhatsApp + Payment Link", desc: "1-click wa.me + PayPal/Razorpay USD link" },
              { title: "Daily Morning Brief", desc: "Live leads, deals & tasks to your Gmail" },
              { title: "Browser Voice + BYO Phone", desc: "Unlimited web voice; optional own SIM key" },
            ].map((b) => (
              <div key={b.title} className="rounded-xl bg-white border border-purple-100 p-3.5 shadow-sm">
                <div className="font-bold text-[#1E0A5E] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                  <span>{b.title}</span>
                </div>
                <p className="text-[11px] text-[#6B7280] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* GrowthAI Membership Club */}
        <div className="mt-7 rounded-2xl bg-[#FAF5FF] border border-[#DDD6FE] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
              <Crown className="w-3.5 h-3.5" />
              Optional Add-On
            </div>
            <h3 className="text-lg font-bold text-[#1E0A5E]">GrowthAI Membership Club</h3>
            <p className="text-xs text-[#6B7280]">
              AI templates, winning playbooks, voice prompts & early features —{" "}
              <span className="font-semibold text-[#1E0A5E]">$150/mo · $700/6 mo · $1,000/yr (USD)</span>
            </p>
          </div>
          <Link
            href="/signup?plan=membership"
            className="px-6 py-2.5 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-[#2E1065] transition shrink-0"
          >
            Join Club →
          </Link>
        </div>

        {/* Complete small-print pricing & add-on summary grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SMALL_DETAILS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white border border-purple-100 p-3.5 text-left"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600">{item.label}</div>
              <div className="text-xs font-bold text-[#1E0A5E] mt-1">{item.value}</div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">{item.note}</div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-center text-[11px] text-[#6B7280] inline-flex w-full items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
          <span>
            All plans billed strictly in USD ($). Cancel anytime. Your Gmail OAuth & browser chat privacy stay 100% under your control.
          </span>
        </p>
      </div>
    </section>
  )
}
