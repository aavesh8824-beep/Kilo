"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { ApiError, dashboardApi } from "@/lib/api"

type PlanId = "standard" | "premium" | "enterprise" | "autonomous"

export function FreeBonusTools() {
  // Proposal PDF state
  const [clientName, setClientName] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [planId, setPlanId] = useState<PlanId>("standard")
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [pdfBusy, setPdfBusy] = useState(false)
  const [bonusMsg, setBonusMsg] = useState<string | null>(null)
  const [bonusErr, setBonusErr] = useState<string | null>(null)

  // WhatsApp link state
  const [waPhone, setWaPhone] = useState("")
  const [waClient, setWaClient] = useState("")
  const [waUrl, setWaUrl] = useState<string | null>(null)
  const [waMsg, setWaMsg] = useState<string | null>(null)
  const [waBusy, setWaBusy] = useState(false)

  // Morning brief state
  const [briefText, setBriefText] = useState<string>("")
  const [briefBusy, setBriefBusy] = useState(false)

  useEffect(() => {
    dashboardApi
      .morningBriefPreview()
      .then((res) => setBriefText(res.summary_text))
      .catch(() => undefined)
  }, [])

  async function handleDownloadPdf(event: FormEvent) {
    event.preventDefault()
    setBonusMsg(null)
    setBonusErr(null)
    setPdfBusy(true)
    try {
      const blob = await dashboardApi.downloadProposalPdf({
        client_name: clientName.trim(),
        company_name: companyName.trim(),
        client_email: clientEmail.trim() || undefined,
        website_url: websiteUrl.trim() || undefined,
        plan_id: planId,
        billing_cycle: cycle,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `growthai-proposal-${companyName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "client"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setBonusMsg("Proposal PDF downloaded!")
    } catch (err) {
      setBonusErr(err instanceof ApiError ? err.message : "Could not generate PDF")
    } finally {
      setPdfBusy(false)
    }
  }

  async function handleEmailProposal() {
    if (!clientEmail.trim() || !clientName.trim() || !companyName.trim()) {
      setBonusErr("Enter client name, company, and email to send via Gmail.")
      return
    }
    setBonusMsg(null)
    setBonusErr(null)
    setPdfBusy(true)
    try {
      await dashboardApi.sendProposalEmail({
        client_name: clientName.trim(),
        company_name: companyName.trim(),
        client_email: clientEmail.trim(),
        website_url: websiteUrl.trim() || undefined,
        plan_id: planId,
        billing_cycle: cycle,
      })
      setBonusMsg(`Proposal sent from your Gmail to ${clientEmail.trim()}!`)
    } catch (err) {
      setBonusErr(
        err instanceof ApiError
          ? err.message
          : "Connect your Gmail in Settings first to email proposals."
      )
    } finally {
      setPdfBusy(false)
    }
  }

  async function handleGenerateWa(event: FormEvent) {
    event.preventDefault()
    setBonusMsg(null)
    setBonusErr(null)
    setWaBusy(true)
    try {
      const res = await dashboardApi.whatsappLink({
        phone: waPhone.trim(),
        client_name: waClient.trim(),
        plan_id: planId,
        billing_cycle: cycle,
      })
      setWaUrl(res.wa_url)
      setWaMsg(res.message)
      setBonusMsg("WhatsApp + USD Payment Link ready! (No WhatsApp API needed)")
    } catch (err) {
      setBonusErr(err instanceof ApiError ? err.message : "Could not generate WhatsApp link")
    } finally {
      setWaBusy(false)
    }
  }

  async function handleSendBrief() {
    setBonusMsg(null)
    setBonusErr(null)
    setBriefBusy(true)
    try {
      const res = await dashboardApi.sendMorningBrief()
      setBriefText(res.summary_text)
      setBonusMsg(`Morning Brief emailed to ${res.sent_to} via your Gmail!`)
    } catch (err) {
      setBonusErr(
        err instanceof ApiError
          ? err.message
          : "Connect your Gmail in Settings first to send your Morning Brief."
      )
    } finally {
      setBriefBusy(false)
    }
  }

  return (
    <section className="glass rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-purple-300">
            Included Free In Every Plan • $0 Extra API Cost
          </span>
          <h2 className="text-xl font-bold mt-0.5">4 Bonus Growth Tools</h2>
        </div>
        <Link
          href="/settings#voice"
          className="px-4 py-1.5 rounded-full bg-purple-600/30 border border-purple-400/40 text-purple-100 text-xs font-semibold hover:bg-purple-600/50 transition"
        >
          Live Voice / BYO Phone Settings →
        </Link>
      </div>

      {bonusMsg && (
        <div className="rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-2.5 text-xs text-green-200">
          {bonusMsg}
        </div>
      )}
      {bonusErr && (
        <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-2.5 text-xs text-yellow-200">
          {bonusErr}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Auto Proposal PDF Builder */}
        <form onSubmit={handleDownloadPdf} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-white">1. Auto Proposal PDF</h3>
          <p className="text-[11px] text-gray-400">Zero API required. Instant USD PDF + Gmail send.</p>
          <input
            required
            placeholder="Client name"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            required
            placeholder="Company name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            type="email"
            placeholder="Client email (for Gmail send)"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            placeholder="Website URL (optional)"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value as PlanId)}
              className="rounded-lg bg-[#140B29] border border-white/10 px-2.5 py-2 text-xs text-white"
            >
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
              <option value="autonomous">Autonomous</option>
            </select>
            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value as "monthly" | "annual")}
              className="rounded-lg bg-[#140B29] border border-white/10 px-2.5 py-2 text-xs text-white"
            >
              <option value="monthly">Monthly (20% off)</option>
              <option value="annual">Annual USD</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="submit"
              disabled={pdfBusy}
              className="py-2 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 disabled:opacity-50"
            >
              {pdfBusy ? "..." : "Download PDF"}
            </button>
            <button
              type="button"
              disabled={pdfBusy}
              onClick={handleEmailProposal}
              className="py-2 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20 disabled:opacity-50"
            >
              Email via Gmail
            </button>
          </div>
        </form>

        {/* 2. WhatsApp Follow-Up + USD Payment Link */}
        <form onSubmit={handleGenerateWa} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5 flex flex-col">
          <h3 className="text-sm font-bold text-white">2. WhatsApp + USD Link</h3>
          <p className="text-[11px] text-gray-400">Uses 1-click wa.me — no webhook or paid API needed.</p>
          <input
            required
            placeholder="Client name"
            value={waClient}
            onChange={(e) => setWaClient(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            required
            placeholder="WhatsApp with country code (+1...)"
            value={waPhone}
            onChange={(e) => setWaPhone(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            disabled={waBusy}
            className="w-full py-2 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 disabled:opacity-50"
          >
            {waBusy ? "Building..." : "Generate WhatsApp + Payment Link"}
          </button>
          {waUrl && (
            <div className="space-y-2 pt-1 mt-auto">
              <div className="rounded-lg bg-black/35 border border-white/10 p-2.5 text-[11px] text-gray-200 whitespace-pre-wrap max-h-28 overflow-y-auto">
                {waMsg}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold text-center hover:bg-emerald-500"
                >
                  Open WhatsApp →
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(waUrl).catch(() => undefined)
                    setBonusMsg("WhatsApp payment link copied!")
                  }}
                  className="py-2 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20"
                >
                  Copy Link
                </button>
              </div>
            </div>
          )}
        </form>

        {/* 3. Daily Owner Morning Brief */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5 flex flex-col">
          <h3 className="text-sm font-bold text-white">3. Daily Morning Brief</h3>
          <p className="text-[11px] text-gray-400">Live CRM summary emailed via your own Gmail.</p>
          <pre className="flex-1 rounded-lg bg-black/35 border border-white/10 p-3 text-[11px] text-purple-100 whitespace-pre-wrap overflow-x-auto min-h-[120px]">
            {briefText || "Loading today's live workspace snapshot..."}
          </pre>
          <button
            type="button"
            disabled={briefBusy}
            onClick={handleSendBrief}
            className="w-full py-2 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 disabled:opacity-50"
          >
            {briefBusy ? "Sending..." : "Email Brief to My Gmail"}
          </button>
        </div>
      </div>
    </section>
  )
}
