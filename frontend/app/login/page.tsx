"use client"

import { FormEvent, Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { GoogleSignInButton } from "@/components/google-signin-button"
import { authApi, ApiError } from "@/lib/api"

const ERROR_MESSAGES: Record<string, string> = {
  google_unverified: "Your Google email must be verified to sign in.",
  inactive_user: "This account is currently inactive.",
  inactive_org: "This workspace is currently inactive.",
  session_required: "Please sign in first to connect Gmail.",
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const code = searchParams.get("error")
    if (code && ERROR_MESSAGES[code]) {
      setError(ERROR_MESSAGES[code])
    }
  }, [searchParams])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.login({ email: email.trim(), password })
      router.push("/dashboard")
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to sign in right now"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md glass rounded-3xl p-8 text-white">
      <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
      <p className="text-purple-200/80 text-sm mb-6">
        Sign in with Google or your owner/account email &amp; password.
      </p>

      {error && (
        <div className="mb-4 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <GoogleSignInButton onError={(msg) => setError(msg)} />
      <p className="text-[11px] text-purple-200/70 text-center mt-2">
        1-click sign-in with your Google account — no password needed.
      </p>

      <div className="flex items-center gap-3 my-5">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] uppercase tracking-wider text-purple-200/60">
          or use email
        </span>
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-purple-100 mb-1">Email</label>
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:opacity-90 transition disabled:opacity-50 shadow-lg"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-sm text-purple-200/80 mt-6 text-center">
        New to GrowthAI?{" "}
        <Link href="/signup" className="text-white font-semibold hover:underline">
          Create your workspace
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="flex-1 flex items-center justify-center px-6 pt-16 pb-12">
        <Suspense fallback={<div className="text-purple-200">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  )
}
