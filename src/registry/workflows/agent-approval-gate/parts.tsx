"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { cn } from "@/lib/utils";
import { SILK_EASE, DITHER_3X3, SHIMMER_PIXELS } from "./constants";

/** 3x3 Bayer-ordered micro-pixel activity indicator */
export function PixelDitherPulse({
  color,
  className,
}: {
  color?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid size-[11px] shrink-0 grid-cols-3 gap-[1px]", className)}
    >
      {DITHER_3X3.map((d, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.14, 0.92, 0.14] }}
          transition={{
            duration: 1.05,
            delay: d,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={color ? { backgroundColor: color } : undefined}
          className={cn("rounded-[0.5px]", !color && "bg-foreground")}
        />
      ))}
    </span>
  );
}

/**
 * Living Particle-Pixelated Bayer Shimmer Bar:
 * Combines a fine staggered micro-pixel halftone base with 32 gently twinkling,
 * subtly drifting crisp pixel motes synchronized to a soft luminous wave.
 */
export function BayerDitherBar({
  className,
  accentColor,
  delay = 0,
}: {
  className?: string;
  accentColor?: string;
  delay?: number;
}) {
  const dotCol = accentColor ?? "currentColor";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[5px] bg-black/[0.025] dark:bg-white/[0.03]",
        className
      )}
    >
      {/* Ultra-fine 3px Bayer halftone grain */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${dotCol} 0.75px, transparent 0.75px), radial-gradient(circle at 2.5px 2.5px, ${dotCol} 0.55px, transparent 0.55px)`,
          backgroundSize: "3.5px 3.5px",
        }}
        className="absolute inset-0 text-foreground opacity-[0.12]"
      />
      {/* Twinkling organic micro-pixel particles gliding in a soft phase wave */}
      {SHIMMER_PIXELS.map((p) => (
        <motion.span
          key={p.i}
          aria-hidden="true"
          animate={{
            opacity: [0.08, 0.82, 0.12],
            scale: [0.7, 1.15, 0.75],
            y: [0, p.driftY, 0],
          }}
          transition={{
            duration: 1.35,
            delay: p.delay + delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: `${p.leftPct}%`,
            top: `${p.topPct}%`,
            width: p.size,
            height: p.size,
            backgroundColor: accentColor,
          }}
          className={cn(
            "pointer-events-none absolute rounded-[0.5px]",
            !accentColor && "bg-foreground/65 dark:bg-white/65"
          )}
        />
      ))}
      {/* Soft luminous highlight sweep uniting the particle field */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ["-100%", "220%"] }}
        transition={{
          duration: 1.45,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
        }}
        style={{
          backgroundImage: `linear-gradient(90deg, transparent 0%, color-mix(in srgb, ${dotCol} 12%, transparent) 50%, transparent 100%)`,
        }}
        className="pointer-events-none absolute inset-y-0 w-[45%] text-foreground"
      />
    </div>
  );
}

/** Optical vertical blur-morph for live statuses & stage labels */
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

/** Silky high-legibility metallic text shimmer — keeps every letterform 100% razor-sharp */
export function ShimmerTitle({
  text,
  active,
  muted,
}: {
  text: string;
  active: boolean;
  muted?: boolean;
}) {
  if (!active) {
    return (
      <span
        className={cn(
          "block truncate text-[12px] font-medium tracking-[-0.015em] transition-colors duration-200",
          muted ? "text-muted-foreground" : "text-foreground"
        )}
      >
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
          "linear-gradient(100deg, currentColor 36%, color-mix(in srgb, currentColor 28%, transparent) 50%, currentColor 64%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className="block truncate text-[12px] font-medium tracking-[-0.015em] text-foreground"
    >
      {text}
    </motion.span>
  );
}

/** Word-by-word soft blur-crystallizing streaming text */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.04,
  showCursor = false,
  accentColor,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  showCursor?: boolean;
  accentColor?: string;
  className?: string;
}) {
  const words = text.split(" ");
  if (!animate) return <span className={className}>{text}</span>;

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 2.5, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.24,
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
      {showCursor && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0.15, 1] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          style={accentColor ? { backgroundColor: accentColor } : undefined}
          className={cn(
            "ml-1 inline-block size-[4.5px] translate-y-[-0.5px] rounded-[1px]",
            !accentColor && "bg-current"
          )}
        />
      )}
    </span>
  );
}

/** Character-by-character live command typewriter */
export function TypewriterCommand({
  text,
  animate = true,
  charMs = 14,
}: {
  text: string;
  animate?: boolean;
  charMs?: number;
}) {
  const [count, setCount] = useState(animate ? 0 : text.length);

  useEffect(() => {
    if (!animate) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let idx = 0;
    const iv = window.setInterval(() => {
      idx += 1;
      setCount(idx);
      if (idx >= text.length) window.clearInterval(iv);
    }, charMs);
    return () => window.clearInterval(iv);
  }, [text, animate, charMs]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && count < text.length;

  return (
    <span className="inline-flex min-w-0 items-center">
      <span className="truncate">{shown}</span>
      {typing && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0.15, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="ml-[2px] inline-block h-[10px] w-[3.5px] shrink-0 rounded-[1px] bg-current opacity-70"
        />
      )}
    </span>
  );
}

/** Curvature-aware razor-sharp tapered SVG comet beam */
export function TaperedSvgBeam({
  d,
  color,
  duration = 1.25,
  delay = 0,
  repeatDelay = 0.85,
  repeat = Infinity,
}: {
  d: string;
  color: string;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
  repeat?: number;
}) {
  return (
    <CurvatureBeam
      d={d}
      color={color}
      duration={duration}
      delay={delay}
      repeatDelay={repeatDelay}
      repeat={repeat}
      curveSlowdown={20}
    />
  );
}
