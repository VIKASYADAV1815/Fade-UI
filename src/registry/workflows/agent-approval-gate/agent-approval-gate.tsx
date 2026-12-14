"use client";


import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, FileCode2, GitBranch, ShieldCheck, Terminal, Undo2, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { WorkflowStageId, AgentApprovalGateProps, FlowPhase } from "./types";
import { SILK_EASE, BRANCH_MOTES, CANVAS_W, CANVAS_H, NODE_H, STAGES, WIRES, AUDIT_CHECKS } from "./constants";
import { ClaudeMark } from "./icons";
import { PixelDitherPulse, BayerDitherBar, MorphText, ShimmerTitle, StreamWords, TypewriterCommand, TaperedSvgBeam } from "./parts";

export type { WorkflowStageId } from "./types";
export type { AgentApprovalGateProps } from "./types";

export default function AgentApprovalGate({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentApprovalGateProps) {
  const timersRef = useRef<number[]>([]);
  const branchNodesRef = useRef<Record<"release" | "rollback", HTMLDivElement | null>>({
    release: null,
    rollback: null,
  });
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [phase, setPhase] = useState<FlowPhase>(
    interactive ? "skeleton" : "awaiting"
  );
  const [selectedId, setSelectedId] = useState<WorkflowStageId>(
    interactive ? "draft" : "gate"
  );
  const [auditVerifiedCount, setAuditVerifiedCount] = useState<number>(
    interactive ? 0 : 3
  );
  const [mistTarget, setMistTarget] = useState<{
    id: "release" | "rollback";
    color: string;
    key: number;
  } | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const runFlow = useCallback(() => {
    clearTimers();
    setPhase("skeleton");
    setSelectedId("draft");
    setAuditVerifiedCount(0);
    setMistTarget(null);

    const t1 = window.setTimeout(() => {
      setPhase("drafting");
      setSelectedId("draft");
      if (soundEnabled) playSound("tick");
    }, 760);

    const t2 = window.setTimeout(() => {
      setPhase("auditing");
      setSelectedId("audit");
      setAuditVerifiedCount(1);
      if (soundEnabled) playSound("tick");
    }, 1880);

    const t2b = window.setTimeout(() => setAuditVerifiedCount(2), 2280);
    const t2c = window.setTimeout(() => setAuditVerifiedCount(3), 2640);

    const t3 = window.setTimeout(() => {
      setPhase("awaiting");
      setSelectedId("gate");
      if (soundEnabled) playSound("copy");
    }, 3060);

    timersRef.current.push(t1, t2, t2b, t2c, t3);
  }, [clearTimers, soundEnabled]);

  useEffect(() => {
    if (!interactive) return;
    runFlow();
    return clearTimers;
  }, [interactive, runFlow, clearTimers]);

  const handleDecision = (decision: "approved" | "rejected") => {
    if (!interactive || phase === "skeleton" || phase === "drafting" || phase === "auditing") {
      return;
    }
    if (decision === "approved") {
      if (soundEnabled) playSound("copy");
      const discarded = branchNodesRef.current.rollback;
      if (discarded) {
        triggerPixelDispersion({
          element: discarded,
          label: STAGES.rollback.title,
          subtitle: STAGES.rollback.subtitle,
          direction: "up-right",
          intensity: "subtle",
          durationScale: 0.96,
          maxParticles: 760,
        });
      }
      setPhase("approved");
      setSelectedId("release");
      setMistTarget(null);
    } else {
      if (soundEnabled) playSound("morph");
      const discarded = branchNodesRef.current.release;
      if (discarded) {
        triggerPixelDispersion({
          element: discarded,
          label: STAGES.release.title,
          subtitle: STAGES.release.subtitle,
          direction: "up-right",
          intensity: "subtle",
          durationScale: 0.96,
          maxParticles: 760,
        });
      }
      setPhase("rejected");
      setSelectedId("rollback");
      setMistTarget(null);
    }
  };

  const draftDone =
    phase === "auditing" || phase === "awaiting" || phase === "approved" || phase === "rejected";
  const auditDone = phase === "awaiting" || phase === "approved" || phase === "rejected";
  const gateReached = phase === "awaiting" || phase === "approved" || phase === "rejected";
  const isDecided = phase === "approved" || phase === "rejected";

  const activeStage = STAGES[selectedId];

  const headerStatus =
    phase === "skeleton"
      ? "Initializing stages..."
      : phase === "drafting"
        ? "01 · Agent drafting patch"
        : phase === "auditing"
          ? "02 · Policy audit running"
          : phase === "awaiting"
            ? "03 · Paused at human gate"
            : phase === "approved"
              ? "04 · Edge release live"
              : "04 · Safe rollback executed";

  const statusColor =
    phase === "approved"
      ? "#10b981"
      : phase === "rejected"
        ? "#e11d48"
        : primaryColor;

  const bottomShadow =
    "shadow-[0_6px_14px_-8px_rgba(15,23,42,0.11),0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none";

  const renderNodeGlyph = (id: WorkflowStageId, dimmed: boolean) => {
    const cls = cn(
      "size-3.5 shrink-0 transition-colors",
      dimmed ? "text-muted-foreground/50" : "text-foreground/80"
    );
    if (id === "draft") return <ClaudeMark className={cn("size-3.5", dimmed && "opacity-45 grayscale")} />;
    if (id === "audit") return <ShieldCheck className={cls} strokeWidth={1.85} />;
    if (id === "gate") return <GitBranch className={cls} strokeWidth={1.85} />;
    if (id === "release") {
      return (
        <Check
          className={cn(
            "size-3.5 shrink-0",
            phase === "approved"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground/65"
          )}
          strokeWidth={2.2}
        />
      );
    }
    return (
      <Undo2
        className={cn(
          "size-3.5 shrink-0",
          phase === "rejected"
            ? "text-rose-600 dark:text-rose-400"
            : "text-muted-foreground/65"
        )}
        strokeWidth={1.9}
      />
    );
  };

  const orderedIds: WorkflowStageId[] = ["draft", "audit", "gate", "release", "rollback"];

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[696px] flex-col font-sans select-none",
        className
      )}
    >
      {/* CLEAN EDITORIAL TOP BAR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          {phase === "skeleton" || phase === "drafting" || phase === "auditing" ? (
            <PixelDitherPulse color={statusColor} />
          ) : (
            <span
              style={{ backgroundColor: statusColor }}
              className="size-1.5 rounded-full transition-colors duration-300"
            />
          )}
          <span className="text-[13px] font-medium tracking-[-0.018em] text-foreground">
            Approval Gate
          </span>
          <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground dark:bg-white/[0.06]">
            prod-us-east
          </span>
        </div>

        <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
          <MorphText text={headerStatus} />
        </span>
      </div>

      {/* PRE-RESERVED 4-STAGE ARCHITECTURAL BRANCHING WORKFLOW GRAPH */}
      <div className="no-scrollbar w-full overflow-x-auto pb-1">
        <div
          className="relative mx-auto"
          style={{ width: CANVAS_W, height: CANVAS_H }}
        >
          {/* PRECISION ORTHOGONAL CIRCUIT WIRES + SYNCHRONIZED TAPERED FILAMENTS */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            {/* Wire 01 -> 02 */}
            <path
              d={WIRES.draftToAudit}
              stroke={draftDone ? primaryColor : "currentColor"}
              strokeOpacity={draftDone ? 0.34 : 0.13}
              strokeWidth={draftDone ? 1.25 : 1.05}
              strokeDasharray={draftDone ? undefined : "3 3"}
              strokeLinecap="round"
              className={!draftDone ? "text-foreground" : undefined}
            />
            {phase === "auditing" && (
              <TaperedSvgBeam
                d={WIRES.draftToAudit}
                color={primaryColor}
                duration={0.85}
                repeatDelay={0.3}
              />
            )}

            {/* Wire 02 -> 03 */}
            <path
              d={WIRES.auditToGate}
              stroke={auditDone ? primaryColor : "currentColor"}
              strokeOpacity={auditDone ? 0.34 : 0.13}
              strokeWidth={auditDone ? 1.25 : 1.05}
              strokeDasharray={auditDone ? undefined : "3 3"}
              strokeLinecap="round"
              className={!auditDone ? "text-foreground" : undefined}
            />
            {(phase === "auditing" || phase === "awaiting") && (
              <TaperedSvgBeam
                d={WIRES.auditToGate}
                color={primaryColor}
                duration={phase === "auditing" ? 0.9 : 1.35}
                delay={0.2}
                repeatDelay={0.9}
              />
            )}

            {/* Upper Fork 03 -> 04a (Edge Release) */}
            <path
              d={WIRES.gateToRelease}
              stroke={
                phase === "approved" || phase === "awaiting"
                  ? "#10b981"
                  : "currentColor"
              }
              strokeOpacity={
                phase === "approved"
                  ? 0.55
                  : phase === "awaiting"
                    ? 0.24
                    : 0.1
              }
              strokeWidth={phase === "approved" ? 1.35 : 1.05}
              strokeDasharray={phase === "approved" ? undefined : "3 3"}
              strokeLinecap="round"
              className={phase !== "approved" && phase !== "awaiting" ? "text-foreground" : undefined}
            />
            {phase === "approved" && (
              <TaperedSvgBeam
                key="beam-approve"
                d={WIRES.gateToRelease}
                color="#10b981"
                duration={1.15}
                repeatDelay={0.95}
              />
            )}

            {/* Lower Fork 03 -> 04b (Safe Rollback) */}
            <path
              d={WIRES.gateToRollback}
              stroke={
                phase === "rejected" || phase === "awaiting"
                  ? "#e11d48"
                  : "currentColor"
              }
              strokeOpacity={
                phase === "rejected"
                  ? 0.55
                  : phase === "awaiting"
                    ? 0.2
                    : 0.1
              }
              strokeWidth={phase === "rejected" ? 1.35 : 1.05}
              strokeDasharray={phase === "rejected" ? undefined : "3 3"}
              strokeLinecap="round"
              className={phase !== "rejected" && phase !== "awaiting" ? "text-foreground" : undefined}
            />
            {phase === "rejected" && (
              <TaperedSvgBeam
                key="beam-reject"
                d={WIRES.gateToRollback}
                color="#e11d48"
                duration={1.15}
                repeatDelay={0.95}
              />
            )}

            {/* Crisp Precision Port Anchor Dots */}
            {[
              { x: 148, y: 124, on: draftDone, col: primaryColor },
              { x: 180, y: 124, on: draftDone, col: primaryColor },
              { x: 328, y: 124, on: auditDone, col: primaryColor },
              { x: 360, y: 124, on: auditDone, col: primaryColor },
              { x: 504, y: 124, on: gateReached, col: statusColor },
              { x: 548, y: 60, on: phase === "approved", col: "#10b981" },
              { x: 548, y: 188, on: phase === "rejected", col: "#e11d48" },
            ].map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={2.1}
                fill={pt.on ? pt.col : "currentColor"}
                fillOpacity={pt.on ? 0.85 : 0.2}
                className={!pt.on ? "text-foreground" : undefined}
              />
            ))}
          </svg>

          {/* Subtle Fork Junction Micro-Pills (OK / NO) */}
          {phase !== "skeleton" && (
            <>
              <span
                style={{ left: 526, top: 90, transform: "translate(-50%, -50%)" }}
                className={cn(
                  "pointer-events-none absolute z-20 rounded-[4px] border px-1 py-[0.5px] text-[8.5px] font-semibold tracking-wide transition-all duration-200",
                  phase === "approved"
                    ? "border-emerald-500/35 bg-white text-emerald-600 dark:border-emerald-500/30 dark:bg-[#19191f] dark:text-emerald-400"
                    : "border-black/[0.08] bg-white/95 text-muted-foreground/75 dark:border-white/[0.08] dark:bg-[#19191f]"
                )}
              >
                OK
              </span>
              <span
                style={{ left: 526, top: 158, transform: "translate(-50%, -50%)" }}
                className={cn(
                  "pointer-events-none absolute z-20 rounded-[4px] border px-1 py-[0.5px] text-[8.5px] font-semibold tracking-wide transition-all duration-200",
                  phase === "rejected"
                    ? "border-rose-500/35 bg-white text-rose-600 dark:border-rose-500/30 dark:bg-[#19191f] dark:text-rose-400"
                    : "border-black/[0.08] bg-white/95 text-muted-foreground/75 dark:border-white/[0.08] dark:bg-[#19191f]"
                )}
              >
                NO
              </span>
            </>
          )}

          {/* ALL 5 WORKFLOW NODES (TRUE SQUARE-PIXEL BAYER DITHER SKELETON -> LIVE FLOW) */}
          {orderedIds.map((id, idx) => {
            const st = STAGES[id];
            const isSkeleton = phase === "skeleton";
            const isRunning =
              (id === "draft" && phase === "drafting") ||
              (id === "audit" && phase === "auditing") ||
              (id === "gate" && phase === "awaiting");
            const isPassed =
              (id === "draft" && draftDone) ||
              (id === "audit" && auditDone) ||
              (id === "gate" && isDecided) ||
              (id === "release" && phase === "approved") ||
              (id === "rollback" && phase === "rejected");
            const isSkipped =
              (id === "release" && phase === "rejected") ||
              (id === "rollback" && phase === "approved");
            const isPendingBranch =
              (id === "release" || id === "rollback") && !isDecided;
            const isQueued =
              (id === "audit" && phase === "drafting") ||
              (id === "gate" && (phase === "drafting" || phase === "auditing")) ||
              ((id === "release" || id === "rollback") &&
                (phase === "drafting" || phase === "auditing"));

            const isSelected = selectedId === id;
            const showMist = mistTarget?.id === id;

            const nodeAccent =
              id === "release"
                ? "#10b981"
                : id === "rollback"
                  ? "#e11d48"
                  : primaryColor;

            return (
              <div
                key={id}
                ref={(el) => {
                  if (id === "release" || id === "rollback") {
                    branchNodesRef.current[id] = el;
                  }
                }}
                style={{ left: st.x, top: st.y, width: st.w, height: NODE_H }}
                className="absolute z-20 overflow-visible"
              >
                {/* 48-Mote Microscopic Mist Evaporation on Discarded Branch */}
                {showMist && mistTarget && (
                  <span
                    key={mistTarget.key}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-visible"
                  >
                    {BRANCH_MOTES.map((m, mIdx) => (
                      <motion.span
                        key={mIdx}
                        initial={{ opacity: 0.85, x: 0, y: 0, scale: 1 }}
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
                          backgroundColor: mistTarget.color,
                        }}
                        className="absolute rounded-full"
                      />
                    ))}
                  </span>
                )}

                {isSkeleton ? (
                  /* AUTHENTIC MICRO-PIXEL BAYER DITHER SKELETON CARD */
                  <div
                    className={cn(
                      "relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[12px] border border-black/[0.075] bg-white px-3 py-2.5 dark:border-transparent dark:bg-[#19191f]",
                      bottomShadow
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <PixelDitherPulse />
                      <span className="text-[9.5px] font-medium text-muted-foreground/45 tabular-nums">
                        {st.step}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <BayerDitherBar className="h-[11px] w-[78%]" delay={idx * 0.1} />
                      <BayerDitherBar className="h-[9px] w-[58%]" delay={idx * 0.1 + 0.16} />
                    </div>
                    <div className="border-t border-black/[0.045] pt-2 dark:border-white/[0.05]">
                      <BayerDitherBar className="h-[8px] w-[66%]" delay={idx * 0.1 + 0.28} />
                    </div>
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    onClick={() => {
                      if (!interactive) return;
                      if (id === "release" && phase === "awaiting") {
                        handleDecision("approved");
                        return;
                      }
                      if (id === "rollback" && phase === "awaiting") {
                        handleDecision("rejected");
                        return;
                      }
                      if (soundEnabled) playSound("tick");
                      setSelectedId(id);
                    }}
                    initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                    animate={{
                      opacity: isSkipped
                        ? 0.36
                        : isQueued
                          ? 0.48
                          : isPendingBranch && phase === "awaiting"
                            ? 0.88
                            : 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    whileTap={{ scale: 0.98, y: 0.5 }}
                    transition={{ duration: 0.28, ease: SILK_EASE }}
                    style={
                      isSelected || isRunning
                        ? {
                            backgroundImage: `linear-gradient(155deg, color-mix(in srgb, ${nodeAccent} ${isRunning ? "5.5%" : "3.5%"}, transparent) 0%, transparent 72%)`,
                          }
                        : undefined
                    }
                    className={cn(
                      "relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border bg-white px-3 py-2.5 text-left transition-[border-color,background-color] duration-200 outline-none dark:border-transparent dark:bg-[#19191f]",
                      isPendingBranch && !isSelected
                        ? "border-dashed border-black/[0.11] hover:border-black/[0.2] dark:bg-[#15151a] dark:hover:bg-[#1d1d24]"
                        : isSelected
                          ? cn("border-black/[0.19] dark:bg-[#202028]", bottomShadow)
                          : cn(
                              "border-black/[0.08] hover:border-black/[0.15] dark:hover:bg-[#1e1e26]",
                              bottomShadow
                            )
                    )}
                  >
                    {/* Subtle Fine Bayer Halftone Corner Texture When Actively Running */}
                    {isRunning && (
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundImage: `radial-gradient(circle at 1px 1px, ${nodeAccent} 0.75px, transparent 0.75px), radial-gradient(circle at 3px 3px, ${nodeAccent} 0.6px, transparent 0.6px)`,
                          backgroundSize: "4px 4px",
                        }}
                        className="pointer-events-none absolute inset-0 opacity-[0.07] [mask-image:linear-gradient(145deg,black_0%,transparent_54%)]"
                      />
                    )}

                    {/* Row 1: Crisp Emblem + Step Index / 3x3 Pixel Dither Pulse */}
                    <div className="relative z-10 flex items-center justify-between gap-1.5">
                      <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-black/[0.035] dark:bg-white/[0.06]">
                        {renderNodeGlyph(id, isSkipped || isQueued)}
                      </span>

                      <span className="flex items-center gap-1 text-[9.5px] font-medium text-muted-foreground tabular-nums">
                        {isRunning ? (
                          <PixelDitherPulse color={nodeAccent} />
                        ) : isPassed ? (
                          <span
                            className={cn(
                              "grid size-3.5 place-items-center rounded-full",
                              id === "rollback"
                                ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                                : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            )}
                          >
                            {id === "rollback" ? (
                              <X className="size-2" strokeWidth={2.6} />
                            ) : (
                              <Check className="size-2" strokeWidth={2.6} />
                            )}
                          </span>
                        ) : (
                          <span className="opacity-60">{st.step}</span>
                        )}
                      </span>
                    </div>

                    {/* Row 2: Crisp Shimmer Title & Morphing Verb */}
                    <div className="relative z-10 min-w-0">
                      <ShimmerTitle
                        text={st.title}
                        active={isRunning}
                        muted={isSkipped || isQueued}
                      />
                      <span className="mt-0.5 block truncate text-[10px] leading-snug text-muted-foreground">
                        <MorphText
                          text={
                            isRunning
                              ? st.activeVerb
                              : isSkipped
                                ? "Skipped"
                                : isPendingBranch && phase === "awaiting"
                                  ? id === "release"
                                    ? "Click to ship"
                                    : "Click to revert"
                                  : st.subtitle
                          }
                        />
                      </span>
                    </div>

                    {/* Row 3: Generous Non-Clipped Micro-Telemetry Footer */}
                    <div className="relative z-10 flex items-center justify-between gap-1 border-t border-black/[0.055] pt-1.5 text-[9.5px] leading-none tabular-nums dark:border-white/[0.055]">
                      <span className="inline-flex min-w-0 items-center gap-1 truncate text-muted-foreground/85">
                        {id === "draft" && (
                          <FileCode2 className="size-2.5 shrink-0 opacity-65" strokeWidth={1.8} />
                        )}
                        <span className="truncate">{st.metaLeft}</span>
                      </span>

                      <span
                        className={cn(
                          "shrink-0 font-medium",
                          st.metaRightTone === "emerald"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : st.metaRightTone === "rose"
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-muted-foreground"
                        )}
                      >
                        {st.metaRightTone === "diff" ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="text-emerald-600 dark:text-emerald-400">+18</span>
                            <span className="text-rose-600 dark:text-rose-400">−2</span>
                          </span>
                        ) : (
                          st.metaRight
                        )}
                      </span>
                    </div>
                  </motion.button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* EDITORIAL LIVE STREAMING TRACE & HUMAN SIGN-OFF STRIP */}
      <div
        className={cn(
          "mt-3.5 rounded-[13px] border border-black/[0.08] bg-white p-3.5 dark:border-transparent dark:bg-[#141416]",
          bottomShadow
        )}
      >
        {phase === "skeleton" ? (
          <div className="space-y-2.5 py-0.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PixelDitherPulse color={primaryColor} />
                <ShimmerTitle
                  text="Initializing verification pipeline..."
                  active
                />
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                prod-us-east
              </span>
            </div>
            <BayerDitherBar className="h-[26px] w-full" accentColor={primaryColor} />
            <BayerDitherBar className="h-[12px] w-[64%]" delay={0.22} />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
                  <MorphText text={activeStage.step} />
                </span>
                <MorphText
                  text={activeStage.title}
                  className="text-[12px] font-medium text-foreground"
                />
                <span className="text-[11px] text-muted-foreground/55">·</span>
                <MorphText
                  text={`sha:${activeStage.commitSha}`}
                  className="text-[10.5px] text-muted-foreground tabular-nums"
                />
                <span className="text-[11px] text-muted-foreground/55">·</span>
                <MorphText
                  text={activeStage.latency}
                  className="text-[10.5px] text-muted-foreground tabular-nums"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {phase === "awaiting" ? (
                  <>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleDecision("rejected")}
                      className="inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      Reject
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleDecision("approved")}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-foreground px-3 text-[11px] font-medium text-background transition-opacity hover:opacity-90"
                    >
                      <Check className="size-3" strokeWidth={2.3} />
                      <span>Approve &amp; Ship</span>
                    </motion.button>
                  </>
                ) : isDecided ? (
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-[6px] px-2 py-[2px] text-[10.5px] font-medium",
                        phase === "approved"
                          ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                      )}
                    >
                      {phase === "approved" ? "Release live" : "Rolled back"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setPhase("awaiting");
                        setSelectedId("gate");
                        setMistTarget(null);
                      }}
                      className="cursor-pointer text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      Change decision
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] text-muted-foreground tabular-nums">
                    <PixelDitherPulse color={primaryColor} />
                    <MorphText
                      text={phase === "drafting" ? "Streaming..." : "Auditing..."}
                    />
                  </span>
                )}
              </div>
            </div>

            {/* Live Typewriter Command Line */}
            <div className="mt-2.5 flex items-center gap-1.5 rounded-[7px] bg-black/[0.032] px-2.5 py-1.5 text-[11px] text-foreground/85 dark:bg-white/[0.045]">
              <Terminal className="size-3 shrink-0 text-muted-foreground" strokeWidth={1.85} />
              <TypewriterCommand
                key={`cmd-${activeStage.id}-${phase}`}
                text={activeStage.command}
                animate={interactive}
                charMs={13}
              />
            </div>

            {/* Clean Full-Width Word-by-Word Rationale */}
            <p className="mt-2 text-[11.5px] leading-[1.5] text-muted-foreground">
              <StreamWords
                key={`note-${activeStage.id}-${phase}`}
                text={activeStage.note}
                animate={interactive}
                wordDelay={0.038}
                showCursor={phase === "drafting" || phase === "auditing"}
                accentColor={statusColor}
              />
            </p>

            {/* Quiet Separated Verification Guardrails Footer */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-2 dark:border-white/[0.055]">
              <div className="flex flex-wrap items-center gap-1.5">
                {AUDIT_CHECKS.map((chk, cIdx) => {
                  const done = auditVerifiedCount > cIdx;
                  return (
                    <span
                      key={chk.id}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[9.5px] font-medium transition-all duration-300",
                        done
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-black/[0.035] text-muted-foreground/60 dark:bg-white/[0.05]"
                      )}
                    >
                      {done ? (
                        <Check className="size-2.5" strokeWidth={2.4} />
                      ) : (
                        <span className="size-1 rounded-full bg-current opacity-50" />
                      )}
                      <span>{chk.label}</span>
                    </span>
                  );
                })}
              </div>

              <span className="text-[10px] text-muted-foreground/75 tabular-nums">
                prod-us-east · 34 POPs
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
