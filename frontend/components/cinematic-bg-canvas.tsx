"use client"

import { Bot, Cpu, TrendingUp, Zap } from "lucide-react"

/**
 * Full-page lightweight GPU-composited cinematic FX layer behind scrolled sections:
 * - Floating glowing AI robot agent nodes
 * - Animated circuit lines with moving data packets
 * - Rising business growth bars & ascending revenue trendline
 */
export function CinematicBgCanvas() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Large soft violet aurora washes spanning the full scroll depth */}
      <div className="aurora-orb-a absolute top-[4%] -left-32 h-[420px] w-[420px] rounded-full bg-purple-400/20 blur-[100px]" />
      <div className="aurora-orb-b absolute top-[28%] -right-32 h-[460px] w-[460px] rounded-full bg-fuchsia-400/18 blur-[110px]" />
      <div className="aurora-orb-a absolute top-[58%] -left-24 h-[440px] w-[440px] rounded-full bg-indigo-400/18 blur-[110px]" />
      <div className="aurora-orb-b absolute bottom-[8%] right-[-100px] h-[420px] w-[420px] rounded-full bg-purple-500/22 blur-[100px]" />

      {/* Diagonal energy beams sweeping behind content */}
      <div className="cinematic-ray absolute top-[12%] left-0 h-[900px] w-48 bg-gradient-to-r from-transparent via-purple-400/18 to-transparent blur-2xl" />
      <div className="cinematic-ray-delay absolute top-[48%] left-[20%] h-[900px] w-44 bg-gradient-to-r from-transparent via-fuchsia-400/16 to-transparent blur-2xl" />

      {/* Neural circuit SVG traces & traveling data packets */}
      <svg
        className="absolute inset-0 w-full h-full opacity-45"
        viewBox="0 0 1440 2200"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M-20 260 L340 260 L480 420 L960 420 L1140 240 L1460 240" stroke="#A855F7" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M-20 260 L340 260 L480 420 L960 420 L1140 240 L1460 240" stroke="#7C3AED" strokeWidth="2.5" className="packet-path" />

        <path d="M1460 920 L1080 920 L880 1120 L420 1120 L220 960 L-20 960" stroke="#C084FC" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M1460 920 L1080 920 L880 1120 L420 1120 L220 960 L-20 960" stroke="#9333EA" strokeWidth="2.5" className="packet-path" style={{ animationDelay: "1.2s" }} />

        <path d="M-20 1580 L380 1580 L580 1420 L980 1420 L1180 1660 L1460 1660" stroke="#A855F7" strokeOpacity="0.2" strokeWidth="1.5" />
        <path d="M-20 1580 L380 1580 L580 1420 L980 1420 L1180 1660 L1460 1660" stroke="#6D28D9" strokeWidth="2.5" className="packet-path" style={{ animationDelay: "2.1s" }} />

        {/* Ascending growth curve */}
        <path
          d="M120 1980 Q 420 1860, 680 1740 T 1320 1320"
          stroke="#7C3AED"
          strokeOpacity="0.28"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M120 1980 Q 420 1860, 680 1740 T 1320 1320"
          stroke="#E879F9"
          strokeWidth="4"
          className="packet-path"
          style={{ animationDuration: "4.2s" }}
        />
      </svg>

      {/* Floating stylized AI Robot / Growth Nodes on outer margins */}
      <div className="robot-float hidden lg:flex flex-col items-center gap-1 absolute top-[9%] left-6 opacity-45">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#A855F7] text-white shadow-[0_12px_30px_rgba(109,40,217,0.35)]">
          <Bot className="w-6 h-6" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-purple-700">Agent 01</span>
      </div>

      <div className="robot-float hidden lg:flex flex-col items-center gap-1 absolute top-[22%] right-7 opacity-45" style={{ animationDelay: "1.1s" }}>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9333EA] to-[#E879F9] text-white shadow-[0_12px_30px_rgba(147,51,234,0.35)]">
          <Cpu className="w-6 h-6" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-purple-700">AI Core</span>
      </div>

      <div className="robot-float hidden lg:flex flex-col items-center gap-1 absolute top-[52%] left-7 opacity-40" style={{ animationDelay: "0.6s" }}>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] text-white shadow-[0_10px_28px_rgba(76,29,149,0.3)]">
          <Zap className="w-5 h-5" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-purple-700">Autopilot</span>
      </div>

      {/* Rising holographic business growth bar clusters */}
      <div className="hidden lg:flex items-end gap-1.5 h-20 absolute top-[62%] right-8 opacity-40">
        {[35, 52, 68, 58, 84, 100].map((h, i) => (
          <span
            key={i}
            className="growth-bar w-2.5 rounded-t-md bg-gradient-to-t from-[#6D28D9] to-[#E879F9]"
            style={{ height: `${h}%`, animationDelay: `${i * 0.22}s` }}
          />
        ))}
        <TrendingUp className="w-5 h-5 text-[#6D28D9] mb-14 ml-1" />
      </div>

      <div className="hidden lg:flex items-end gap-1.5 h-16 absolute bottom-[12%] left-8 opacity-35">
        {[28, 46, 62, 78, 96].map((h, i) => (
          <span
            key={i}
            className="growth-bar w-2 rounded-t-md bg-gradient-to-t from-[#7C3AED] to-[#C084FC]"
            style={{ height: `${h}%`, animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>
    </div>
  )
}
