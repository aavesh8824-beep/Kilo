import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Free Website Intelligence Scanner — RevPilot",
  description:
    "Scan any public website URL for conversion CTAs, contact channels, SEO bottlenecks, and AI automation opportunities.",
  alternates: {
    canonical: "https://revpilothq.pages.dev/analyze",
  },
}

export default function AnalyzeLayout({ children }: { children: React.ReactNode }) {
  return children
}
