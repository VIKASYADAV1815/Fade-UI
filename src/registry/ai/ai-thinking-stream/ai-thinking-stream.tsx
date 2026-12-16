"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Globe,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playStepDismiss,
  playThinkingDone,
  playThinkingTick,
} from "./audio";

export type ThinkingDepth = "quick" | "balanced" | "deep";

export interface ReasoningStep {
  id: string;
  title: string;
  runningLabel: string;
  summary: string;
  durationMs: number;
  icon: "file" | "web" | "layout" | "tune";
  detail: string;
  tags: string[];
  meta: string;
}

export interface AiThinkingStreamProps {
  accent?: string;
  defaultDepth?: ThinkingDepth;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.8,
};

const DITHER_3X3 = [0, 0.14, 0.28, 0.42, 0.1, 0.56, 0.24, 0.48, 0.34];

function PixelDitherPulse({
  color,
  size = 10,
}: {
  color: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid shrink-0 grid-cols-3 gap-[1.2px]"
    >
      {DITHER_3X3.map((delay, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.16, 0.96, 0.16] }}
          transition={{
            duration: 1.0,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ backgroundColor: color }}
          className="rounded-[0.6px]"
        />
      ))}
    </span>
  );
}

function CalibratedShimmer({
  text,
  isDark,
  className = "text-[12.5px]",
}: {
  text: string;
  isDark: boolean;
  className?: string;
}) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.65, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #6b7280 28%, #f8fafc 50%, #6b7280 72%)"
          : "linear-gradient(100deg, #94a3b8 28%, #0f172a 50%, #94a3b8 72%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className={`font-medium tracking-[-0.012em] ${className}`}
    >
      {text}
    </motion.span>
  );
}

function StepGlyph({
  kind,
  className = "size-3",
}: {
  kind: ReasoningStep["icon"];
  className?: string;
}) {
  if (kind === "web") return <Globe className={className} strokeWidth={1.85} />;
  if (kind === "layout") return <Layers className={className} strokeWidth={1.85} />;
  if (kind === "tune") return <SlidersHorizontal className={className} strokeWidth={1.85} />;
  return <FileText className={className} strokeWidth={1.85} />;
}

const DEPTH_META: Record<
  ThinkingDepth,
  {
    label: string;
    tintLight: string;
    tintDark: string;
    steps: ReasoningStep[];
    conclusion: string;
  }
> = {
  quick: {
    label: "Quick",
    tintLight: "#475569",
    tintDark: "#cbd5e1",
    steps: [
      {
        id: "q-1",
        title: "Read Editorial-Brief.pdf",
        runningLabel: "Reading Editorial-Brief.pdf...",
        summary: "Extracted 2 primary actions and reading rhythm targets",
        durationMs: 420,
        icon: "file",
        meta: "1,420 tok",
        tags: ["Editorial-Brief.pdf", "3 sections"],
        detail:
          "Isolated the headline hierarchy, mobile spacing cap, and two core actions without pulling unrelated appendices.",
      },
      {
        id: "q-2",
        title: "Drafted concise recommendation",
        runningLabel: "Drafting concise recommendation...",
        summary: "Trimmed secondary chrome into a quiet collapsible strip",
        durationMs: 460,
        icon: "tune",
        meta: "240ms",
        tags: ["Concise", "Ready"],
        detail:
          "Kept the first fold clean by placing supporting metadata inside a single recessed disclosure bar.",
      },
    ],
    conclusion:
      "Lead with the primary preview above the fold and tuck secondary controls into a single quiet rail.",
  },
  balanced: {
    label: "Balanced",
    tintLight: "#2563eb",
    tintDark: "#60a5fa",
    steps: [
      {
        id: "b-1",
        title: "Parsed Editorial-Brief.pdf context",
        runningLabel: "Parsing Editorial-Brief.pdf...",
        summary: "Indexed 3 layout goals & typographic constraints",
        durationMs: 480,
        icon: "file",
        meta: "1,420 tok",
        tags: ["Editorial-Brief.pdf", "Inter 400–600"],
        detail:
          "Identified three priorities: fast visual scan, frameless analytical prose, and tactile hover previews with zero jitter.",
      },
      {
        id: "b-2",
        title: "Cross-checked Wikipedia & GitHub references",
        runningLabel: "Checking Wikipedia & GitHub...",
        summary: "Matched direct-manipulation spring damping benchmarks",
        durationMs: 560,
        icon: "web",
        meta: "3 sources",
        tags: ["Wikipedia", "GitHub · Motion"],
        detail:
          "Verified critically damped spring ratios (stiffness 320–360, damping 28–30) so floating overlays settle cleanly without overshoot.",
      },
      {
        id: "b-3",
        title: "Audited Light & Dark elevation contrast",
        runningLabel: "Auditing Light & Dark contrast...",
        summary: "Validated 3-tone matte dark stack & hairline legibility",
        durationMs: 520,
        icon: "layout",
        meta: "AA+ pass",
        tags: ["#0e0e12 → #18181f", "WCAG AA"],
        detail:
          "Confirmed borderless 3-tone dark surfaces preserve clear step hierarchy while Light Mode relies on crisp subtle elevation.",
      },
      {
        id: "b-4",
        title: "Synthesized structured answer",
        runningLabel: "Synthesizing final answer...",
        summary: "Ordered recommendations by visual impact & provenance",
        durationMs: 460,
        icon: "tune",
        meta: "190ms",
        tags: ["4 checks green"],
        detail:
          "Ranked layout refinements by reader impact and linked each claim directly back to its verified source excerpt.",
      },
    ],
    conclusion:
      "Use critically damped springs for interactive overlays and keep analytical copy frameless so hierarchy carries the layout.",
  },
  deep: {
    label: "Deep",
    tintLight: "#d97706",
    tintDark: "#fbbf24",
    steps: [
      {
        id: "d-1",
        title: "Decomposed spatial layout constraints",
        runningLabel: "Decomposing layout constraints...",
        summary: "Mapped safe popover bounds from 390px mobile to 1440px",
        durationMs: 500,
        icon: "layout",
        meta: "390–1440px",
        tags: ["Auto-flip", "Zero clip"],
        detail:
          "Computed viewport-relative flip thresholds so inspection cards automatically open downward near the top edge.",
      },
      {
        id: "d-2",
        title: "Evaluated velocity-preserving spring curves",
        runningLabel: "Evaluating spring physics...",
        summary: "Compared interruptible 120Hz springs vs fixed easing",
        durationMs: 580,
        icon: "tune",
        meta: "120Hz",
        tags: ["Mass 0.8", "Damping 29"],
        detail:
          "Verified pointer velocity handover on rapid hover transitions so stacked sheets never snap back abruptly.",
      },
      {
        id: "d-3",
        title: "Verified citations across 4 external sources",
        runningLabel: "Verifying external citations...",
        summary: "Matched exact verbatim quotes & timestamps",
        durationMs: 620,
        icon: "web",
        meta: "4 sources",
        tags: ["Wikipedia", "YouTube", "GitHub"],
        detail:
          "Checked verbatim quote alignment against Wikipedia, YouTube design talks, GitHub release notes, and MIT Press.",
      },
      {
        id: "d-4",
        title: "Checked reduced-motion & keyboard focus flow",
        runningLabel: "Checking accessibility paths...",
        summary: "Audited Escape dismiss, Tab order & calm rest state",
        durationMs: 520,
        icon: "file",
        meta: "WCAG AA",
        tags: ["Keyboard nav", "Reduced motion"],
        detail:
          "Ensured keyboard Escape cleanly closes active overlays and non-essential motion pauses under prefers-reduced-motion.",
      },
      {
        id: "d-5",
        title: "Assembled final verified synthesis",
        runningLabel: "Assembling verified synthesis...",
        summary: "Consolidated all five audits into one clear takeaway",
        durationMs: 480,
        icon: "tune",
        meta: "Done",
        tags: ["5/5 verified"],
        detail:
          "Distilled all five technical audits into a concise, immediately actionable engineering recommendation.",
      },
    ],
    conclusion:
      "Prioritize interruptible physics, auto-flipping viewport bounds, and borderless matte contrast so dense AI surfaces stay calm at every breakpoint.",
  },
};

export default function AiThinkingStream({
  defaultDepth = "balanced",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  className = "",
}: AiThinkingStreamProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const stepNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());

  const [isDark, setIsDark] = useState(false);
  const [depth, setDepth] = useState<ThinkingDepth>(defaultDepth);
  const [auraStamp, setAuraStamp] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [openStepId, setOpenStepId] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const spec = DEPTH_META[depth];
  const activeSteps = useMemo(
    () => spec.steps.filter((s) => !dismissedIds.includes(s.id)),
    [spec.steps, dismissedIds]
  );

  const [completedCount, setCompletedCount] = useState<number>(
    compact ? spec.steps.length : 0
  );
  const [elapsedSec, setElapsedSec] = useState<number>(
    compact
      ? Number(
          (
            spec.steps.reduce((acc, s) => acc + s.durationMs, 0) / 1000
          ).toFixed(1)
        )
      : 0
  );

  const isRunning = !compact && completedCount < activeSteps.length;
  const activeColor = isDark ? spec.tintDark : spec.tintLight;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  // Detect nearest `.dark` ancestor
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      const dark =
        Boolean(el.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  const startRun = useCallback(
    (targetDepth: ThinkingDepth, fireDither: boolean) => {
      clearTimers();
      setDismissedIds([]);
      setOpenStepId(null);
      setCompletedCount(0);
      setElapsedSec(0);
      setExpanded(true);
      if (fireDither) setAuraStamp((n) => n + 1);

      const list = DEPTH_META[targetDepth].steps;
      let accMs = 0;

      list.forEach((step, idx) => {
        accMs += step.durationMs;
        const isLast = idx === list.length - 1;
        const t = window.setTimeout(() => {
          setCompletedCount(idx + 1);
          if (isLast && soundEnabled && fireDither) {
            playThinkingDone();
          }
        }, accMs);
        timersRef.current.push(t);
      });
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    if (compact) return;
    startRun(defaultDepth, false);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  useEffect(() => {
    if (!isRunning) return;
    const start = performance.now() - elapsedSec * 1000;
    let raf = 0;
    const tick = (now: number) => {
      setElapsedSec(Math.max(0, (now - start) / 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isRunning, elapsedSec]);

  const handleDepthChange = (next: ThinkingDepth) => {
    if (next === depth) return;
    if (soundEnabled)
      playThinkingTick(next === "deep" ? 680 : next === "quick" ? 840 : 760);
    setDepth(next);
    startRun(next, true);
  };

  const handleReplay = () => {
    if (soundEnabled) playThinkingTick(790);
    startRun(depth, true);
  };

  const handleDismissStep = (step: ReasoningStep) => {
    if (soundEnabled) playStepDismiss();
    const node = stepNodesRef.current.get(step.id);
    if (fadeEnabled && node) {
      triggerPixelDispersion({
        element: node,
        label: step.title,
        subtitle: step.meta,
        direction: "up-right",
        durationScale: 0.74,
        intensity: "subtle",
      });
    }
    if (openStepId === step.id) setOpenStepId(null);
    setDismissedIds((prev) => [...prev, step.id]);
  };

  const visibleSteps = compact
    ? activeSteps.slice(0, 3)
    : activeSteps.slice(0, Math.min(activeSteps.length, completedCount + 1));

  return (
    /* Top-pinned steady stage wrapper (`justify-start min-h-[368px]`) so card NEVER shifts upward — extends strictly downward! */
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col justify-start select-none ${
        compact ? "" : "min-h-[368px]"
      } ${className}`}
    >
      {/* Minimal 2-Layer Soft-Dock Reasoning Container */}
      <div
        className={`relative rounded-[18px] p-[4px] ${
          isDark
            ? "bg-[#0e0e12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]"
            : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_10px_26px_-14px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.06]"
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-[14px] ${
            isDark
              ? "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]"
              : "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025)] ring-1 ring-black/[0.045]"
          }`}
        >
          {/* 1.1px HiDPI Bayer 4x4 Micro-Pixel Dither Aura on Depth Switch / Replay */}
          <DitherTopAura
            stamp={auraStamp}
            accentColor={activeColor}
            roundedClassName="rounded-t-[14px]"
          />

          {/* Top-Anchored Header Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => {
                if (compact) return;
                if (soundEnabled) playThinkingTick(720);
                setExpanded((v) => !v);
              }}
              className="inline-flex min-w-0 cursor-pointer items-center gap-2 text-left"
            >
              {isRunning ? (
                <PixelDitherPulse color={activeColor} size={10} />
              ) : (
                <span
                  className="grid size-[16px] shrink-0 place-items-center rounded-full"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(52, 211, 153, 0.16)"
                      : "rgba(16, 185, 129, 0.12)",
                    color: isDark ? "#34d399" : "#059669",
                  }}
                >
                  <Check className="size-2.5" strokeWidth={2.5} />
                </span>
              )}

              {isRunning ? (
                <CalibratedShimmer
                  text={`Thinking · ${elapsedSec.toFixed(1)}s`}
                  isDark={isDark}
                />
              ) : (
                <span
                  className={`text-[12.5px] font-medium tracking-[-0.012em] ${
                    isDark ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  Thought for{" "}
                  <span className="tabular-nums">{elapsedSec.toFixed(1)}s</span>
                  <span
                    className={`ml-1.5 text-[11.5px] font-normal tabular-nums ${
                      isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    · {activeSteps.length}{" "}
                    {activeSteps.length === 1 ? "step" : "steps"}
                  </span>
                </span>
              )}

              {!compact && (
                <ChevronDown
                  className={`size-3.5 shrink-0 opacity-45 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.9}
                />
              )}
            </button>

            {/* Right Controls: Depth Switcher + Replay */}
            {!compact && (
              <div className="flex items-center gap-1.5">
                <LayoutGroup id={`${uid}-thinking-depth`}>
                  <div
                    className={`inline-flex items-center gap-0.5 rounded-[7px] p-[2px] ${
                      isDark ? "bg-white/[0.045]" : "bg-black/[0.045]"
                    }`}
                  >
                    {(["quick", "balanced", "deep"] as const).map((key) => {
                      const active = depth === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleDepthChange(key)}
                          className={`relative cursor-pointer rounded-[5.5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                            active
                              ? isDark
                                ? "text-white"
                                : "text-neutral-900"
                              : isDark
                                ? "text-neutral-400 hover:text-neutral-200"
                                : "text-neutral-500 hover:text-neutral-800"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${uid}-depth-thumb`}
                              transition={SPRING_GLIDE}
                              className={`pointer-events-none absolute inset-0 rounded-[5.5px] ${
                                isDark
                                  ? "bg-[#252530]"
                                  : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                              }`}
                            />
                          )}
                          <span className="relative z-10">
                            {DEPTH_META[key].label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>

                <button
                  type="button"
                  aria-label="Replay reasoning"
                  onClick={handleReplay}
                  className={`grid size-6 cursor-pointer place-items-center rounded-[7px] transition-colors ${
                    isDark
                      ? "text-neutral-400 hover:bg-[#24242f] hover:text-neutral-100"
                      : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                  }`}
                >
                  <RotateCcw className="size-3" strokeWidth={1.85} />
                </button>
              </div>
            )}
          </div>

          {/* Expandable Architectural Reasoning Branch Tree (Extends Purely Downward) */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: SILK_EASE }}
                className="relative z-10 overflow-hidden"
              >
                <div className="px-3.5 pb-3 pt-0.5">
                  <div className="relative space-y-0.5">
                    <AnimatePresence initial={false}>
                      {visibleSteps.map((step, idx) => {
                        const isDone = compact || idx < completedCount;
                        const isCurrent = !isDone && idx === completedCount;
                        const isLastVisible = idx === visibleSteps.length - 1;
                        const isDetailOpen = openStepId === step.id;

                        return (
                          <motion.div
                            key={step.id}
                            ref={(el) => {
                              if (el) stepNodesRef.current.set(step.id, el);
                              else stepNodesRef.current.delete(step.id);
                            }}
                            initial={{ opacity: 0, y: -4, filter: "blur(2.5px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.24, ease: SILK_EASE }}
                            className="group/step relative pl-[26px]"
                          >
                            {/* Precision Architectural SVG Tree Branch & Curved Elbow */}
                            <svg
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 h-full w-[26px] overflow-visible"
                              fill="none"
                            >
                              {/* Upper trunk segment */}
                              <line
                                x1="9"
                                y1={idx === 0 ? "0" : "0"}
                                x2="9"
                                y2="16"
                                stroke={
                                  isDark
                                    ? "rgba(255,255,255,0.11)"
                                    : "rgba(15,23,42,0.12)"
                                }
                                strokeWidth="1.2"
                              />
                              {/* Lower continuation trunk for non-last items */}
                              {!isLastVisible && (
                                <line
                                  x1="9"
                                  y1="16"
                                  x2="9"
                                  y2="100%"
                                  stroke={
                                    isDark
                                      ? "rgba(255,255,255,0.11)"
                                      : "rgba(15,23,42,0.12)"
                                  }
                                  strokeWidth="1.2"
                                />
                              )}
                              {/* Smooth curved elbow branch into node */}
                              <path
                                d="M 9 10 Q 9 17 16 17 L 23 17"
                                stroke={
                                  isCurrent
                                    ? activeColor
                                    : isDark
                                      ? "rgba(255,255,255,0.13)"
                                      : "rgba(15,23,42,0.14)"
                                }
                                strokeWidth="1.2"
                                strokeLinecap="round"
                              />
                              {/* Node junction dot on trunk */}
                              <circle
                                cx="9"
                                cy="14"
                                r={isCurrent ? "2.8" : "2.1"}
                                fill={
                                  isCurrent
                                    ? activeColor
                                    : isDark
                                      ? "#3f3f4e"
                                      : "#cbd5e1"
                                }
                              />
                            </svg>

                            {/* Step Interactive Row */}
                            <div
                              role={isDone && !compact ? "button" : undefined}
                              tabIndex={isDone && !compact ? 0 : undefined}
                              onClick={() => {
                                if (!isDone || compact) return;
                                if (soundEnabled) playThinkingTick(780);
                                setOpenStepId((cur) =>
                                  cur === step.id ? null : step.id
                                );
                              }}
                              onKeyDown={(e) => {
                                if (
                                  isDone &&
                                  !compact &&
                                  (e.key === "Enter" || e.key === " ")
                                ) {
                                  e.preventDefault();
                                  setOpenStepId((cur) =>
                                    cur === step.id ? null : step.id
                                  );
                                }
                              }}
                              className={`flex items-start justify-between gap-2 rounded-[9px] px-2.5 py-1.5 transition-colors ${
                                isDone && !compact
                                  ? isDetailOpen
                                    ? isDark
                                      ? "cursor-pointer bg-[#1e1e28]"
                                      : "cursor-pointer bg-[#f5f6f9]"
                                    : isDark
                                      ? "cursor-pointer hover:bg-[#1d1d26]"
                                      : "cursor-pointer hover:bg-black/[0.028]"
                                  : ""
                              }`}
                            >
                              <div className="flex min-w-0 flex-1 items-start gap-2">
                                {/* Crisp Step Icon Badge */}
                                <span
                                  className={`mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-[5.5px] ${
                                    isCurrent
                                      ? isDark
                                        ? "bg-[#23232e]"
                                        : "bg-black/[0.045]"
                                      : isDark
                                        ? "bg-[#21212b] text-neutral-300"
                                        : "bg-black/[0.045] text-neutral-600"
                                  }`}
                                >
                                  {isCurrent ? (
                                    <PixelDitherPulse color={activeColor} size={8} />
                                  ) : (
                                    <StepGlyph kind={step.icon} className="size-2.5" />
                                  )}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    {isCurrent ? (
                                      <CalibratedShimmer
                                        text={step.runningLabel}
                                        isDark={isDark}
                                        className="truncate text-[12px]"
                                      />
                                    ) : (
                                      <span
                                        className={`truncate text-[12px] font-medium tracking-[-0.01em] ${
                                          isDark
                                            ? "text-neutral-200"
                                            : "text-neutral-800"
                                        }`}
                                      >
                                        {step.title}
                                      </span>
                                    )}
                                    {isDone && !compact && (
                                      <ChevronRight
                                        className={`size-3 shrink-0 opacity-40 transition-transform duration-150 ${
                                          isDetailOpen ? "rotate-90 opacity-75" : ""
                                        }`}
                                        strokeWidth={2}
                                      />
                                    )}
                                  </div>

                                  {!compact && (
                                    <p
                                      className={`mt-0.5 truncate text-[11px] leading-snug ${
                                        isDark
                                          ? "text-neutral-400"
                                          : "text-neutral-500"
                                      }`}
                                    >
                                      {step.summary}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5 pt-[2px]">
                                <span
                                  className={`rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium tabular-nums ${
                                    isDark
                                      ? "bg-white/[0.045] text-neutral-400"
                                      : "bg-black/[0.04] text-neutral-500"
                                  }`}
                                >
                                  {isCurrent ? "..." : step.meta}
                                </span>
                                {isDone && !compact && (
                                  <button
                                    type="button"
                                    aria-label={`Dismiss ${step.title}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDismissStep(step);
                                    }}
                                    className={`grid size-4 cursor-pointer place-items-center rounded-[4px] opacity-0 transition-opacity group-hover/step:opacity-100 ${
                                      isDark
                                        ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                                        : "text-neutral-400 hover:bg-black/[0.06] hover:text-neutral-800"
                                    }`}
                                  >
                                    <X className="size-2.5" strokeWidth={2.1} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Expanded Nested Sub-Branch Detail Drawer */}
                            <AnimatePresence initial={false}>
                              {isDetailOpen && !compact && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.22, ease: SILK_EASE }}
                                  className="overflow-hidden"
                                >
                                  <div
                                    className={`relative ml-3 mb-1.5 mt-1 rounded-[8px] px-2.5 py-2 ${
                                      isDark
                                        ? "bg-[#131319] text-neutral-300"
                                        : "bg-[#f6f7f9] text-neutral-600"
                                    }`}
                                  >
                                    <p className="text-[11px] leading-[1.52]">
                                      {step.detail}
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                      {step.tags.map((tag) => (
                                        <span
                                          key={tag}
                                          className={`rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium ${
                                            isDark
                                              ? "bg-white/[0.06] text-neutral-400"
                                              : "bg-black/[0.05] text-neutral-500"
                                          }`}
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                      <span className="ml-auto text-[9.5px] opacity-55 tabular-nums">
                                        {step.durationMs}ms
                                      </span>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Frameless Conclusion Line appearing smoothly below (never pushes card upward!) */}
      {!compact && (
        <AnimatePresence>
          {!isRunning && activeSteps.length > 0 && (
            <motion.p
              key={`${depth}-conclusion`}
              initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, ease: SILK_EASE }}
              className={`mt-3.5 px-1.5 text-[14px] font-normal leading-[1.64] tracking-[-0.012em] ${
                isDark ? "text-neutral-200" : "text-neutral-800"
              }`}
            >
              {spec.conclusion}
            </motion.p>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
