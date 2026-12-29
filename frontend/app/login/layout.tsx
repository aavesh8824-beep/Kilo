import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In — RevPilot",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://revpilothq.pages.dev/login" },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children
}
