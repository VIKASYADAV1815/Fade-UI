"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, GitBranch, GitCommitHorizontal, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROVISION_TASKS, SILK_EASE } from "./constants";

interface ProvisionStepProps {
  completedCount: number;
  accentHex: string;
  workspaceName: string;
  teamCount: number;
  stackCount: number;
  onReplay: () => void;
}

const ROW_H = 54;
const MAIN_X = 14;
const SUB_X = 32;

/**
 * Colored Git-Commit Workflow Provisioning Timeline (Zero Boxy Checkout Cards!):
 * - Real curved SVG trunk + sub-branch fork/merge paths per commit lane
 * - Colored commit nodes (`#2563eb` -> `#7c3aed` -> `#d97706` -> `#10b981`)
 * - Explicit step count pills (`1/4` .. `4/4`), branch tags, short commit hashes & durations
 */
export function ProvisionStep({
  completedCount,
  workspaceName,
  teamCount,
  stackCount,
  onReplay,
}: ProvisionStepProps) {
  const isAllDone = completedCount >= PROVISION_TASKS.length;
  const totalH = PROVISION_TASKS.length * ROW_H;

  // Build exact vertical/curved commit paths connecting row centers
  const segments = PROVISION_TASKS.slice(0, -1).map((from, i) => {
    const to = PROVISION_TASKS[i + 1];
    const x1 = from.lane === 0 ? MAIN_X : SUB_X;
    const y1 = i * ROW_H + ROW_H / 2;
    const x2 = to.lane === 0 ? MAIN_X : SUB_X;
    const y2 = (i + 1) * ROW_H + ROW_H / 2;
    const midY = (y1 + y2) / 2;
    const d =
      x1 === x2
        ? `M ${x1} ${y1} L ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
    return { d, color: to.color, reached: completedCount > i };
  });

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2">
      {/* Colored Git-Commit Branch Graph */}
      <div className="relative pl-1 pt-0.5">
        {/* Continuous SVG Trunk + Curved Fork/Merge Connectors */}
        <svg
          width="48"
          height={totalH}
          viewBox={`0 0 48 ${totalH}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-0.5 overflow-visible"
        >
          {/* Faint background main trunk line */}
          <line
            x1={MAIN_X}
            y1={ROW_H / 2}
            x2={MAIN_X}
            y2={totalH - ROW_H / 2}
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="1.5"
            strokeDasharray="2 3"
          />

          {segments.map((seg, idx) => (
            <g key={idx}>
              <path
                d={seg.d}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.09"
                strokeWidth="1.6"
              />
              <motion.path
                d={seg.d}
                fill="none"
                stroke={seg.color}
                strokeWidth="1.8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.25 }}
                animate={{
                  pathLength: seg.reached ? 1 : 0,
                  opacity: seg.reached ? 0.9 : 0,
                }}
                transition={{ duration: 0.42, ease: SILK_EASE }}
              />
            </g>
          ))}
        </svg>

        {/* Commit Rows (Unboxed, Airy, Color-Coded with Step Counts) */}
        <div className="relative">
          {PROVISION_TASKS.map((task, idx) => {
            const isDone = idx < completedCount;
            const isActive = idx === completedCount && !isAllDone;
            const nodeX = task.lane === 0 ? MAIN_X : SUB_X;

            return (
              <div
                key={task.id}
                style={{ height: ROW_H }}
                className={cn(
                  "relative flex items-center justify-between gap-2 transition-opacity duration-200",
                  !isDone && !isActive && "opacity-45"
                )}
              >
                {/* Exact SVG-aligned Colored Commit Node Dot */}
                <span
                  style={{
                    left: nodeX - 8,
                    backgroundColor: isDone
                      ? task.color
                      : isActive
                        ? `color-mix(in srgb, ${task.color} 18%, var(--surface))`
                        : "var(--surface)",
                    boxShadow:
                      isDone || isActive
                        ? `0 0 0 3px color-mix(in srgb, ${task.color} 18%, transparent)`
                        : "0 0 0 1.5px rgba(128,128,140,0.25)",
                  }}
                  className="absolute top-1/2 z-10 grid size-4 -translate-y-1/2 place-items-center rounded-full transition-all duration-200"
                >
                  {isDone ? (
                    <motion.span
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.18, ease: SILK_EASE }}
                    >
                      <Check className="size-2.5 text-white" strokeWidth={2.8} />
                    </motion.span>
                  ) : isActive ? (
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.0,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        borderColor: `${task.color} transparent transparent transparent`,
                      }}
                      className="size-2.5 rounded-full border-[1.75px]"
                    />
                  ) : (
                    <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                  )}
                </span>

                {/* Unboxed Commit Content */}
                <div
                  className={cn(
                    "min-w-0 flex-1 pl-[46px] transition-transform duration-200",
                    task.lane === 1 && "pl-[54px]"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{
                        backgroundColor: `color-mix(in srgb, ${task.color} 13%, transparent)`,
                        color: task.color,
                      }}
                      className="shrink-0 rounded-[4.5px] px-1.5 py-[0.5px] text-[8.5px] font-medium tabular-nums"
                    >
                      {task.stepNum}
                    </span>

                    <p className="truncate text-[11.5px] font-medium tracking-[-0.012em] text-foreground">
                      {task.label}
                    </p>
                  </div>

                  <div className="mt-0.5 flex items-center gap-2 text-[9.5px] text-muted-foreground/80 tabular-nums">
                    <span
                      style={{ color: isDone || isActive ? task.color : undefined }}
                      className="inline-flex shrink-0 items-center gap-0.5 font-medium"
                    >
                      <GitBranch className="size-2.5 opacity-80" strokeWidth={2} />
                      <span>{task.branch}</span>
                    </span>
                    <span className="opacity-40">·</span>
                    <span className="truncate">{task.meta}</span>
                  </div>
                </div>

                {/* Right: Commit Hash + Elapsed Duration / Running Shimmer */}
                <div className="flex shrink-0 flex-col items-end gap-0.5 text-right tabular-nums">
                  {isActive ? (
                    <span className="relative overflow-hidden rounded-[4.5px] bg-black/[0.05] px-1.5 py-[1px] text-[9px] font-medium text-foreground dark:bg-white/[0.08]">
                      <span className="relative z-10">Committing...</span>
                      <motion.span
                        aria-hidden="true"
                        initial={{ x: "-100%" }}
                        animate={{ x: "220%" }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/20"
                      />
                    </span>
                  ) : (
                    <span
                      style={isDone ? { color: task.color } : undefined}
                      className={cn(
                        "inline-flex items-center gap-1 text-[9.5px] font-medium",
                        !isDone && "text-muted-foreground/55"
                      )}
                    >
                      <GitCommitHorizontal className="size-3 opacity-75" strokeWidth={1.9} />
                      <span>{task.hash}</span>
                    </span>
                  )}
                  <span className="text-[9px] text-muted-foreground/65">
                    {isDone ? task.duration : isActive ? "live" : "queued"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unboxed Clean Commit Summary Rail */}
      <AnimatePresence>
        {isAllDone && (
          <motion.div
            initial={{ opacity: 0, y: 5, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            className="flex items-center justify-between gap-2 border-t border-black/[0.05] pt-2.5 dark:border-white/[0.06]"
          >
            <div className="flex min-w-0 items-center gap-2 text-[10.5px] tabular-nums">
              <span className="inline-flex size-2 rounded-full bg-emerald-500 ring-[3px] ring-emerald-500/20" />
              <span className="truncate font-medium text-foreground">
                HEAD · {workspaceName.trim() || "Workspace"} live
              </span>
              <span className="hidden text-muted-foreground/75 @min-[640px]:inline">
                4/4 commits · {stackCount} modules · {teamCount + 1} seats · 504ms
              </span>
            </div>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-[6.5px] bg-[#f1f3f7] px-2 text-[9.5px] font-medium text-foreground transition-colors hover:bg-[#e6e8ef] dark:bg-[#22222f] dark:hover:bg-[#2b2b3a]"
            >
              <RotateCcw className="size-2.5" strokeWidth={2.1} />
              <span>Replay</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
