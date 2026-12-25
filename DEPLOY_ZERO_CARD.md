# GrowthAI Zero-Card Commercial Launch Guide (₹0 · NO Credit Card)

## Already Live & Connected (Ready)
- **Database (PostgreSQL):** Neon (`twilight-salad-56313772`, `alembic upgrade head` done, owner created)
- **Redis (TLS):** Upstash (`excited-moose-239110.upstash.io`)
- **AI Brain:** OpenRouter (primary) + Groq (fast voice/fallback)
- **Google OAuth + Gmail Send:** Connected (`openid email profile` for public sign-in; `gmail.send` inside Settings)
- **Payments (USD):** PayPal Sandbox verified (switch to Live after e-PAN)

---

## Step 1: Merge PR #1 (GitHub)
- Open: https://github.com/aaveshkhan882411-gif/Kilo/pull/1
- Click **Merge pull request** from your `aaveshkhan882411-gif` account (currently `mergeable: true`).
- *(Or deploy directly from fork `aavesh8824-beep/Kilo`, branch `feat/real-working-platform`.)*

## Step 2: Backend — Hugging Face Spaces Docker (Free 16 GB RAM, NO card) OR Render
### Option A: Render.com (Simplest 1-click Docker)
1. Go to https://render.com → Sign up with GitHub (no card).
2. **New → Blueprint** → select `Kilo` repo (`render.yaml` is already configured!).
3. Add the secret env vars (`DATABASE_URL`, `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`, `AUTH_SECRET` [32+ random chars], `VLLM_API_KEY`, `AI_FALLBACK_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `CORS_ORIGINS`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `OWNER_EMAIL`, `OWNER_PASSWORD`).
4. Note your live backend URL: `https://growthai-backend.onrender.com`.

### Option B: Hugging Face Spaces Docker (2 vCPU / 16 GB RAM free, NO card)
1. Go to https://huggingface.co/new-space → SDK: **Docker** → **Blank**.
2. Push/connect repo (uses `Dockerfile` automatically on port **`7860`**).
3. Add the same secret variables under **Settings → Variables and secrets**.

## Step 3: Frontend — Cloudflare Pages (Commercial Allowed, Unlimited Bandwidth, NO card)
1. Go to https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select `Kilo` repo (branch `kilo/ultra-flame-dpe` after merge, or `feat/real-working-platform`).
3. Build settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
4. Environment variable:
   - `NEXT_PUBLIC_API_URL=https://<YOUR-LIVE-BACKEND-URL>/api`
5. Deploy! Note your live URL: `https://growthai.pages.dev` (add custom domain anytime).

## Step 4: Final 2-Minute Live Wiring
1. On **Backend**, set:
   - `CORS_ORIGINS=https://<YOUR-FRONTEND-DOMAIN>`
   - `GOOGLE_REDIRECT_URI=https://<YOUR-BACKEND-DOMAIN>/api/google/callback`
2. On **Google Cloud Console**:
   - Add `https://<YOUR-FRONTEND-DOMAIN>` under **Authorized JavaScript origins**
   - Add `https://<YOUR-BACKEND-DOMAIN>/api/google/callback` under **Authorized redirect URIs**
   - Under **Audience**, click **Publish app** (`Testing` → `In production`).
3. Rotate any keys/passwords that were previously pasted into chat (OpenRouter, Groq, Upstash, Google Client Secret, Owner password).
4. Optional for zero-click daily 6:00 PM IST WhatsApp owner alerts (`+91 8824881179`):
   - Add `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` in **Backend** + **GitHub Actions Secrets**.
