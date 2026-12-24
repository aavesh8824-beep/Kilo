# GrowthAI Master Reminder Checklist

## 1. अभी तुरंत करनी हैं (Before Launch)
- [ ] **Groq API Key** बनाएँ (Free & Fast AI Brain) -> `VLLM_BASE_URL=https://api.groq.com/openai/v1`
- [ ] **OpenRouter API Key** बनाएँ (Backup AI Fallback) -> `AI_FALLBACK_BASE_URL=https://openrouter.ai/api/v1`
- [ ] **Oracle Cloud Always Free** VM बनाएँ (4 OCPU / 24 GB RAM / 200 GB Disk)
- [ ] **Cloudflare Pages** पर `frontend` कनेक्ट करें (Unlimited Bandwidth)
- [ ] `backend/.env` में `OWNER_EMAIL`, `OWNER_PASSWORD`, `AUTH_SECRET`, `DATABASE_URL`, `REDIS_URL` सेट करें
- [ ] GitHub पर पुश करें (`aavesh8824-beep` fork+PR या `aaveshkhan882411-gif` लॉगिन)
- [ ] रोज़ 15–20 बिज़नेस की वेबसाइट `/analyze` करके आउटरीच भेजें (`Standard $1,999/mo`)

## 2. फ़्री API कीज़ की लिस्ट
- **AI Primary:** Groq (`console.groq.com`)
- **AI Fallback:** OpenRouter (`openrouter.ai`)
- **Email SMTP:** Brevo या Resend
- **Payments (USD):** PayPal **या** Razorpay
- **Optional (बाद में):** WhatsApp Cloud API, Google OAuth/Calendar, Voice API

## 3. पहला $1,999 क्लाइंट आने के बाद करनी हैं (After First Client)
- [ ] `$10–$15/yr` में अपना `.com` डोमेन खरीदें (Cloudflare Registrar / Porkbun)
- [ ] `$20–$30/mo` पेड AI API या खुद का **GPU `vLLM`** सर्वर चालू करें (लिमिट खत्म!)
- [ ] लाइव **PayPal + Razorpay (USD)** वेबहुक टेस्ट पूरा करें
- [ ] Voice AI & Google Calendar लाइव सिंक चालू करें
