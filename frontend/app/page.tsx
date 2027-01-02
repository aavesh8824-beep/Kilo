import type { Metadata } from "next"
import { RevPilotFlagship } from "@/components/revpilot-flagship"

export const metadata: Metadata = {
  alternates: {
    canonical: "https://revpilothq.pages.dev/",
  },
}

export default function HomePage() {
  return <RevPilotFlagship />
}
