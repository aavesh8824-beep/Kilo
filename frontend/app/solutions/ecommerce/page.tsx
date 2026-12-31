import type { Metadata } from "next"
import { SolutionPageTemplate } from "@/components/solution-page-template"

export const metadata: Metadata = {
  title: "AI Automation for E-Commerce & Shopify Stores | RevPilot",
  description:
    "Audit your online store for missing CTAs, follow up buyers on Gmail & WhatsApp, and automate marketing copy with RevPilot starting at $239.20/mo promo USD.",
  alternates: { canonical: "/solutions/ecommerce" },
  openGraph: {
    title: "AI Automation for E-Commerce & Online Stores — RevPilot",
    description:
      "Scan your store for conversion leaks and deploy AI sales, follow-up & marketing agents in one prompt.",
    url: "https://revpilothq.pages.dev/solutions/ecommerce",
    images: [
      {
        url: "https://revpilothq.pages.dev/og-revpilot.jpg?v=12",
        width: 1200,
        height: 630,
        alt: "RevPilot — AI Automation for E-Commerce & Online Stores",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@RevPilot20",
    title: "AI Automation for E-Commerce & Online Stores — RevPilot",
    description:
      "Scan your store for conversion leaks and deploy AI sales, follow-up & marketing agents in one prompt.",
    images: ["https://revpilothq.pages.dev/og-revpilot.jpg?v=12"],
  },
}

export default function EcommercePage() {
  return (
    <SolutionPageTemplate
      data={{
        slug: "ecommerce",
        badge: "E-Commerce & Shopify Stores",
        headline: "Turn More Store Visitors Into Repeat Buyers With AI Agents",
        subheadline:
          "Scan any store URL for conversion bottlenecks, craft high-intent WhatsApp & Gmail offers, and deploy a ready AI sales team in one prompt.",
        recommendedPlan: "Growth Lite",
        recommendedPrice: "$479.20/mo promo",
        planId: "growth_sb",
        agents: [
          {
            name: "AI Marketing",
            role: "Generates promo copy, product hooks, and launch campaigns tailored to your brand.",
          },
          {
            name: "AI WhatsApp",
            role: "Creates 1-click WhatsApp order follow-up & payment-link messages for mobile shoppers.",
          },
          {
            name: "AI Support",
            role: "Drafts fast, friendly replies for sizing, shipping, and pre-purchase questions.",
          },
        ],
        problems: [
          "Shoppers abandon product pages when CTAs, trust signals, or contact options are unclear.",
          "Manual post-inquiry follow-ups miss high-value buyers who just need one quick answer.",
          "Hiring a full retention marketing agency costs $1,500–$4,000/mo before seeing ROI.",
        ],
        workflows: [
          "Run RevPilot's free Website Intelligence scan on your store to find CTA & contact gaps.",
          "Use the 1-Prompt AI Team Builder to select your exact sales, support & promo agents.",
          "Send Gmail promos, payment reminders, and 1-click WhatsApp messages from one dashboard.",
        ],
        faqs: [
          {
            q: "Can RevPilot scan Shopify, WooCommerce, or custom stores?",
            a: "Yes — enter any public store URL on /analyze to inspect pages, CTAs, contact links, bottlenecks, and AI automation opportunities.",
          },
          {
            q: "How affordable is RevPilot for a growing store?",
            a: "Small store plans start at $79.20/mo (Mini Starter), $239.20/mo (Small Biz), and $479.20/mo (Growth Lite) promo USD (20% off first 2 mo).",
          },
          {
            q: "Can I launch without a developer?",
            a: "Yes — sign in with Google in one click, paste your store goal into the 1-Prompt Builder, and start immediately.",
          },
        ],
      }}
    />
  )
}
