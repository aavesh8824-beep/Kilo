"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"

const PLANS = [
  {
    id: "standard",
    name: "Standard",
    monthly: 1999,
    promoMonthly: 1599,
    annual: 25000,
    perAgent: "$400 / agent (promo)",
    agents: 4,
    features: ["4 AI Agents", "CRM & Lead Scoring", "Email Automation", "7-Day Trial & Support"],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 2999,
    promoMonthly: 2399,
    annual: 35000,
    perAgent: "$343 / agent (promo)",
    agents: 7,
    badge: "Most Popular",
    popular: true,
    features: ["7 AI Agents", "CRM + Email + WhatsApp", "Priority Support", "Workflow Automation"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: 3999,
    promoMonthly: 3199,
    annual: 45000,
    perAgent: "$246 / agent (promo)",
    agents: 13,
    features: ["13 AI Agents", "Full Workforce Suite", "Dedicated Support", "Custom Integrations"],
  },
  {
    id: "autonomous",
    name: "Autonomous",
    monthly: 5999,
    promoMonthly: 4799,
    annual: 59999,
    perAgent: "$240 / agent (promo)",
    agents: 20,
    badge: "Best Value",
    features: ["All 20 AI Agents", "Full Autonomy", "White Label", "Dedicated Infrastructure"],
  },
]

export function Pricing() {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const { t } = useI18n()

  return (
    <section id="pricing" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-center mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-cyan/15 text-cyan border border-cyan/30">
            20% OFF for First 2 Months • {t.launchBanner}
          </span>
        </div>
        <h2 className="text-4xl font-bold text-center mb-4">{t.pricingTitle}</h2>
        <p className="text-gray-400 text-center mb-8">{t.pricingSubtitle}</p>

        <div className="flex justify-center mb-12">
          <div className="glass inline-flex rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
                cycle === "monthly" ? "bg-electric text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              {t.monthly} (20% Off 2 Mo)
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
                cycle === "annual" ? "bg-electric text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              {t.annual}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {PLANS.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className={`glass rounded-2xl p-8 flex flex-col ${
                plan.popular ? "border-electric ring-1 ring-electric/50" : ""
              }`}
            >
              {plan.badge && (
                <div className={`text-xs font-semibold mb-3 uppercase tracking-wider ${plan.popular ? "text-electric" : "text-cyan"}`}>
                  {plan.badge}
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              {cycle === "monthly" ? (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">${plan.promoMonthly.toLocaleString("en-US")}</span>
                    <span className="text-sm text-gray-400">/mo</span>
                  </div>
                  <div className="text-xs text-cyan mt-1">
                    20% off first 2 months • then <span className="text-gray-300 font-medium">${plan.monthly.toLocaleString("en-US")}/mo</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    or <strong className="text-white">${plan.annual.toLocaleString("en-US")}/yr</strong> annual plan
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">${plan.annual.toLocaleString("en-US")}</span>
                    <span className="text-sm text-gray-400">/yr</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Monthly promo: ${plan.promoMonthly.toLocaleString("en-US")}/mo (2 mo), then ${plan.monthly.toLocaleString("en-US")}/mo
                  </div>
                </>
              )}
              <p className="text-cyan text-xs font-medium mt-3 mb-5">
                {plan.agents} of 20 AI agents • {plan.perAgent}
              </p>
              <ul className="space-y-3 mb-8 text-left flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-gray-300 text-sm">
                    <span className="text-electric">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={`/signup?plan=${plan.id}&cycle=${cycle}`}
                className="block w-full py-3 rounded-lg bg-electric text-white text-sm font-semibold text-center hover:bg-electric/80 transition"
              >
                {t.getStarted}
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 glass rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">GrowthAI Membership Club</h3>
            <p className="text-gray-400 text-sm">
              Community access, live AI playbooks, automation templates & early feature releases (USD).
            </p>
          </div>
          <div className="text-sm text-gray-200 flex flex-wrap items-center gap-4">
            <span>$150/month</span>
            <span className="text-gray-500">|</span>
            <span>$700 / 6 months</span>
            <span className="text-gray-500">|</span>
            <span>$1,000/year</span>
            <Link
              href="/signup?plan=membership"
              className="px-5 py-2 rounded-lg bg-cyan/20 text-cyan border border-cyan/40 font-semibold hover:bg-cyan/30 transition"
            >
              Join Club
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
