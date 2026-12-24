"use client"

import { useState } from "react"
import Link from "next/link"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

export function Navigation() {
  const { lang, setLang, t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 w-full z-50 glass">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-xl font-bold bg-gradient-to-r from-electric to-cyan bg-clip-text text-transparent shrink-0"
        >
          GrowthAI
        </Link>

        <div className="hidden lg:flex items-center gap-5 text-sm text-gray-300">
          <Link href="/#workforce" className="hover:text-white transition">{t.workforce}</Link>
          <Link href="/#pricing" className="hover:text-white transition">{t.pricing}</Link>
          <Link href="/#roi" className="hover:text-white transition">{t.roi}</Link>
          <Link href="/billing" className="hover:text-white transition">{t.billing}</Link>
          <Link href="/settings" className="hover:text-white transition">{t.settings}</Link>
          <Link href="/dashboard" className="hover:text-white transition">{t.dashboard}</Link>
          <Link href="/login" className="hover:text-white transition">{t.signIn}</Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-lg bg-white/5 border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-electric"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code} className="bg-obsidian">
                {item.label}
              </option>
            ))}
          </select>
          <Link href="/analyze" className="px-4 py-2 rounded-lg bg-electric text-white hover:bg-electric/80 transition font-medium">
            {t.analyzeCta}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden px-3 py-1.5 rounded-lg border border-white/15 text-xs text-gray-200"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <div className="lg:hidden glass border-t border-white/10 px-6 py-4 flex flex-col gap-3 text-sm text-gray-200">
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>{t.pricing}</Link>
          <Link href="/billing" onClick={() => setMenuOpen(false)}>{t.billing}</Link>
          <Link href="/settings" onClick={() => setMenuOpen(false)}>{t.settings}</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}>{t.dashboard}</Link>
          <Link href="/login" onClick={() => setMenuOpen(false)}>{t.signIn}</Link>
          <Link href="/analyze" onClick={() => setMenuOpen(false)} className="text-cyan font-semibold">
            {t.analyzeCta}
          </Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white w-fit"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code} className="bg-obsidian">
                {item.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </nav>
  )
}
