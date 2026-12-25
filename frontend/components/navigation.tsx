"use client"

import { useState } from "react"
import Link from "next/link"
import { GrowthLogo } from "@/components/growth-logo"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

export function Navigation() {
  const { lang, setLang, t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="w-full px-4 sm:px-6 pt-4 pb-2 relative z-50">
      <header className="max-w-5xl mx-auto rounded-full bg-white text-[#111827] shadow-[0_10px_35px_rgba(15,3,40,0.22)] border border-white/80 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0">
          <GrowthLogo size={26} darkText />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#374151]">
          <Link href="/#workforce" className="hover:text-[#6D28D9] transition">{t.workforce}</Link>
          <Link href="/#pricing" className="hover:text-[#6D28D9] transition">{t.pricing}</Link>
          <Link href="/analyze" className="hover:text-[#6D28D9] transition">Analyze</Link>
          <Link href="/settings" className="hover:text-[#6D28D9] transition">{t.settings}</Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-full bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-1 text-[11px] text-[#111827] focus:outline-none"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link href="/login" className="text-[13px] font-medium text-[#374151] hover:text-[#111827]">
            {t.signIn}
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[12px] font-semibold transition shadow-sm"
          >
            Try For Free
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden px-3 py-1.5 rounded-full bg-[#F3F4F6] text-xs font-semibold text-[#111827]"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {menuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 rounded-2xl bg-white text-[#111827] shadow-xl border border-[#EDE9FE] p-4 flex flex-col gap-3 text-sm font-medium">
          <Link href="/#workforce" onClick={() => setMenuOpen(false)}>{t.workforce}</Link>
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>{t.pricing}</Link>
          <Link href="/analyze" onClick={() => setMenuOpen(false)}>Analyze</Link>
          <Link href="/billing" onClick={() => setMenuOpen(false)}>{t.billing}</Link>
          <Link href="/settings" onClick={() => setMenuOpen(false)}>{t.settings}</Link>
          <Link href="/login" onClick={() => setMenuOpen(false)}>{t.signIn}</Link>
          <Link
            href="/signup"
            onClick={() => setMenuOpen(false)}
            className="text-center py-2.5 rounded-full bg-[#6D28D9] text-white font-semibold"
          >
            Try For Free
          </Link>
        </div>
      )}
    </div>
  )
}
