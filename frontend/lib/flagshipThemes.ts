export type FlagshipThemeId = "onyx" | "volt" | "ember" | "glacier" | "sakura" | "dusk"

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
  globeImage: string
  thumbImage: string
  particleKind: "shards" | "torus" | "embers" | "crystals" | "petals" | "stones"
  highlights: string[]
}

export const FLAGSHIP_THEMES: FlagshipTheme[] = [
  {
    id: "onyx",
    name: "Onyx Gold",
    watermark: "ONYX",
    title: "REVPILOT",
    eyebrow: "Flagship Edition · 20 Agents",
    subtitle: "Autonomous AI Workforce for clinics, stores & scaling brands.",
    specLine: "Gmail OAuth · Website Scan · Voice AI · CRM",
    price: "$79.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/analyze",
    ctaLabel: "Scan My Website Free →",
    mode: "dark",
    bgBase: "#070709",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(212,175,55,0.22) 0%, rgba(120,90,22,0.10) 34%, rgba(7,7,9,0) 70%)",
    accent: "#E5C158",
    accentSoft: "rgba(229,193,88,0.14)",
    accentText: "#FDE68A",
    watermarkColor: "rgba(229,193,88,0.13)",
    globeImage: "/globes/onyx.webp",
    thumbImage: "/globes/onyx-thumb.webp",
    particleKind: "shards",
    highlights: ["20 specialized AI roles", "7-day refund guarantee", "0 coding required"],
  },
  {
    id: "volt",
    name: "Volt AI",
    watermark: "VOLT",
    title: "SMALL BIZ",
    eyebrow: "Speed Drop · 2 Agents",
    subtitle: "Reply to every lead in seconds and never miss after-hours revenue.",
    specLine: "AI Sales + AI WhatsApp · 1,000 Leads CRM",
    price: "$239.20",
    priceNote: "/mo promo · 20% off first 2 mo",
    ctaHref: "/#one-prompt",
    ctaLabel: "Build My 2-Agent Team →",
    mode: "dark",
    bgBase: "#090E05",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(200,245,0,0.22) 0%, rgba(82,118,0,0.11) 34%, rgba(9,14,5,0) 70%)",
    accent: "#C8F500",
    accentSoft: "rgba(200,245,0,0.14)",
    accentText: "#E4FF66",
    watermarkColor: "rgba(200,245,0,0.14)",
    globeImage: "/globes/volt.webp",
    thumbImage: "/globes/volt-thumb.webp",
    particleKind: "torus",
    highlights: ["Instant lead scoring", "1-click WhatsApp links", "Gmail safe limits"],
  },
  {
    id: "ember",
    name: "Ember Growth",
    watermark: "EMBER",
    title: "GROWTH LITE",
    eyebrow: "Revenue Engine · 3 Agents",
    subtitle: "Recover abandoned carts, follow up buyers, and close faster globally.",
    specLine: "Sales + Email + Marketing · Proposal PDF",
    price: "$479.20",
    priceNote: "/mo promo · 20% off first 2 mo",
    ctaHref: "/signup?plan=growth_sb",
    ctaLabel: "Launch Growth Lite →",
    mode: "dark",
    bgBase: "#120402",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(255,72,0,0.26) 0%, rgba(128,24,4,0.14) 36%, rgba(18,4,2,0) 72%)",
    accent: "#FF5A1F",
    accentSoft: "rgba(255,90,31,0.16)",
    accentText: "#FFB194",
    watermarkColor: "rgba(255,90,31,0.14)",
    globeImage: "/globes/ember.webp",
    thumbImage: "/globes/ember-thumb.webp",
    particleKind: "embers",
    highlights: ["Cart & lead follow-up", "Branded Proposal PDF", "USD PayPal checkout"],
  },
  {
    id: "glacier",
    name: "Glacier Light",
    watermark: "GLACIER",
    title: "SITE AUDIT",
    eyebrow: "Open Access · No Login",
    subtitle: "Live 4-pillar Website Intelligence score plus ready outreach email.",
    specLine: "SEO · Trust · Lead Capture · Conversion",
    price: "$0.00",
    priceNote: "free preview scan · 5/hr",
    ctaHref: "/analyze",
    ctaLabel: "Run Free Live Audit →",
    mode: "light",
    bgBase: "#E3ECF5",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(186,214,242,0.42) 38%, rgba(227,236,245,0) 72%)",
    accent: "#0369A1",
    accentSoft: "rgba(3,105,161,0.11)",
    accentText: "#0C4A6E",
    watermarkColor: "rgba(71,99,128,0.14)",
    globeImage: "/globes/glacier.webp",
    thumbImage: "/globes/glacier-thumb.webp",
    particleKind: "crystals",
    highlights: ["Deterministic 0–100 score", "Extracts CTAs & gaps", "Draft outreach email"],
  },
  {
    id: "sakura",
    name: "Sakura Voice",
    watermark: "SAKURA",
    title: "CONCIERGE",
    eyebrow: "Studio Neural · 10 Languages",
    subtitle: "Human-sounding AI voice replies in English, Hindi, Arabic RTL & more.",
    specLine: "Standard · 4 AI Agents · 21 Neural Voices",
    price: "$1,599.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/signup?plan=standard",
    ctaLabel: "Explore Voice & Plans →",
    mode: "light",
    bgBase: "#F4E1E6",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(255,248,250,0.92) 0%, rgba(228,184,196,0.45) 38%, rgba(244,225,230,0) 72%)",
    accent: "#9D3F59",
    accentSoft: "rgba(157,63,89,0.11)",
    accentText: "#6E2339",
    watermarkColor: "rgba(138,76,94,0.14)",
    globeImage: "/globes/sakura.webp",
    thumbImage: "/globes/sakura-thumb.webp",
    particleKind: "petals",
    highlights: ["21 Studio Neural voices", "RTL Arabic & Hindi", "Browser + BYO phone"],
  },
  {
    id: "dusk",
    name: "Dusk Scale",
    watermark: "DUSK",
    title: "AUTONOMOUS",
    eyebrow: "Full Fleet · 20 AI Agents",
    subtitle: "Deploy every sales, voice, CRM, analytics & workflow agent as one team.",
    specLine: "$239.96/agent · Full Multi-Tenant Suite",
    price: "$4,799.20",
    priceNote: "/mo promo · first 2 mo (USD)",
    ctaHref: "/signup?plan=autonomous",
    ctaLabel: "Deploy All 20 Agents →",
    mode: "dark",
    bgBase: "#080716",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(139,124,255,0.24) 0%, rgba(56,43,120,0.12) 38%, rgba(8,7,22,0) 72%)",
    accent: "#9B8CFF",
    accentSoft: "rgba(155,140,255,0.16)",
    accentText: "#DDD6FE",
    watermarkColor: "rgba(155,140,255,0.14)",
    globeImage: "/globes/dusk.webp",
    thumbImage: "/globes/dusk-thumb.webp",
    particleKind: "stones",
    highlights: ["AI CEO + Orchestrator", "FastAPI + Postgres", "Priority founder line"],
  },
]
