"use client";


import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GripVertical, RotateCcw, X } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { triggerPixelCoalescence, triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { AgentWaterfallTraceProps, AgentId } from "./types";
import { SILK_EASE, TOTAL_SEC, ROW_H, GRID_W, GRID_H, LANES } from "./constants";
import { MatrixGlyph, SpanToolIcon } from "./icons";
import { formatDuration, secToX, rowY, MorphText, StreamWords, TypingSpanLabel, ParticleMistLayer, buildForwardOrthoPath } from "./parts";

export type { AgentWaterfallTraceProps } from "./types";

export default function AgentWaterfallTrace({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentWaterfallTraceProps) {
  const uid = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const auditorNodeRef = useRef<HTMLDivElement | null>(null);
  const restoringAuditorRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const lastCriticalRef = useRef<"verifier" | "auditor">("verifier");

  // Clean non-overlapping forward timings (every label fits cleanly with ZERO "...")
  // Architect: 0..20, Indexer: 24..44, Builder: 48..70, Verifier: 74..94, Auditor: 48..78 (draggable 58..98), Publisher: max+4..+20
  const [auditorEnd, setAuditorEnd] = useState<number>(78);
  const [auditorBypassed, setAuditorBypassed] = useState(false);
  const [evaporatingAuditor, setEvaporatingAuditor] = useState(false);
  const [dissolveBurst, setDissolveBurst] = useState<{
    lane: AgentId;
    key: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<AgentId | null>(null);
  const [selectedId, setSelectedId] = useState<AgentId | null>(null);

  const [stage, setStage] = useState<number>(interactive ? 0 : 5);
  const [playheadPct, setPlayheadPct] = useState<number>(interactive ? 0 : 96);
  const rafRef = useRef<number | null>(null);

  const primaryAccent = accent && accent !== "#141416" ? accent : "#2563eb";
  const pulseGradId = `${uid}-crit-pulse`;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startBuildSequence = useCallback(
    (silent = false) => {
      clearTimers();
      setAuditorEnd(78);
      setAuditorBypassed(false);
      setEvaporatingAuditor(false);
      setSelectedId(null);
      setDissolveBurst(null);
      lastCriticalRef.current = "verifier";
      setStage(0);
      setPlayheadPct(0);
      if (!silent && soundEnabled) playSound("tap");

      const startSweep = window.setTimeout(() => {
        const t0 = performance.now();
        const totalMs = 5400;
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / totalMs);
          const eased = 1 - Math.pow(1 - p, 1.55);
          setPlayheadPct(eased * (116 / TOTAL_SEC) * 100);
          if (p < 1) {
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            rafRef.current = null;
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      }, 650);
      timersRef.current.push(startSweep);

      const steps = [680, 1780, 2940, 4180, 5380];
      steps.forEach((ms, i) => {
        const t = window.setTimeout(() => {
          const next = i + 1;
          setStage(next);
          if (!silent && soundEnabled) {
            playSound(next === 5 ? "copy" : "tick");
          }
        }, ms);
        timersRef.current.push(t);
      });
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    if (!interactive) return;
    startBuildSequence(true);
    return clearTimers;
  }, [interactive, startBuildSequence, clearTimers]);

  const verifierEnd = 92;
  const effectiveAuditorEnd = auditorBypassed ? 0 : auditorEnd;
  const auditorIsBottleneck = !auditorBypassed && auditorEnd > verifierEnd;
  const publisherStart = Math.max(verifierEnd, effectiveAuditorEnd) + 4;
  const publisherEnd = Math.min(TOTAL_SEC, publisherStart + 20);

  const spans: Record<
    AgentId,
    { start: number; end: number; critical: boolean; unlockStage: number }
  > = {
    architect: { start: 0, end: 21, critical: true, unlockStage: 1 },
    indexer: { start: 25, end: 46, critical: true, unlockStage: 2 },
    builder: {
      start: 50,
      end: 72,
      critical: !auditorIsBottleneck,
      unlockStage: 3,
    },
    verifier: {
      start: 76,
      end: verifierEnd,
      critical: !auditorIsBottleneck,
      unlockStage: 4,
    },
    auditor: {
      start: 50,
      end: auditorEnd,
      critical: auditorIsBottleneck,
      unlockStage: 3,
    },
    publisher: {
      start: publisherStart,
      end: publisherEnd,
      critical: true,
      unlockStage: 5,
    },
  };

  const isReady = stage >= 5;

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !isReady || auditorBypassed) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setSelectedId("auditor");
    if (soundEnabled) playSound("tick");

    const onMove = (ev: PointerEvent) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const ratio = (ev.clientX - rect.left) / rect.width;
      const nextSec = Math.max(66, Math.min(96, Math.round(ratio * TOTAL_SEC)));
      setAuditorEnd(nextSec);

      const nextCrit = nextSec > verifierEnd ? "auditor" : "verifier";
      if (nextCrit !== lastCriticalRef.current) {
        lastCriticalRef.current = nextCrit;
        if (soundEnabled) playSound("morph");
        setDissolveBurst({ lane: "publisher", key: Date.now() });
      }
    };

    const onUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handleBypassAuditor = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!interactive || !isReady || evaporatingAuditor) return;
    if (soundEnabled) playSound("morph");
    if (auditorNodeRef.current) {
      triggerPixelDispersion({
        element: auditorNodeRef.current,
        label: "Auditor",
        subtitle: "Security scan",
        direction: "up-right",
        durationScale: 1.0,
        maxParticles: 860,
      });
    }
    setAuditorBypassed(true);
    setEvaporatingAuditor(false);
    lastCriticalRef.current = "verifier";
  };

  const handleReset = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    if (auditorBypassed) restoringAuditorRef.current = true;
    setAuditorEnd(78);
    setAuditorBypassed(false);
    setEvaporatingAuditor(false);
    setSelectedId(null);
    lastCriticalRef.current = "verifier";
    setDissolveBurst({ lane: "publisher", key: Date.now() });
  };

  useEffect(() => {
    if (auditorBypassed || !restoringAuditorRef.current) return;
    restoringAuditorRef.current = false;
    const raf = window.requestAnimationFrame(() => {
      if (auditorNodeRef.current) {
        triggerPixelCoalescence({
          element: auditorNodeRef.current,
          label: "Auditor",
          intensity: "subtle",
          maxParticles: 480,
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [auditorBypassed]);

  const deps: {
    id: string;
    from: AgentId;
    to: AgentId;
    fromIdx: number;
    toIdx: number;
    critical: boolean;
    unlockStage: number;
  }[] = [
    { id: "d-1", from: "architect", to: "indexer", fromIdx: 0, toIdx: 1, critical: true, unlockStage: 2 },
    { id: "d-2", from: "indexer", to: "builder", fromIdx: 1, toIdx: 2, critical: !auditorIsBottleneck, unlockStage: 3 },
    ...(auditorBypassed
      ? []
      : [
          {
            id: "d-3",
            from: "indexer" as const,
            to: "auditor" as const,
            fromIdx: 1,
            toIdx: 4,
            critical: auditorIsBottleneck,
            unlockStage: 3,
          },
        ]),
    { id: "d-4", from: "builder", to: "verifier", fromIdx: 2, toIdx: 3, critical: !auditorIsBottleneck, unlockStage: 4 },
    { id: "d-5", from: "verifier", to: "publisher", fromIdx: 3, toIdx: 5, critical: !auditorIsBottleneck, unlockStage: 5 },
    ...(auditorBypassed
      ? []
      : [
          {
            id: "d-6",
            from: "auditor" as const,
            to: "publisher" as const,
            fromIdx: 4,
            toIdx: 5,
            critical: auditorIsBottleneck,
            unlockStage: 5,
          },
        ]),
  ];

  const isModified = auditorEnd !== 78 || auditorBypassed;
  const criticalTotalSec = publisherEnd;
  const inspectedLane = selectedId
    ? LANES.find((l) => l.id === selectedId) ?? null
    : null;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[688px] flex-col rounded-[16px] border border-black/[0.08] bg-white font-sans shadow-[0_1px_2px_rgba(15,23,42,0.03),0_14px_34px_-18px_rgba(15,23,42,0.09)] select-none dark:border-transparent dark:bg-[#141416] dark:shadow-none",
        className
      )}
    >
      {/* CLEAN HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[13.5px] font-medium tracking-[-0.018em] text-foreground">
              Release v3.1
            </h3>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={
                  auditorBypassed
                    ? "bypass"
                    : auditorIsBottleneck
                      ? "bottle"
                      : "normal"
                }
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium",
                  auditorBypassed
                    ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                    : auditorIsBottleneck
                      ? "bg-amber-500/12 text-amber-700 dark:text-amber-300"
                      : "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.06]"
                )}
              >
                {auditorBypassed
                  ? "5 active · audit skipped"
                  : auditorIsBottleneck
                    ? "Auditor bottleneck"
                    : "6 agents"}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground tabular-nums">
            Critical path ·{" "}
            <MorphText text={`${auditorBypassed ? 5 : 6} spans`} /> ·{" "}
            <MorphText
              text={formatDuration(criticalTotalSec)}
              className="font-medium text-foreground/85"
            />{" "}
            of 2m 00s
          </p>
        </div>

        <AnimatePresence>
          {isModified && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              onClick={handleReset}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] border border-black/[0.08] bg-white px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-black/[0.16] hover:text-foreground dark:border-transparent dark:bg-[#1d1d23] dark:hover:bg-[#24242c]"
            >
              <RotateCcw className="size-3" strokeWidth={1.9} />
              <span>Reset</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* PRE-RESERVED FIXED-HEIGHT WATERFALL GRID */}
      <div className="no-scrollbar w-full overflow-x-auto">
        <div className="min-w-[630px]">
          {/* Time Axis Header */}
          <div className="flex h-8 items-center border-b border-black/[0.055] text-[10.5px] font-medium text-muted-foreground/75 dark:border-white/[0.055]">
            <div className="w-[154px] shrink-0 px-4 text-[9.5px] tracking-[0.06em] uppercase">
              Agent
            </div>
            <div className="relative flex-1 pr-4">
              <div className="grid grid-cols-4 tabular-nums">
                <span>0s</span>
                <span>30s</span>
                <span>1m</span>
                <span>1m 30s</span>
              </div>
              <span className="absolute right-4 top-0 tabular-nums">2m</span>
            </div>
          </div>

          {/* 6 Swimlanes + Clean Forward Orthogonal Arrows */}
          <div className="relative flex" style={{ height: GRID_H }}>
            {/* LEFT AGENT RAIL */}
            <div className="w-[154px] shrink-0 border-r border-black/[0.055] dark:border-white/[0.055]">
              {LANES.map((lane) => {
                const sp = spans[lane.id];
                const isBypassed = lane.id === "auditor" && auditorBypassed;
                const isAssembling = !isBypassed && stage === sp.unlockStage && !isReady;
                const isSelected = selectedId === lane.id;

                return (
                  <button
                    key={lane.id}
                    type="button"
                    onClick={() => {
                      if (!interactive || !isReady) return;
                      if (soundEnabled) playSound("tick");
                      setSelectedId((prev) => (prev === lane.id ? null : lane.id));
                    }}
                    style={{ height: ROW_H }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 border-b border-black/[0.04] px-4 text-left transition-colors last:border-b-0 dark:border-white/[0.04]",
                      (hoveredId === lane.id || isSelected) &&
                        "bg-black/[0.025] dark:bg-white/[0.03]",
                      isBypassed && "opacity-45"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <MatrixGlyph id={lane.id} color={lane.color} />
                      <span
                        className={cn(
                          "truncate text-[12px] transition-colors",
                          isAssembling || isSelected
                            ? "font-medium text-foreground"
                            : "font-normal text-foreground/85"
                        )}
                      >
                        {lane.name}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-[4px] bg-black/[0.04] px-1 py-[1px] text-[9px] font-medium text-muted-foreground/80 tabular-nums dark:bg-white/[0.06]">
                      {lane.model}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* RIGHT TIMELINE CANVAS */}
            <div ref={trackRef} className="relative flex-1 overflow-visible">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-4 overflow-hidden"
              >
                {[0, 1, 2, 3].map((col) => (
                  <div
                    key={col}
                    className="border-r border-black/[0.04] last:border-r-0 dark:border-white/[0.04]"
                  />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col"
              >
                {LANES.map((lane) => (
                  <div
                    key={`h-${lane.id}`}
                    style={{ height: ROW_H }}
                    className="border-b border-black/[0.04] last:border-b-0 dark:border-white/[0.04]"
                  />
                ))}
              </div>

              {/* CLEAN NON-OVERLAPPING FORWARD ORTHOGONAL DEPENDENCY ARROWS */}
              {stage > 0 && (
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${GRID_W} ${GRID_H}`}
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                  fill="none"
                >
                  <defs>
                    <linearGradient id={pulseGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={primaryAccent} stopOpacity="0.15" />
                      <stop offset="100%" stopColor={primaryAccent} stopOpacity="0.95" />
                    </linearGradient>
                  </defs>

                  {deps.map((dep) => {
                    if (stage < dep.unlockStage) return null;
                    const fromSpan = spans[dep.from];
                    const toSpan = spans[dep.to];
                    const x1 = secToX(fromSpan.end);
                    const y1 = rowY(dep.fromIdx);
                    const x2 = secToX(toSpan.start) - 3;
                    const y2 = rowY(dep.toIdx);
                    const d = buildForwardOrthoPath(x1, y1, x2, y2);
                    const isJustDrawn = stage === dep.unlockStage && !isReady;

                    return (
                      <g key={dep.id}>
                        <motion.path
                          d={d}
                          initial={{ pathLength: 0, opacity: 0.2 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.68, ease: SILK_EASE }}
                          stroke="currentColor"
                          strokeWidth={dep.critical ? 1.3 : 1.05}
                          strokeDasharray={dep.critical ? undefined : "3 3"}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={
                            dep.critical
                              ? "text-foreground/60"
                              : "text-foreground/24"
                          }
                        />

                        {isJustDrawn && (
                          <CurvatureBeam
                            d={d}
                            color={dep.critical ? primaryAccent : "#64748b"}
                            duration={1.05}
                            repeat={0}
                            curveSlowdown={20}
                            tailLength={32}
                          />
                        )}

                        <circle
                          cx={x1}
                          cy={y1}
                          r="2.1"
                          className={cn(
                            "fill-white stroke-[1.25] dark:fill-[#141416]",
                            dep.critical
                              ? "stroke-foreground/65"
                              : "stroke-foreground/28"
                          )}
                        />

                        <polygon
                          points={`${x2 + 2.5},${y2} ${x2 - 2.2},${y2 - 2.5} ${x2 - 2.2},${y2 + 2.5}`}
                          className={
                            dep.critical
                              ? "fill-foreground/60"
                              : "fill-foreground/24"
                          }
                        />
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* PARTICLE-COALESCING SPANS (Zero Random Sub-Bubbles, Zero Truncated Labels) */}
              {LANES.map((lane, idx) => {
                const sp = spans[lane.id];
                const isAuditor = lane.id === "auditor";
                const isPublisher = lane.id === "publisher";
                const leftPct = (sp.start / TOTAL_SEC) * 100;
                const widthPct = ((sp.end - sp.start) / TOTAL_SEC) * 100;

                // Subtle Skeleton Shimmer Before Stage Unlocks
                if (stage < sp.unlockStage) {
                  return (
                    <div
                      key={`sk-${lane.id}`}
                      style={{
                        top: idx * ROW_H + 8,
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        height: ROW_H - 16,
                      }}
                      className={cn(
                        "absolute z-20 overflow-hidden rounded-[7px] transition-opacity duration-300",
                        stage === 0
                          ? "bg-black/[0.055] opacity-100 dark:bg-white/[0.065]"
                          : "bg-black/[0.035] opacity-50 dark:bg-white/[0.04]"
                      )}
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ["-100%", "220%"] }}
                        transition={{
                          duration: 1.25,
                          repeat: Infinity,
                          delay: idx * 0.07,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/[0.12]"
                      />
                    </div>
                  );
                }

                if (isAuditor && auditorBypassed) {
                  return (
                    <div
                      key="auditor-skipped"
                      style={{
                        top: idx * ROW_H + 12,
                        left: `${leftPct}%`,
                      }}
                      className="absolute z-20 text-[10.5px] text-muted-foreground/55"
                    >
                      Dissolved · click Reset to restore
                    </div>
                  );
                }

                const isJustCoalescing = stage === sp.unlockStage && interactive;
                const spanDur = Math.round(sp.end - sp.start);
                const showDissolveMist =
                  dissolveBurst?.lane === lane.id &&
                  ((isAuditor && evaporatingAuditor) || isPublisher);

                return (
                  <motion.div
                    key={lane.id}
                    ref={isAuditor ? auditorNodeRef : undefined}
                    onMouseEnter={() => setHoveredId(lane.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => {
                      if (!interactive || !isReady) return;
                      if (soundEnabled) playSound("tick");
                      setSelectedId((prev) => (prev === lane.id ? null : lane.id));
                    }}
                    initial={false}
                    animate={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                    }}
                    transition={
                      isDragging
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    style={{
                      top: idx * ROW_H + 7,
                      height: ROW_H - 14,
                    }}
                    className="group absolute z-20 cursor-pointer overflow-visible"
                  >
                    {/* PHASE A: Fine Particles Converge Inward to Assemble This Span */}
                    {isJustCoalescing && (
                      <ParticleMistLayer
                        color={lane.moteColor}
                        mode="coalesce"
                        burstKey={sp.unlockStage}
                      />
                    )}

                    {/* PHASE B: Fine Particles Lift Off on Dissolve / Bottleneck Shift */}
                    {showDissolveMist && dissolveBurst && (
                      <ParticleMistLayer
                        color={lane.moteColor}
                        mode="dissolve"
                        burstKey={dissolveBurst.key}
                      />
                    )}

                    {/* Span Card — Flows Smoothly Left-to-Right as Particles Converge */}
                    <motion.div
                      initial={
                        interactive
                          ? { opacity: 0, scaleX: 0.72, filter: "blur(3px)" }
                          : false
                      }
                      animate={
                        isAuditor && evaporatingAuditor
                          ? {
                              opacity: 0,
                              scale: 0.94,
                              y: -5,
                              filter: "blur(5px)",
                            }
                          : {
                              opacity: 1,
                              scale: 1,
                              scaleX: 1,
                              y: 0,
                              filter: "blur(0px)",
                            }
                      }
                      style={{ transformOrigin: "left center" }}
                      transition={{
                        duration: isAuditor && evaporatingAuditor ? 0.45 : 0.68,
                        delay: isJustCoalescing ? 0.22 : 0,
                        ease: SILK_EASE,
                      }}
                      className={cn(
                        "relative flex h-full w-full items-center justify-between gap-1 overflow-hidden rounded-[7px] border px-2 transition-[box-shadow] duration-150",
                        lane.pillClass,
                        isAuditor &&
                          isReady &&
                          "ring-1 ring-amber-500/35 dark:ring-amber-400/30",
                        selectedId === lane.id &&
                          "ring-1 ring-foreground/25 dark:ring-white/25",
                        isDragging && isAuditor && "shadow-md"
                      )}
                    >
                      <span className="relative z-10 flex min-w-0 items-center gap-1.5">
                        <SpanToolIcon id={lane.id} />
                        <TypingSpanLabel
                          text={lane.spanLabel}
                          typing={isJustCoalescing}
                        />
                      </span>

                      {hoveredId === lane.id && !isAuditor && (
                        <span className="relative z-10 shrink-0 text-[9.5px] opacity-75 tabular-nums">
                          {spanDur}s
                        </span>
                      )}

                      {isAuditor && isReady && (
                        <div className="relative z-10 flex h-full shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            title="Dissolve optional audit span"
                            onClick={handleBypassAuditor}
                            className="grid size-4 cursor-pointer place-items-center rounded-[4px] opacity-0 transition-opacity hover:bg-black/10 group-hover:opacity-75 hover:!opacity-100 dark:hover:bg-white/15"
                          >
                            <X className="size-2.5" strokeWidth={2.2} />
                          </button>
                          <div
                            role="slider"
                            aria-label="Drag to resize security scan duration"
                            aria-valuemin={66}
                            aria-valuemax={96}
                            aria-valuenow={auditorEnd}
                            tabIndex={0}
                            onPointerDown={handleResizePointerDown}
                            className="flex h-full cursor-ew-resize items-center pl-0.5 text-current opacity-65 transition-opacity hover:opacity-100"
                          >
                            <GripVertical className="size-3" strokeWidth={2} />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                );
              })}

              {/* CONTINUOUS SWEEPING PLAYHEAD WITH GRADIENT WAKE -> SETTLED END MARKER */}
              {stage > 0 && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    left: `${isReady ? (publisherEnd / TOTAL_SEC) * 100 : playheadPct}%`,
                  }}
                  transition={
                    isDragging || !isReady
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className="pointer-events-none absolute inset-y-0 z-30 w-[1.5px] bg-foreground/65"
                >
                  {!isReady && (
                    <span
                      style={{
                        backgroundImage: `linear-gradient(to left, color-mix(in srgb, ${primaryAccent} 14%, transparent), transparent)`,
                      }}
                      className="absolute inset-y-0 right-0 w-10"
                    />
                  )}
                  <span
                    style={!isReady ? { backgroundColor: primaryAccent } : undefined}
                    className="absolute -left-[2.75px] -top-[2px] size-[7px] rounded-full bg-foreground"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* INTERACTIVE MORPHING TELEMETRY / HINT FOOTER */}
      <div className="flex items-center justify-between gap-2 border-t border-black/[0.055] px-4 py-2 text-[11px] text-muted-foreground dark:border-white/[0.055]">
        <AnimatePresence mode="wait" initial={false}>
          {inspectedLane ? (
            <motion.span
              key={`insp-${inspectedLane.id}-${auditorEnd}`}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-2 truncate"
            >
              <span className="font-medium text-foreground">
                {inspectedLane.name}
              </span>
              <span>· {inspectedLane.spanLabel}</span>
              <span className="opacity-45">·</span>
              <span className="tabular-nums">{inspectedLane.tokens}</span>
              <span className="opacity-45">·</span>
              <StreamWords
                key={`st-${inspectedLane.id}-${spans[inspectedLane.id].critical}`}
                text={
                  spans[inspectedLane.id].critical
                    ? "On critical path"
                    : "Parallel slack"
                }
                animate={interactive}
                className={
                  spans[inspectedLane.id].critical
                    ? "text-foreground/85"
                    : "text-muted-foreground"
                }
              />
            </motion.span>
          ) : auditorBypassed ? (
            <motion.span
              key="bypassed"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18 }}
              className="text-emerald-600 dark:text-emerald-400"
            >
              <StreamWords
                text="Auditor span dissolved — pipeline stays on Verifier critical path"
                animate={interactive}
              />
            </motion.span>
          ) : auditorIsBottleneck ? (
            <motion.span
              key="shifted"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18 }}
              className="text-amber-700 dark:text-amber-300"
            >
              <StreamWords
                text={`Critical path shifted to Auditor (+${auditorEnd - verifierEnd}s downstream)`}
                animate={interactive}
              />
            </motion.span>
          ) : (
            <motion.span
              key="hint"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18 }}
            >
              <StreamWords
                text="Drag sec scan handle or hover × to dissolve & shift critical path"
                animate={interactive}
              />
            </motion.span>
          )}
        </AnimatePresence>

        <span className="shrink-0 text-[10.5px] tabular-nums opacity-75">
          <MorphText
            text={
              stage === 0
                ? "Preparing trace..."
                : !isReady
                  ? `Assembling ${stage}/5`
                  : auditorBypassed
                    ? "Audit dissolved"
                    : `sec scan · ${auditorEnd - 50}s`
            }
          />
        </span>
      </div>
    </div>
  );
}
