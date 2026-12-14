"use client";


import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Terminal } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { ArenaModelId, AgentModelArenaProps } from "./types";
import { SILK_EASE, CANDIDATES } from "./constants";
import { BrandModelIcon } from "./icons";
import { ShimmerText, MorphText, StreamWords, TypewriterLine, TaperedSvgBeam } from "./parts";

export type { ArenaModelId } from "./types";
export type { AgentModelArenaProps } from "./types";

export default function AgentModelArena({
  className,
  accent = "#3186FF",
  soundEnabled = true,
  interactive = true,
}: AgentModelArenaProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const removedDiffRef = useRef<HTMLDivElement | null>(null);
  const primaryColor = accent && accent !== "#141416" ? accent : "#3186FF";

  const [phase, setPhase] = useState<"skeleton" | "racing" | "settled">(
    interactive ? "skeleton" : "settled"
  );
  const [raceTick, setRaceTick] = useState<0 | 1>(0);
  const [winnerId, setWinnerId] = useState<ArenaModelId>("antigravity");
  const [hoveredId, setHoveredId] = useState<ArenaModelId | null>(null);
  const [applied, setApplied] = useState(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!interactive) return;
    clearTimers();
    setPhase("skeleton");
    setRaceTick(0);
    setWinnerId("antigravity");
    setApplied(false);

    const t1 = window.setTimeout(() => {
      setPhase("racing");
      if (soundEnabled) playSound("tick");
    }, 520);

    const t1b = window.setTimeout(() => {
      setRaceTick(1);
    }, 1320);

    const t2 = window.setTimeout(() => {
      setPhase("settled");
      if (soundEnabled) playSound("copy");
    }, 2250);

    timersRef.current.push(t1, t1b, t2);
    return clearTimers;
  }, [interactive, clearTimers, soundEnabled]);

  const winner = CANDIDATES.find((c) => c.id === winnerId) ?? CANDIDATES[0];
  const winnerIdx = CANDIDATES.findIndex((c) => c.id === winnerId);
  const winnerColor = winner.id === "cursor" ? primaryColor : winner.color;

  // Strictly subtle downward shadow only (zero top bleed)
  const bottomShadow =
    "shadow-[0_6px_14px_-8px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none";

  // 4-column centers across a 660px viewBox for crisp orthogonal convergence bracket
  const colCenters = [79, 246, 414, 581];

  return (
    /* DISTINCT VERTICAL ARENA LAYOUT: PROMPT STRIP -> 4-COLUMN MODEL DECK -> CONVERGING BRACKET -> FULL-WIDTH DIFF */
    <div className="@container w-full">
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-[660px] flex-col font-sans select-none",
          className
        )}
      >
        {/* TOP COMPACT PROMPT STRIP */}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-black/[0.08] bg-white px-3.5 py-2.5 dark:border-transparent dark:bg-[#19191f]",
            bottomShadow
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-black/[0.045] px-1.5 py-[2px] text-[10px] font-medium text-muted-foreground dark:bg-white/[0.06]">
              <Terminal className="size-2.5" strokeWidth={2} />
              <span>Prompt</span>
            </span>
            <span className="truncate text-[12px] font-medium text-foreground">
              <TypewriterLine
                text="Fix stale AbortController race in use-auth.ts"
                animate={interactive}
                charMs={18}
              />
            </span>
          </div>

          <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
            <MorphText
              text={
                phase === "skeleton"
                  ? "Dispatching..."
                  : phase === "racing"
                    ? raceTick === 0
                      ? "Evaluating 4 models"
                      : "Cross-scoring diffs"
                    : `${winner.name} · ${winner.score}%`
              }
            />
          </span>
        </div>

        {/* SUBTLE FAN-OUT HAIRLINE BRACKET (TOP STRIP -> 4 MODEL CARDS) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 660 28"
          className="pointer-events-none hidden h-[28px] w-full @min-[640px]:block"
          fill="none"
        >
          {colCenters.map((cx, i) => {
            const isSel = phase === "settled" && i === winnerIdx;
            const d = `M 330 0 L 330 10 Q 330 14 ${cx > 330 ? 334 : 326} 14 L ${cx > 330 ? cx - 4 : cx + 4} 14 Q ${cx} 14 ${cx} 18 L ${cx} 28`;
            const colColor = CANDIDATES[i].id === "cursor" ? primaryColor : CANDIDATES[i].color;
            return (
              <g key={`top-${cx}`}>
                <path
                  d={d}
                  stroke={isSel ? winnerColor : "currentColor"}
                  strokeOpacity={isSel ? 0.45 : 0.12}
                  strokeWidth={isSel ? 1.25 : 1.05}
                  strokeDasharray={isSel || phase === "racing" ? undefined : "3 3"}
                  strokeLinecap="round"
                  className={!isSel ? "text-foreground" : undefined}
                />
                {phase === "racing" && (
                  <TaperedSvgBeam
                    d={d}
                    color={colColor}
                    duration={1.05}
                    delay={i * 0.14}
                    repeatDelay={0.5}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* MIDDLE: 4-COLUMN HORIZONTAL FRONTIER MODEL BENCHMARK DECK */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 @min-[640px]:mt-0 @min-[640px]:grid-cols-4">
          {CANDIDATES.map((c, idx) => {
            const isWinner = phase === "settled" && c.id === winnerId;
            const isHovered = hoveredId === c.id;
            const tintCol = c.id === "cursor" ? primaryColor : c.color;

            if (phase === "skeleton") {
              return (
                <div
                  key={`sk-${c.id}`}
                  className={cn(
                    "relative h-[92px] overflow-hidden rounded-[12px] border border-black/[0.07] bg-white p-3 dark:border-transparent dark:bg-[#19191f]",
                    bottomShadow
                  )}
                >
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ["-100%", "220%"] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      delay: idx * 0.08,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-black/[0.04] to-transparent dark:via-white/[0.05]"
                  />
                  <div className="size-7 rounded-[8px] bg-black/[0.055] dark:bg-white/[0.065]" />
                  <div className="mt-3 h-2.5 w-16 rounded-[4px] bg-black/[0.06] dark:bg-white/[0.07]" />
                  <div className="mt-1.5 h-2 w-12 rounded-[4px] bg-black/[0.04] dark:bg-white/[0.045]" />
                </div>
              );
            }

            return (
              <motion.button
                key={c.id}
                type="button"
                onMouseEnter={() => setHoveredId(c.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setWinnerId(c.id);
                  setApplied(false);
                  setPhase("settled");
                }}
                whileTap={{ scale: 0.975, y: 1 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
                style={
                  isHovered || isWinner
                    ? {
                        backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${tintCol} ${isWinner ? "7%" : "5%"}, transparent) 0%, transparent 78%)`,
                      }
                    : undefined
                }
                className={cn(
                  "relative flex h-[92px] cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border bg-white p-3 text-left transition-all duration-200 outline-none dark:border-transparent dark:bg-[#19191f]",
                  isWinner
                    ? cn("border-black/[0.15] dark:bg-[#202028]", bottomShadow)
                    : cn(
                        "border-black/[0.075] opacity-75 hover:border-black/[0.14] hover:opacity-100 dark:hover:bg-[#1e1e26]",
                        bottomShadow
                      )
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="grid size-7.5 shrink-0 place-items-center rounded-[8px] bg-black/[0.035] dark:bg-white/[0.06]">
                    <BrandModelIcon id={c.id} className="size-[18px]" />
                  </span>

                  {isWinner && (
                    <motion.span
                      layoutId={`${uid}-crown`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      style={{
                        backgroundColor: `color-mix(in srgb, ${tintCol} 12%, transparent)`,
                        color: tintCol,
                      }}
                      className="rounded-[5px] px-1.5 py-[1px] text-[9px] font-semibold"
                    >
                      Picked
                    </motion.span>
                  )}
                </div>

                <div>
                  <ShimmerText
                    text={c.name}
                    active={phase === "racing"}
                    className="block truncate text-[12px] leading-tight"
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
                    <MorphText
                      text={
                        phase === "racing"
                          ? raceTick === 0
                            ? c.statusVerb
                            : c.statusVerb2
                          : c.latency
                      }
                    />
                    <MorphText
                      text={phase === "racing" ? "···" : `${c.score}%`}
                      style={isWinner ? { color: tintCol } : undefined}
                      className={cn(isWinner && "font-semibold")}
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* CONVERGING HAIRLINE BRACKET (4 MODEL CARDS -> WINNING DIFF INSPECTOR) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 660 32"
          className="pointer-events-none hidden h-[32px] w-full @min-[640px]:block"
          fill="none"
        >
          {colCenters.map((cx, i) => {
            const isSel = phase === "settled" && i === winnerIdx;
            const d = `M ${cx} 0 L ${cx} 12 Q ${cx} 16 ${cx > 330 ? cx - 4 : cx + 4} 16 L ${cx > 330 ? 334 : 326} 16 Q 330 16 330 20 L 330 32`;
            return (
              <g key={`bot-${cx}`}>
                <path
                  d={d}
                  stroke={isSel ? winnerColor : "currentColor"}
                  strokeOpacity={isSel ? 0.42 : 0.11}
                  strokeWidth={isSel ? 1.25 : 1.05}
                  strokeDasharray={isSel ? undefined : "3 3"}
                  strokeLinecap="round"
                  className={!isSel ? "text-foreground" : undefined}
                />
                {isSel && (
                  <TaperedSvgBeam
                    key={`pulse-${winnerId}`}
                    d={d}
                    color={winnerColor}
                    duration={1.2}
                    repeatDelay={0.95}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* BOTTOM: FULL-WIDTH WINNING PATCH DIFF & CONSENSUS INSPECTOR */}
        <div
          className={cn(
            "mt-2.5 rounded-[14px] border border-black/[0.08] bg-white p-3.5 @min-[640px]:mt-0 dark:border-transparent dark:bg-[#141416]",
            bottomShadow
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {phase !== "settled" ? (
              <motion.div
                key="diff-skel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2.5 py-1"
              >
                <ShimmerText
                  text={phase === "racing" ? "Comparing 4 candidate patches..." : "Preparing arena..."}
                  active
                  className="block text-[11.5px]"
                />
                <div className="h-6 w-full rounded-[6px] bg-black/[0.04] dark:bg-white/[0.05]" />
                <div className="h-6 w-[84%] rounded-[6px] bg-black/[0.04] dark:bg-white/[0.05]" />
              </motion.div>
            ) : (
              <motion.div
                key={`winner-${winner.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandModelIcon id={winner.id} className="size-4" />
                    <span className="text-[12.5px] font-medium text-foreground">
                      {winner.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {winner.version}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-medium tabular-nums">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        +{winner.delta.added}
                      </span>
                      <span className="text-rose-600 dark:text-rose-400">
                        −{winner.delta.removed}
                      </span>
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("copy");
                      if (!applied && removedDiffRef.current) {
                        triggerPixelDispersion({
                          element: removedDiffRef.current,
                          label: winner.removedLine,
                          accent: "#e11d48",
                          direction: "up-right",
                          intensity: "subtle",
                          durationScale: 0.9,
                          maxParticles: 640,
                        });
                      }
                      setApplied(true);
                    }}
                    className={cn(
                      "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                      applied
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : "bg-foreground text-background hover:opacity-90"
                    )}
                  >
                    {applied && <Check className="size-3" strokeWidth={2.4} />}
                    <span>{applied ? "Patch merged" : "Merge patch"}</span>
                  </motion.button>
                </div>

                {/* Clean 2-Line Patch Diff Preview — Live Character Typewriter Print */}
                <div className="mt-2.5 overflow-hidden rounded-[8px] border border-black/[0.06] text-[11px] dark:border-white/[0.06]">
                  <AnimatePresence initial={false}>
                    {!applied && (
                      <motion.div
                        ref={removedDiffRef}
                        initial={{ opacity: 1, height: "auto" }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          paddingTop: 0,
                          paddingBottom: 0,
                          overflow: "hidden",
                          transition: {
                            opacity: { duration: 0.04 },
                            height: { duration: 0.3, delay: 0.2, ease: SILK_EASE },
                            paddingTop: { duration: 0.3, delay: 0.2, ease: SILK_EASE },
                            paddingBottom: { duration: 0.3, delay: 0.2, ease: SILK_EASE },
                          },
                        }}
                        className="flex items-center gap-2 bg-rose-500/[0.08] px-2.5 py-1 text-rose-700 dark:bg-[#45191d]/70 dark:text-rose-300"
                      >
                        <span className="w-2.5 shrink-0 font-medium select-none">−</span>
                        <TypewriterLine
                          key={`rem-${winner.id}`}
                          text={winner.removedLine}
                          animate={interactive}
                          charMs={10}
                          startDelayMs={40}
                          className="min-w-0 flex-1"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="flex items-center gap-2 bg-emerald-500/[0.08] px-2.5 py-1 text-emerald-800 dark:bg-[#193220]/70 dark:text-emerald-300">
                    <span className="w-2.5 shrink-0 font-medium select-none">+</span>
                    <TypewriterLine
                      key={`add-${winner.id}`}
                      text={winner.addedLine}
                      animate={interactive}
                      charMs={14}
                      startDelayMs={260}
                      className="min-w-0 flex-1"
                    />
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground">
                  <StreamWords
                    key={`rat-${winner.id}`}
                    text={winner.rationale}
                    animate={interactive}
                    wordDelay={0.042}
                    startDelay={0.18}
                  />
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
