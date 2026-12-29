import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "USD Plans & Billing — RevPilot",
  description:
    "Transparent Small Business and Big Business USD pricing plans with 20% off your first 2 monthly billing periods and 7-day refund guarantee.",
  alternates: {
    canonical: "https://revpilothq.pages.dev/billing",
  },
}

export default function BillingLayout({ children }: { children: React.ReactNode }) {
  return children
}
