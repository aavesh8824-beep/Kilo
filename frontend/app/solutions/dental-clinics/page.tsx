import type { Metadata } from "next"
import { SolutionPageTemplate } from "@/components/solution-page-template"

export const metadata: Metadata = {
  title: "AI Agents for Dental Clinics — Lead Follow-Up & Reminders | RevPilot",
  description:
    "Automate patient inquiries, missed-lead follow-ups, Gmail confirmations & 1-click WhatsApp appointment reminders for dental clinics starting at $239.20/mo promo USD.",
  alternates: { canonical: "/solutions/dental-clinics" },
  openGraph: {
    title: "AI Agents for Dental Clinics — RevPilot",
    description:
      "Stop losing new patient bookings. AI Sales + Email + WhatsApp reminder workflows built for dental clinics & med spas.",
    url: "https://revpilothq.pages.dev/solutions/dental-clinics",
    images: [
      {
        url: "https://revpilothq.pages.dev/og-revpilot.jpg?v=12",
        width: 1200,
        height: 630,
        alt: "RevPilot — AI Agents for Dental Clinics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@RevPilot20",
    title: "AI Agents for Dental Clinics — RevPilot",
    description:
      "Stop losing new patient bookings. AI Sales + Email + WhatsApp reminder workflows built for dental clinics & med spas.",
    images: ["https://revpilothq.pages.dev/og-revpilot.jpg?v=12"],
  },
}

export default function DentalClinicsPage() {
  return (
    <SolutionPageTemplate
      data={{
        slug: "dental-clinics",
        badge: "Dental Clinics & Med Spas",
        headline: "AI Agents That Turn Every Dental Inquiry Into a Booked Patient",
        subheadline:
          "Reply faster, organize patient leads in a clean CRM, send Gmail follow-ups, and share 1-click WhatsApp appointment reminders without hiring extra front-desk staff.",
        recommendedPlan: "Small Biz",
        recommendedPrice: "$239.20/mo promo",
        planId: "small",
        agents: [
          {
            name: "AI Sales",
            role: "Drafts warm, high-converting replies for implants, braces, whitening, and consultation inquiries.",
          },
          {
            name: "AI WhatsApp",
            role: "Prepares instant 1-click WhatsApp appointment reminders and follow-up links for mobile patients.",
          },
          {
            name: "AI Email (Gmail OAuth)",
            role: "Sends welcome emails and payment date reminders directly from your clinic's own Gmail.",
          },
        ],
        problems: [
          "Website visitors leave when there is no clear booking CTA or instant contact button.",
          "Front-desk staff miss patient inquiries during busy chair hours and evenings.",
          "Manual reminder texts get forgotten, causing preventable no-shows.",
        ],
        workflows: [
          "Scan your clinic website with RevPilot's free Website Analyzer to spot missed patient CTAs.",
          "Save every inquiry into your private CRM so no consultation lead slips away.",
          "Use Auto-Message & Payment Due-Date Reminders plus 1-click WhatsApp links in seconds.",
        ],
        faqs: [
          {
            q: "How much does RevPilot cost for a small dental clinic?",
            a: "Our Small Biz promo plan starts at $239.20/mo USD (20% off first 2 mo, 2 AI agents, up to 1,000 leads, Gmail auto-messages, and 1-click WhatsApp links). Solo clinics can also start with Mini Starter at $79.20/mo promo (first 2 mo).",
          },
          {
            q: "Do I need a paid WhatsApp API or coding skills?",
            a: "No. RevPilot includes 1-click WhatsApp links and uses your own Gmail OAuth with zero extra API setup required.",
          },
          {
            q: "Can I check what my clinic website is missing first?",
            a: "Yes — run our free Website Intelligence scanner at /analyze to see missing CTAs, contact links, and conversion opportunities.",
          },
        ],
      }}
    />
  )
}
