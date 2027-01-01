import type { GlobePalette } from "@/components/live-sales-globe"

export type FlagshipThemeId = "onyx" | "ivory" | "titanium" | "bronze"

export interface FlagshipTheme {
  id: FlagshipThemeId
  name: string
  watermark: string
  title: string
  eyebrow: string
  subtitle: string
  specLine: string
  price: string
  priceNote: string
  ctaHref: string
  ctaLabel: string
  mode: "dark" | "light"
  bgBase: string
  bgGlow: string
  accent: string
  accentSoft: string
  accentText: string
  watermarkColor: string
  thumbSwatch: string
  globe: GlobePalette
  highlights: string[]
}

export const FLAGSHIP_THEMES: FlagshipTheme[] = [
  {
    id: "onyx",
    name: "Onyx Gold",
    watermark: "ONYX",
    title: "REVPILOT",
    eyebrow: "Flagship · 20 AI Agents",
    subtitle: "Autonomous AI workforce capturing global leads around the clock.",
    specLine: "Gmail OAuth · Site Scan · Voice · CRM",
    price: "$79.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/analyze",
    ctaLabel: "Scan My Website Free →",
    mode: "dark",
    bgBase: "#060607",
    bgGlow:
      "radial-gradient(circle at 50% 48%, rgba(212,175,55,0.18) 0%, rgba(120,94,24,0.08) 34%, rgba(6,6,7,0) 70%)",
    accent: "#D4AF37",
    accentSoft: "rgba(212,175,55,0.13)",
    accentText: "#F3DF9B",
    watermarkColor: "rgba(212,175,55,0.10)",
    thumbSwatch: "linear-gradient(135deg, #181409 0%, #D4AF37 100%)",
    globe: {
      id: "onyx",
      mode: "dark",
      sphereCore: "#1F1D18",
      sphereEdge: "#0B0B0D",
      rimGlow: "rgba(212,175,55,0.22)",
      landDot: "#E5C158",
      gridStroke: "rgba(212,175,55,0.13)",
      arcMain: "#E5C158",
      arcGlow: "#FDE68A",
      nodeCore: "#FFF8DC",
      ringStroke: "rgba(212,175,55,0.34)",
      labelBg: "rgba(10,10,12,0.82)",
      labelText: "#F8FAFC",
      labelBorder: "rgba(212,175,55,0.40)",
    },
    highlights: ["20 specialized AI roles", "7-day refund guarantee", "0 coding required"],
  },
  {
    id: "ivory",
    name: "Ivory Noir",
    watermark: "IVORY",
    title: "SMALL BIZ",
    eyebrow: "Classic Light · 2 Agents",
    subtitle: "Minimal pure white & obsidian precision built for clinics & local brands.",
    specLine: "AI Sales + AI WhatsApp · 1,000 Leads",
    price: "$239.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/#one-prompt",
    ctaLabel: "Build My 2-Agent Team →",
    mode: "light",
    bgBase: "#FAF9F6",
    bgGlow:
      "radial-gradient(circle at 50% 48%, rgba(255,255,255,1) 0%, rgba(232,226,213,0.48) 42%, rgba(250,249,246,0) 74%)",
    accent: "#111113",
    accentSoft: "rgba(17,17,19,0.08)",
    accentText: "#111113",
    watermarkColor: "rgba(17,17,19,0.075)",
    thumbSwatch: "linear-gradient(135deg, #FFFFFF 0%, #D4AF37 65%, #111113 100%)",
    globe: {
      id: "ivory",
      mode: "light",
      sphereCore: "#FFFFFF",
      sphereEdge: "#E5E2DB",
      rimGlow: "rgba(17,17,19,0.09)",
      landDot: "#18181B",
      gridStroke: "rgba(17,17,19,0.09)",
      arcMain: "#B88E24",
      arcGlow: "#D4AF37",
      nodeCore: "#111113",
      ringStroke: "rgba(17,17,19,0.22)",
      labelBg: "rgba(255,255,255,0.92)",
      labelText: "#111113",
      labelBorder: "rgba(17,17,19,0.18)",
    },
    highlights: ["Instant lead scoring", "1-click WhatsApp links", "Gmail safe limits"],
  },
  {
    id: "titanium",
    name: "Titanium",
    watermark: "STEEL",
    title: "GROWTH LITE",
    eyebrow: "Monochrome · 3 Agents",
    subtitle: "Brushed silver & pure matte charcoal for high-velocity online stores.",
    specLine: "Sales + Email + Marketing · Proposal PDF",
    price: "$479.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/signup?plan=growth_sb",
    ctaLabel: "Launch Growth Lite →",
    mode: "dark",
    bgBase: "#0C0D10",
    bgGlow:
      "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.13) 0%, rgba(161,161,170,0.06) 36%, rgba(12,13,16,0) 72%)",
    accent: "#F4F4F5",
    accentSoft: "rgba(244,244,245,0.12)",
    accentText: "#FFFFFF",
    watermarkColor: "rgba(255,255,255,0.08)",
    thumbSwatch: "linear-gradient(135deg, #27272A 0%, #E4E4E7 100%)",
    globe: {
      id: "titanium",
      mode: "dark",
      sphereCore: "#27272A",
      sphereEdge: "#0D0E10",
      rimGlow: "rgba(255,255,255,0.15)",
      landDot: "#E4E4E7",
      gridStroke: "rgba(255,255,255,0.12)",
      arcMain: "#FFFFFF",
      arcGlow: "#E4E4E7",
      nodeCore: "#FFFFFF",
      ringStroke: "rgba(255,255,255,0.28)",
      labelBg: "rgba(18,19,23,0.86)",
      labelText: "#FFFFFF",
      labelBorder: "rgba(255,255,255,0.24)",
    },
    highlights: ["Cart & lead follow-up", "Branded Proposal PDF", "USD PayPal checkout"],
  },
  {
    id: "bronze",
    name: "Atelier Gold",
    watermark: "FLEET",
    title: "AUTONOMOUS",
    eyebrow: "Full Suite · 20 Agents",
    subtitle: "Every sales, voice, email, CRM & analytics agent operating as one.",
    specLine: "$239.96/agent · Full Multi-Tenant Suite",
    price: "$4,799.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/signup?plan=autonomous",
    ctaLabel: "Deploy All 20 Agents →",
    mode: "dark",
    bgBase: "#0C0906",
    bgGlow:
      "radial-gradient(circle at 50% 48%, rgba(214,167,92,0.20) 0%, rgba(120,76,28,0.10) 36%, rgba(12,9,6,0) 72%)",
    accent: "#E0B46B",
    accentSoft: "rgba(224,180,107,0.14)",
    accentText: "#F5DEB3",
    watermarkColor: "rgba(224,180,107,0.10)",
    thumbSwatch: "linear-gradient(135deg, #24180B 0%, #E0B46B 100%)",
    globe: {
      id: "bronze",
      mode: "dark",
      sphereCore: "#281F15",
      sphereEdge: "#0C0906",
      rimGlow: "rgba(224,180,107,0.22)",
      landDot: "#F0D39A",
      gridStroke: "rgba(224,180,107,0.13)",
      arcMain: "#E0B46B",
      arcGlow: "#FBE5BA",
      nodeCore: "#FFFDF6",
      ringStroke: "rgba(224,180,107,0.34)",
      labelBg: "rgba(18,13,8,0.86)",
      labelText: "#FFF8EC",
      labelBorder: "rgba(224,180,107,0.38)",
    },
    highlights: ["AI CEO + Orchestrator", "FastAPI + Postgres", "Priority founder line"],
  },
]
