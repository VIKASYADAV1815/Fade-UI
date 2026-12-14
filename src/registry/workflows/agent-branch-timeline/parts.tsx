"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AgentTrack } from "./types";
import { SILK_EASE, ROW_H } from "./constants";

export function yOf(index: number) {
  return index * ROW_H + ROW_H / 2;
}

/** Optical vertical blur-morph for step verbs, handles & status pills */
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

/** Word-by-word soft blur-print streaming for active commit rows & inspection copy */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.038,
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

/** Smooth character-by-character typewriter for execution snippets */
export function TypewriterSnippet({
  text,
  animate = true,
}: {
  text: string;
  animate?: boolean;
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
    }, 15);
    return () => window.clearInterval(iv);
  }, [text, animate]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && count < text.length;

  return (
    <span className="inline-flex min-w-0 items-center">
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

export function MiniSpinner({ className }: { className?: string }) {
  return (
    <motion.span
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full border-[1.4px] border-current border-t-transparent",
        className
      )}
    />
  );
}

export function AgentAvatar({ track, accent }: { track: AgentTrack; accent: string }) {
  const bg =
    track === "test"
      ? "#ea580c"
      : track === "security"
        ? "#e11d48"
        : accent;

  return (
    <span
      style={{ backgroundColor: bg }}
      className="grid size-5 shrink-0 place-items-center rounded-full text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
    >
      {track === "orchestrator" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-2.5">
          <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M8 2v2.2M8 11.8V14M2 8h2.2M11.8 8H14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
      {track === "test" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-2.5">
          <path
            d="M4.5 8.5L7 11L12 5.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {track === "security" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-2.5">
          <path
            d="M8 2.4L12.5 4.2V7.6C12.5 10.4 10.6 12.6 8 13.5C5.4 12.6 3.5 10.4 3.5 7.6V4.2L8 2.4Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

export function ShimmerStepTitle({
  text,
  running,
  subBranch,
  active,
}: {
  text: string;
  running: boolean;
  subBranch: boolean;
  active: boolean;
}) {
  if (running) {
    return (
      <motion.span
        animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
        transition={{ duration: 1.65, repeat: Infinity, ease: "easeInOut" }}
        style={{
          backgroundImage:
            "linear-gradient(100deg, currentColor 36%, color-mix(in srgb, currentColor 35%, transparent) 50%, currentColor 64%)",
          backgroundSize: "240% 100%",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
        className="truncate text-[12.5px] font-medium tracking-[-0.012em] text-foreground"
      >
        {text}
      </motion.span>
    );
  }

  return (
    <span
      className={cn(
        "truncate text-[12.5px] tracking-[-0.012em] transition-colors duration-150",
        active
          ? "font-medium text-foreground"
          : subBranch
            ? "font-normal text-muted-foreground/85"
            : "font-normal text-foreground/88"
      )}
    >
      {text}
    </span>
  );
}
