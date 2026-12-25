"use client"

import { FormEvent, useRef, useState } from "react"
import Link from "next/link"
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react"

interface MessageItem {
  role: "user" | "ai"
  text: string
  actionLabel?: string
  actionUrl?: string
  engine?: string
}

interface SpeechRecognitionInstance {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function getApiBase(): string {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL
  }
  if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1") {
    return "http://127.0.0.1:8000/api"
  }
  return "http://localhost:8000/api"
}

const QUICK_PROMPTS = [
  "Mujhe sales badhani hai",
  "Show pricing plans",
  "Analyze my website",
  "Connect my Gmail",
]

export function VoiceCommandAgent() {
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [speakReplies, setSpeakReplies] = useState(true)
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: "ai",
      text: "Hi! I am your GrowthAI Voice & Chat Agent. Tell me what you want to grow, and I will guide or build your AI team.",
      actionLabel: "View USD Plans",
      actionUrl: "/billing",
    },
  ])
  const recRef = useRef<SpeechRecognitionInstance | null>(null)

  function speak(text: string) {
    if (!speakReplies || typeof window === "undefined" || !("speechSynthesis" in window)) return
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 1.05
      window.speechSynthesis.speak(utter)
    } catch {
      // ignore speech synthesis errors
    }
  }

  async function sendCommand(text: string) {
    const clean = text.trim()
    if (!clean || busy) return
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text: clean }])
    setBusy(true)

    try {
      const res = await fetch(`${getApiBase()}/agents/public-command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean }),
      })
      const data = await res.json()
      const reply = res.ok && data.reply
        ? String(data.reply)
        : "I can help you pick the right AI team — check plans or analyze your website."
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: reply,
          actionLabel: data.action_label,
          actionUrl: data.action_url,
          engine: data.engine,
        },
      ])
      speak(reply)
    } catch {
      const fallback = "Our AI agent is temporarily busy. You can still view plans or analyze your website directly."
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: fallback, actionLabel: "Open Billing", actionUrl: "/billing" },
      ])
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    sendCommand(input)
  }

  function toggleVoice() {
    if (typeof window === "undefined") return
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance
    }
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Voice input works best in Chrome or Edge. Please type your message below." },
      ])
      return
    }

    if (listening && recRef.current) {
      recRef.current.stop()
      setListening(false)
      return
    }

    const rec = new SpeechRec()
    rec.lang = "en-IN"
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ""
      setListening(false)
      if (transcript.trim()) {
        sendCommand(transcript)
      }
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  return (
    <div className="card-modern rounded-2xl p-4 sm:p-5 text-left max-w-2xl mx-auto shadow-2xl">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10 mb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 dot-live" />
          <span className="text-sm font-semibold text-white">GrowthAI Voice & Chat Agent</span>
          <span className="hidden sm:inline text-[11px] text-slate-400">Hindi • English</span>
        </div>
        <button
          type="button"
          onClick={() => setSpeakReplies((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-white/10"
          title="Toggle voice replies"
        >
          {speakReplies ? <Volume2 className="w-3.5 h-3.5 text-sky-400" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{speakReplies ? "Voice On" : "Muted"}</span>
        </button>
      </div>

      <div className="space-y-3 max-h-56 overflow-y-auto pr-1 mb-3">
        {messages.slice(-4).map((msg, i) => (
          <div
            key={i}
            className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-indigo-500/20 border border-indigo-400/30 text-white ml-8"
                : "bg-white/5 border border-white/10 text-slate-200 mr-4"
            }`}
          >
            <div>{msg.text}</div>
            {msg.role === "ai" && msg.actionUrl && msg.actionLabel && (
              <Link
                href={msg.actionUrl}
                className="inline-block mt-2 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                {msg.actionLabel} →
              </Link>
            )}
          </div>
        ))}
        {busy && (
          <div className="text-xs text-slate-400 px-2">Thinking fast...</div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendCommand(q)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:border-sky-400/50 hover:text-white transition"
          >
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={listening ? "Stop listening" : "Speak to GrowthAI"}
          className={`p-2.5 rounded-xl border transition shrink-0 ${
            listening
              ? "bg-red-500/20 border-red-400 text-red-300"
              : "bg-white/5 border-white/10 text-sky-400 hover:bg-white/10"
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder={listening ? "Listening..." : "Speak or type (e.g. 'I need 4 sales agents')..."}
          className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Send message"
          className="p-2.5 rounded-xl btn-primary disabled:opacity-40 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}
