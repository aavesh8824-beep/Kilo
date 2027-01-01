"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Check, Mic, Play, Sparkles, Volume2, VolumeX } from "lucide-react"
import { FLAGSHIP_THEMES, FlagshipThemeId } from "@/lib/flagshipThemes"
import { LiveSalesGlobe } from "@/components/live-sales-globe"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import { playStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

type PanelTab = "scan" | "voice"

export function FlagshipStage({
  activeId,
  onSelectTheme,
}: {
  activeId: FlagshipThemeId
  onSelectTheme: (id: FlagshipThemeId) => void
}) {
  const theme = FLAGSHIP_THEMES.find((t) => t.id === activeId) || FLAGSHIP_THEMES[0]
  const isLight = theme.mode === "light"

  const [panelTab, setPanelTab] = useState<PanelTab>("scan")
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    return () => {
      stopStudioVoice()
    }
  }, [])

  function toggleVoiceBrief() {
    if (speaking) {
      stopStudioVoice()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    void playStudioVoice({
      text: "Welcome to RevPilot. Twenty autonomous AI agents scan any website, capture global leads around the clock, reply via your own Gmail, and help close revenue — starting at seventy-nine dollars twenty cents per month.",
      lang: "en",
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    })
  }

  return (
    <section
      className="relative w-full min-h-[calc(100svh-72px)] flex flex-col justify-between overflow-hidden px-4 sm:px-8 pt-4 pb-8 sm:pb-10 transition-colors duration-700"
      style={{
        backgroundColor: theme.bgBase,
        color: isLight ? "#111113" : "#FFFFFF",
      }}
    >
      {/* Dynamic radial studio spotlight with subtle breathing */}
      <motion.div
        key={`glow-${theme.id}`}
        initial={{ opacity: 0.4, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="spotlight-breathe pointer-events-none absolute inset-0 z-[1]"
        style={{ background: theme.bgGlow }}
        aria-hidden="true"
      />

      {/* Classic subtle cinema vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background: isLight
            ? "radial-gradient(ellipse at center, transparent 52%, rgba(17,17,19,0.06) 100%)"
            : "radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.62) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Giant Edge-to-Edge Watermark Typography BEHIND the Spinning 3D Earth */}
      <div
        className="pointer-events-none absolute inset-0 z-[3] flex items-start pt-[152px] sm:items-center sm:pt-0 justify-center overflow-hidden select-none"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`wm-${theme.id}`}
            initial={{ opacity: 0, scale: 1.06, letterSpacing: "0.24em" }}
            animate={{ opacity: 1, scale: 1, letterSpacing: "0.14em" }}
            exit={{ opacity: 0, scale: 0.94, letterSpacing: "0.08em" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="font-display watermark-drift font-black uppercase leading-none whitespace-nowrap"
            style={{
              fontSize: "clamp(4rem, 17vw, 16rem)",
              color: theme.watermarkColor,
            }}
          >
            {theme.watermark}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Main 3-column flagship stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center my-auto pt-2 pb-5">
        {/* LEFT EDITORIAL INFO BLOCK */}
        <div className="lg:col-span-3 order-2 lg:order-1 text-center lg:text-left space-y-4 px-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`info-${theme.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <span
                className="font-mono-tech inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accentText,
                  border: `1px solid ${theme.accent}44`,
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: theme.accent }} />
                {theme.eyebrow}
              </span>

              <h1
                className="font-display font-black uppercase leading-[1.03]"
                style={{ fontSize: "clamp(1.85rem, 3.1vw, 2.85rem)", letterSpacing: "-0.03em" }}
              >
                {theme.title}
              </h1>

              <p
                className="text-sm leading-relaxed max-w-xs mx-auto lg:mx-0"
                style={{ color: isLight ? "#3F3F46" : "rgba(228,228,231,0.82)" }}
              >
                {theme.subtitle}
              </p>

              <p
                className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.10em]"
                style={{ color: isLight ? "#52525B" : "rgba(212,212,216,0.70)" }}
              >
                {theme.specLine}
              </p>

              <div
                className="h-px w-full max-w-[220px] mx-auto lg:mx-0"
                style={{ backgroundColor: isLight ? "rgba(17,17,19,0.14)" : "rgba(255,255,255,0.14)" }}
              />

              <div className="flex flex-col items-center lg:items-start">
                <span className="font-display text-3xl sm:text-[2.2rem] font-extrabold tracking-tight tabular-nums leading-none">
                  {theme.price}
                </span>
                <span
                  className="font-mono-tech text-[10.5px] font-medium mt-1.5"
                  style={{ color: isLight ? "#52525B" : "rgba(212,212,216,0.72)" }}
                >
                  {theme.priceNote}
                </span>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <a
                  href="#demo-video"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 transition"
                  style={{ color: theme.accentText }}
                >
                  <Play className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  <span>Watch Cinematic Demo</span>
                </a>
                <button
                  type="button"
                  onClick={toggleVoiceBrief}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition"
                  style={{
                    backgroundColor: isLight ? "rgba(17,17,19,0.06)" : "rgba(255,255,255,0.08)",
                    border: `1px solid ${isLight ? "rgba(17,17,19,0.14)" : "rgba(255,255,255,0.14)"}`,
                    color: isLight ? "#111113" : "#E4E4E7",
                  }}
                >
                  {speaking ? (
                    <VolumeX className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  )}
                  <span>{speaking ? "Stop Voice" : "Hear Intro"}</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CENTER: REAL ROTATING 3D INTERACTIVE LEAD-CAPTURE EARTH GLOBE */}
        <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center relative">
          <div className="w-full max-w-[330px] sm:max-w-[430px] lg:max-w-[470px]">
            <LiveSalesGlobe palette={theme.globe} size={460} />
          </div>
          <p
            className="hidden sm:block mt-2 font-mono-tech text-[9.5px] uppercase tracking-[0.22em]"
            style={{ color: isLight ? "rgba(17,17,19,0.45)" : "rgba(255,255,255,0.40)" }}
          >
            Drag to spin globe · Simulated live lead captures
          </p>
        </div>

        {/* RIGHT COMPACT GLASS COMMAND DOCK */}
        <div className="lg:col-span-3 order-3 w-full max-w-md lg:max-w-none mx-auto">
          <div
            className="rounded-3xl p-4 sm:p-5 backdrop-blur-2xl shadow-2xl space-y-4 transition-colors duration-500"
            style={{
              backgroundColor: isLight ? "rgba(255,255,255,0.84)" : "rgba(255,255,255,0.045)",
              border: `1px solid ${isLight ? "rgba(17,17,19,0.12)" : "rgba(255,255,255,0.14)"}`,
              boxShadow: isLight
                ? "0 20px 54px rgba(17,17,19,0.08)"
                : "0 24px 64px rgba(0,0,0,0.62)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: isLight ? "#3F3F46" : "rgba(228,228,231,0.78)" }}
              >
                Command Dock
              </span>
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accentText,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.accent }}
                />
                Live
              </span>
            </div>

            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl"
              style={{
                backgroundColor: isLight ? "rgba(17,17,19,0.06)" : "rgba(0,0,0,0.38)",
              }}
            >
              {(
                [
                  { id: "scan", label: "Site Scan" },
                  { id: "voice", label: "Ask AI" },
                ] as const
              ).map((tab) => {
                const active = panelTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPanelTab(tab.id)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition"
                    style={{
                      backgroundColor: active
                        ? isLight
                          ? "#111113"
                          : "#FFFFFF"
                        : "transparent",
                      color: active
                        ? isLight
                          ? "#FFFFFF"
                          : "#09090B"
                        : isLight
                        ? "#3F3F46"
                        : "rgba(228,228,231,0.72)",
                    }}
                  >
                    {tab.id === "voice" && <Mic className="w-3.5 h-3.5" />}
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {panelTab === "scan" && (
              <div className="space-y-3.5">
                <ul className="space-y-2 text-xs">
                  {theme.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2"
                      style={{ color: isLight ? "#18181B" : "rgba(244,244,245,0.88)" }}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accent }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={theme.ctaHref}
                  className="btn-sheen w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-xs sm:text-sm font-bold transition hover:brightness-110 shadow-lg"
                  style={{
                    backgroundColor: theme.accent,
                    color: isLight ? "#FFFFFF" : "#09090B",
                  }}
                >
                  <span>{theme.ctaLabel}</span>
                </Link>

                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <Link
                    href="/#one-prompt"
                    className="font-semibold hover:underline"
                    style={{ color: isLight ? "#3F3F46" : "rgba(228,228,231,0.78)" }}
                  >
                    1-Prompt Builder
                  </Link>
                  <Link
                    href="/#pricing"
                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                    style={{ color: theme.accentText }}
                  >
                    <span>All Plans</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {panelTab === "voice" && (
              <div
                className="rounded-2xl p-2.5"
                style={{
                  backgroundColor: isLight ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.34)",
                  border: `1px solid ${isLight ? "rgba(17,17,19,0.10)" : "rgba(255,255,255,0.12)"}`,
                }}
              >
                <VoiceCommandAgent compact dark={!isLight} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM CLASSIC MONOCHROME & GOLD 4-THEME SWITCHER DOCK */}
      <div className="relative z-20 flex flex-col items-center gap-2.5 pt-2">
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-2 backdrop-blur-xl transition-colors duration-500"
          style={{
            backgroundColor: isLight ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.06)",
            border: `1px solid ${isLight ? "rgba(17,17,19,0.12)" : "rgba(255,255,255,0.15)"}`,
            boxShadow: isLight
              ? "0 12px 32px rgba(17,17,19,0.08)"
              : "0 14px 40px rgba(0,0,0,0.55)",
          }}
          role="tablist"
          aria-label="Choose RevPilot luxury theme"
        >
          {FLAGSHIP_THEMES.map((item) => {
            const active = item.id === theme.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Switch to ${item.name} theme`}
                title={item.name}
                onClick={() => onSelectTheme(item.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-300 ${
                  active ? "scale-[1.03]" : "opacity-70 hover:opacity-100"
                }`}
                style={{
                  backgroundColor: active
                    ? isLight
                      ? "#111113"
                      : "rgba(255,255,255,0.14)"
                    : "transparent",
                  color: active
                    ? "#FFFFFF"
                    : isLight
                    ? "#27272A"
                    : "#E4E4E7",
                  border: active ? `1px solid ${item.accent}88` : "1px solid transparent",
                }}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/25"
                  style={{ background: item.thumbSwatch }}
                />
                <span className="hidden sm:inline">{item.name}</span>
              </button>
            )
          })}
        </div>

        <p
          className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.22em]"
          style={{ color: isLight ? "rgba(17,17,19,0.58)" : "rgba(255,255,255,0.54)" }}
        >
          {theme.name} · Classic Black, White &amp; Gold Editions
        </p>
      </div>
    </section>
  )
}
