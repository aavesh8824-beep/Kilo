"use client"

import { ReactNode, useEffect, useState } from "react"
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion"
import { Navigation } from "@/components/navigation"
import { FlagshipStage } from "@/components/flagship-stage"
import { FLAGSHIP_THEMES, FlagshipThemeId } from "@/lib/flagshipThemes"

const MARQUEE_ITEMS = [
  "20 Autonomous AI Agents",
  "0–100 Live Deep Audit",
  "10 Global Languages (RTL)",
  "Direct Gmail OAuth",
  "21 Studio Neural Voices",
  "1-Prompt AI Team Builder",
  "PayPal USD Billing",
  "7-Day Refund Guarantee",
]

function themeToGalleryBg(id: FlagshipThemeId): string {
  switch (id) {
    case "onyx":
      return "linear-gradient(180deg, #070709 0%, #14110B 34%, #09080A 68%, #060607 100%)"
    case "volt":
      return "linear-gradient(180deg, #070B04 0%, #111D06 34%, #080E04 68%, #050703 100%)"
    case "ember":
      return "linear-gradient(180deg, #100402 0%, #260A04 34%, #110503 68%, #080201 100%)"
    case "glacier":
      return "linear-gradient(180deg, #07131E 0%, #0C1F33 34%, #091624 68%, #060E18 100%)"
    case "sakura":
      return "linear-gradient(180deg, #180710 0%, #2A0D1C 34%, #15070F 68%, #0C0308 100%)"
    case "royal":
    default:
      return "linear-gradient(180deg, #080412 0%, #190936 34%, #120628 68%, #07030E 100%)"
  }
}

function themeToHyperAccent(id: FlagshipThemeId): { primary: string; secondary: string; glow: string } {
  switch (id) {
    case "onyx":
      return { primary: "#E5C158", secondary: "#FEF08A", glow: "rgba(229,193,88,0.22)" }
    case "volt":
      return { primary: "#C8F500", secondary: "#84CC16", glow: "rgba(200,245,0,0.22)" }
    case "ember":
      return { primary: "#FF5A1F", secondary: "#FACC15", glow: "rgba(255,90,31,0.25)" }
    case "glacier":
      return { primary: "#38BDF8", secondary: "#A78BFA", glow: "rgba(56,189,248,0.24)" }
    case "sakura":
      return { primary: "#F472B6", secondary: "#FBCFE8", glow: "rgba(244,114,182,0.24)" }
    case "royal":
    default:
      return { primary: "#A855F7", secondary: "#FACC15", glow: "rgba(168,85,247,0.28)" }
  }
}

export function CinemaMotionShell({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<FlagshipThemeId>("royal")
  const [showFloatingDock, setShowFloatingDock] = useState(false)

  const active = FLAGSHIP_THEMES.find((t) => t.id === themeId) || FLAGSHIP_THEMES[0]
  const hyper = themeToHyperAccent(themeId)
  const galleryBg = themeToGalleryBg(themeId)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setShowFloatingDock(window.scrollY > 520)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const isLightHero = active.mode === "light"

  return (
    <div
      className="relative min-h-screen w-full transition-colors duration-700"
      style={
        {
          "--cinema-accent": hyper.primary,
          "--cinema-secondary": hyper.secondary,
          "--cinema-glow": hyper.glow,
          backgroundColor: active.bgBase,
        } as React.CSSProperties
      }
    >
      {/* Top Scroll-Linked Cinema Progress Rail */}
      <motion.div
        style={{
          scaleX,
          transformOrigin: "0% 50%",
          background: `linear-gradient(90deg, ${hyper.primary}, ${hyper.secondary})`,
          boxShadow: `0 0 14px ${hyper.glow}`,
        }}
        className="fixed top-0 left-0 right-0 z-[70] h-[2.5px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Synchronized Navigation + Flagship 3D Multi-Theme Globe Stage */}
      <div className="transition-colors duration-700" style={{ backgroundColor: active.bgBase }}>
        <Navigation tone={active.mode} />
        <FlagshipStage activeId={themeId} onSelectTheme={setThemeId} />
      </div>

      {/* Hyper-Kinetic Capability Marquee Band (seamlessly bridges Hero -> Story) */}
      <div
        className="relative overflow-hidden py-3.5 border-y transition-colors duration-700"
        style={{
          backgroundColor: isLightHero ? "rgba(255,255,255,0.72)" : "rgba(0,0,0,0.45)",
          borderColor: `${hyper.primary}40`,
          color: isLightHero ? "#111827" : "#F8FAFC",
          backdropFilter: "blur(14px)",
        }}
        aria-label="RevPilot core capabilities"
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10"
          style={{
            background: `linear-gradient(90deg, ${active.bgBase}, transparent)`,
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10"
          style={{
            background: `linear-gradient(270deg, ${active.bgBase}, transparent)`,
          }}
          aria-hidden="true"
        />
        <div className="cinema-marquee-track flex w-max items-center gap-8 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: hyper.primary, boxShadow: `0 0 10px ${hyper.primary}` }}
              />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Whole-Site Motion Graphic Gallery — Dynamically Synced to Selected 3D Theme */}
      <div
        className="relative overflow-hidden transition-all duration-700"
        style={{ background: galleryBg }}
      >
        {/* Subtle Animated Perspective Cinema Grid */}
        <div
          className="cinema-grid-bg pointer-events-none absolute inset-0 opacity-[0.22]"
          aria-hidden="true"
        />

        {/* Dual Dynamic Ambient Radial Spotlights matching active 3D Globe */}
        <div
          className="spotlight-breathe pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[90vw] max-w-5xl h-[540px] rounded-full blur-3xl transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse at center, ${hyper.glow} 0%, transparent 72%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-[42%] -right-40 w-[560px] h-[560px] rounded-full blur-3xl opacity-70 transition-all duration-700"
          style={{
            background: `radial-gradient(circle, ${hyper.glow} 0%, transparent 68%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-[12%] -left-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-65 transition-all duration-700"
          style={{
            background: `radial-gradient(circle, ${hyper.glow} 0%, transparent 68%)`,
          }}
          aria-hidden="true"
        />

        {/* Sweeping Laser Horizon Beam */}
        <div
          className="cinema-beam-divider relative z-10 h-px w-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${hyper.primary} 48%, ${hyper.secondary} 52%, transparent 100%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-10">{children}</div>
      </div>

      {/* Persistent Floating Mini Theme Switcher (desktop scroll) — Change Entire Site Theme Anywhere */}
      <AnimatePresence>
        {showFloatingDock && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex fixed bottom-5 left-5 z-40 items-center gap-1.5 rounded-full px-2.5 py-1.5 backdrop-blur-xl shadow-2xl"
            style={{
              backgroundColor: "rgba(10,6,20,0.78)",
              border: `1px solid ${hyper.primary}55`,
              boxShadow: `0 12px 36px rgba(0,0,0,0.55), 0 0 22px ${hyper.glow}`,
            }}
            role="tablist"
            aria-label="Switch website cinema theme"
          >
            <span className="font-mono-tech text-[9px] font-bold uppercase tracking-[0.16em] text-white/70 pl-1.5 pr-1">
              {active.watermark}
            </span>
            {FLAGSHIP_THEMES.map((item) => {
              const isSelected = item.id === themeId
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  title={`Switch site to ${item.name}`}
                  onClick={() => setThemeId(item.id)}
                  className={`h-6 w-6 rounded-full p-[1.5px] transition-all duration-200 ${
                    isSelected ? "scale-110" : "opacity-65 hover:opacity-100 hover:scale-105"
                  }`}
                  style={{
                    background: isSelected ? item.accent : "transparent",
                    boxShadow: isSelected ? `0 0 12px ${item.accent}` : "none",
                  }}
                >
                  <span
                    className="flex h-full w-full items-center justify-center rounded-full overflow-hidden"
                    style={{ backgroundColor: item.bgBase }}
                  >
                    <img
                      src={item.thumbImage}
                      alt={item.name}
                      className="h-[90%] w-[90%] object-contain"
                    />
                  </span>
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
