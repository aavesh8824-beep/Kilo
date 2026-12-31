export function getApiBase(): string {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL
  }
  if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1") {
    return "http://127.0.0.1:8000/api"
  }
  return "http://localhost:8000/api"
}

export interface UserProfile {
  id: string
  email: string
  full_name: string
  role: string
  org_id: string
  is_verified: boolean
  is_active: boolean
  is_platform_owner?: boolean
}

export interface DashboardStats {
  total_leads: number
  total_customers: number
  total_deals: number
  total_revenue: number
  conversion_rate: number
  active_workflows: number
  pending_tasks: number
  upcoming_appointments: number
}

export interface AgentSummary {
  id: string
  name: string
}

export interface LeadRecord {
  id: string
  first_name: string
  last_name: string
  email: string
  phone?: string | null
  company?: string | null
  source?: string | null
  status: string
  score: number
}

export interface WebsiteAnalysisResult {
  url: string
  analyzed_at: string
  business_name?: string | null
  platform?: string | null
  ai_powered?: boolean
  teaser?: boolean
  total_products_found?: number | null
  products: string[]
  services: string[]
  contact_methods: Array<{ type?: string; value?: string }>
  ctas: string[]
  opportunities: string[]
  bottlenecks: string[]
  deep_audit?: {
    overall_score: number
    pillars: {
      seo_preview: number
      trust_legal: number
      lead_capture: number
      conversion_clarity: number
    }
    checks: Array<{
      category: string
      status: "pass" | "warn" | "fail"
      title: string
      detail: string
    }>
    prices_found: string[]
    draft_outreach_email: string
  } | null
  page_count: number
}

export interface CompletionResult {
  text: string
  model: string
  tokens_used: number
  finish_reason: string
  agent_id?: string | null
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const TOKEN_AT_KEY = "growthai_access_token"
const TOKEN_RT_KEY = "growthai_refresh_token"
const USER_CACHE_KEY = "growthai_user_profile"
export const AUTH_CHANGE_EVENT = "growthai-auth-changed"
let memAccessToken: string | null = null
let memRefreshToken: string | null = null
let memUser: UserProfile | null = null
let meInFlight: Promise<UserProfile> | null = null

function emitAuthChanged(user: UserProfile | null) {
  if (typeof window === "undefined") return
  try {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT, { detail: user }))
  } catch {
    // ignore event errors
  }
}

export function saveCachedUser(user: UserProfile | null) {
  memUser = user
  if (typeof window === "undefined") return
  try {
    if (user) {
      window.localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user))
    } else {
      window.localStorage.removeItem(USER_CACHE_KEY)
    }
  } catch {
    // ignore storage errors
  }
  emitAuthChanged(user)
}

export function getCachedUser(): UserProfile | null {
  consumeOAuthHashTokens()
  if (memUser) return memUser
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(USER_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as UserProfile
    if (parsed && parsed.email) {
      memUser = parsed
      return parsed
    }
  } catch {
    // ignore parse/storage errors
  }
  return null
}

function saveAuthTokens(accessToken?: string | null, refreshToken?: string | null) {
  if (accessToken) {
    memAccessToken = accessToken
    try {
      window.localStorage.setItem(TOKEN_AT_KEY, accessToken)
    } catch {
      // ignore storage errors
    }
  }
  if (refreshToken) {
    memRefreshToken = refreshToken
    try {
      window.localStorage.setItem(TOKEN_RT_KEY, refreshToken)
    } catch {
      // ignore storage errors
    }
  }
}

export function clearAuthTokens() {
  memAccessToken = null
  memRefreshToken = null
  memUser = null
  try {
    window.localStorage.removeItem(TOKEN_AT_KEY)
    window.localStorage.removeItem(TOKEN_RT_KEY)
    window.localStorage.removeItem(USER_CACHE_KEY)
  } catch {
    // ignore storage errors
  }
  emitAuthChanged(null)
}

function getAccessToken(): string | null {
  consumeOAuthHashTokens()
  if (memAccessToken) return memAccessToken
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(TOKEN_AT_KEY)
  } catch {
    return null
  }
}

function getRefreshToken(): string | null {
  consumeOAuthHashTokens()
  if (memRefreshToken) return memRefreshToken
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(TOKEN_RT_KEY)
  } catch {
    return null
  }
}

function consumeOAuthHashTokens() {
  if (typeof window === "undefined" || !window.location.hash) return
  const raw = window.location.hash.slice(1)
  if (!raw.includes("at=")) return
  const params = new URLSearchParams(raw)
  const at = params.get("at")
  const rt = params.get("rt")
  if (at) {
    memUser = null
    try {
      window.localStorage.removeItem(USER_CACHE_KEY)
    } catch {
      // ignore storage errors
    }
    saveAuthTokens(at, rt)
    const cleanUrl = `${window.location.pathname}${window.location.search}`
    window.history.replaceState({}, "", cleanUrl)
  }
}

if (typeof window !== "undefined") {
  consumeOAuthHashTokens()
}

let refreshInFlight: Promise<boolean> | null = null

async function tryRefreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight
  refreshInFlight = (async () => {
    try {
      const rt = getRefreshToken()
      const res = await fetch(`${getApiBase()}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify(rt ? { refresh_token: rt } : {}),
      })
      if (!res.ok) {
        if (res.status === 401) clearAuthTokens()
        return false
      }
      const data = await res.json().catch(() => null)
      if (data?.access_token) {
        saveAuthTokens(data.access_token, data.refresh_token)
      }
      return true
    } catch {
      return false
    } finally {
      refreshInFlight = null
    }
  })()
  return refreshInFlight
}

const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
])

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  allowRetry = true
): Promise<T> {
  consumeOAuthHashTokens()
  const headers = new Headers(init.headers)
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  const token = getAccessToken()
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const response = await fetch(`${getApiBase()}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  })

  if (response.status === 401 && allowRetry && !NO_REFRESH_PATHS.has(path)) {
    const refreshed = await tryRefreshSession()
    if (refreshed) {
      return apiFetch<T>(path, init, false)
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      if (typeof body?.detail === "string") {
        message = body.detail
      } else if (body?.detail?.message) {
        message = body.detail.message
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export interface PlanInfo {
  id: string
  name: string
  price_monthly: number
  price_annual: number
  agent_limit: number
  features: string[]
  trial_days: number
}

export interface SecurityStatus {
  active_sessions: number
  role: string
  is_owner: boolean
  is_verified: boolean
  cookie_auth: boolean
  token_revocation: boolean
}

export interface HealthDetailed {
  status: string
  database: string
  redis: string
  integrations: Record<string, { configured: boolean; status: string }>
}

export const authApi = {
  register(payload: {
    email: string
    password: string
    full_name: string
    organization_name: string
    organization_slug: string
  }) {
    return apiFetch<UserProfile>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
  async login(payload: { email: string; password: string }) {
    const res = await apiFetch<{
      access_token?: string
      refresh_token?: string
      user: UserProfile
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    })
    if (res?.access_token) {
      saveAuthTokens(res.access_token, res.refresh_token)
    }
    if (res?.user) {
      saveCachedUser(res.user)
    }
    return res
  },
  async logout() {
    try {
      return await apiFetch<void>("/auth/logout", {
        method: "POST",
        body: JSON.stringify({}),
      })
    } finally {
      clearAuthTokens()
    }
  },
  me() {
    if (meInFlight) return meInFlight
    meInFlight = apiFetch<UserProfile>("/auth/me")
      .then((user) => {
        saveCachedUser(user)
        return user
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearAuthTokens()
        }
        throw err
      })
      .finally(() => {
        meInFlight = null
      })
    return meInFlight
  },
  securityStatus() {
    return apiFetch<SecurityStatus>("/auth/security/status")
  },
  changePassword(payload: { current_password: string; new_password: string }) {
    return apiFetch<{ success: boolean; message: string; revoked_sessions: number }>(
      "/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    )
  },
  revokeSessions() {
    return apiFetch<{ success: boolean; revoked_sessions: number }>(
      "/auth/revoke-sessions",
      { method: "POST" }
    )
  },
}

export const dashboardApi = {
  stats() {
    return apiFetch<DashboardStats>("/analytics/dashboard")
  },
  agents() {
    return apiFetch<AgentSummary[]>("/agents/agents")
  },
  leads() {
    return apiFetch<LeadRecord[]>("/leads/")
  },
  createLead(payload: {
    first_name: string
    last_name: string
    email: string
    phone?: string
    company?: string
    source?: string
  }) {
    return apiFetch<LeadRecord>("/leads/", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
  complete(payload: { prompt: string; agent_id?: string }) {
    return apiFetch<CompletionResult>("/agents/completions", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
  analyzeWebsite(url: string) {
    return apiFetch<WebsiteAnalysisResult>("/website/analyze", {
      method: "POST",
      body: JSON.stringify({ url }),
    })
  },
  analyzeWebsitePublic(url: string) {
    return apiFetch<WebsiteAnalysisResult>("/website/analyze-public", {
      method: "POST",
      body: JSON.stringify({ url }),
    })
  },
  plans() {
    return apiFetch<PlanInfo[]>("/billing/plans")
  },
  healthDetailed() {
    return apiFetch<HealthDetailed>("/health/health/detailed")
  },
  googleStatus() {
    return apiFetch<{ connected: boolean; email: string | null }>("/google/status")
  },
  googleSignInUrl(plan?: string) {
    const query = plan ? `?plan=${encodeURIComponent(plan)}` : ""
    return apiFetch<{ auth_url: string }>(`/google/signin${query}`)
  },
  googleLoginUrl() {
    return apiFetch<{ auth_url: string }>("/google/login")
  },
  googleDisconnect() {
    return apiFetch<{ success: boolean; connected: boolean }>("/google/disconnect", {
      method: "DELETE",
    })
  },
  sendGmail(payload: { to: string; subject: string; body: string }) {
    return apiFetch<{ success: boolean; provider: string; from?: string; message_id?: string }>(
      "/google/send-email",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    )
  },
  getEmailAutoMessage() {
    return apiFetch<{
      auto_welcome_enabled: boolean
      welcome_subject: string
      welcome_body: string
      payment_reminder_subject: string
      payment_reminder_body: string
      default_payment_days: number
    }>("/google/auto-message")
  },
  saveEmailAutoMessage(payload: {
    auto_welcome_enabled: boolean
    welcome_subject: string
    welcome_body: string
    payment_reminder_subject: string
    payment_reminder_body: string
    default_payment_days: number
  }) {
    return apiFetch<{
      success: boolean
      auto_welcome_enabled: boolean
      welcome_subject: string
      welcome_body: string
      payment_reminder_subject: string
      payment_reminder_body: string
      default_payment_days: number
    }>("/google/auto-message", {
      method: "PUT",
      body: JSON.stringify(payload),
    })
  },
  sendPaymentReminder(payload: {
    client_name: string
    client_email: string
    plan_name: string
    amount_usd: number
    payment_due_date?: string
    whatsapp_phone?: string
    message_type: "payment_due" | "welcome" | "followup" | "receipt"
    custom_note?: string
    send_gmail: boolean
  }) {
    return apiFetch<{
      success: boolean
      sent_via: string
      to: string
      subject: string
      body: string
      payment_due_date: string
      payment_due_label: string
      mailto_url: string
      wa_url: string
    }>("/google/send-payment-reminder", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
  createPayPalOrder(plan: string, billing_cycle: "monthly" | "annual") {
    return apiFetch<{
      order_id: string
      status: string
      approve_url?: string | null
      amount_usd?: number | null
      links?: { href: string; rel: string; method: string }[]
    }>("/paypal/orders", {
      method: "POST",
      body: JSON.stringify({ plan, billing_cycle }),
    })
  },
  capturePayPalOrder(orderId: string) {
    return apiFetch<{
      capture_id: string
      status: string
      amount: number
      currency: string
    }>(`/paypal/orders/${encodeURIComponent(orderId)}/capture`, {
      method: "POST",
    })
  },
  razorpayStatus() {
    return apiFetch<{ configured: boolean; currency: string; key_id: string | null }>(
      "/razorpay/status"
    )
  },
  createRazorpayOrder(plan: string, billing_cycle: "monthly" | "annual") {
    return apiFetch<{
      order_id: string
      amount_cents: number
      currency: string
      key_id: string
      plan: string
      billing_cycle: string
    }>("/razorpay/orders", {
      method: "POST",
      body: JSON.stringify({ plan, billing_cycle }),
    })
  },
  verifyRazorpayPayment(payload: {
    razorpay_order_id: string
    razorpay_payment_id: string
    razorpay_signature: string
  }) {
    return apiFetch<{
      success: boolean
      status: string
      plan: string
      currency: string
    }>("/razorpay/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
  async downloadProposalPdf(payload: {
    client_name: string
    company_name: string
    client_email?: string
    website_url?: string
    plan_id: "standard" | "premium" | "enterprise" | "autonomous"
    billing_cycle: "monthly" | "annual"
    notes?: string
  }): Promise<Blob> {
    const pdfHeaders: Record<string, string> = { "Content-Type": "application/json" }
    const token = getAccessToken()
    if (token) pdfHeaders.Authorization = `Bearer ${token}`
    const response = await fetch(`${getApiBase()}/bonuses/proposal`, {
      method: "POST",
      headers: pdfHeaders,
      credentials: "include",
      body: JSON.stringify({ ...payload, send_gmail: false }),
    })
    if (!response.ok) {
      throw new ApiError(response.status, `Proposal PDF failed (${response.status})`)
    }
    return response.blob()
  },
  sendProposalEmail(payload: {
    client_name: string
    company_name: string
    client_email: string
    website_url?: string
    plan_id: "standard" | "premium" | "enterprise" | "autonomous"
    billing_cycle: "monthly" | "annual"
    notes?: string
  }) {
    return apiFetch<{ success: boolean; sent_via: string; checkout_url: string }>(
      "/bonuses/proposal",
      {
        method: "POST",
        body: JSON.stringify({ ...payload, send_gmail: true }),
      }
    )
  },
  whatsappLink(payload: {
    phone: string
    client_name: string
    plan_id: "standard" | "premium" | "enterprise" | "autonomous"
    billing_cycle: "monthly" | "annual"
    custom_note?: string
  }) {
    return apiFetch<{ wa_url: string; wa_desktop_url?: string; checkout_url: string; message: string; mode: string }>(
      "/bonuses/whatsapp-link",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    )
  },
  morningBriefPreview() {
    return apiFetch<{
      date: string
      total_leads: number
      total_customers: number
      total_deals: number
      pipeline_value_usd: number
      pending_tasks: number
      scheduled_appointments: number
      workflows: number
      summary_text: string
    }>("/bonuses/morning-brief/preview")
  },
  sendMorningBrief() {
    return apiFetch<{ success: boolean; sent_to: string; summary_text: string }>(
      "/bonuses/morning-brief/send",
      { method: "POST" }
    )
  },
  getByoVoice() {
    return apiFetch<{
      provider: "browser_only" | "twilio" | "telnyx" | "plivo" | "vobiz"
      phone_number: string
      account_sid: string
      token_configured: boolean
      token_masked: string
      shared_limit_risk: boolean
    }>("/bonuses/byo-voice")
  },
  saveByoVoice(payload: {
    provider: "browser_only" | "twilio" | "telnyx" | "plivo" | "vobiz"
    phone_number?: string
    account_sid?: string
    api_token?: string
  }) {
    return apiFetch<{
      success: boolean
      provider: string
      phone_number: string
      account_sid: string
      token_configured: boolean
      token_masked: string
    }>("/bonuses/byo-voice", {
      method: "PUT",
      body: JSON.stringify(payload),
    })
  },
  deleteByoVoice() {
    return apiFetch<{ success: boolean; provider: string }>("/bonuses/byo-voice", {
      method: "DELETE",
    })
  },
  ownerStatus() {
    return apiFetch<{
      is_owner: boolean
      owner_free_access: boolean
      plan_override: string
      agent_limit: number
      whatsapp_number: string
      email: string
    }>("/owner/status")
  },
  saveOwnerAlerts(whatsapp_number: string) {
    return apiFetch<{ success: boolean; whatsapp_number: string }>("/owner/alerts", {
      method: "PUT",
      body: JSON.stringify({ whatsapp_number }),
    })
  },
  runOwnerSelfAudit(send_gmail = false) {
    return apiFetch<{
      generated_at: string
      owner_free_access: boolean
      stats: {
        organizations: number
        users: number
        leads: number
        deals: number
        workflows: number
        paid_revenue_usd: number
      }
      weak_spots: string[]
      report_text: string
      whatsapp_number: string
      whatsapp_url: string
      whatsapp_desktop_url?: string
      gmail_sent: boolean
    }>("/owner/self-audit", {
      method: "POST",
      body: JSON.stringify({ send_gmail }),
    })
  },
  autopilotSetup(payload: { business_prompt: string; website_url?: string }) {
    return apiFetch<{
      recommended_plan: string
      selected_agents: string[]
      workflows: string[]
      website_summary: {
        business_name?: string
        page_count?: number
        deep_audit_score?: number | null
        opportunities?: string[]
        bottlenecks?: string[]
        note?: string
      } | null
      next_action_url: string
      next_action_label: string
      free_bonuses_included: string[]
    }>("/agents/autopilot-setup", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },
}
