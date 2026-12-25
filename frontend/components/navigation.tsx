"use client"

import { useState } from "react"
import Link from "next/link"
import { GrowthLogo } from "@/components/growth-logo"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

export function Navigation() {
  const { lang, setLang, t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07090f]/95">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0">
          <GrowthLogo size={30} />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
          <Link href="/#workforce" className="hover:text-white transition">{t.workforce}</Link>
          <Link href="/#pricing" className="hover:text-white transition">{t.pricing}</Link>
          <Link href="/analyze" className="hover:text-white transition">Analyze</Link>
          <Link href="/settings" className="hover:text-white transition">{t.settings}</Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs text-slate-200 focus:outline-none"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code} className="bg-[#0e121c]">
                {item.label}
              </option>
            ))}
          </select>
          <Link href="/login" className="hover:text-white transition">{t.signIn}</Link>
          <Link href="/dashboard" className="px-4 py-2 rounded-lg btn-primary text-sm font-semibold">
            {t.dashboard}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-200"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0b0e16] px-5 py-4 flex flex-col gap-3 text-sm text-slate-200">
          <Link href="/#workforce" onClick={() => setMenuOpen(false)}>{t.workforce}</Link>
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>{t.pricing}</Link>
          <Link href="/analyze" onClick={() => setMenuOpen(false)}>Analyze</Link>
          <Link href="/billing" onClick={() => setMenuOpen(false)}>{t.billing}</Link>
          <Link href="/settings" onClick={() => setMenuOpen(false)}>{t.settings}</Link>
          <Link href="/login" onClick={() => setMenuOpen(false)}>{t.signIn}</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="text-sky-400 font-semibold">
            {t.dashboard}
          </Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white w-fit"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code} className="bg-[#0e121c]">
                {item.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </header>
  )
}
