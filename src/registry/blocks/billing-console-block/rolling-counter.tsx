"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RollingCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  paused?: boolean;
  className?: string;
}

export function RollingCounter({
  value,
  prefix = "",
  suffix = "",
  paused = false,
  className,
}: RollingCounterProps) {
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
    const duration = 420;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (value - startVal) * eased);
      if (t < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        fromRef.current = value;
        setDisplay(value);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [value, paused]);

  return (
    <span className={cn("tabular-nums", className)}>
      {prefix}
      {Math.round(display).toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function ShimmerBar({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-[5px] bg-black/[0.06] dark:bg-white/[0.06]",
        className
      )}
    >
      <motion.span
        initial={{ x: "-100%" }}
        animate={{ x: "200%" }}
        transition={{
          duration: 1.0,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/[0.11]"
      />
    </div>
  );
}
