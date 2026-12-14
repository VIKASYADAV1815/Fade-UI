"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SILK_EASE, SHIMMER_PIXELS, DITHER_3X3 } from "./constants";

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
          animate={{ opacity: [0.16, 0.92, 0.16] }}
          transition={{
            duration: 1.0,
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

export function ParticlePixelBar({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[4px] bg-black/[0.03] dark:bg-white/[0.04]",
        className
      )}
    >
      {SHIMMER_PIXELS.map((p) => (
        <motion.span
          key={p.i}
          aria-hidden="true"
          animate={{
            opacity: [0.08, 0.72, 0.1],
            scale: [0.75, 1.1, 0.75],
            y: [0, p.driftY, 0],
          }}
          transition={{
            duration: 1.3,
            delay: p.delay + delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: `${p.leftPct}%`,
            top: `${p.topPct}%`,
            width: p.size,
            height: p.size,
          }}
          className="pointer-events-none absolute rounded-[0.5px] bg-foreground/50 dark:bg-white/55"
        />
      ))}
    </div>
  );
}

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
      transition={{ duration: 1.55, repeat: Infinity, ease: "easeInOut" }}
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

export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.036,
  showCursor = false,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  showCursor?: boolean;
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
          className="ml-1 inline-block size-[4.5px] translate-y-[-0.5px] rounded-[1px] bg-current opacity-70"
        />
      )}
    </span>
  );
}

export function TypewriterPrompt({
  text,
  animate = true,
  onComplete,
}: {
  text: string;
  animate?: boolean;
  onComplete?: () => void;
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
      if (idx >= text.length) {
        window.clearInterval(iv);
        onComplete?.();
      }
    }, 17);
    return () => window.clearInterval(iv);
  }, [text, animate, onComplete]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && count < text.length;

  return (
    <span>
      {shown}
      {typing && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0.12, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="ml-[2px] inline-block h-[13px] w-[2px] translate-y-[2px] rounded-full bg-foreground/75"
        />
      )}
    </span>
  );
}
