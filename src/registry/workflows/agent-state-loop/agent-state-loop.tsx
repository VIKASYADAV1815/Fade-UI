"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Compass,
  FileCode2,
  Rocket,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export type StateNodeId = "index" | "plan" | "patch" | "verify" | "promote";

export interface AgentStateLoopProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface SubStep {
  label: string;
  meta: string;
}

interface StateSpec {
  id: StateNodeId;
  title: string;
  activeTitle: string;
  subtitle: string;
  color: string;
  model: string;
  duration: string;
  tokens: string;
  files: string[];
  diff?: { added: number; removed: number };
  subSteps: SubStep[];
  healSubSteps?: SubStep[];
}

interface MistMote {
  leftPct: number;
  topPct: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
  duration: number;
}

/** 52 ultra-fine microscopic mist motes for evaporating caught assertion failures */
const HEAL_MOTES: MistMote[] = Array.from({ length: 52 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 12.5) * 94)));
  const topPct = row === 0 ? 20 : row === 1 ? 44 : row === 2 ? 68 : 88;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 14));
  const dy = -(14 + ((i * 11) % 24));
  const size = i % 5 === 0 ? 1.35 : i % 2 === 0 ? 1.05 : 0.8;
  const delay = Number(((i % 10) * 0.017).toFixed(3));
  const duration = Number((0.72 + ((i * 5) % 7) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

const STATES: StateSpec[] = [
  {
    id: "index",
    title: "Context Index",
    activeTitle: "Indexing workspace...",
    subtitle: "14 files · AST graph",
    color: "#6366f1",
    model: "Haiku 3.5",
    duration: "420ms",
    tokens: "640 tok",
    files: ["src/middleware.ts", "lib/session.ts"],
    subSteps: [
      { label: "Loaded route graph & middleware chain", meta: "14 files" },
      { label: "Retrieved prior incident #418 invariants", meta: "0.96 match" },
      { label: "Locked strict TypeScript target scope", meta: "TS 5.8" },
    ],
  },
  {
    id: "plan",
    title: "Synthesize Plan",
    activeTitle: "Synthesizing edit plan...",
    subtitle: "3 targeted patches",
    color: "#7c3aed",
    model: "Sonnet 3.7",
    duration: "980ms",
    tokens: "1.1k tok",
    files: ["src/middleware.ts", "tests/auth.spec.ts"],
    subSteps: [
      { label: "Isolated loose inline script CSP directive", meta: "Ln 42" },
      { label: "Planned per-request cryptographic nonce", meta: "edge-safe" },
      { label: "Queued 48 regression specs for validation", meta: "3 suites" },
    ],
  },
  {
    id: "patch",
    title: "Apply Tool Edits",
    activeTitle: "Applying AST edits...",
    subtitle: "middleware.ts +2",
    color: "#0284c7",
    model: "Sonnet 3.7",
    duration: "1.4s",
    tokens: "1.9k tok",
    files: ["src/middleware.ts", "lib/nonce.ts", "tests/auth.spec.ts"],
    diff: { added: 34, removed: 11 },
    subSteps: [
      { label: "Generated Web Crypto nonce helper", meta: "+18 −0" },
      { label: "Patched Content-Security-Policy header", meta: "+16 −11" },
      { label: "Formatted & verified zero lint drift", meta: "0 err" },
    ],
    healSubSteps: [
      { label: "Evaporated flaky clock mock in auth.spec.ts", meta: "healed" },
      { label: "Injected deterministic fake timers (t=0)", meta: "+9 −4" },
      { label: "Re-synced snapshot checksum cleanly", meta: "retry 2×" },
    ],
  },
  {
    id: "verify",
    title: "Run Verification",
    activeTitle: "Running 48 assertions...",
    subtitle: "48 specs · strict",
    color: "#059669",
    model: "Haiku 3.5",
    duration: "1.3s",
    tokens: "820 tok",
    files: ["tests/auth.spec.ts", "tsconfig.json"],
    subSteps: [
      { label: "TypeScript strict check (tsc --noEmit)", meta: "0 errors" },
      { label: "CSP nonce propagation across 3 routes", meta: "passed" },
      { label: "Session clock-skew boundary assertion", meta: "48/48 ok" },
    ],
  },
  {
    id: "promote",
    title: "Edge Promote",
    activeTitle: "Promoting preview...",
    subtitle: "v2.4.2 · 34 POPs",
    color: "#10b981",
    model: "Orchestrator",
    duration: "510ms",
    tokens: "210 tok",
    files: ["edge/manifest.json"],
    diff: { added: 43, removed: 15 },
    subSteps: [
      { label: "Bundled zero-warning edge middleware", meta: "−1.2 kB" },
      { label: "Verified cold-start p99 latency budget", meta: "28ms" },
      { label: "Promoted immutable release v2.4.2-rc1", meta: "live" },
    ],
  },
];

interface RunFrame {
  node: StateNodeId;
  delayMs: number;
  isError?: boolean;
  isHealingReturn?: boolean;
  isRetryPass?: boolean;
}

const SELF_HEAL_FRAMES: RunFrame[] = [
  { node: "index", delayMs: 520 },
  { node: "plan", delayMs: 1680 },
  { node: "patch", delayMs: 2880 },
  { node: "verify", delayMs: 4120, isError: true },
  { node: "patch", delayMs: 5620, isHealingReturn: true, isRetryPass: true },
  { node: "verify", delayMs: 6960, isRetryPass: true },
  { node: "promote", delayMs: 8160 },
];

const DIRECT_FRAMES: RunFrame[] = [
  { node: "index", delayMs: 520 },
  { node: "plan", delayMs: 1620 },
  { node: "patch", delayMs: 2760 },
  { node: "verify", delayMs: 3920 },
  { node: "promote", delayMs: 5080 },
];

/** Optical vertical blur-morph for live status & telemetry counters */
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

/** Word-by-word soft blur-print streaming for agent tool execution logs */
function StreamWords({
  text,
  animate = true,
  wordDelay = 0.04,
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
          animate={{ opacity: [0.9, 0.15, 0.9] }}
          transition={{ duration: 0.7, repeat: Infinity }}
          className="ml-0.5 inline-block h-[0.85em] w-[1.5px] translate-y-[1px] rounded-full bg-current"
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

/** Crisp Silky Text Shimmer Sweep */
function ShimmerHeadline({
  text,
  active,
}: {
  text: string;
  active: boolean;
}) {
  if (!active) {
    return (
      <span className="truncate text-[12px] font-medium tracking-[-0.015em] text-foreground">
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
      className="truncate text-[12px] font-medium tracking-[-0.015em] text-foreground"
    >
      {text}
    </motion.span>
  );
}

function StateGlyph({
  id,
  color,
  isHealing,
  isError,
}: {
  id: StateNodeId;
  color: string;
  isHealing?: boolean;
  isError?: boolean;
}) {
  const activeCol = isError || isHealing ? "#e11d48" : color;
  const cls = "size-3 shrink-0";
  if (isError) {
    return <AlertTriangle className={cls} style={{ color: activeCol }} strokeWidth={2.1} />;
  }
  if (isHealing) {
    return <Wrench className={cls} style={{ color: activeCol }} strokeWidth={2} />;
  }
  switch (id) {
    case "index":
      return <FileCode2 className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "plan":
      return <Compass className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "patch":
      return <Terminal className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "verify":
      return <ShieldCheck className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "promote":
      return <Rocket className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
  }
}

export default function AgentStateLoop({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentStateLoopProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const verifyRowRef = useRef<HTMLButtonElement | null>(null);
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [mode, setMode] = useState<"heal" | "direct">("heal");
  const frames = mode === "heal" ? SELF_HEAL_FRAMES : DIRECT_FRAMES;

  const [frameIdx, setFrameIdx] = useState<number>(
    interactive ? -1 : frames.length - 1
  );
  const [selectedId, setSelectedId] = useState<StateNodeId | null>(null);
  const [evapKey, setEvapKey] = useState(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const runFrames = useCallback(
    (seq: RunFrame[], silent = false) => {
      clearTimers();
      setFrameIdx(-1);
      setSelectedId(null);

      seq.forEach((f, idx) => {
        const t = window.setTimeout(() => {
          setFrameIdx(idx);
          if (f.isHealingReturn) setEvapKey((k) => k + 1);
          if (!silent && soundEnabled) {
            if (idx === seq.length - 1) playSound("copy");
            else if (f.isError || f.isHealingReturn) playSound("morph");
            else playSound("tick");
          }
        }, f.delayMs);
        timersRef.current.push(t);
      });
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    if (!interactive) return;
    runFrames(SELF_HEAL_FRAMES, true);
    return clearTimers;
  }, [interactive, runFrames, clearTimers]);

  const handleModeSwitch = (nextMode: "heal" | "direct") => {
    if (!interactive || nextMode === mode) return;
    setMode(nextMode);
    if (soundEnabled) playSound("tap");
    runFrames(nextMode === "heal" ? SELF_HEAL_FRAMES : DIRECT_FRAMES, false);
  };

  // Compute visit counts & completed state per node
  const visits: Record<StateNodeId, number> = {
    index: 0,
    plan: 0,
    patch: 0,
    verify: 0,
    promote: 0,
  };
  let loopCount = 0;
  for (let i = 0; i <= frameIdx && i < frames.length; i++) {
    visits[frames[i].node] += 1;
    if (frames[i].isHealingReturn) loopCount += 1;
  }

  const isBoot = frameIdx < 0;
  const isComplete = frameIdx >= frames.length - 1;
  const currentFrame =
    frameIdx >= 0 ? frames[Math.min(frameIdx, frames.length - 1)] : null;
  const activeNodeId: StateNodeId =
    selectedId ?? currentFrame?.node ?? "index";
  const activeSpec =
    STATES.find((s) => s.id === activeNodeId) ?? STATES[0];

  const showingVerifyError =
    !selectedId && Boolean(currentFrame?.isError);
  const showingHealReturn =
    !selectedId && Boolean(currentFrame?.isHealingReturn);
  const showHealLoopPath = loopCount > 0 || showingVerifyError;

  // Dissolve failed assertion into subtle rising pixel mist as the self-heal loop fires
  useEffect(() => {
    if (!interactive || !showingHealReturn || !verifyRowRef.current) return;
    triggerPixelDispersion({
      element: verifyRowRef.current,
      label: "Verify",
      subtitle: "Assertion failed · self-healing",
      accent: "#e11d48",
      direction: "up-right",
      intensity: "subtle",
      durationScale: 0.9,
      maxParticles: 520,
    });
  }, [interactive, showingHealReturn]);

  const displayedSubSteps =
    activeSpec.id === "patch" && (showingHealReturn || loopCount > 0) && activeSpec.healSubSteps
      ? activeSpec.healSubSteps
      : activeSpec.subSteps;

  // Row height = 52px, 5 rows = 260px total spine
  const ROW_H = 52;
  const rowCenter = (idx: number) => idx * ROW_H + ROW_H / 2;

  return (
    /* PURE OPEN-CANVAS 2-PANE ARCHITECTURE — ZERO BOTTOM MOVING BAR, ZERO CHEAP FLAT GRID */
    <div className="@container w-full">
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-[688px] flex-col font-sans select-none",
          className
        )}
      >
        {/* MINIMAL FLOATING TOP HEADER */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-medium tracking-[-0.018em] text-foreground">
              Agent Loop
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={
                  isBoot
                    ? "boot"
                    : isComplete
                      ? "done"
                      : showingVerifyError
                        ? "err"
                        : showingHealReturn
                          ? "heal"
                          : activeSpec.id
                }
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.18 }}
                style={
                  !isBoot && !isComplete && !showingVerifyError && !showingHealReturn
                    ? {
                        backgroundColor: `color-mix(in srgb, ${activeSpec.color} 11%, transparent)`,
                        color: activeSpec.color,
                      }
                    : undefined
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[6px] px-2 py-[2.5px] text-[10.5px] font-medium",
                  isBoot && "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.06]",
                  (showingVerifyError || showingHealReturn) &&
                    "bg-rose-500/12 text-rose-600 dark:text-rose-400",
                  isComplete &&
                    "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                )}
              >
                {isComplete ? (
                  <Check className="size-3" strokeWidth={2.4} />
                ) : (
                  <MiniSpinner />
                )}
                <span>
                  {isBoot
                    ? "Mapping loop..."
                    : isComplete
                      ? "Verified · Shipped"
                      : showingVerifyError
                        ? "Assertion failed · looping"
                        : showingHealReturn
                          ? "Self-healing retry 2×"
                          : activeSpec.activeTitle}
                </span>
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Clean Gliding Mode Switch */}
          <div className="relative flex items-center rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
            {(
              [
                { id: "heal", label: "Self-heal loop" },
                { id: "direct", label: "Direct pass" },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleModeSwitch(opt.id)}
                  className={cn(
                    "relative h-5.5 cursor-pointer rounded-[5px] px-2 text-[10px] font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-loopmode`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#222228]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-COLUMN SYNCHRONIZED LOOP CIRCUIT (LEFT) + LIVE STREAMING TOOL INSPECTOR (RIGHT) */}
        <div className="grid grid-cols-1 gap-4 @min-[768px]:grid-cols-[266px_1fr]">
          {/* LEFT: VERTICAL STATE SPINE WITH CURVED SELF-HEAL RETURN ARC */}
          <div className="relative pl-[34px]" style={{ minHeight: STATES.length * ROW_H }}>
            {/* Precision SVG Circuit Spine + Left Return Loop Arc (Verify -> Patch) */}
            <svg
              aria-hidden="true"
              width={34}
              height={STATES.length * ROW_H}
              viewBox={`0 0 34 ${STATES.length * ROW_H}`}
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              fill="none"
            >
              {/* Quiet Vertical Spine */}
              <line
                x1="24"
                y1={rowCenter(0)}
                x2="24"
                y2={rowCenter(STATES.length - 1)}
                className="stroke-black/[0.1] dark:stroke-white/[0.1]"
                strokeWidth="1.25"
              />

              {/* Curved Left Self-Heal Return Arc: Verify (idx 3) -> Patch (idx 2) */}
              <motion.path
                d={`M 24 ${rowCenter(3)} C 4 ${rowCenter(3)}, 4 ${rowCenter(2)}, 22 ${rowCenter(2)}`}
                stroke={showHealLoopPath ? "#e11d48" : "currentColor"}
                strokeOpacity={showHealLoopPath ? 0.8 : 0.14}
                strokeWidth={showHealLoopPath ? 1.4 : 1.15}
                strokeDasharray={showHealLoopPath ? undefined : "3 3"}
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: showHealLoopPath ? 1 : 1 }}
                className={!showHealLoopPath ? "text-foreground" : undefined}
              />

              {/* Curvature-Aware Razor Tapered Rose Comet Along Return Arc During Self-Heal */}
              {showingHealReturn && (
                <CurvatureBeam
                  d={`M 24 ${rowCenter(3)} C 4 ${rowCenter(3)}, 4 ${rowCenter(2)}, 22 ${rowCenter(2)}`}
                  color="#f43f5e"
                  duration={0.95}
                  repeatDelay={0.25}
                  emphasized
                  curveSlowdown={20}
                  tailLength={34}
                />
              )}

              {/* Spine Node Dots */}
              {STATES.map((st, idx) => {
                const reached = visits[st.id] > 0;
                const isCurrent = !isBoot && activeNodeId === st.id;
                const dotCol =
                  showingVerifyError && st.id === "verify"
                    ? "#e11d48"
                    : showingHealReturn && st.id === "patch"
                      ? "#e11d48"
                      : st.color;

                return (
                  <g key={st.id}>
                    {isCurrent && !isComplete && (
                      <motion.circle
                        cx="24"
                        cy={rowCenter(idx)}
                        r="4"
                        stroke={dotCol}
                        strokeWidth="1.2"
                        initial={{ r: 3.5, opacity: 0.75 }}
                        animate={{ r: 9.5, opacity: 0 }}
                        transition={{ duration: 1.15, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <circle
                      cx="24"
                      cy={rowCenter(idx)}
                      r={isCurrent ? 3.8 : 2.9}
                      fill={reached || isCurrent ? dotCol : "currentColor"}
                      fillOpacity={reached || isCurrent ? 1 : 0.2}
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="text-background dark:text-[#0b0b0d]"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Tiny Return Loop Counter Badge ON the Curved Arc */}
            <span
              style={{ left: 9, top: (rowCenter(2) + rowCenter(3)) / 2 }}
              className={cn(
                "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-white px-1 py-[0.5px] text-[8.5px] font-semibold tabular-nums transition-colors dark:border-transparent dark:bg-[#1e1e24]",
                showHealLoopPath
                  ? "border-rose-500/35 text-rose-600 dark:text-rose-400"
                  : "border-black/[0.08] text-muted-foreground/50"
              )}
            >
              {loopCount}×
            </span>

            {/* 5 Vertical State Nodes */}
            <div className="flex flex-col">
              {STATES.map((st, idx) => {
                const vCount = visits[st.id];
                const isReached = vCount > 0;
                const isCurrent = !isBoot && activeNodeId === st.id;
                const isNodeErr = showingVerifyError && st.id === "verify";
                const isNodeHeal = showingHealReturn && st.id === "patch";

                if (isBoot) {
                  return (
                    <div
                      key={`sk-${st.id}`}
                      style={{ height: ROW_H }}
                      className="flex items-center px-2"
                    >
                      <div className="relative h-9 w-full overflow-hidden rounded-[10px] bg-black/[0.045] dark:bg-white/[0.05]">
                        <motion.span
                          aria-hidden="true"
                          animate={{ x: ["-100%", "220%"] }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            delay: idx * 0.08,
                            ease: "easeInOut",
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/[0.1]"
                        />
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={st.id}
                    ref={st.id === "verify" ? verifyRowRef : undefined}
                    type="button"
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("tick");
                      setSelectedId((prev) => (prev === st.id ? null : st.id));
                    }}
                    style={{ height: ROW_H }}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] px-2.5 text-left transition-opacity duration-200 outline-none",
                      !isReached && !isCurrent && "opacity-48 hover:opacity-80"
                    )}
                  >
                    {/* Smooth Gliding Shared-Element Active Card */}
                    {isCurrent && (
                      <motion.span
                        layoutId={`${uid}-active-row`}
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="pointer-events-none absolute inset-y-[3px] inset-x-0 rounded-[11px] border border-black/[0.08] bg-white shadow-[0_6px_18px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#19191f] dark:shadow-none"
                      />
                    )}

                    <div className="relative z-10 flex min-w-0 items-center gap-2">
                      <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-black/[0.04] dark:bg-white/[0.06]">
                        <StateGlyph
                          id={st.id}
                          color={st.color}
                          isError={isNodeErr}
                          isHealing={isNodeHeal}
                        />
                      </span>
                      <div className="min-w-0">
                        <ShimmerHeadline
                          text={st.title}
                          active={isCurrent && !isComplete && !selectedId}
                        />
                        <span className="block truncate text-[10px] text-muted-foreground/80">
                          {isNodeErr
                            ? "1 spec failed · auth.spec.ts"
                            : isNodeHeal
                              ? "Re-patching flaky mock"
                              : st.subtitle}
                        </span>
                      </div>
                    </div>

                    <span className="relative z-10 shrink-0 text-[10px] font-medium text-muted-foreground/75 tabular-nums">
                      {vCount > 1 ? (
                        <span className="rounded-[4px] bg-rose-500/10 px-1 py-[0.5px] text-rose-600 dark:text-rose-400">
                          {vCount}×
                        </span>
                      ) : isReached && !isCurrent ? (
                        <Check className="size-3 text-emerald-500" strokeWidth={2.3} />
                      ) : isCurrent && !isComplete ? (
                        <MiniSpinner className="text-foreground/70" />
                      ) : (
                        st.duration
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: DETAILED LIVE MORPHING TOOL & TRACE INSPECTOR CARD */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-visible rounded-[14px] border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_12px_30px_-16px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-[#141416] dark:shadow-none">
            {/* Microscopic 52-Mote Rose Mist Evaporation When Self-Heal Dissolves the Failure */}
            {showingHealReturn && (
              <span
                key={`heal-mist-${evapKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-40 overflow-visible"
              >
                {HEAL_MOTES.map((m, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0.92, x: 0, y: 0, scale: 1 }}
                    animate={{ opacity: 0, x: m.dx, y: m.dy, scale: 0.12 }}
                    transition={{
                      duration: m.duration,
                      delay: m.delay,
                      ease: SILK_EASE,
                    }}
                    style={{
                      left: `${m.leftPct}%`,
                      top: `${m.topPct}%`,
                      width: m.size,
                      height: m.size,
                      backgroundColor: "#f43f5e",
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </span>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {isBoot ? (
                <motion.div
                  key="ins-skel"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-32 rounded-[5px] bg-black/[0.06] dark:bg-white/[0.07]" />
                    <div className="h-4 w-16 rounded-[5px] bg-black/[0.045] dark:bg-white/[0.05]" />
                  </div>
                  {[0, 1, 2].map((r) => (
                    <div
                      key={r}
                      className="relative h-8 w-full overflow-hidden rounded-[8px] bg-black/[0.04] dark:bg-white/[0.045]"
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ["-100%", "220%"] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: r * 0.1,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/[0.1]"
                      />
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key={`ins-${activeSpec.id}-${showingVerifyError ? "err" : showingHealReturn ? "heal" : visits[activeSpec.id]}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.24, ease: SILK_EASE }}
                  className="flex h-full flex-col justify-between gap-3"
                >
                  <div>
                    {/* Inspector Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-black/[0.045] dark:bg-white/[0.07]">
                          <StateGlyph
                            id={activeSpec.id}
                            color={activeSpec.color}
                            isError={showingVerifyError}
                            isHealing={showingHealReturn}
                          />
                        </span>
                        <ShimmerHeadline
                          text={
                            showingVerifyError
                              ? "AssertionError in auth.spec.ts"
                              : showingHealReturn
                                ? "Self-Healing Flaky Clock Mock"
                                : activeSpec.title
                          }
                          active={!isComplete && !selectedId}
                        />
                      </div>
                      <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1.5px] text-[10px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                        {activeSpec.model}
                      </span>
                    </div>

                    {/* Live Failure Diagnostic Banner (Appears on Verify Pass 1, Dissolves on Self-Heal) */}
                    {showingVerifyError && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, x: [0, -3, 3, -1.5, 1.5, 0], scale: 1 }}
                        transition={{ duration: 0.34 }}
                        className="mt-3 rounded-[9px] bg-rose-500/[0.09] px-3 py-2 text-[11px] text-rose-700 dark:bg-rose-500/[0.14] dark:text-rose-300"
                      >
                        <span className="font-medium">Expected expiry delta &lt; 50ms, got 142ms</span>
                        <span className="mt-0.5 block opacity-80">
                          <StreamWords
                            text="Routing back to Apply Tool Edits via Self-Heal loop (1×)..."
                            animate={interactive}
                            wordDelay={0.042}
                            showCursor
                          />
                        </span>
                      </motion.div>
                    )}

                    {/* Detailed Progressive Sub-Operations */}
                    <div className="mt-3 space-y-1.5">
                      {displayedSubSteps.map((sub, sIdx) => {
                        const isLastAndRunning =
                          !isComplete && !selectedId && sIdx === displayedSubSteps.length - 1;
                        return (
                          <motion.div
                            key={sub.label}
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.24,
                              delay: sIdx * 0.09,
                              ease: SILK_EASE,
                            }}
                            className="flex items-center justify-between gap-2 rounded-[8px] bg-black/[0.025] px-2.5 py-1.5 text-[11.5px] dark:bg-white/[0.035]"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {isLastAndRunning ? (
                                <MiniSpinner
                                  className="text-foreground/75"
                                />
                              ) : (
                                <Check
                                  className="size-3 shrink-0 text-emerald-500"
                                  strokeWidth={2.3}
                                />
                              )}
                              <span className="truncate text-foreground/85">
                                <StreamWords
                                  key={`sub-${activeSpec.id}-${sub.label}`}
                                  text={sub.label}
                                  animate={interactive}
                                  wordDelay={0.036}
                                  startDelay={sIdx * 0.14}
                                  showCursor={isLastAndRunning}
                                />
                              </span>
                            </span>
                            <span className="shrink-0 text-[10px] text-muted-foreground/75 tabular-nums">
                              <MorphText text={sub.meta} />
                            </span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom File Chips & Telemetry Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] pt-2.5 dark:border-white/[0.055]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeSpec.files.map((f) => (
                        <span
                          key={f}
                          className="inline-flex items-center gap-1 rounded-[5px] bg-black/[0.045] px-1.5 py-[2px] text-[10px] text-muted-foreground dark:bg-white/[0.06]"
                        >
                          <FileCode2 className="size-2.5 opacity-65" />
                          <span>{f}</span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-[10.5px] text-muted-foreground tabular-nums">
                      {activeSpec.diff && (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <span className="text-emerald-600 dark:text-emerald-400">
                            +{activeSpec.diff.added}
                          </span>
                          <span className="text-rose-600 dark:text-rose-400">
                            −{activeSpec.diff.removed}
                          </span>
                        </span>
                      )}
                      <MorphText text={activeSpec.tokens} />
                      <span className="opacity-35">·</span>
                      <MorphText text={activeSpec.duration} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
