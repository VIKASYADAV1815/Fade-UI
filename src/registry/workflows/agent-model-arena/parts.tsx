"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { cn } from "@/lib/utils";
import { SILK_EASE } from "./constants";

export function ShimmerText({
  text,
  active,
  className,
}: {
  text: string;
  active: boolean;
  className?: string;
}) {
  if (!active) {
    return <span className={cn("font-medium text-foreground", className)}>{text}</span>;
  }
  return (
    <motion.span
      animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 35%, color-mix(in srgb, currentColor 28%, transparent) 50%, currentColor 65%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className={cn("font-medium text-foreground", className)}
    >
      {text}
    </motion.span>
  );
}

/** Optical vertical blur-morph for live status verbs, model labels & scores */
export function MorphText({
  text,
  className,
  style,
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)} style={style}>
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

/** Word-by-word soft blur-print streaming (AI rationale output) */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.045,
  startDelay = 0,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  startDelay?: number;
  className?: string;
}) {
  const words = text.split(" ");
  if (!animate) return <span className={className}>{text}</span>;

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 3, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.25,
              delay: startDelay + idx * wordDelay,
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

/** Smooth character-by-character typewriter with vanishing razor caret */
export function TypewriterLine({
  text,
  animate = true,
  charMs = 16,
  startDelayMs = 0,
  className,
}: {
  text: string;
  animate?: boolean;
  charMs?: number;
  startDelayMs?: number;
  className?: string;
}) {
  const [count, setCount] = useState(animate ? 0 : text.length);
  const [started, setStarted] = useState(!animate || startDelayMs === 0);

  useEffect(() => {
    if (!animate) {
      setCount(text.length);
      setStarted(true);
      return;
    }
    setCount(0);
    setStarted(startDelayMs === 0);

    let iv: number | undefined;
    const t = window.setTimeout(() => {
      setStarted(true);
      let idx = 0;
      iv = window.setInterval(() => {
        idx += 1;
        setCount(idx);
        if (idx >= text.length && iv !== undefined) {
          window.clearInterval(iv);
        }
      }, charMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(t);
      if (iv !== undefined) window.clearInterval(iv);
    };
  }, [text, animate, charMs, startDelayMs]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && started && count < text.length;

  return (
    <span className={cn("inline-flex min-w-0 items-center", className)}>
      <span className="truncate">{shown}</span>
      {typing && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0.15, 1] }}
          transition={{ duration: 0.55, repeat: Infinity }}
          className="ml-[1.5px] inline-block h-[0.9em] w-[1.5px] shrink-0 rounded-full bg-current opacity-85"
        />
      )}
    </span>
  );
}

/** Curvature-aware razor-sharp tapered SVG comet beam */
export function TaperedSvgBeam({
  d,
  color,
  duration = 1.35,
  delay = 0,
  repeatDelay = 0.8,
}: {
  d: string;
  color: string;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
}) {
  return (
    <CurvatureBeam
      d={d}
      color={color}
      duration={duration}
      delay={delay}
      repeatDelay={repeatDelay}
      curveSlowdown={20}
    />
  );
}
