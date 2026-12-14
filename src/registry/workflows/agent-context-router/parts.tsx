"use client";

import React from "react";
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
    return (
      <span className={cn("font-medium text-foreground", className)}>
        {text}
      </span>
    );
  }
  return (
    <motion.span
      animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
      transition={{ duration: 1.65, repeat: Infinity, ease: "easeInOut" }}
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

/** Optical vertical blur-morph for live status verbs, counts & metrics */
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

/** Word-by-word soft blur-print streaming (AI token output cadence) */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.048,
  startDelay = 0,
  showCursor = false,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  startDelay?: number;
  showCursor?: boolean;
  className?: string;
}) {
  const words = text.split(" ");
  if (!animate) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 3, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.26,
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
      {showCursor && (
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0.9 }}
          animate={{ opacity: [0.9, 0.15, 0.9, 0] }}
          transition={{
            duration: 0.75,
            delay: startDelay + words.length * wordDelay,
            times: [0, 0.35, 0.7, 1],
          }}
          className="ml-0.5 inline-block h-[0.85em] w-[1.5px] translate-y-[1px] rounded-full bg-current"
        />
      )}
    </span>
  );
}

/**
 * Synchronized 3-layer pathLength=100 tapered SVG filament beam:
 * Enters cleanly at 0, glides along any curve/line with luminous tip + soft tail,
 * exits completely at 100 with zero pop-in or snap.
 */
export function TaperedSvgBeam({
  d,
  color,
  duration = 1.65,
  delay = 0,
  repeatDelay = 0.85,
  emphasized = false,
}: {
  d: string;
  color: string;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
  emphasized?: boolean;
}) {
  return (
    <CurvatureBeam
      d={d}
      color={color}
      duration={duration}
      delay={delay}
      repeatDelay={repeatDelay}
      emphasized={emphasized}
      curveSlowdown={20}
    />
  );
}
