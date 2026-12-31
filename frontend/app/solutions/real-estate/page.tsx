import type { Metadata } from "next"
import { SolutionPageTemplate } from "@/components/solution-page-template"

export const metadata: Metadata = {
  title: "AI Agents for Real Estate — Instant Lead Follow-Up & CRM | RevPilot",
  description:
    "Capture, score & follow up property buyer leads with AI agents, Gmail OAuth outreach, Proposal PDFs & 1-click WhatsApp links starting at $239.20/mo promo USD.",
  alternates: { canonical: "/solutions/real-estate" },
  openGraph: {
    title: "AI Agents for Real Estate Agencies & Realtors — RevPilot",
    description:
      "Respond to property buyers in minutes, organize deals, and send instant USD proposals from one AI workspace.",
    url: "https://revpilothq.pages.dev/solutions/real-estate",
    images: [
      {
        url: "https://revpilothq.pages.dev/og-revpilot.jpg?v=12",
        width: 1200,
        height: 630,
        alt: "RevPilot — AI Agents for Real Estate Agencies & Realtors",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@RevPilot20",
    title: "AI Agents for Real Estate Agencies & Realtors — RevPilot",
    description:
      "Respond to property buyers in minutes, organize deals, and send instant USD proposals from one AI workspace.",
    images: ["https://revpilothq.pages.dev/og-revpilot.jpg?v=12"],
  },
}

export default function RealEstatePage() {
  return (
    <SolutionPageTemplate
      data={{
        slug: "real-estate",
        badge: "Real Estate Agents & Brokerages",
        headline: "Close More Property Leads With an AI Sales & Follow-Up Team",
        subheadline:
          "Score buyer inquiries, send personalized Gmail follow-ups, generate instant branded proposal PDFs, and share 1-click WhatsApp links before competitors call back.",
        recommendedPlan: "Growth Lite",
        recommendedPrice: "$479.20/mo promo",
        planId: "growth_sb",
        agents: [
          {
            name: "AI Lead Intelligence",
            role: "Organizes property inquiries by intent so you focus on ready-to-tour buyers first.",
          },
          {
            name: "AI Follow-up",
            role: "Writes crisp follow-up sequences for buyers who viewed listings or requested pricing.",
          },
          {
            name: "AI Email (Gmail OAuth)",
            role: "Sends proposals, payment reminders, and viewing confirmations directly from your Gmail.",
          },
        ],
        problems: [
          "Property leads go cold if agents take hours to reply to listing inquiries.",
          "Buyer contact details stay scattered across emails, spreadsheets, and WhatsApp chats.",
          "Creating follow-up proposals and payment reminders eats up closing time.",
        ],
        workflows: [
          "Describe your brokerage in 1 prompt to map your exact AI sales & follow-up team.",
          "Track every buyer and seller lead cleanly in RevPilot's CRM dashboard.",
          "Generate branded Proposal PDFs and 1-click WhatsApp + payment links immediately.",
        ],
        faqs: [
          {
            q: "Which plan works best for solo realtors vs agencies?",
            a: "Solo realtors start with Small Biz ($239.20/mo promo) or Growth Lite ($479.20/mo promo). Multi-agent brokerages scale up to Standard ($1,599.20/mo promo) or Premium ($2,399.20/mo promo) for 4–7 agents (20% off first 2 mo, USD).",
          },
          {
            q: "Does RevPilot send emails from my own email address?",
            a: "Yes — connect your Gmail via secure Google OAuth so buyers see emails coming directly from you.",
          },
          {
            q: "Does it work for US, UK, Canada, and UAE markets?",
            a: "Yes — RevPilot supports USD pricing worldwide, 10 global languages (including Arabic RTL), and 21 Studio Neural Voices.",
          },
        ],
      }}
    />
  )
}
