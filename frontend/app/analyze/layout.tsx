import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Free Website Intelligence Scanner — No Login Needed | RevPilot",
  description:
    "Scan any public website URL for conversion CTAs, contact channels, SEO bottlenecks, and AI automation opportunities — free, read-only, no login required.",
  alternates: {
    canonical: "https://revpilothq.pages.dev/analyze",
  },
  openGraph: {
    title: "Free AI Website Scanner — No Login Needed | RevPilot",
    description:
      "Paste any public website URL to scan platform, pages, CTAs, contact channels, and quick conversion wins in seconds.",
    url: "https://revpilothq.pages.dev/analyze",
    siteName: "RevPilot",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-revpilot.jpg?v=12",
        width: 1200,
        height: 630,
        alt: "RevPilot — Free AI Website Intelligence Scanner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@RevPilot20",
    creator: "@RevPilot20",
    title: "Free AI Website Scanner — No Login Needed | RevPilot",
    description:
      "Read-only HTML scan for CTAs, contacts & conversion gaps. Try free with no signup wall.",
    images: ["/og-revpilot.jpg?v=12"],
  },
}

export default function AnalyzeLayout({ children }: { children: React.ReactNode }) {
  return children
}
