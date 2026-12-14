"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileCode2 } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { cn } from "@/lib/utils";
import type { DiagnosticNodeId } from "./types";
import { SILK_EASE } from "./constants";

/** Silky high-legibility metallic sweep — never erases letters */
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
          "truncate text-[12.5px] font-medium tracking-[-0.015em] transition-colors duration-300",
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
      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 38%, color-mix(in srgb, currentColor 42%, transparent) 50%, currentColor 62%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className="truncate text-[12.5px] font-medium tracking-[-0.015em] text-foreground"
    >
      {text}
    </motion.span>
  );
}

/** Optical vertical blur-morph for live investigation statuses */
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

/** Word-by-word soft blur-print streaming for live diagnostic evidence */
export function StreamWords({
  text,
  animate = true,
  wordDelay = 0.042,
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
            initial={{ opacity: 0, y: 3, filter: "blur(2.5px)" }}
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
          animate={{ opacity: [0.9, 0.15, 0.9] }}
          transition={{ duration: 0.7, repeat: Infinity }}
          className="ml-0.5 inline-block h-[0.85em] w-[1.5px] translate-y-[1px] rounded-full bg-current"
        />
      )}
    </span>
  );
}

export function MiniSpinner({ className }: { className?: string }) {
  return (
    <motion.span
      animate={{ rotate: 360 }}
      transition={{ duration: 0.95, repeat: Infinity, ease: "linear" }}
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full border-[1.4px] border-current border-t-transparent",
        className
      )}
    />
  );
}

/** Crisp Original Geometric Engineering Emblems (Distinct Per System) */
export function SystemEmblem({
  id,
  dimmed,
}: {
  id: DiagnosticNodeId;
  dimmed?: boolean;
}) {
  return (
    <span
      className={cn(
        "grid size-[19px] shrink-0 place-items-center rounded-[5px] transition-all duration-300",
        dimmed
          ? "bg-black/[0.045] text-muted-foreground/55 saturate-0 dark:bg-white/[0.06]"
          : id === "root"
            ? "bg-[#18181b] text-white dark:bg-white dark:text-[#111]"
            : id === "cache-miss"
              ? "bg-[#5b5ce6] text-white"
              : id === "dns-edge"
                ? "bg-[#0284c7] text-white"
                : id === "db-pool"
                  ? "bg-[#0d9488] text-white"
                  : id === "ttl-zero"
                    ? "bg-[#e11d48] text-white"
                    : "bg-[#27272a] text-white dark:bg-[#e4e4e7] dark:text-[#111]"
      )}
    >
      {id === "root" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <path
            d="M2 8.5h2.4l1.6-4.2 2.4 7.4 1.8-4.2 1.2 1H14"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {id === "cache-miss" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <path
            d="M8 2.4L13.2 5.3L8 8.2L2.8 5.3L8 2.4Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          <path
            d="M2.8 8.4L8 11.3L13.2 8.4M2.8 11L8 13.8L13.2 11"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {id === "dns-edge" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <path
            d="M8 2.2L12.8 4.2V7.6C12.8 10.6 10.8 12.9 8 13.8C5.2 12.9 3.2 10.6 3.2 7.6V4.2L8 2.2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="7.8" r="1.4" fill="currentColor" />
        </svg>
      )}
      {id === "db-pool" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <ellipse cx="8" cy="4.4" rx="4.5" ry="1.8" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M3.5 4.4V11.6C3.5 12.6 5.5 13.4 8 13.4C10.5 13.4 12.5 12.6 12.5 11.6V4.4"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M3.5 8C3.5 9 5.5 9.8 8 9.8C10.5 9.8 12.5 9 12.5 8" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      )}
      {id === "ttl-zero" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <circle cx="8" cy="8.5" r="4.6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 6V8.6L9.8 9.8M6.2 2.4H9.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
      {id === "stale-key" && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3">
          <circle cx="5.6" cy="8" r="2.4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 8H13.4M11.4 8V10.1M13.2 8V9.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

export function FileChip({
  file,
  extra,
  dimmed,
}: {
  file: string;
  extra?: number;
  dimmed?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn(
          "inline-flex max-w-full items-center gap-1 rounded-[5px] bg-black/[0.045] px-1.5 py-[2.5px] text-[10.5px] leading-none transition-opacity dark:bg-white/[0.06]",
          dimmed ? "text-muted-foreground/65" : "text-muted-foreground"
        )}
      >
        <FileCode2 className="size-2.5 shrink-0 opacity-60" strokeWidth={1.8} />
        <span className="truncate">{file}</span>
      </span>
      {extra ? (
        <span className="text-[10.5px] font-medium text-muted-foreground/70 tabular-nums">
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

export function SkeletonNodeCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[12px] border border-black/[0.07] bg-white p-3 dark:border-transparent dark:bg-[#19191e]",
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-black/[0.045] to-transparent dark:via-white/[0.05]"
      />
      <div className="flex items-center gap-2">
        <span className="size-[19px] rounded-[5px] bg-black/[0.06] dark:bg-white/[0.07]" />
        <span className="h-3 w-32 rounded-[4px] bg-black/[0.06] dark:bg-white/[0.07]" />
      </div>
      <div className="mt-2 h-4 w-24 rounded-[4px] bg-black/[0.045] dark:bg-white/[0.05]" />
      <div className="mt-2 flex items-center justify-between">
        <span className="h-3 w-14 rounded-[4px] bg-black/[0.04] dark:bg-white/[0.045]" />
        <span className="h-3 w-14 rounded-[4px] bg-black/[0.04] dark:bg-white/[0.045]" />
      </div>
    </div>
  );
}

/** Razor-Thin Flicker-Free Orthogonal Schematic Wire + Clean Hairline Traveling Pulse */
export function WirePath({
  d,
  mode,
  accent,
  gradId,
  runId,
}: {
  d: string;
  mode: "hidden" | "idle" | "active" | "dashed" | "culprit";
  accent: string;
  gradId: string;
  runId: number;
}) {
  if (mode === "hidden") return null;

  const isActive = mode === "active" || mode === "culprit";
  const isDashed = mode === "dashed";

  return (
    <g>
      {/* Persistent Quiet Orthogonal Hairline (Never Remounts on State Change) */}
      <motion.path
        key={`base-${runId}`}
        d={d}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: 1,
          opacity: isDashed ? 0.36 : isActive ? 0.14 : 0.24,
        }}
        transition={{ duration: 0.44, ease: SILK_EASE }}
        stroke="currentColor"
        strokeWidth={1.15}
        strokeDasharray={isDashed ? "3.5 3.5" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-foreground/55"
      />

      {/* Crisp Drawn Active Blue Track (Smoothly Fills Once Without Flicker) */}
      <motion.path
        key={`act-${runId}`}
        d={d}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: isActive ? 1 : 0,
          opacity: isActive ? 0.88 : 0,
        }}
        transition={{ duration: 0.42, ease: SILK_EASE }}
        stroke={accent}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Curvature-Aware Sharp Tapered Comet Beam (Slows in 90° Bends, Glides on Straights) */}
      {mode === "active" && (
        <CurvatureBeam
          d={d}
          color={accent}
          duration={1.35}
          repeatDelay={0.35}
          curveSlowdown={20}
        />
      )}
    </g>
  );
}
