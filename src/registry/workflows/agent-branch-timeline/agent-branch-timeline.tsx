"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type AgentTrack = "orchestrator" | "test" | "security";

interface TimelineStep {
  id: string;
  lane: 0 | 1;
  track: AgentTrack;
  agentHandle: string;
  model: string;
  duration: string;
  activeVerb: string;
  title: string;
  detail: string;
  filesLabel: string;
  added?: number;
  removed?: number;
  snippet: string;
  skeletonWidth: string;
  isHead?: boolean;
}

export interface AgentBranchTimelineProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const ROW_H = 38;
const MAIN_X = 18;
const SUB_X = 34;

const STEPS: TimelineStep[] = [
  {
    id: "s-0",
    lane: 0,
    track: "orchestrator",
    agentHandle: "orchestrator",
    model: "Sonnet 3.7",
    duration: "120ms",
    activeVerb: "Planning",
    title: "Parsed PR #842 and planned 2 sub-agent tracks",
    detail:
      "Indexed 14 changed modules and partitioned test & security verification into isolated sub-branches.",
    filesLabel: "4 files indexed",
    added: 0,
    removed: 0,
    snippet: "plan.fork(['test-runner', 'security-audit'])",
    skeletonWidth: "w-[74%]",
  },
  {
    id: "s-1",
    lane: 0,
    track: "orchestrator",
    agentHandle: "orchestrator",
    model: "Sonnet 3.7",
    duration: "280ms",
    activeVerb: "Booting",
    title: "Booted ephemeral sandbox and snapshot tree",
    detail:
      "Mounted clean React 19 preview workspace with deterministic seed state and network mocks.",
    filesLabel: "1 config updated",
    added: 18,
    removed: 2,
    snippet: "sandbox.mount({ isolation: 'strict', seed: 842 })",
    skeletonWidth: "w-[68%]",
  },
  {
    id: "s-2",
    lane: 1,
    track: "test",
    agentHandle: "test-agent",
    model: "Haiku 3.5",
    duration: "640ms",
    activeVerb: "Forking",
    title: "Reproduced hydration mismatch in HeaderNav.tsx",
    detail:
      "Captured deterministic SSR mismatch when local theme state resolved before initial paint.",
    filesLabel: "1 file patched",
    added: 24,
    removed: 6,
    snippet: "const [mounted, setMounted] = useState(false)",
    skeletonWidth: "w-[78%]",
  },
  {
    id: "s-3",
    lane: 1,
    track: "test",
    agentHandle: "test-agent",
    model: "Haiku 3.5",
    duration: "510ms",
    activeVerb: "Asserting",
    title: "Generated 6 viewport regression assertions",
    detail:
      "Verified mobile, tablet, and desktop layout invariants with zero console hydration warnings.",
    filesLabel: "2 specs added",
    added: 92,
    removed: 11,
    snippet: "expect(nav).toHaveNoHydrationDrift({ viewports: 3 })",
    skeletonWidth: "w-[66%]",
  },
  {
    id: "s-4",
    lane: 0,
    track: "orchestrator",
    agentHandle: "orchestrator",
    model: "Sonnet 3.7",
    duration: "190ms",
    activeVerb: "Merging",
    title: "Merged verified test patch into working tree",
    detail:
      "Fast-forwarded test-agent branch cleanly onto main workspace with zero merge conflicts.",
    filesLabel: "3 files merged",
    added: 116,
    removed: 17,
    snippet: "tree.merge('sub/test-agent', { strategy: 'ff-only' })",
    skeletonWidth: "w-[72%]",
  },
  {
    id: "s-5",
    lane: 1,
    track: "security",
    agentHandle: "sec-audit",
    model: "Haiku 3.5",
    duration: "430ms",
    activeVerb: "Auditing",
    title: "Audited OAuth callback and cookie attributes",
    detail:
      "Inspected session cookie flags, CSRF state binding, and redirect origin allowlists.",
    filesLabel: "2 routes audited",
    added: 0,
    removed: 0,
    snippet: "audit.verifyOrigin(req.nextUrl.origin, ALLOWLIST)",
    skeletonWidth: "w-[70%]",
  },
  {
    id: "s-6",
    lane: 1,
    track: "security",
    agentHandle: "sec-audit",
    model: "Haiku 3.5",
    duration: "390ms",
    activeVerb: "Hardening",
    title: "Enforced strict CSP nonce & stripped debug header",
    detail:
      "Replaced loose inline script directive with per-request cryptographic nonce in middleware.",
    filesLabel: "1 file hardened",
    added: 19,
    removed: 12,
    snippet: "headers.set('Content-Security-Policy', strictNonce)",
    skeletonWidth: "w-[80%]",
  },
  {
    id: "s-7",
    lane: 0,
    track: "orchestrator",
    agentHandle: "orchestrator",
    model: "Sonnet 3.7",
    duration: "810ms",
    activeVerb: "Verifying",
    title: "Passed strict typecheck and 48/48 unit checks",
    detail:
      "Merged sec-audit branch and validated zero TypeScript diagnostics across client & server.",
    filesLabel: "48 checks passed",
    added: 135,
    removed: 29,
    snippet: "tsc --noEmit && vitest run // 0 errors",
    skeletonWidth: "w-[75%]",
  },
  {
    id: "s-8",
    lane: 0,
    track: "orchestrator",
    agentHandle: "orchestrator",
    model: "Sonnet 3.7",
    duration: "210ms",
    activeVerb: "Promoting",
    title: "Promoted verified release v2.4.2 to preview",
    detail:
      "Published edge preview deployment and attached full execution trace to PR #842.",
    filesLabel: "4 files shipped",
    added: 135,
    removed: 29,
    snippet: "edge.promote('v2.4.2-rc1', { regions: 'all' })",
    skeletonWidth: "w-[70%]",
    isHead: true,
  },
];

function yOf(index: number) {
  return index * ROW_H + ROW_H / 2;
}

/** Optical vertical blur-morph for step verbs, handles & status pills */
function MorphText({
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
function StreamWords({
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
function TypewriterSnippet({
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

function MiniSpinner({ className }: { className?: string }) {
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

function AgentAvatar({ track, accent }: { track: AgentTrack; accent: string }) {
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

function ShimmerStepTitle({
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

export default function AgentBranchTimeline({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentBranchTimelineProps) {
  const hoverId = useId();
  const beamGradId = `${hoverId}-rail-beam`;
  const timersRef = useRef<number[]>([]);

  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const amberColor = "#ea580c";
  const coralColor = "#f43f5e";

  const [runId, setRunId] = useState(1);
  // Boot phase: 0 = full shimmering skeleton, 1..9 = live progressive agent stream
  const [revealedCount, setRevealedCount] = useState<number>(
    interactive ? 0 : STEPS.length
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(
    interactive ? null : 1
  );
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [showSnippet, setShowSnippet] = useState(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const startStream = useCallback(
    (silent = false) => {
      clearTimers();
      setPinnedIdx(null);
      setHoveredIdx(null);
      setShowSnippet(false);
      setRunId((n) => n + 1);
      setRevealedCount(0); // Visible shimmering skeleton boot!
      if (!silent && soundEnabled) playSound("tap");

      // Step 0 reveals right after crisp 580ms skeleton shimmer, then steps stream smoothly
      const scheduleMs = [580, 1180, 1820, 2460, 3100, 3740, 4380, 5040, 5720];
      scheduleMs.forEach((ms, i) => {
        const t = window.setTimeout(() => {
          const nextCount = i + 1;
          setRevealedCount(nextCount);
          if (!silent && soundEnabled) {
            playSound(nextCount === STEPS.length ? "copy" : "tick");
          }
        }, ms);
        timersRef.current.push(t);
      });
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    if (!interactive) return;
    startStream(true);
    return clearTimers;
  }, [interactive, startStream, clearTimers]);

  useEffect(() => {
    if (!interactive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedIdx(null);
        setShowSnippet(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [interactive]);

  const isBootSkeleton = revealedCount === 0;
  const isStreaming = revealedCount > 0 && revealedCount < STEPS.length;
  const activeStepRunning = isStreaming ? STEPS[revealedCount - 1] : null;
  const activeIdx = pinnedIdx ?? hoveredIdx;
  const activeStep =
    activeIdx !== null && activeIdx < revealedCount ? STEPS[activeIdx] : null;

  const lastMainIdx = (() => {
    let idx = -1;
    for (let i = 0; i < revealedCount; i++) {
      if (STEPS[i].lane === 0) idx = i;
    }
    return idx;
  })();

  const mainPathD =
    lastMainIdx > 0 ? `M ${MAIN_X} ${yOf(0)} L ${MAIN_X} ${yOf(lastMainIdx)}` : "";

  const amberPathD = (() => {
    if (revealedCount < 3) return "";
    const y1 = yOf(1);
    const y2 = yOf(2);
    const y3 = yOf(3);
    const y4 = yOf(4);
    let d = `M ${MAIN_X} ${y1} C ${MAIN_X} ${y1 + 15}, ${SUB_X} ${y2 - 15}, ${SUB_X} ${y2}`;
    if (revealedCount >= 4) d += ` L ${SUB_X} ${y3}`;
    if (revealedCount >= 5) {
      d += ` C ${SUB_X} ${y3 + 15}, ${MAIN_X} ${y4 - 15}, ${MAIN_X} ${y4}`;
    }
    return d;
  })();

  const coralPathD = (() => {
    if (revealedCount < 6) return "";
    const y4 = yOf(4);
    const y5 = yOf(5);
    const y6 = yOf(6);
    const y7 = yOf(7);
    let d = `M ${MAIN_X} ${y4} C ${MAIN_X} ${y4 + 15}, ${SUB_X} ${y5 - 15}, ${SUB_X} ${y5}`;
    if (revealedCount >= 7) d += ` L ${SUB_X} ${y6}`;
    if (revealedCount >= 8) {
      d += ` C ${SUB_X} ${y6 + 15}, ${MAIN_X} ${y7 - 15}, ${MAIN_X} ${y7}`;
    }
    return d;
  })();

  // Active sub-segment beam path leading into the currently running step
  const activeBeamD = (() => {
    if (!isStreaming) return "";
    const cur = revealedCount - 1;
    if (cur === 1) return `M ${MAIN_X} ${yOf(0)} L ${MAIN_X} ${yOf(1)}`;
    if (cur === 2) {
      return `M ${MAIN_X} ${yOf(1)} C ${MAIN_X} ${yOf(1) + 15}, ${SUB_X} ${yOf(2) - 15}, ${SUB_X} ${yOf(2)}`;
    }
    if (cur === 3) return `M ${SUB_X} ${yOf(2)} L ${SUB_X} ${yOf(3)}`;
    if (cur === 4) {
      return `M ${SUB_X} ${yOf(3)} C ${SUB_X} ${yOf(3) + 15}, ${MAIN_X} ${yOf(4) - 15}, ${MAIN_X} ${yOf(4)}`;
    }
    if (cur === 5) {
      return `M ${MAIN_X} ${yOf(4)} C ${MAIN_X} ${yOf(4) + 15}, ${SUB_X} ${yOf(5) - 15}, ${SUB_X} ${yOf(5)}`;
    }
    if (cur === 6) return `M ${SUB_X} ${yOf(5)} L ${SUB_X} ${yOf(6)}`;
    if (cur === 7) {
      return `M ${SUB_X} ${yOf(6)} C ${SUB_X} ${yOf(6) + 15}, ${MAIN_X} ${yOf(7) - 15}, ${MAIN_X} ${yOf(7)}`;
    }
    if (cur === 8) return `M ${MAIN_X} ${yOf(7)} L ${MAIN_X} ${yOf(8)}`;
    return "";
  })();

  const activeBeamColor =
    activeStepRunning?.track === "test"
      ? amberColor
      : activeStepRunning?.track === "security"
        ? coralColor
        : primaryColor;

  const totalH = STEPS.length * ROW_H;

  const flipCardUp = activeIdx !== null && activeIdx >= STEPS.length - 3;
  const popoverTop =
    activeIdx !== null
      ? flipCardUp
        ? activeIdx * ROW_H - 134
        : (activeIdx + 1) * ROW_H + 4
      : 0;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[504px] flex-col rounded-[16px] border border-black/[0.08] bg-white font-sans shadow-[0_1px_2px_rgba(15,23,42,0.03),0_14px_34px_-18px_rgba(15,23,42,0.09)] select-none dark:border-transparent dark:bg-[#141416] dark:shadow-none",
        className
      )}
    >
      {/* EDITORIAL HEADER WITH LIVE STATUS MORPH */}
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <h3 className="text-[13.5px] font-medium tracking-[-0.018em] text-foreground">
            Agent Timeline
          </h3>
          <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
            #842
          </span>
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {isBootSkeleton ? (
              <motion.span
                key="boot"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-black/[0.045] px-2 py-[2.5px] text-[10.5px] font-medium text-muted-foreground dark:bg-white/[0.06]"
              >
                <MiniSpinner />
                <span>Connecting run...</span>
              </motion.span>
            ) : isStreaming ? (
              <motion.span
                key="stream"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.18 }}
                style={{
                  backgroundColor: `color-mix(in srgb, ${activeBeamColor} 11%, transparent)`,
                  color: activeBeamColor,
                }}
                className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-[2.5px] text-[10.5px] font-medium tabular-nums"
              >
                <MiniSpinner />
                <MorphText
                  text={`${activeStepRunning?.agentHandle ?? "agent"} · ${revealedCount}/${STEPS.length}`}
                />
              </motion.span>
            ) : (
              <motion.span
                key="done"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums"
              >
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>{STEPS.length} steps · 3.6s</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* PRE-RESERVED FIXED-HEIGHT MULTI-LANE TIMELINE (Zero Vertical Jump!) */}
      <div
        onMouseLeave={() => {
          if (interactive && pinnedIdx === null) {
            setHoveredIdx(null);
            setShowSnippet(false);
          }
        }}
        className="relative px-2 py-2.5"
      >
        <div className="relative" style={{ height: totalH }}>
          {/* CURVED MULTI-LANE SVG CIRCUIT RAIL + LIVE TRAVELING PULSE */}
          <svg
            aria-hidden="true"
            width={50}
            height={totalH}
            viewBox={`0 0 50 ${totalH}`}
            className="pointer-events-none absolute left-0 top-0 z-10 overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient id={beamGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={activeBeamColor} stopOpacity="0.15" />
                <stop offset="100%" stopColor={activeBeamColor} stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Ghost Pending Trunk Guide (Subtle architectural line before steps stream in) */}
            <line
              x1={MAIN_X}
              y1={yOf(0)}
              x2={MAIN_X}
              y2={yOf(STEPS.length - 1)}
              className="stroke-black/[0.06] dark:stroke-white/[0.06]"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />

            {/* Main Blue Orchestrator Trunk */}
            {mainPathD && (
              <motion.path
                key={`main-${runId}`}
                d={mainPathD}
                stroke={primaryColor}
                strokeOpacity={0.55}
                strokeWidth="1.45"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.42, ease: SILK_EASE }}
              />
            )}

            {/* Amber Test-Agent Fork & Merge Curve */}
            {amberPathD && (
              <motion.path
                key={`amber-${runId}`}
                d={amberPathD}
                stroke={amberColor}
                strokeOpacity={0.68}
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.42, ease: SILK_EASE }}
              />
            )}

            {/* Coral Security-Agent Fork & Merge Curve */}
            {coralPathD && (
              <motion.path
                key={`coral-${runId}`}
                d={coralPathD}
                stroke={coralColor}
                strokeOpacity={0.68}
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.42, ease: SILK_EASE }}
              />
            )}

            {/* Curvature-Aware Sharp Tapered Signal Beam Along Active Segment */}
            {activeBeamD && (
              <CurvatureBeam
                key={`beam-${runId}-${revealedCount}`}
                d={activeBeamD}
                color={coralColor}
                duration={0.95}
                repeatDelay={0.22}
                curveSlowdown={18}
                tailLength={30}
              />
            )}

            {/* Pending Ghost Dots for Unrevealed Steps */}
            {STEPS.map((step, idx) => {
              if (idx < revealedCount) return null;
              const cx = step.lane === 0 ? MAIN_X : SUB_X;
              const cy = yOf(idx);
              return (
                <circle
                  key={`ghost-${step.id}`}
                  cx={cx}
                  cy={cy}
                  r={2.4}
                  className="fill-black/[0.1] dark:fill-white/[0.1]"
                />
              );
            })}

            {/* Live Revealed Step Nodes */}
            {STEPS.slice(0, revealedCount).map((step, idx) => {
              const cx = step.lane === 0 ? MAIN_X : SUB_X;
              const cy = yOf(idx);
              const nodeColor =
                step.track === "test"
                  ? amberColor
                  : step.track === "security"
                    ? coralColor
                    : primaryColor;
              const isCurrent = isStreaming && idx === revealedCount - 1;
              const isHot = activeIdx === idx;
              const isHead = step.isHead && !isStreaming;

              return (
                <g key={step.id}>
                  {/* Expanding Concentric Radar Pulse on Active Running Node */}
                  {isCurrent && (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={4}
                      stroke={nodeColor}
                      strokeWidth="1.2"
                      initial={{ r: 3.5, opacity: 0.75 }}
                      animate={{ r: 10.5, opacity: 0 }}
                      transition={{ duration: 1.15, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}

                  {isHot && !isCurrent && (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={6.5}
                      fill={nodeColor}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 0.16, scale: 1 }}
                      transition={{ duration: 0.18 }}
                    />
                  )}

                  {isHead ? (
                    <>
                      <motion.circle
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill={nodeColor}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={2}
                        className="fill-white dark:fill-[#141416]"
                      />
                    </>
                  ) : (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={isHot || isCurrent ? 3.8 : 3.2}
                      fill={nodeColor}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="text-white dark:text-[#141416]"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, ease: SILK_EASE }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* ALL 9 PRE-RESERVED ROWS: SHIMMER SKELETON -> LIVE RUNNING SHIMMER -> SETTLED STEP */}
          <div className="relative z-10 flex flex-col">
            {STEPS.map((step, idx) => {
              const isRevealed = idx < revealedCount;
              const isNextQueued = idx === revealedCount && revealedCount > 0;
              const isCurrent = isStreaming && idx === revealedCount - 1;
              const isHot = activeIdx === idx;
              const isSub = step.lane === 1;

              if (!isRevealed) {
                return (
                  <div
                    key={`skel-${step.id}`}
                    style={{ height: ROW_H }}
                    className="flex w-full items-center justify-between gap-3 pl-[52px] pr-3"
                  >
                    <div
                      className={cn(
                        "relative h-[11px] overflow-hidden rounded-[4px] transition-opacity duration-300",
                        step.skeletonWidth,
                        isBootSkeleton
                          ? "bg-black/[0.06] opacity-100 dark:bg-white/[0.07]"
                          : isNextQueued
                            ? "bg-black/[0.055] opacity-85 dark:bg-white/[0.065]"
                            : "bg-black/[0.035] opacity-40 dark:bg-white/[0.04]"
                      )}
                    >
                      {(isBootSkeleton || isNextQueued) && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ x: ["-100%", "220%"] }}
                          transition={{
                            duration: 1.25,
                            repeat: Infinity,
                            delay: isBootSkeleton ? idx * 0.06 : 0,
                            ease: "easeInOut",
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-white/[0.12]"
                        />
                      )}
                    </div>
                    <span className="h-[9px] w-8 shrink-0 rounded-[3px] bg-black/[0.04] opacity-55 dark:bg-white/[0.05]" />
                  </div>
                );
              }

              return (
                <motion.button
                  key={`${runId}-${step.id}`}
                  type="button"
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: SILK_EASE }}
                  onMouseEnter={() => {
                    if (!interactive) return;
                    if (pinnedIdx === null) {
                      setHoveredIdx(idx);
                      setShowSnippet(false);
                    }
                  }}
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setShowSnippet(false);
                    setPinnedIdx((prev) => (prev === idx ? null : idx));
                  }}
                  style={{ height: ROW_H }}
                  className="relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-[9px] pl-[52px] pr-3 text-left outline-none"
                >
                  {/* Subtle Completion Sheen When Final Head Step Settles */}
                  {step.isHead && !isStreaming && (
                    <motion.span
                      key={`head-sheen-${runId}`}
                      aria-hidden="true"
                      initial={{ x: "-120%", opacity: 0.7 }}
                      animate={{ x: "230%", opacity: 0 }}
                      transition={{ duration: 0.9, ease: SILK_EASE }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-400/18 to-transparent"
                    />
                  )}

                  {/* Gliding Row Hover / Selection Veil */}
                  {isHot && (
                    <motion.span
                      layoutId={`${hoverId}-row`}
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      className="pointer-events-none absolute inset-0 rounded-[9px] bg-black/[0.04] dark:bg-white/[0.06]"
                    />
                  )}

                  <span className="relative z-10 flex min-w-0 flex-1 items-center gap-1.5">
                    {isSub && (
                      <span
                        className={cn(
                          "shrink-0 rounded-[4px] px-1 py-[1px] text-[9px] font-medium leading-none",
                          step.track === "test"
                            ? "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        )}
                      >
                        {step.track === "test" ? "test" : "sec"}
                      </span>
                    )}
                    {isCurrent && interactive ? (
                      <span className="truncate text-[12.5px] font-medium tracking-[-0.012em] text-foreground">
                        <StreamWords
                          key={`row-stream-${runId}-${step.id}`}
                          text={step.title}
                          animate={interactive}
                          wordDelay={0.042}
                        />
                      </span>
                    ) : (
                      <ShimmerStepTitle
                        text={step.title}
                        running={isCurrent}
                        subBranch={isSub}
                        active={isHot}
                      />
                    )}
                  </span>

                  <span className="relative z-10 flex shrink-0 items-center gap-1.5 text-[10.5px] text-muted-foreground/70 tabular-nums">
                    {isCurrent ? (
                      <>
                        <MiniSpinner className="text-foreground/70" />
                        <MorphText
                          text={step.activeVerb}
                          className="text-foreground/80"
                        />
                      </>
                    ) : (
                      <MorphText text={step.duration} />
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* FLOATING AGENT STEP INSPECTION CARD */}
          <AnimatePresence>
            {activeStep && (
              <motion.div
                key={`popover-${activeStep.id}`}
                initial={{ opacity: 0, y: flipCardUp ? 5 : -5, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: flipCardUp ? 4 : -4, scale: 0.985 }}
                transition={{ duration: 0.17, ease: SILK_EASE }}
                style={{ top: popoverTop, left: 52 }}
                className="pointer-events-auto absolute z-30 w-[calc(100%-64px)] max-w-[312px] rounded-[13px] border border-black/[0.085] bg-white shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16),0_2px_6px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#1e1e24] dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.75)]"
              >
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AgentAvatar
                        track={activeStep.track}
                        accent={primaryColor}
                      />
                      <span className="text-[12px] font-medium text-foreground">
                        {activeStep.agentHandle}
                      </span>
                      <span className="text-[11px] text-muted-foreground/75 tabular-nums">
                        {activeStep.duration}
                      </span>
                    </div>
                    <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                      {activeStep.model}
                    </span>
                  </div>

                  <p className="mt-2 text-[12px] leading-[1.48] text-foreground/82">
                    <StreamWords
                      key={`detail-${activeStep.id}`}
                      text={activeStep.detail}
                      animate={interactive}
                      wordDelay={0.032}
                    />
                  </p>

                  <AnimatePresence>
                    {showSnippet && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-[7px] bg-black/[0.035] px-2 py-1.5 text-[10.5px] text-foreground/80 dark:bg-white/[0.05]">
                          <TypewriterSnippet
                            key={`snip-${activeStep.id}`}
                            text={activeStep.snippet}
                            animate={interactive}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] px-3 py-2 text-[11px] dark:border-white/[0.06]">
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-muted-foreground">
                      {activeStep.filesLabel}
                    </span>
                    {Boolean(activeStep.added || activeStep.removed) && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          +{activeStep.added}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          −{activeStep.removed}
                        </span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!interactive) return;
                      if (soundEnabled) playSound("tick");
                      setPinnedIdx(activeIdx);
                      setShowSnippet((s) => !s);
                    }}
                    title="Inspect execution snippet"
                    className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                  >
                    {showSnippet ? (
                      <Check className="size-3 text-emerald-500" strokeWidth={2.2} />
                    ) : (
                      <ArrowRight className="size-3" strokeWidth={1.9} />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
