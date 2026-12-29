import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Workspace — RevPilot",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://revpilothq.pages.dev/signup" },
}

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children
}
