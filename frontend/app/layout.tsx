import type { Metadata } from "next"
import "./globals.css"
import { I18nProvider } from "@/lib/i18n"

export const metadata: Metadata = {
  title: "GrowthAI — Autonomous AI Workforce",
  description: "AI That Works. Systems That Evolve.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  )
}
