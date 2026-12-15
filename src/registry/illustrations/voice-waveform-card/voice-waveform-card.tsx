"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface VoiceWaveformCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const BARS = [
  28, 46, 72, 54, 88, 62, 38, 82, 95, 66, 42, 76, 90, 58,
  44, 84, 68, 52, 78, 92, 60, 48, 70, 50, 36, 56, 40, 26,
];

const SPEEDS = ["1.0x", "1.25x", "1.5x"] as const;
const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function VoiceWaveformCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: VoiceWaveformCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [playing, setPlaying] = useState(interactive);
  const [progressIdx, setProgressIdx] = useState(11);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  // Subtle ambient waveform progression when playing
  useEffect(() => {
    if (!interactive || !playing) return;
    const intervalMs = speedIdx === 2 ? 320 : speedIdx === 1 ? 420 : 520;
    const id = window.setInterval(() => {
      setProgressIdx((p) => (p + 1) % BARS.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [interactive, playing, speedIdx]);

  const togglePlay = () => {
    if (!interactive) return;
    setPlaying((p) => !p);
    if (soundEnabled) playSound("tick");
  };

  const cycleSpeed = () => {
    if (!interactive) return;
    setSpeedIdx((s) => (s + 1) % SPEEDS.length);
    if (soundEnabled) playSound("tick");
  };

  const seconds = Math.round((progressIdx / (BARS.length - 1)) * 42);
  const timeStr = `0:${String(seconds).padStart(2, "0")}`;

  // Split transcript into 3 natural phrases that light up progressively
  const phraseIdx = progressIdx < 9 ? 0 : progressIdx < 19 ? 1 : 2;

  return (
    /* ANCHORED OUTER SHEET — ONLY INNER WAVEFORM BARS & CONTROLS ANIMATE */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      className={cn(
        "relative mx-auto w-full max-w-[348px] rounded-[16px] bg-white p-4 font-sans shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] select-none dark:bg-[#141416] dark:shadow-none dark:ring-0",
        className
      )}
    >
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-medium tracking-[-0.015em] text-foreground">
          Neural Voice
        </span>
        <span className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-[#22222b]">
          48kHz
        </span>
      </div>

      {/* RECESSED TRANSCRIPT WITH PROGRESSIVE SPOKEN HIGHLIGHT */}
      <div className="mt-3 rounded-[11px] bg-[#f6f6f8] px-3 py-2.5 text-[11.5px] leading-[1.55] dark:bg-[#111115]">
        <span
          className={cn(
            "transition-colors duration-300",
            phraseIdx === 0 ? "font-medium text-foreground" : "text-muted-foreground/75"
          )}
        >
          Every surface melts cleanly{" "}
        </span>
        <span
          className={cn(
            "transition-colors duration-300",
            phraseIdx === 1 ? "font-medium text-foreground" : "text-muted-foreground/75"
          )}
        >
          across light and dark modes{" "}
        </span>
        <span
          className={cn(
            "transition-colors duration-300",
            phraseIdx === 2 ? "font-medium text-foreground" : "text-muted-foreground/75"
          )}
        >
          with calibrated tactile motion.
        </span>
      </div>

      {/* PLAY DETENT + 28-BAR REACTIVE WAVEFORM */}
      <div className="mt-3.5 flex items-center gap-2.5">
        <motion.button
          type="button"
          aria-label={playing ? "Pause voice" : "Play voice"}
          onClick={togglePlay}
          whileTap={interactive ? { scale: 0.92 } : undefined}
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-full text-white transition-opacity hover:opacity-92",
            interactive ? "cursor-pointer" : "cursor-default"
          )}
          style={{ backgroundColor: primaryColor }}
        >
          {playing ? (
            <Pause className="size-3 fill-current" strokeWidth={2} />
          ) : (
            <Play className="size-3 translate-x-[0.5px] fill-current" strokeWidth={2} />
          )}
        </motion.button>

        <div className="flex h-7 flex-1 items-center justify-between gap-[2.5px]">
          {BARS.map((heightPct, idx) => {
            const passed = idx <= progressIdx;
            const isLead = idx === progressIdx;
            const animatedScale =
              playing && isLead
                ? 1.18
                : playing && hovered && passed
                  ? 1.08
                  : 1;

            return (
              <motion.button
                key={idx}
                type="button"
                aria-label={`Jump to ${idx}`}
                onClick={() => {
                  if (!interactive) return;
                  setProgressIdx(idx);
                  if (soundEnabled) playSound("tick");
                }}
                animate={{ scaleY: animatedScale }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                style={{
                  height: `${Math.max(22, heightPct)}%`,
                  backgroundColor: passed ? primaryColor : undefined,
                }}
                className={cn(
                  "w-[2.5px] rounded-full transition-colors duration-200",
                  interactive ? "cursor-pointer" : "cursor-default",
                  passed
                    ? "opacity-90"
                    : "bg-foreground/[0.15] hover:bg-foreground/30 dark:bg-white/[0.14]"
                )}
              />
            );
          })}
        </div>
      </div>

      {/* FOOTER TELEMETRY */}
      <div className="mt-3 flex items-center justify-between text-[10.5px] text-muted-foreground tabular-nums">
        <span>
          <span className="font-medium text-foreground/85">{timeStr}</span> / 0:42
        </span>

        <button
          type="button"
          onClick={cycleSpeed}
          className={cn(
            "inline-flex items-center gap-1 rounded-[5px] bg-[#f4f4f6] px-1.5 py-0.5 text-[10px] font-medium text-foreground/80 transition-colors hover:bg-[#eaeaee] dark:bg-[#22222b] dark:hover:bg-[#2a2a35]",
            interactive ? "cursor-pointer" : "cursor-default"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={SPEEDS[speedIdx]}
              initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
            >
              {SPEEDS[speedIdx]}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}
