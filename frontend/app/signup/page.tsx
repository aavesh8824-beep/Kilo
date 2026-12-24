"use client"

import { FormEvent, Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { authApi, ApiError } from "@/lib/api"

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedPlan = searchParams.get("plan") || "standard"

  const [fullName, setFullName] = useState("")
  const [orgName, setOrgName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function toSlug(name: string): string {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
    const suffix = Math.random().toString(36).slice(2, 6)
    return `${base || "org"}-${suffix}`
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.register({
        full_name: fullName.trim(),
        organization_name: orgName.trim(),
        organization_slug: toSlug(orgName),
        email: email.trim(),
        password,
      })
      await authApi.login({ email: email.trim(), password })
      router.push(`/dashboard?plan=${encodeURIComponent(selectedPlan)}`)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not create workspace"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md glass rounded-2xl p-8">
      <div className="inline-block text-xs font-semibold uppercase tracking-wider text-cyan mb-2">
        Selected Plan: {selectedPlan}
      </div>
      <h1 className="text-3xl font-bold mb-2">Create your workspace</h1>
      <p className="text-gray-400 text-sm mb-6">
        Launch your AI sales & automation team in minutes.
      </p>

      {error && (
        <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-electric"
            placeholder="Aavesh Khan"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">
            Business / Organization Name
          </label>
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-electric"
            placeholder="Acme Digital"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Work Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-electric"
            placeholder="you@company.com"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-electric"
            placeholder="At least 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-electric text-white font-semibold hover:bg-electric/80 transition disabled:opacity-50"
        >
          {loading ? "Creating workspace..." : "Create Account"}
        </button>
      </form>

      <p className="text-sm text-gray-400 mt-6 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-cyan hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="flex-1 flex items-center justify-center px-6 pt-24 pb-12">
        <Suspense fallback={<div className="text-gray-400">Loading...</div>}>
          <SignupForm />
        </Suspense>
      </div>
    </main>
  )
}
