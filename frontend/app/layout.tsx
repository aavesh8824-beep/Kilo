import type { Metadata, Viewport } from "next"
import "./globals.css"
import { I18nProvider } from "@/lib/i18n"
import { PwaRegister } from "@/components/pwa-register"

export const metadata: Metadata = {
  title: "GrowthAI — Autonomous AI Workforce",
  description: "AI That Works. Systems That Evolve.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#120726",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <I18nProvider>
          {children}
          <PwaRegister />
        </I18nProvider>
      </body>
    </html>
  )
}
