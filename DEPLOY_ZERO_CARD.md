# GrowthAI Zero-Card Free Launch Guide (NO Credit Card Needed)

## Step 1: Database — Neon (`https://neon.tech`)
1. Sign up with GitHub (free, no card).
2. Create project `growthai`.
3. Copy Connection String and replace `postgresql://` with `postgresql+asyncpg://`.

## Step 2: Redis — Upstash (`https://upstash.com`)
1. Sign up with GitHub (free, no card).
2. Create Redis DB `growthai`.
3. Copy the `rediss://...` URL into `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`.

## Step 3: Backend — Render (`https://render.com`) OR Hugging Face Spaces
- **Render:** New → Blueprint → connect repo → set secret env vars (`DATABASE_URL`, `REDIS_URL`, `AUTH_SECRET`, `CORS_ORIGINS`, `VLLM_API_KEY`, `AI_FALLBACK_API_KEY`, `OWNER_EMAIL`, `OWNER_PASSWORD`).
- **Hugging Face Spaces:** New Space → Docker → upload repo → add same secrets under Settings → Variables and secrets (runs automatically on port `7860`).

## Step 4: Frontend — Vercel (`https://vercel.com`)
1. Sign up with GitHub (free, no card).
2. Import repo → Root Directory: `frontend`.
3. Add env var: `NEXT_PUBLIC_API_URL=https://<your-backend-url>/api`.
4. Deploy!

## Step 5: Email (Optional) — Brevo (`https://www.brevo.com`)
- Free 300 emails/day total account quota (no card).
- Add `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`.
