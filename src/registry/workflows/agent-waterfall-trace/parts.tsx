"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SILK_EASE, MIST_MOTES, TOTAL_SEC, ROW_H, GRID_W } from "./constants";

export function formatDuration(sec: number) {
  const s = Math.round(sec);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, "0")}s`;
}

export function secToX(sec: number) {
  return (sec / TOTAL_SEC) * GRID_W;
}

export function rowY(idx: number) {
  return idx * ROW_H + ROW_H / 2;
}

/** Optical vertical blur-morph for live trace counters & telemetry */
export function MorphText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 4, filter: "blur(2.5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -4, filter: "blur(2.5px)" }}
          transition={{ duration: 0.2, ease: SILK_EASE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Word-by-word soft blur-print streaming for live trace readouts */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.036,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  className?: string;
}) {
  const words = text.split(" ");
  if (!animate) return <span className={className}>{text}</span>;

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 2.5, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.22,
              delay: idx * wordDelay,
              ease: SILK_EASE,
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
}

/** Smooth character-by-character typewriter label as each span materializes */
export function TypingSpanLabel({
  text,
  typing,
}: {
  text: string;
  typing: boolean;
}) {
  const [visibleChars, setVisibleChars] = useState(typing ? 0 : text.length);

  useEffect(() => {
    if (!typing) {
      setVisibleChars(text.length);
      return;
    }
    setVisibleChars(0);
    let idx = 0;
    const iv = window.setInterval(() => {
      idx += 1;
      setVisibleChars(idx);
      if (idx >= text.length) window.clearInterval(iv);
    }, 36);
    return () => window.clearInterval(iv);
  }, [text, typing]);

  const shown = typing ? text.slice(0, visibleChars) : text;
  const stillTyping = typing && visibleChars < text.length;

  return (
    <span className="inline-flex min-w-0 items-center truncate text-[11px] font-medium">
      <span className="truncate">{shown}</span>
      {stillTyping && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.55, repeat: Infinity }}
          className="ml-[1px] inline-block h-2.5 w-[1.5px] shrink-0 rounded-full bg-current opacity-80"
        />
      )}
    </span>
  );
}

/**
 * Dual-Mode Particle Engine:
 * - "coalesce": fine scattered particles converge inward to assemble the span card
 * - "dissolve": fine particles lift off and evaporate upward into mist
 */
export function ParticleMistLayer({
  color,
  mode,
  burstKey,
}: {
  color: string;
  mode: "coalesce" | "dissolve";
  burstKey: number;
}) {
  return (
    <span
      key={`${mode}-${burstKey}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-visible"
    >
      {MIST_MOTES.map((p, idx) =>
        mode === "coalesce" ? (
          <motion.span
            key={idx}
            initial={{ opacity: 0, x: p.dx * 1.4 - 14, y: p.dy, scale: 0.45 }}
            animate={{
              opacity: [0, 0.92, 0.75, 0],
              x: 0,
              y: 0,
              scale: [0.45, 1.15, 0.7, 0.2],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: SILK_EASE,
            }}
            style={{
              left: `${p.leftPct}%`,
              top: `${p.topPct}%`,
              width: p.size,
              height: p.size,
              backgroundColor: color,
            }}
            className="absolute rounded-full"
          />
        ) : (
          <motion.span
            key={idx}
            initial={{ opacity: 0.9, x: 0, y: 0, scale: 1 }}
            animate={{
              opacity: 0,
              x: p.dx,
              y: -(Math.abs(p.dy) + 12),
              scale: 0.12,
            }}
            transition={{
              duration: p.duration + 0.34,
              delay: p.delay,
              ease: SILK_EASE,
            }}
            style={{
              left: `${p.leftPct}%`,
              top: `${p.topPct}%`,
              width: p.size,
              height: p.size,
              backgroundColor: color,
            }}
            className="absolute rounded-full"
          />
        )
      )}
    </span>
  );
}

/** Smoothly builds a crisp rounded-corner orthogonal SVG path going cleanly forward & down */
export function buildForwardOrthoPath(x1: number, y1: number, x2: number, y2: number) {
  const gap = x2 - x1;
  const r = Math.min(6, Math.abs(y2 - y1) / 2, Math.max(2, gap / 3));
  const bendX = x1 + Math.max(r + 2, gap * 0.5);
  const dy = y2 > y1 ? 1 : -1;

  return `M ${x1} ${y1} L ${bendX - r} ${y1} Q ${bendX} ${y1} ${bendX} ${y1 + dy * r} L ${bendX} ${y2 - dy * r} Q ${bendX} ${y2} ${bendX + r} ${y2} L ${x2} ${y2}`;
}
