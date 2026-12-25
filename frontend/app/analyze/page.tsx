"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { ApiError, dashboardApi, WebsiteAnalysisResult } from "@/lib/api"

export default function AnalyzePage() {
  const [url, setUrl] = useState("")
  const [result, setResult] = useState<WebsiteAnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const data = await dashboardApi.analyzeWebsite(url.trim())
      setResult(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Please sign in first to run live website intelligence analysis.")
      } else {
        setError(
          err instanceof ApiError ? err.message : "Website analysis failed"
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="max-w-4xl w-full mx-auto px-6 pt-28 pb-16">
        <h1 className="text-4xl font-bold mb-3">Website Intelligence</h1>
        <p className="text-gray-400 mb-8">
          Enter any public website URL to scan CTAs, contact channels, structured data, bottlenecks, and AI automation opportunities.
        </p>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze Website"}
          </button>
        </form>

        {error && (
          <div className="glass rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 mb-6 flex flex-col gap-3">
            <span>{error}</span>
            <Link href="/login" className="text-purple-200 hover:underline w-fit">
              Go to Sign In →
            </Link>
          </div>
        )}

        {result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-3 text-purple-200">Overview</h2>
              <p className="text-sm text-gray-300">
                <span className="text-gray-500">Business:</span>{" "}
                {result.business_name || "Unknown"}
              </p>
              <p className="text-sm text-gray-300 mt-1">
                <span className="text-gray-500">Discovered pages:</span>{" "}
                {result.page_count}
              </p>
              <p className="text-sm text-gray-300 mt-1">
                <span className="text-gray-500">CTAs found:</span>{" "}
                {result.ctas.length}
              </p>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-3 text-purple-200">Contact Methods</h2>
              {result.contact_methods.length === 0 ? (
                <p className="text-sm text-gray-400">No direct email/phone links detected.</p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-200">
                  {result.contact_methods.map((item, idx) => (
                    <li key={idx}>
                      {item.type}: {item.value}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-3 text-yellow-300">Bottlenecks</h2>
              {result.bottlenecks.length === 0 ? (
                <p className="text-sm text-gray-400">No major bottlenecks detected.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-200">
                  {result.bottlenecks.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-3 text-green-300">AI Opportunities</h2>
              {result.opportunities.length === 0 ? (
                <p className="text-sm text-gray-400">All baseline signals look healthy.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-200">
                  {result.opportunities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
