"use client"

import { FormEvent, Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { GoogleSignInButton } from "@/components/google-signin-button"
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
    <div className="w-full max-w-md glass rounded-3xl p-8 text-white">
      <div className="inline-block text-xs font-semibold uppercase tracking-wider text-purple-300 mb-2">
        Selected Plan: {selectedPlan}
      </div>
      <h1 className="text-3xl font-bold mb-2">Create your workspace</h1>
      <p className="text-purple-200/80 text-sm mb-6">
        Launch your AI sales & automation team in under 60 seconds.
      </p>

      {error && (
        <div className="mb-4 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <GoogleSignInButton
        plan={selectedPlan}
        label="Continue with Google"
        onError={(msg) => setError(msg)}
      />
      <p className="text-[11px] text-purple-200/70 text-center mt-2">
        Fastest start — creates your workspace in 1 click, no password needed.
      </p>

      <div className="flex items-center gap-3 my-5">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] uppercase tracking-wider text-purple-200/60">
          or create with email
        </span>
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-purple-100 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="Alex Morgan"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">
            Business / Organization Name
          </label>
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="Acme Digital"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">Work Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="you@company.com"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="At least 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:opacity-90 transition disabled:opacity-50 shadow-lg"
        >
          {loading ? "Creating workspace..." : "Create Account"}
        </button>
      </form>

      <p className="text-sm text-purple-200/80 mt-6 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-white font-semibold hover:underline">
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
      <div className="flex-1 flex items-center justify-center px-6 pt-8 pb-10">
        <Suspense fallback={<div className="text-purple-200">Loading...</div>}>
          <SignupForm />
        </Suspense>
      </div>
    </main>
  )
}
