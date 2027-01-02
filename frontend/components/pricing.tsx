"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  getCachedUser,
  UserProfile,
} from "@/lib/api"
import { Check } from "lucide-react"

interface PricingPlan {
  id: string
  name: string
  segment: "small" | "big"
  monthly: number
  promoMonthly: number
  annual: number
  agents: number
  popular?: boolean
  scopeNote: string
  features: string[]
}

const SMALL_PLANS: PricingPlan[] = [
  {
    id: "micro",
    name: "Mini Starter",
    segment: "small",
    monthly: 99,
    promoMonthly: 79.2,
    annual: 999,
    agents: 1,
    scopeNote: "Short Access · Solo Shops",
    features: [
      "1 AI Agent (Lead / Reply)",
      "Basic CRM (up to 250 leads)",
      "Gmail Auto-Message",
      "Email Support",
    ],
  },
  {
    id: "small",
    name: "Small Biz",
    segment: "small",
    monthly: 299,
    promoMonthly: 239.2,
    annual: 2999,
    agents: 2,
    popular: true,
    scopeNote: "Short Access · Clinics & Local",
    features: [
      "2 AI Agents (Sales + Email)",
      "CRM (up to 1,000 leads)",
      "Auto-Message & Payment Date Reminders",
      "1-Click WhatsApp Links",
    ],
  },
  {
    id: "growth_sb",
    name: "Growth Lite",
    segment: "small",
    monthly: 599,
    promoMonthly: 479.2,
    annual: 5999,
    agents: 3,
    scopeNote: "Short Access · Growing Teams",
    features: [
      "3 AI Agents (Sales + Email + Follow-Up)",
      "Website Scan + Auto Proposal PDF",
      "Payment Reminders + WhatsApp Links",
      "Standard Support",
    ],
  },
]

const BIG_PLANS: PricingPlan[] = [
  {
    id: "standard",
    name: "Standard",
    segment: "big",
    monthly: 1999,
    promoMonthly: 1599.2,
    annual: 19990,
    agents: 4,
    scopeNote: "Full Access · Agencies",
    features: [
      "4 AI Agents",
      "CRM & Lead Scoring",
      "Gmail OAuth (uses Gmail's own limits)",
      "Basic Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    segment: "big",
    monthly: 2999,
    promoMonthly: 2399.2,
    annual: 29990,
    agents: 7,
    popular: true,
    scopeNote: "Full Access · Scaling Brands",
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
    segment: "big",
    monthly: 3999,
    promoMonthly: 3199.2,
    annual: 39990,
    agents: 13,
    scopeNote: "Full Access · Multi-Team",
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
    segment: "big",
    monthly: 5999,
    promoMonthly: 4799.2,
    annual: 59990,
    agents: 20,
    scopeNote: "Unlimited · White-Label",
    features: [
      "All 20 AI Agents",
      "Voice + Full Autonomy",
      "White-Label Option",
      "Dedicated Infrastructure",
    ],
  },
]

type Cycle = "promo" | "monthly" | "annual"

const usd = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })

// Tilt follows the pointer; touch screens and reduced motion stay flat
function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg)`
  el.style.setProperty("--mx", `${x * 100}%`)
  el.style.setProperty("--my", `${y * 100}%`)
}

function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = ""
}

function PlanCard({ plan, cycle, isSignedIn, isOwner }: { plan: PricingPlan; cycle: Cycle; isSignedIn: boolean; isOwner: boolean }) {
  const price = cycle === "promo" ? plan.promoMonthly : cycle === "monthly" ? plan.monthly : plan.annual
  const query = `plan=${plan.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`
  return (
    <article
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className={`relative flex flex-col overflow-hidden rounded-2xl border p-6 transition-transform duration-200 ease-out ${
        plan.popular
          ? "border-[#d4af37]/70 bg-gradient-to-b from-[#1c1708] to-[#0a0c14] shadow-[0_30px_70px_-30px_rgba(212,175,55,0.55)]"
          : "border-white/10 bg-gradient-to-b from-[#101421] to-[#080a11]"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(260px circle at var(--mx,50%) var(--my,0%), rgba(246,227,161,0.10), transparent 70%)" }}
      />
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-bold text-white">{plan.name}</h3>
        {plan.popular && <span className="text-xs font-semibold text-[#f6e3a1]">Most popular</span>}
      </div>
      <p className="mt-5 flex items-baseline gap-1">
        <span className="font-display text-3xl font-extrabold tabular-nums text-white">{usd(price)}</span>
        <span className="text-sm text-slate-400">{cycle === "annual" ? "/yr" : "/mo"}</span>
      </p>
      <p className="mt-2 min-h-[20px] text-sm text-slate-400">
        {cycle === "promo" ? `For 2 months, then ${usd(plan.monthly)}/mo` : cycle === "annual" ? "Billed once a year" : "Billed monthly"}
      </p>
      <ul className="my-6 flex-1 space-y-3 text-sm text-slate-200">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" aria-hidden="true" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link
        href={isOwner ? "/dashboard" : isSignedIn ? `/billing?${query}` : `/signup?${query}`}
        className={`relative rounded-full py-3 text-center text-sm font-bold transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6e3a1] ${
          plan.popular ? "bg-gradient-to-b from-[#f6e3a1] to-[#c99b2e] text-[#1a1303]" : "border border-white/25 text-white hover:bg-white/10"
        }`}
      >
        {isOwner ? "Open dashboard" : `Choose ${plan.name}`}
      </Link>
    </article>
  )
}

export function Pricing() {
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")
  const [segment, setSegment] = useState<"small" | "big">("small")
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) {
      setIsSignedIn(true)
      setIsOwner(Boolean(cached.is_platform_owner))
    }

    const onAuthChange = (event: Event) => {
      if (!active) return
      const next = (event as CustomEvent<UserProfile | null>).detail ?? null
      setIsSignedIn(Boolean(next))
      setIsOwner(Boolean(next?.is_platform_owner))
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange)

    authApi
      .me()
      .then((me) => {
        if (!active) return
        setIsSignedIn(true)
        setIsOwner(Boolean(me?.is_platform_owner))
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) {
          setIsSignedIn(false)
          setIsOwner(false)
        }
      })
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    }
  }, [])

  const plans = segment === "small" ? SMALL_PLANS : BIG_PLANS
  const pill = (on: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#04060c]" : "text-slate-300 hover:text-white"}`

  return (
    <section id="pricing" className="relative z-10 scroll-mt-20 border-t border-white/10 bg-[#04060c] px-5 py-20 text-white">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">Pick your flight plan.</h2>
        <p className="mt-3 max-w-lg text-slate-300">
          All prices in US dollars. New plans get 20% off the first 2 months.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div role="group" aria-label="Business size" className="inline-flex w-fit gap-1 rounded-full border border-white/15 p-1">
            {([["small", "Small business"], ["big", "Larger teams"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={segment === id} onClick={() => setSegment(id)} className={pill(segment === id)}>
                {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Billing period" className="inline-flex w-fit gap-1 rounded-full border border-white/15 p-1">
            {([["promo", "20% off"], ["monthly", "Monthly"], ["annual", "Annual"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={cycle === id} onClick={() => setCycle(id)} className={pill(cycle === id)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={`mt-8 grid grid-cols-1 gap-4 ${segment === "small" ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} cycle={cycle} isSignedIn={isSignedIn} isOwner={isOwner} />
          ))}
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-sm leading-relaxed text-slate-400">
          <p>
            Payment by PayPal in USD. Read the <Link href="/terms" className="text-[#f6e3a1] underline underline-offset-4">refund terms</Link> before you pay.
          </p>
          <p className="mt-2">
            Optional Membership Club: $150 a month, $700 for 6 months or $1,000 a year.{" "}
            <Link
              href={isOwner ? "/dashboard" : isSignedIn ? "/billing?plan=membership" : "/signup?plan=membership"}
              className="text-[#f6e3a1] underline underline-offset-4"
            >
              Join the club
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
