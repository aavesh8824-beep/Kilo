"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight } from "lucide-react"

/**
 * 1:1 BLUEBIRD Slide-1 Opening Swoop Sequence (~3.4s, skippable anytime via Skip Intro ->):
 * - Starts on the clean icy sky-blue canvas (#8CA9BE -> #DCEAF2)
 * - Smooth, crisp cobalt hunting eagle swoops gracefully in from the right (zero jarring frame snaps)
 * - Intercepts the customer cue before the subtle dark "ANOTHER BRAND" burrow & fades seamlessly into Hero!
 */
export function EagleIntroCut() {
  const [visible, setVisible] = useState(true)
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const tSettle = window.setTimeout(() => setSettled(true), 1200)
    const tDone = window.setTimeout(() => setVisible(false), 3400)
    return () => {
      window.clearTimeout(tSettle)
      window.clearTimeout(tDone)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="bluebird-eagle-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-center select-none"
          style={{
            background:
              "radial-gradient(circle at 52% 40%, #DCEAF2 0%, #A9C4D8 48%, #8CA9BE 100%)",
          }}
        >
          {/* Skip Intro Pill */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="fixed top-5 right-5 z-[120] inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-white px-4 py-1.5 text-xs font-bold text-[#18181B] shadow-md hover:bg-[#0070F3] hover:text-white transition"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Giant Translucent Serif Watermark */}
          <motion.span
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 0.85, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontSize: "clamp(3rem, 16vw, 14.5rem)" }}
            className="pointer-events-none font-serif-editorial font-medium uppercase leading-none tracking-[0.03em] text-white whitespace-nowrap"
          >
            REVPILOT
          </motion.span>

          {/* Subtle Competitor Burrow Cue bottom-right */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: settled ? 0.55 : 0.95, y: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-10 right-6 sm:right-14 flex flex-col items-center pointer-events-none"
          >
            <div
              className="w-28 sm:w-40 h-10 sm:h-12 rounded-[100%] border border-white/60 shadow-[inset_0_10px_24px_rgba(0,0,0,0.92)] flex items-center justify-center"
              style={{ background: "radial-gradient(ellipse at center, #030508 40%, #18181B 100%)" }}
            >
              <span className="font-mono-tech text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/85">
                Another Brand
              </span>
            </div>
          </motion.div>

          {/* Seamless Swooping Cobalt Hunting Eagle (Matches Hero 1:1!) */}
          <motion.div
            initial={{ x: "38vw", y: "-18vh", scale: 0.72, rotate: -10, opacity: 0 }}
            animate={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-[340px] sm:w-[580px] lg:w-[710px] flex items-center justify-center pointer-events-none"
          >
            <img
              src="/eagle/eagle-hunt-hero.webp"
              alt="RevPilot cobalt hunting eagle swooping in"
              className="w-full h-auto object-contain drop-shadow-[0_32px_54px_rgba(10,28,54,0.34)]"
            />
            <motion.span
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: settled ? 1 : 0, y: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute top-[10%] left-[6%] rounded-full bg-white/85 backdrop-blur-md border border-white px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#18181B] shadow-md"
            >
              ● Your RevPilot
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: settled ? 1 : 0, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              style={{ backgroundColor: "rgba(24, 24, 27, 0.90)" }}
              className="absolute bottom-[4%] right-[12%] rounded-full border border-white/30 px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-lg"
            >
              ● Your Customers Saved
            </motion.span>
          </motion.div>

          {/* Clean Hairline Progress Bar */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-44 h-1 rounded-full bg-white/40 overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3.3, ease: "linear" }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-full bg-[#0070F3]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
