"use client"

import { FormEvent, useRef, useState } from "react"
import Link from "next/link"
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react"

interface MessageItem {
  role: "user" | "ai"
  text: string
  actionLabel?: string
  actionUrl?: string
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

const QUICK_PROMPTS = ["Mujhe sales badhani hai", "Show pricing", "Analyze website", "Connect Gmail"]

export function VoiceCommandAgent() {
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [speakReplies, setSpeakReplies] = useState(true)
  const [lastReply, setLastReply] = useState<MessageItem | null>(null)
  const recRef = useRef<SpeechRecognitionInstance | null>(null)

  function speak(text: string) {
    if (!speakReplies || typeof window === "undefined" || !("speechSynthesis" in window)) return
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 1.05
      window.speechSynthesis.speak(utter)
    } catch {
      // ignore speech errors
    }
  }

  async function sendCommand(text: string) {
    const clean = text.trim()
    if (!clean || busy) return
    setInput("")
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
        : "Start with Standard ($1,599/mo for first 2 months, 4 AI agents) or scan your website free."
      const item: MessageItem = {
        role: "ai",
        text: reply,
        actionLabel: data.action_label,
        actionUrl: data.action_url,
      }
      setLastReply(item)
      speak(reply)
    } catch {
      setLastReply({
        role: "ai",
        text: "I am ready to help! Explore USD plans or connect Gmail directly in Settings.",
        actionLabel: "View Plans",
        actionUrl: "/billing",
      })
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
      setLastReply({ role: "ai", text: "Voice works best in Chrome or Edge. Type your goal below!" })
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
      if (transcript.trim()) sendCommand(transcript)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  return (
    <div className="w-full text-left">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={listening ? "Stop voice" : "Speak to GrowthAI"}
          className={`p-2.5 rounded-xl border transition shrink-0 ${
            listening
              ? "bg-red-500 text-white border-red-500"
              : "bg-[#F3E8FF] text-[#6D28D9] border-[#DDD6FE] hover:bg-[#EDE9FE]"
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder={listening ? "Listening..." : "Hello, how can GrowthAI help your business today?"}
          className="flex-1 bg-transparent px-2 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
        />

        <button
          type="button"
          onClick={() => setSpeakReplies((v) => !v)}
          aria-label="Toggle voice replies"
          className="p-2 rounded-xl text-[#6B7280] hover:text-[#6D28D9] shrink-0"
        >
          {speakReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Send"
          className="px-4 py-2 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{busy ? "..." : "Ask"}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5 px-1 pt-2.5 border-t border-purple-100 mt-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendCommand(q)}
            className="text-[11px] px-3 py-1 rounded-full bg-[#F5F3FF] text-[#5B21B6] hover:bg-[#EDE9FE] font-medium transition"
          >
            {q}
          </button>
        ))}
      </div>

      {lastReply && (
        <div className="mt-3 rounded-xl bg-[#FAF5FF] border border-[#DDD6FE] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E0A5E]">
          <p>{lastReply.text}</p>
          {lastReply.actionUrl && lastReply.actionLabel && (
            <Link
              href={lastReply.actionUrl}
              className="inline-block mt-1.5 text-xs font-bold text-[#6D28D9] hover:underline"
            >
              {lastReply.actionLabel} →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
