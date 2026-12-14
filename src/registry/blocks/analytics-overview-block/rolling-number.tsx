"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatMetricValue } from "./constants";

interface RollingNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  paused?: boolean;
  className?: string;
}

/**
 * Smooth requestAnimationFrame cubic-out number counter with tabular numerals
 * and zero React layout shift.
 */
export function RollingNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  durationMs = 480,
  paused = false,
  className,
}: RollingNumberProps) {
  const [display, setDisplay] = useState<number>(value);
  const fromRef = useRef<number>(value);

  useEffect(() => {
    if (paused) return;
    const startVal = fromRef.current;
    if (startVal === value) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    let raf = 0;
    const startTs = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (value - startVal) * eased;
      setDisplay(next);

      if (t < 1) {
        raf = window.requestAnimationFrame(step);
      } else {
        fromRef.current = value;
        setDisplay(value);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, [value, durationMs, paused]);

  return (
    <span className={cn("tabular-nums", className)}>
      {formatMetricValue(display, prefix, suffix, decimals)}
    </span>
  );
}

interface ShimmerBarProps {
  className?: string;
  delay?: number;
}

/**
 * Calibrated architectural shimmer skeleton used exclusively during logical
 * timeframe / environment revalidation windows.
 */
export function ShimmerBar({ className, delay = 0 }: ShimmerBarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-[6px] bg-black/[0.06] dark:bg-white/[0.06]",
        className
      )}
    >
      <motion.span
        initial={{ x: "-100%" }}
        animate={{ x: "200%" }}
        transition={{
          duration: 1.05,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-white/[0.11]"
      />
    </div>
  );
}
