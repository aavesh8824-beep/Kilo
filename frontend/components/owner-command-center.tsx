"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { ApiError, dashboardApi } from "@/lib/api"

export function OwnerCommandCenter() {
  const [waNumber, setWaNumber] = useState("")
  const [savedWa, setSavedWa] = useState("")
  const [report, setReport] = useState<string>("")
  const [waUrl, setWaUrl] = useState<string>("")
  const [waDesktopUrl, setWaDesktopUrl] = useState<string>("")
  const [weakSpots, setWeakSpots] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  // Single-prompt business autopilot
  const [bizPrompt, setBizPrompt] = useState("")
  const [bizUrl, setBizUrl] = useState("")
  const [autopilotRes, setAutopilotRes] = useState<{
    recommended_plan: string
    selected_agents: string[]
    workflows: string[]
    next_action_label: string
    next_action_url: string
  } | null>(null)
  const [autoBusy, setAutoBusy] = useState(false)

  useEffect(() => {
    dashboardApi
      .ownerStatus()
      .then((res) => {
        setWaNumber(res.whatsapp_number || "")
        setSavedWa(res.whatsapp_number || "")
      })
      .catch(() => undefined)
  }, [])

  async function handleSaveWa(e: FormEvent) {
    e.preventDefault()
    setMsg(null)
    setErr(null)
    try {
      const res = await dashboardApi.saveOwnerAlerts(waNumber.trim())
      setSavedWa(res.whatsapp_number)
      setMsg(`Owner WhatsApp alert number saved (+${res.whatsapp_number})!`)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Could not save number")
    }
  }

  async function handleRunAudit(sendGmail: boolean) {
    setBusy(true)
    setMsg(null)
    setErr(null)
    try {
      const res = await dashboardApi.runOwnerSelfAudit(sendGmail)
      setReport(res.report_text)
      setWaUrl(res.whatsapp_url)
      setWaDesktopUrl(res.whatsapp_desktop_url || "")
      setWeakSpots(res.weak_spots || [])
      setMsg(
        sendGmail && res.gmail_sent
          ? "Live Self-Audit completed and emailed to your Gmail! WhatsApp link ready below."
          : "Live Self-Audit completed! Click Open in WhatsApp to send directly to your phone."
      )
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Self-audit failed")
    } finally {
      setBusy(false)
    }
  }

  async function handleAutopilot(e: FormEvent) {
    e.preventDefault()
    if (!bizPrompt.trim()) return
    setAutoBusy(true)
    setErr(null)
    try {
      const res = await dashboardApi.autopilotSetup({
        business_prompt: bizPrompt.trim(),
        website_url: bizUrl.trim() || undefined,
      })
      setAutopilotRes(res)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Autopilot setup failed")
    } finally {
      setAutoBusy(false)
    }
  }

  return (
    <section className="glass rounded-2xl p-6 space-y-5 border border-purple-400/40 bg-gradient-to-br from-[#1C0B3A]/95 via-[#120726]/95 to-[#090414]/95">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/25 border border-purple-300/40 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-100">
            OWNER ONLY • 100% FREE LIFETIME ACCESS (20 / 20 AGENTS)
          </span>
          <h2 className="text-xl font-bold mt-1.5">Owner AI Ops &amp; Self-Audit Center</h2>
          <p className="text-xs text-purple-200/80 mt-0.5">
            Your AI team audits bugs, weak spots, leads &amp; revenue and prepares instant WhatsApp + Gmail reports.
          </p>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Owner Self-Audit & WhatsApp Alert Setup */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
          <h3 className="text-sm font-bold text-white">1. AI Self-Audit → Your WhatsApp &amp; Gmail</h3>
          <form onSubmit={handleSaveWa} className="flex gap-2">
            <input
              required
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
              placeholder="Your WhatsApp (+91...)"
              className="flex-1 rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 shrink-0"
            >
              {savedWa ? "Update" : "Save"}
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRunAudit(false)}
              className="py-2 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Auditing..." : "Run Self-Audit Now"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRunAudit(true)}
              className="py-2 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20 disabled:opacity-50"
            >
              Audit + Email Gmail
            </button>
          </div>

          {report && (
            <div className="space-y-2">
              <pre className="rounded-lg bg-black/45 border border-white/10 p-3 text-[11px] text-purple-100 whitespace-pre-wrap max-h-44 overflow-y-auto">
                {report}
              </pre>
              <div className="flex flex-wrap gap-2">
                {waDesktopUrl && (
                  <a
                    href={waDesktopUrl}
                    className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
                  >
                    Open WhatsApp App →
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20"
                  >
                    Open WhatsApp Web
                  </a>
                )}
                {weakSpots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(report).catch(() => undefined)
                      setMsg("Report copied! Paste it into chat anytime and I will fix every weak spot.")
                    }}
                    className="px-3.5 py-2 rounded-lg bg-white/10 border border-white/15 text-xs text-white hover:bg-white/20"
                  >
                    Copy to Fix With AI
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Single-Prompt Autopilot Setup */}
        <form onSubmit={handleAutopilot} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
          <h3 className="text-sm font-bold text-white">2. Single-Prompt Client Autopilot</h3>
          <p className="text-[11px] text-gray-400">
            Paste one business description + optional website URL — AI selects the right agents &amp; launch workflows.
          </p>
          <textarea
            rows={3}
            required
            value={bizPrompt}
            onChange={(e) => setBizPrompt(e.target.value)}
            placeholder="Example: Dental clinic needing 24/7 voice calls, WhatsApp follow-up, and booking..."
            className="w-full rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <input
            type="url"
            value={bizUrl}
            onChange={(e) => setBizUrl(e.target.value)}
            placeholder="Client website URL (optional)"
            className="w-full rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            disabled={autoBusy}
            className="w-full py-2 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {autoBusy ? "Analyzing & Building Plan..." : "Build Entire Agent Plan From 1 Prompt"}
          </button>

          {autopilotRes && (
            <div className="rounded-lg bg-black/45 border border-purple-400/30 p-3 text-xs space-y-2">
              <div className="font-bold text-purple-200 uppercase">
                Recommended: {autopilotRes.recommended_plan} ({autopilotRes.selected_agents.length} Agents)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {autopilotRes.selected_agents.map((a) => (
                  <span key={a} className="rounded-full bg-purple-600/30 border border-purple-400/30 px-2 py-0.5 text-[10px] text-purple-100">
                    {a}
                  </span>
                ))}
              </div>
              <Link href={autopilotRes.next_action_url} className="inline-block text-purple-300 font-semibold hover:underline">
                {autopilotRes.next_action_label}
              </Link>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
