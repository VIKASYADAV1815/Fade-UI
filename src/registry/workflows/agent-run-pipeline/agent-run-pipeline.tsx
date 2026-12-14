"use client";


import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, GitFork, X } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { DiagnosticNodeId, NodeState, StagePhase, AgentRunPipelineProps } from "./types";
import { SILK_EASE, NODE_DETAILS, TREE_W, EDGE_PATHS } from "./constants";
import { ShimmerTitle, MorphText, StreamWords, MiniSpinner, SystemEmblem, FileChip, SkeletonNodeCard, WirePath } from "./parts";

export type { DiagnosticNodeId } from "./types";
export type { AgentRunPipelineProps } from "./types";

export default function AgentRunPipeline({
  className,
  accent = "#3b82f6",
  soundEnabled = true,
  interactive = true,
}: AgentRunPipelineProps) {
  const uid = useId();
  const beamGradId = `${uid}-beam`;
  const timersRef = useRef<number[]>([]);
  const [runId, setRunId] = useState(1);
  const [phase, setPhase] = useState<StagePhase>(
    interactive ? "skeleton" : "check_key"
  );
  const [selectedId, setSelectedId] = useState<DiagnosticNodeId>(
    interactive ? "root" : "cache-miss"
  );
  const [userLockedSelection, setUserLockedSelection] = useState(false);
  const [patchApplied, setPatchApplied] = useState(false);

  const wireAccent = accent && accent !== "#141416" ? accent : "#3b82f6";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
  }, []);

  const startSequence = useCallback(
    (silent = false) => {
      clearTimers();
      setPatchApplied(false);
      setUserLockedSelection(false);
      setRunId((n) => n + 1);
      setPhase("skeleton");
      setSelectedId("root");
      if (!silent && soundEnabled) playSound("tap");

      schedule(() => {
        setPhase("root_revealed");
        if (!silent && soundEnabled) playSound("tick");
      }, 480);

      schedule(() => {
        setPhase("check_tls");
        if (!silent && soundEnabled) playSound("tick");
      }, 1050);

      schedule(() => {
        setPhase("check_db");
        if (!silent && soundEnabled) playSound("tick");
      }, 2050);

      schedule(() => {
        setPhase("expand_kv");
        if (!silent && soundEnabled) playSound("morph");
      }, 3050);

      schedule(() => {
        setPhase("check_ttl");
        if (!silent && soundEnabled) playSound("tick");
      }, 3850);

      schedule(() => {
        setPhase("check_key");
        if (!silent && soundEnabled) playSound("tick");
      }, 4850);

      schedule(() => {
        setPhase("isolated");
        if (!silent && soundEnabled) playSound("copy");
      }, 5750);
    },
    [clearTimers, schedule, soundEnabled]
  );

  useEffect(() => {
    if (!interactive || userLockedSelection) return;
    if (phase === "check_tls") setSelectedId("dns-edge");
    else if (phase === "check_db") setSelectedId("db-pool");
    else if (phase === "expand_kv") setSelectedId("cache-miss");
    else if (phase === "check_ttl") setSelectedId("ttl-zero");
    else if (phase === "check_key") setSelectedId("stale-key");
    else if (phase === "isolated") setSelectedId("ttl-zero");
  }, [phase, interactive, userLockedSelection]);

  useEffect(() => {
    if (!interactive) return;
    startSequence(true);
    return clearTimers;
  }, [interactive, startSequence, clearTimers]);

  const showTier2 = phase !== "skeleton";
  const showTier3 =
    phase === "expand_kv" ||
    phase === "check_ttl" ||
    phase === "check_key" ||
    phase === "isolated";

  const tlsState: NodeState =
    phase === "check_tls"
      ? "checking"
      : phase === "check_db" ||
          phase === "expand_kv" ||
          phase === "check_ttl" ||
          phase === "check_key" ||
          phase === "isolated"
        ? "ruled_out"
        : "queued";

  const dbState: NodeState =
    phase === "check_db"
      ? "checking"
      : phase === "expand_kv" ||
          phase === "check_ttl" ||
          phase === "check_key" ||
          phase === "isolated"
        ? "ruled_out"
        : "queued";

  const kvState: NodeState =
    phase === "expand_kv" || phase === "check_ttl" || phase === "check_key"
      ? "checking"
      : phase === "isolated"
        ? "investigating"
        : "queued";

  const ttlState: NodeState =
    phase === "check_ttl"
      ? "checking"
      : phase === "check_key" || phase === "isolated"
        ? "culprit"
        : "queued";

  const keyState: NodeState =
    phase === "check_key"
      ? "checking"
      : phase === "isolated"
        ? "ruled_out"
        : "queued";

  const ruledOutCount =
    (tlsState === "ruled_out" ? 1 : 0) +
    (dbState === "ruled_out" ? 1 : 0) +
    (keyState === "ruled_out" ? 1 : 0);

  const anyActive =
    phase === "check_tls" ||
    phase === "check_db" ||
    phase === "expand_kv" ||
    phase === "check_ttl" ||
    phase === "check_key" ||
    phase === "isolated";

  const allActive =
    phase === "check_ttl" || phase === "check_key" || phase === "isolated";

  const activeDetail = NODE_DETAILS[selectedId];
  const selectedState: NodeState =
    selectedId === "dns-edge"
      ? tlsState
      : selectedId === "db-pool"
        ? dbState
        : selectedId === "cache-miss"
          ? kvState
          : selectedId === "ttl-zero"
            ? ttlState
            : selectedId === "stale-key"
              ? keyState
              : phase === "isolated"
                ? "investigating"
                : "checking";

  const evidenceCopy =
    selectedState === "culprit" && activeDetail.culpritCopy
      ? activeDetail.culpritCopy
      : selectedState === "ruled_out"
        ? activeDetail.clearedCopy
        : selectedId === "root" && phase === "isolated"
          ? activeDetail.clearedCopy
          : activeDetail.checkingCopy;

  const evidenceStatusLabel =
    selectedState === "culprit"
      ? patchApplied
        ? "Patched"
        : "Root cause"
      : selectedState === "ruled_out"
        ? `Ruled out · ${activeDetail.clearedTime}`
        : selectedState === "checking"
          ? "Checking"
          : selectedState === "investigating"
            ? "Confirmed branch"
            : "Queued";

  const selectNode = (id: DiagnosticNodeId) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setUserLockedSelection(true);
    setSelectedId(id);
  };

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[660px] flex-col font-sans select-none",
        className
      )}
    >
      {/* MINIMAL FLOATING TOP BAR */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <GitFork className="size-3.5 text-muted-foreground" strokeWidth={1.85} />
          <span className="text-[13px] font-medium tracking-[-0.018em] text-foreground">
            Root cause
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {phase === "isolated" ? (
              <motion.span
                key="done-pill"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-emerald-500/12 px-2 py-[3px] text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
              >
                <Check className="size-3" strokeWidth={2.4} />
                <MorphText text={patchApplied ? "Patch staged" : "Cause isolated"} />
              </motion.span>
            ) : (
              <motion.span
                key="inv-pill"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                style={{
                  backgroundColor: `color-mix(in srgb, ${wireAccent} 11%, transparent)`,
                  color: wireAccent,
                }}
                className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-[3px] text-[11px] font-medium"
              >
                <MiniSpinner />
                <MorphText text={phase === "skeleton" ? "Mapping" : "Investigating"} />
              </motion.span>
            )}
          </AnimatePresence>

          <span className="text-[11.5px] text-muted-foreground tabular-nums">
            5 checks ·{" "}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={ruledOutCount}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16 }}
                className="inline-block"
              >
                {ruledOutCount}
              </motion.span>
            </AnimatePresence>{" "}
            ruled out
          </span>
        </div>
      </div>

          {/* PRE-RESERVED FIXED-HEIGHT TREE STAGE (Zero Canvas Jump as Branches Unfold) */}
      <div className="no-scrollbar w-full overflow-x-auto pb-1">
        <div
          className="relative mx-auto h-[360px]"
          style={{ width: TREE_W }}
        >
          {/* RAZOR-THIN 90° ORTHOGONAL ROUNDED-ELBOW SVG CIRCUIT LAYER */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${TREE_W} 360`}
            className="pointer-events-none absolute inset-0 h-[360px] w-full"
            fill="none"
          >
            <defs>
              <linearGradient id={beamGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={wireAccent} stopOpacity="0.25" />
                <stop offset="50%" stopColor="#93c5fd" stopOpacity="1" />
                <stop offset="100%" stopColor={wireAccent} stopOpacity="0.95" />
              </linearGradient>
            </defs>

            <WirePath
              d={EDGE_PATHS.toCache}
              runId={runId}
              accent={wireAccent}
              gradId={beamGradId}
              mode={
                !showTier2
                  ? "hidden"
                  : kvState === "checking"
                    ? "active"
                    : kvState === "investigating"
                      ? "culprit"
                      : "idle"
              }
            />
            <WirePath
              d={EDGE_PATHS.toTls}
              runId={runId}
              accent={wireAccent}
              gradId={beamGradId}
              mode={
                !showTier2
                  ? "hidden"
                  : tlsState === "checking"
                    ? "active"
                    : tlsState === "ruled_out"
                      ? "dashed"
                      : "idle"
              }
            />
            <WirePath
              d={EDGE_PATHS.toDb}
              runId={runId}
              accent={wireAccent}
              gradId={beamGradId}
              mode={
                !showTier2
                  ? "hidden"
                  : dbState === "checking"
                    ? "active"
                    : dbState === "ruled_out"
                      ? "dashed"
                      : "idle"
              }
            />

            <WirePath
              d={EDGE_PATHS.toTtl}
              runId={runId}
              accent={wireAccent}
              gradId={beamGradId}
              mode={
                !showTier3
                  ? "hidden"
                  : ttlState === "checking"
                    ? "active"
                    : ttlState === "culprit"
                      ? "culprit"
                      : "idle"
              }
            />
            <WirePath
              d={EDGE_PATHS.toKey}
              runId={runId}
              accent={wireAccent}
              gradId={beamGradId}
              mode={
                !showTier3
                  ? "hidden"
                  : keyState === "checking"
                    ? "active"
                    : keyState === "ruled_out"
                      ? "dashed"
                      : "idle"
              }
            />
          </svg>

          {/* DEAD-CENTERED INLINE LOGIC GATE PILL: "ANY" (Outer static wrapper preserves translate(-50%,-50%)) */}
          <span
            style={{ left: 330, top: 108 }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <AnimatePresence>
              {showTier2 && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, delay: 0.12, ease: SILK_EASE }}
                  style={
                    anyActive
                      ? {
                          color: wireAccent,
                          borderColor: `color-mix(in srgb, ${wireAccent} 26%, transparent)`,
                        }
                      : undefined
                  }
                  className="inline-block rounded-[5px] border border-black/[0.08] bg-white px-1.5 py-[1.5px] text-[9px] font-semibold tracking-[0.04em] text-muted-foreground dark:border-transparent dark:bg-[#1e1e24]"
                >
                  ANY
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {/* DEAD-CENTERED INLINE LOGIC GATE PILL: "ALL" */}
          <span
            style={{ left: 102, top: 246 }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <AnimatePresence>
              {showTier3 && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, delay: 0.12, ease: SILK_EASE }}
                  style={
                    allActive
                      ? {
                          color: wireAccent,
                          borderColor: `color-mix(in srgb, ${wireAccent} 26%, transparent)`,
                        }
                      : undefined
                  }
                  className="inline-block rounded-[5px] border border-black/[0.08] bg-white px-1.5 py-[1.5px] text-[9px] font-semibold tracking-[0.04em] text-muted-foreground dark:border-transparent dark:bg-[#1e1e24]"
                >
                  ALL
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {/* TIER 1: ROOT SYMPTOM NODE */}
          <div style={{ left: 214, top: 0, width: 232 }} className="absolute z-10">
            <AnimatePresence mode="wait" initial={false}>
              {phase === "skeleton" ? (
                <motion.div
                  key="root-skel"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <SkeletonNodeCard className="h-[82px]" />
                </motion.div>
              ) : (
                <motion.button
                  key="root-real"
                  type="button"
                  onClick={() => selectNode("root")}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: SILK_EASE }}
                  className={cn(
                    "flex h-[82px] w-full cursor-pointer flex-col justify-between rounded-[12px] border bg-white p-2.5 text-left transition-all duration-200 dark:border-transparent dark:bg-[#19191e]",
                    selectedId === "root"
                      ? "border-black/[0.16] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.12)] dark:bg-[#202027] dark:shadow-none"
                      : "border-black/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-black/[0.14] dark:hover:bg-[#1e1e25] dark:shadow-none"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <SystemEmblem id="root" />
                    <ShimmerTitle
                      text={NODE_DETAILS.root.title}
                      active={phase === "root_revealed"}
                    />
                  </div>

                  <FileChip file={NODE_DETAILS.root.file} />

                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="inline-flex items-center gap-1 rounded-[4px] bg-rose-500/10 px-1.5 py-[1px] font-medium text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="size-2.5" strokeWidth={2.2} />
                      <span>Alert</span>
                    </span>
                    <span className="text-muted-foreground/75 tabular-nums">
                      3 of 34 POPs
                    </span>
                    <span className="ml-auto text-muted-foreground/80">
                      {phase === "isolated" ? "Isolated" : "Investigating"}
                    </span>
                  </div>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* TIER 2: SKELETON PRE-SLOTS -> THREE HYPOTHESIS NODES */}
          {!showTier2 &&
            ([0, 228, 456] as const).map((left, idx) => (
              <motion.div
                key={`t2-skel-${left}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.65 }}
                transition={{ duration: 0.24, delay: idx * 0.06 }}
                style={{ left, top: 134, width: 204 }}
                className="pointer-events-none absolute z-10"
              >
                <SkeletonNodeCard className="h-[86px]" />
              </motion.div>
            ))}

          <AnimatePresence>
            {showTier2 &&
              (
                [
                  { id: "cache-miss" as const, left: 0, state: kvState, delay: 0.05 },
                  { id: "dns-edge" as const, left: 228, state: tlsState, delay: 0.11 },
                  { id: "db-pool" as const, left: 456, state: dbState, delay: 0.17 },
                ] as const
              ).map(({ id, left, state, delay }) => {
                const meta = NODE_DETAILS[id];
                const isRuledOut = state === "ruled_out";
                const isChecking = state === "checking";
                const isSelected = selectedId === id;

                return (
                  <motion.button
                    key={id}
                    type="button"
                    onClick={() => selectNode(id)}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: isRuledOut ? 0.58 : 1, y: 0 }}
                    transition={{ duration: 0.3, delay, ease: SILK_EASE }}
                    style={{ left, top: 134, width: 204 }}
                    className={cn(
                      "absolute z-10 flex h-[86px] cursor-pointer flex-col justify-between rounded-[12px] border bg-white p-2.5 text-left transition-[background-color,border-color,box-shadow] duration-200 dark:border-transparent dark:bg-[#19191e]",
                      isSelected
                        ? "border-black/[0.17] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.12)] dark:bg-[#202027] dark:shadow-none"
                        : "border-black/[0.075] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-black/[0.14] dark:hover:bg-[#1d1d24] dark:shadow-none"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <SystemEmblem id={id} dimmed={isRuledOut} />
                      <ShimmerTitle
                        text={meta.title}
                        active={isChecking}
                        muted={isRuledOut}
                      />
                    </div>

                    <FileChip
                      file={meta.file}
                      extra={meta.extraFiles}
                      dimmed={isRuledOut}
                    />

                    <div className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                      {isChecking ? (
                        <>
                          <MiniSpinner className="text-foreground/75" />
                          <span className="text-foreground/80">Checking</span>
                        </>
                      ) : isRuledOut ? (
                        <>
                          <X className="size-2.5 opacity-65" strokeWidth={2.2} />
                          <span className="tabular-nums">
                            Ruled out · {meta.clearedTime}
                          </span>
                        </>
                      ) : state === "investigating" ? (
                        <>
                          <span
                            style={{ backgroundColor: wireAccent }}
                            className="size-1.5 rounded-full"
                          />
                          <span className="text-foreground/80">Active path</span>
                        </>
                      ) : (
                        <>
                          <span className="size-2 rounded-full border border-current opacity-45" />
                          <span className="opacity-70">Not checked</span>
                        </>
                      )}
                    </div>
                  </motion.button>
                );
              })}
          </AnimatePresence>

          {/* TIER 3: SUBTLE GHOST PRE-SLOTS WHILE INVESTIGATING -> SMOOTH SUB-HYPOTHESIS REVEAL */}
          {showTier2 && !showTier3 &&
            ([0, 228] as const).map((left, idx) => (
              <motion.div
                key={`t3-ghost-${left}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: phase === "check_db" ? 0.42 : 0.24 }}
                transition={{ duration: 0.32, delay: idx * 0.06 }}
                style={{ left, top: 272, width: 204 }}
                className="pointer-events-none absolute z-10"
              >
                <div className="relative h-[84px] overflow-hidden rounded-[12px] border border-dashed border-black/[0.08] bg-white/40 p-2.5 dark:border-white/[0.07] dark:bg-[#19191e]/40">
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      delay: idx * 0.25,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-black/[0.03] to-transparent dark:via-white/[0.04]"
                  />
                  <div className="flex items-center gap-2">
                    <span className="size-[19px] rounded-[5px] bg-black/[0.05] dark:bg-white/[0.06]" />
                    <span className="h-2.5 w-24 rounded-[4px] bg-black/[0.05] dark:bg-white/[0.06]" />
                  </div>
                  <div className="mt-2.5 h-3.5 w-20 rounded-[4px] bg-black/[0.04] dark:bg-white/[0.045]" />
                </div>
              </motion.div>
            ))}

          {/* TIER 3: SUB-HYPOTHESES (Clean Reveal Without Blur Mud) */}
          <AnimatePresence>
            {showTier3 &&
              (
                [
                  { id: "ttl-zero" as const, left: 0, state: ttlState, delay: 0.06 },
                  { id: "stale-key" as const, left: 228, state: keyState, delay: 0.13 },
                ] as const
              ).map(({ id, left, state, delay }) => {
                const meta = NODE_DETAILS[id];
                const isRuledOut = state === "ruled_out";
                const isChecking = state === "checking";
                const isCulprit = state === "culprit";
                const isSelected = selectedId === id;

                return (
                  <motion.button
                    key={id}
                    type="button"
                    onClick={() => selectNode(id)}
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: isRuledOut ? 0.58 : 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.3, delay, ease: SILK_EASE }}
                    style={{ left, top: 272, width: 204 }}
                    className={cn(
                      "absolute z-10 flex h-[84px] cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border bg-white p-2.5 text-left transition-[background-color,border-color,box-shadow] duration-200 dark:border-transparent dark:bg-[#19191e]",
                      isSelected
                        ? "border-black/[0.17] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.12)] dark:bg-[#202027] dark:shadow-none"
                        : "border-black/[0.075] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-black/[0.14] dark:hover:bg-[#1d1d24] dark:shadow-none"
                    )}
                  >
                    {isCulprit && (
                      <motion.span
                        key={`culprit-sheen-${runId}`}
                        aria-hidden="true"
                        initial={{ x: "-120%", opacity: 0.65 }}
                        animate={{ x: "230%", opacity: 0 }}
                        transition={{ duration: 0.85, ease: SILK_EASE }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-rose-400/18 to-transparent"
                      />
                    )}

                    <div className="flex items-center gap-2">
                      <SystemEmblem id={id} dimmed={isRuledOut} />
                      <ShimmerTitle
                        text={meta.title}
                        active={isChecking}
                        muted={isRuledOut}
                      />
                    </div>

                    <FileChip
                      file={meta.file}
                      extra={meta.extraFiles}
                      dimmed={isRuledOut}
                    />

                    <div className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                      {isCulprit ? (
                        <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-rose-500/10 px-1.5 py-[1px] font-medium text-rose-600 dark:text-rose-400">
                          <span className="size-1.5 rounded-full bg-rose-500" />
                          <span>Root cause</span>
                        </span>
                      ) : isChecking ? (
                        <>
                          <MiniSpinner className="text-foreground/75" />
                          <span className="text-foreground/80">Checking</span>
                        </>
                      ) : isRuledOut ? (
                        <>
                          <X className="size-2.5 opacity-65" strokeWidth={2.2} />
                          <span className="tabular-nums">
                            Ruled out · {meta.clearedTime}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="size-2 rounded-full border border-current opacity-45" />
                          <span className="opacity-70">Not checked</span>
                        </>
                      )}
                    </div>
                  </motion.button>
                );
              })}
          </AnimatePresence>
        </div>
      </div>

      {/* FLOATING LIVE EVIDENCE INSPECTOR CARD (Crisp Fade+Y Crossfade — Zero Blur Mud) */}
      <motion.div
        layout
        transition={{ duration: 0.28, ease: SILK_EASE }}
        className="mt-4 rounded-[12px] border border-black/[0.075] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-transparent dark:bg-[#19191e] dark:shadow-none"
      >
        <AnimatePresence mode="wait" initial={false}>
          {phase === "skeleton" ? (
            <motion.div
              key="ev-skel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-[19px] rounded-[5px] bg-black/[0.06] dark:bg-white/[0.07]" />
                  <span className="h-3 w-28 rounded-[4px] bg-black/[0.06] dark:bg-white/[0.07]" />
                </div>
                <span className="h-3 w-14 rounded-[4px] bg-black/[0.045] dark:bg-white/[0.05]" />
              </div>
              <span className="block h-3 w-64 rounded-[4px] bg-black/[0.045] dark:bg-white/[0.05]" />
              <span className="block h-5 w-32 rounded-[5px] bg-black/[0.04] dark:bg-white/[0.045]" />
            </motion.div>
          ) : (
            <motion.div
              key={`ev-${selectedId}-${selectedState}-${patchApplied ? "p" : "n"}`}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SystemEmblem
                    id={selectedId}
                    dimmed={selectedState === "ruled_out"}
                  />
                  <ShimmerTitle
                    text={activeDetail.title}
                    active={selectedState === "checking"}
                  />
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium tabular-nums",
                    selectedState === "culprit"
                      ? patchApplied
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                      : "text-muted-foreground/80"
                  )}
                >
                  <MorphText text={evidenceStatusLabel} />
                </span>
              </div>

              <p className="mt-2 text-[12px] leading-[1.5] text-muted-foreground">
                <StreamWords
                  key={`copy-${selectedId}-${selectedState}-${patchApplied ? "p" : "n"}`}
                  text={
                    patchApplied && selectedState === "culprit"
                      ? "Default fallback ttl: 300s staged in app/cache/kv-edge.ts — simulated p99 restored to 38ms."
                      : evidenceCopy
                  }
                  animate={interactive}
                  wordDelay={0.04}
                  showCursor={selectedState === "checking"}
                />
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeDetail.evidenceFiles.map((file) => (
                    <FileChip key={file} file={file} />
                  ))}
                </div>

                {selectedState === "culprit" && (
                  <button
                    type="button"
                    disabled={patchApplied}
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("copy");
                      setPatchApplied(true);
                    }}
                    className={cn(
                      "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                      patchApplied
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : "bg-foreground text-background hover:opacity-90"
                    )}
                  >
                    {patchApplied && <Check className="size-3" strokeWidth={2.3} />}
                    <span>{patchApplied ? "Patch staged" : "Stage fix"}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
