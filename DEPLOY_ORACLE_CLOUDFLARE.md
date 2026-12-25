# GrowthAI Free Production Deploy Guide
## Oracle Cloud Always Free (Backend + PostgreSQL + Redis + Celery) + Cloudflare Pages (Frontend)

### 1. Frontend — Cloudflare Pages (Free, Unlimited Bandwidth)
- Connect repo branch `kilo/ultra-flame-dpe`
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `.next`
- Env var: `NEXT_PUBLIC_API_URL=https://api.yourdomain/api`

### 2. Backend — Oracle Cloud Always Free VM (4 OCPU / 24 GB RAM / 200 GB Disk)
- Launch Ubuntu 22.04/24.04 ARM Ampere A1 VM
- Install: Python 3.12, PostgreSQL 17, Redis, Nginx, Certbot
- Clone repo, install `backend/requirements.txt`, configure `backend/.env`
- Run migrations: `alembic upgrade head`
- Create Owner account securely:
  ```bash
  OWNER_EMAIL="you@domain.com" OWNER_PASSWORD="StrongPassword123!" \
    PYTHONPATH=backend python -m app.scripts.bootstrap_owner
  ```
- Run FastAPI (`uvicorn app.main:app --host 127.0.0.1 --port 8000`) + Celery worker (`celery -A app.workers.celery_app worker -l info`) behind Nginx HTTPS.

### 3. Required `.env` Keys Checklist
- Core: `APP_ENV=production`, `APP_DEBUG=false`, `AUTH_SECRET` (32+ chars), `CORS_ORIGINS`, `DATABASE_URL`, `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`
- AI Brain: `AI_PROVIDER=vllm`, `VLLM_BASE_URL`, `VLLM_MODEL`, `VLLM_API_KEY` (works with Groq / OpenRouter / Gemini OpenAI-compat / self-hosted vLLM)
- Payments (USD): `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID` **OR** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- Email: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
- Optional: `WHATSAPP_*`, `GOOGLE_CLIENT_*`, `GOOGLE_CALENDAR_*`, `VOICE_API_KEY`
