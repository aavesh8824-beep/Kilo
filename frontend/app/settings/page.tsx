"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import {
  ApiError,
  authApi,
  dashboardApi,
  HealthDetailed,
  SecurityStatus,
  UserProfile,
} from "@/lib/api"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

const NICHES = [
  "Real Estate",
  "Clinics & Healthcare",
  "Digital Agencies",
  "Coaching & EdTech",
  "E-commerce & Retail",
]

export default function SettingsPage() {
  const router = useRouter()
  const { lang, setLang, t } = useI18n()

  const [user, setUser] = useState<UserProfile | null>(null)
  const [security, setSecurity] = useState<SecurityStatus | null>(null)
  const [health, setHealth] = useState<HealthDetailed | null>(null)
  const [niche, setNiche] = useState("Digital Agencies")

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [gmailConnected, setGmailConnected] = useState(false)
  const [gmailEmail, setGmailEmail] = useState<string | null>(null)
  const [testTo, setTestTo] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [me, sec] = await Promise.all([
          authApi.me(),
          authApi.securityStatus(),
        ])
        if (!mounted) return
        setUser(me)
        setSecurity(sec)
        const savedNiche = window.localStorage.getItem("growthai_niche")
        if (savedNiche) setNiche(savedNiche)
        const [h, g] = await Promise.all([
          dashboardApi.healthDetailed().catch(() => null),
          dashboardApi.googleStatus().catch(() => ({ connected: false, email: null })),
        ])
        if (mounted) {
          setHealth(h)
          setGmailConnected(Boolean(g?.connected))
          setGmailEmail(g?.email || null)
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login")
          return
        }
        if (mounted) {
          setError(err instanceof ApiError ? err.message : "Failed to load settings")
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [router])

  async function handlePasswordChange(event: FormEvent) {
    event.preventDefault()
    setMessage(null)
    setError(null)
    try {
      const res = await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setMessage(res.message)
      setCurrentPassword("")
      setNewPassword("")
      setTimeout(() => router.push("/login"), 1200)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Password update failed")
    }
  }

  async function handleRevokeSessions() {
    setMessage(null)
    setError(null)
    try {
      const res = await authApi.revokeSessions()
      setMessage(`Revoked ${res.revoked_sessions} active session(s). Redirecting to login...`)
      setTimeout(() => router.push("/login"), 1000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not revoke sessions")
    }
  }

  async function handleConnectGmail() {
    setError(null)
    try {
      const res = await dashboardApi.googleLoginUrl()
      if (res.auth_url) {
        window.location.href = res.auth_url
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start Google OAuth")
    }
  }

  async function handleDisconnectGmail() {
    setError(null)
    setMessage(null)
    try {
      await dashboardApi.googleDisconnect()
      setGmailConnected(false)
      setGmailEmail(null)
      setMessage("Gmail disconnected.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not disconnect Gmail")
    }
  }

  async function handleSendTestGmail(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    try {
      await dashboardApi.sendGmail({
        to: testTo.trim(),
        subject: "GrowthAI Gmail Test",
        body: "Hello from your connected GrowthAI AI Email Agent!",
      })
      setMessage(`Test email sent from your Gmail to ${testTo.trim()}!`)
      setTestTo("")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gmail send failed")
    }
  }

  function handleNicheSelect(value: string) {
    setNiche(value)
    try {
      window.localStorage.setItem("growthai_niche", value)
    } catch {
      // ignore storage errors
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-obsidian flex items-center justify-center text-gray-400">
        Loading Settings...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-obsidian text-white">
      <Navigation />
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{t.settingsTitle}</h1>
            <p className="text-gray-400 text-sm mt-1">
              {user?.full_name} • {user?.email} • Role:{" "}
              <span className="text-cyan font-semibold uppercase">{user?.role}</span>
            </p>
          </div>
          <Link href="/dashboard" className="text-sm text-cyan hover:underline">
            ← Back to {t.dashboard}
          </Link>
        </div>

        {message && (
          <div className="rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-200">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">{t.languageLabel}</h2>
            <p className="text-xs text-gray-400">
              Switch interface language instantly (supports RTL Arabic).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code as LanguageCode)}
                  className={`px-3 py-2 rounded-lg text-sm border transition ${
                    lang === item.code
                      ? "bg-electric border-electric text-white"
                      : "bg-white/5 border-white/10 text-gray-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Target Launch Niche</h2>
            <p className="text-xs text-gray-400">
              Tailor GrowthAI agent playbooks and website audits for faster conversions.
            </p>
            <div className="flex flex-wrap gap-2">
              {NICHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNicheSelect(item)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${
                    niche === item
                      ? "bg-cyan/20 border-cyan text-cyan"
                      : "bg-white/5 border-white/10 text-gray-300 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="glass rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{t.securityCenter}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Active sessions: <strong className="text-white">{security?.active_sessions ?? 0}</strong> •
                HTTP-only cookies: <strong className="text-green-400">{security?.cookie_auth ? "Enabled" : "Off"}</strong> •
                Token revocation: <strong className="text-green-400">{security?.token_revocation ? "Enabled" : "Off"}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleRevokeSessions}
              className="px-4 py-2 rounded-lg border border-red-500/40 bg-red-500/10 text-red-200 text-xs font-semibold hover:bg-red-500/20 transition"
            >
              {t.revokeSessions}
            </button>
          </div>

          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">New Password (min 10 chars)</label>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-lg bg-electric text-white text-sm font-semibold hover:bg-electric/80 transition"
            >
              {t.changePassword}
            </button>
          </form>
        </section>

        <section className="glass rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Connect Your Gmail (AI Email Agent)</h2>
              <p className="text-xs text-gray-400 mt-1">
                Every user sends AI emails directly from their own Gmail (500/day free, 2,000/day Google Workspace) — zero shared email limit.
              </p>
            </div>
            {gmailConnected ? (
              <div className="flex items-center gap-3">
                <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
                  Connected: {gmailEmail || "Gmail"}
                </span>
                <button
                  type="button"
                  onClick={handleDisconnectGmail}
                  className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-200 text-xs hover:bg-red-500/10"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectGmail}
                className="px-4 py-2 rounded-lg bg-electric text-white text-xs font-semibold hover:bg-electric/80"
              >
                Connect Gmail →
              </button>
            )}
          </div>

          {gmailConnected && (
            <form onSubmit={handleSendTestGmail} className="flex flex-col sm:flex-row gap-3 pt-2">
              <input
                type="email"
                required
                value={testTo}
                onChange={(e) => setTestTo(e.target.value)}
                placeholder="Send test email to..."
                className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan/20 border border-cyan/40 text-cyan text-xs font-semibold hover:bg-cyan/30"
              >
                Send Test Email
              </button>
            </form>
          )}
        </section>

        <section className="glass rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-bold">{t.paymentStatus}</h2>
          <p className="text-xs text-gray-400">
            All billing is locked to USD ($). Add your PayPal or Razorpay keys in your backend .env file when ready to accept live payouts.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {["paypal", "razorpay", "whatsapp", "email", "google_oauth", "voice"].map((provider) => {
              const statusInfo = health?.integrations?.[provider]
              const isGmailActive = provider === "email" && gmailConnected
              const configured = Boolean(statusInfo?.configured) || isGmailActive
              return (
                <div
                  key={provider}
                  className="rounded-xl bg-white/5 border border-white/10 p-4 flex items-center justify-between"
                >
                  <span className="text-sm font-medium capitalize">
                    {provider.replace("_", " ")}
                  </span>
                  <span
                    className={`text-[11px] uppercase px-2 py-0.5 rounded ${
                      configured
                        ? "bg-green-500/20 text-green-300"
                        : "bg-yellow-500/20 text-yellow-200"
                    }`}
                  >
                    {isGmailActive ? "Ready (Gmail)" : configured ? "Ready" : "Optional"}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
