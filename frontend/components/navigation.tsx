"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { GrowthLogo } from "@/components/growth-logo"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  getCachedUser,
  UserProfile,
} from "@/lib/api"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

export function Navigation({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { lang, setLang, t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)
  const isDark = tone === "dark"

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) setUser(cached)

    const onAuthChange = (event: Event) => {
      if (!active) return
      const next = (event as CustomEvent<UserProfile | null>).detail ?? null
      setUser(next)
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange)

    authApi
      .me()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) {
          setUser(null)
        }
      })
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    }
  }, [])

  return (
    <div className="w-full px-3 sm:px-6 pt-3 sm:pt-4 pb-2 relative z-50">
      <header
        className={`max-w-6xl mx-auto rounded-full px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4 backdrop-blur-xl transition-colors duration-500 ${
          isDark
            ? "bg-white/[0.06] text-white border border-white/15 shadow-[0_12px_38px_rgba(0,0,0,0.45)]"
            : "bg-white/80 text-[#111827] border border-slate-900/10 shadow-[0_10px_35px_rgba(15,23,42,0.12)]"
        }`}
      >
        <Link href="/" className="shrink-0" aria-label="RevPilot Home">
          <GrowthLogo size={24} darkText={!isDark} />
        </Link>

        <nav
          className={`hidden md:flex items-center gap-6 text-[13px] font-medium ${
            isDark ? "text-slate-200" : "text-[#374151]"
          }`}
        >
          <Link href="/" className={`transition font-semibold ${isDark ? "hover:text-amber-300" : "hover:text-[#0284C7]"}`}>Home</Link>
          <Link href="/#workforce" className={`transition ${isDark ? "hover:text-amber-300" : "hover:text-[#0284C7]"}`}>{t.workforce}</Link>
          <Link href="/#pricing" className={`transition ${isDark ? "hover:text-amber-300" : "hover:text-[#0284C7]"}`}>{t.pricing}</Link>
          <Link href="/analyze" className={`transition ${isDark ? "hover:text-amber-300" : "hover:text-[#0284C7]"}`}>Analyze</Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className={`rounded-full px-2.5 py-1 text-[11px] focus:outline-none ${
              isDark
                ? "bg-white/10 border border-white/20 text-white"
                : "bg-[#F3F4F6] border border-[#E5E7EB] text-[#111827]"
            }`}
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code} className="text-[#111827] bg-white">
                {item.label}
              </option>
            ))}
          </select>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                href="/settings"
                className={`text-[12px] font-semibold transition whitespace-nowrap pr-3 border-r ${
                  isDark
                    ? "text-slate-300 hover:text-white border-white/20"
                    : "text-[#4B5563] hover:text-[#0284C7] border-gray-200"
                }`}
              >
                {t.settings}
              </Link>
              <Link
                href="/billing"
                className={`text-[13px] font-semibold transition whitespace-nowrap ${
                  isDark ? "text-slate-200 hover:text-white" : "text-[#374151] hover:text-[#0284C7]"
                }`}
              >
                {user.is_platform_owner ? "Free Plan" : "Billing"}
              </Link>
              <Link
                href="/dashboard"
                className={`btn-sheen px-4 py-2 rounded-full text-[12px] font-bold transition shadow-sm whitespace-nowrap ${
                  isDark
                    ? "bg-white text-[#09090B] hover:bg-amber-200"
                    : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
                }`}
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`text-[13px] font-semibold transition whitespace-nowrap ${
                  isDark ? "text-slate-200 hover:text-white" : "text-[#374151] hover:text-[#0284C7]"
                }`}
              >
                {t.signIn}
              </Link>
              <Link
                href="/signup"
                className={`btn-sheen px-4 py-2 rounded-full text-[12px] font-bold transition shadow-sm whitespace-nowrap ${
                  isDark
                    ? "bg-white text-[#09090B] hover:bg-amber-200"
                    : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
                }`}
              >
                Try For Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile ALWAYS-VISIBLE Dashboard (when signed in) OR Sign In + Try Free right beside Menu! */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {user ? (
            <Link
              href="/dashboard"
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-sm ${
                isDark ? "bg-white text-[#09090B]" : "bg-[#0F172A] text-white"
              }`}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border ${
                  isDark
                    ? "border-white/25 bg-white/10 text-white"
                    : "border-slate-300 bg-slate-100 text-[#0F172A]"
                }`}
              >
                {t.signIn}
              </Link>
              <Link
                href="/signup"
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-sm ${
                  isDark ? "bg-white text-[#09090B]" : "bg-[#0F172A] text-white"
                }`}
              >
                Try Free
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
              isDark ? "bg-white/10 text-white border border-white/15" : "bg-[#F3F4F6] text-[#111827]"
            }`}
          >
            {menuOpen ? "✕" : "Menu"}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 rounded-2xl bg-white text-[#111827] shadow-xl border border-[#EDE9FE] p-4 flex flex-col gap-3 text-sm font-medium">
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/#workforce" onClick={() => setMenuOpen(false)}>{t.workforce}</Link>
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>{t.pricing}</Link>
          <Link href="/analyze" onClick={() => setMenuOpen(false)}>Analyze</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
          <Link href="/billing" onClick={() => setMenuOpen(false)}>{t.billing}</Link>
          <Link href="/settings" onClick={() => setMenuOpen(false)}>{t.settings}</Link>
          <div className="pt-2 border-t border-gray-100">
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="w-full rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] px-3 py-2 text-xs text-[#111827]"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {user ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-center py-2.5 rounded-full bg-[#6D28D9] text-white font-semibold"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false)
                  try {
                    await authApi.logout()
                  } finally {
                    setUser(null)
                  }
                }}
                className="text-center py-2.5 rounded-full border border-purple-200 bg-purple-50 text-[#4C1D95] font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center py-2.5 rounded-full border border-purple-200 bg-purple-50 text-[#4C1D95] font-semibold"
              >
                {t.signIn}
              </Link>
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
      )}
    </div>
  )
}
