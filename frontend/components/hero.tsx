"use client"

import { motion } from "framer-motion"
import Link from "next/link"

const LIVE_FEED = [
  { agent: "AI Lead Intel", status: "SCORED 96", color: "text-cyan-300", dot: "bg-cyan-400" },
  { agent: "AI Sales", status: "PITCH SENT", color: "text-purple-300", dot: "bg-purple-400" },
  { agent: "AI WhatsApp", status: "REPLIED 4s", color: "text-emerald-300", dot: "bg-emerald-400" },
  { agent: "AI Calendar", status: "BOOKED", color: "text-pink-300", dot: "bg-pink-400" },
]

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16 overflow-hidden">
      <div className="max-w-5xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2.5 glass-strong rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase mb-8"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
          <span className="text-cyan-200">20 Autonomous Agents Live</span>
          <span className="text-gray-500">•</span>
          <span className="text-pink-300">OpenRouter + Groq Brain</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-8xl font-extrabold tracking-tight leading-[1.03] mb-6 aurora-text"
        >
          AI That Talks.
          <br />
          Systems That Close.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-lg md:text-2xl text-gray-200/90 mb-10 max-w-3xl mx-auto leading-relaxed"
        >
          Watch 20 specialized AI agents collaborate behind the scenes — scanning websites, scoring leads, sending pitches, and booking deals 24/7.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
        >
          <Link
            href="/billing"
            className="px-8 py-4 rounded-2xl aurora-button text-white font-bold text-base transition"
          >
            Deploy AI Workforce →
          </Link>
          <Link
            href="/analyze"
            className="px-8 py-4 rounded-2xl glass-strong text-cyan-200 font-semibold hover:bg-white/10 transition"
          >
            Analyze My Website Free
          </Link>
          <a
            href="#workforce"
            className="px-8 py-4 rounded-2xl glass text-white font-semibold hover:bg-white/10 transition"
          >
            Meet 20 Agents
          </a>
        </motion.div>

        {/* Live telemetry strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto"
        >
          {LIVE_FEED.map((item) => (
            <div key={item.agent} className="glass rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-left">
              <div>
                <div className="text-[11px] font-semibold text-white">{item.agent}</div>
                <div className={`text-[10px] font-bold tracking-wider ${item.color}`}>{item.status}</div>
              </div>
              <span className={`h-2 w-2 rounded-full ${item.dot} pulse-dot shrink-0`} />
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85 }}
          className="mt-12 text-xs tracking-widest uppercase text-gray-400"
        >
          Scroll to watch the AI workforce collaborate ↓
        </motion.div>
      </div>
    </section>
  )
}
