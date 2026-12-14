"use client";


import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { ContextSourceId, AgentContextRouterProps } from "./types";
import { SILK_EASE, SOURCE_MOTES, CANVAS_W, CANVAS_H, SOURCES, SYNTHESIS_BULLETS } from "./constants";
import { BrandSourceGlyph, ClaudeSmallMark } from "./icons";
import { ShimmerText, MorphText, StreamWords, TaperedSvgBeam } from "./parts";

export type { ContextSourceId } from "./types";
export type { AgentContextRouterProps } from "./types";

export default function AgentContextRouter({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentContextRouterProps) {
  const timersRef = useRef<number[]>([]);
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [enabled, setEnabled] = useState<Record<ContextSourceId, boolean>>({
    github: true,
    notion: true,
    linear: true,
    slack: true,
  });
  const [phase, setPhase] = useState<"skeleton" | "routing" | "streaming" | "ready">(
    interactive ? "skeleton" : "ready"
  );
  const [shownBullets, setShownBullets] = useState<number>(
    interactive ? 0 : SYNTHESIS_BULLETS.length
  );
  const [hoveredCite, setHoveredCite] = useState<ContextSourceId | null>(null);
  const [mistBurst, setMistBurst] = useState<{
    id: ContextSourceId;
    mode: "evaporate" | "coalesce";
    key: number;
  } | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!interactive) return;
    clearTimers();
    setPhase("skeleton");
    setShownBullets(0);

    const t1 = window.setTimeout(() => {
      setPhase("routing");
      if (soundEnabled) playSound("tick");
    }, 480);

    const t2 = window.setTimeout(() => {
      setPhase("streaming");
      setShownBullets(1);
    }, 1480);

    const t3 = window.setTimeout(() => {
      setShownBullets(2);
    }, 2320);

    const t4 = window.setTimeout(() => {
      setPhase("ready");
      if (soundEnabled) playSound("copy");
    }, 3120);

    timersRef.current.push(t1, t2, t3, t4);
    return clearTimers;
  }, [interactive, clearTimers, soundEnabled]);

  const toggleSource = (id: ContextSourceId) => {
    if (!interactive) return;
    setEnabled((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (prev[id] && activeCount <= 1) return prev;
      const nextVal = !prev[id];
      if (!nextVal) {
        if (soundEnabled) playSound("morph");
        setMistBurst({ id, mode: "evaporate", key: Date.now() });
      } else {
        if (soundEnabled) playSound("tick");
        setMistBurst({ id, mode: "coalesce", key: Date.now() });
      }
      return { ...prev, [id]: nextVal };
    });
  };

  const activeSources = SOURCES.filter((s) => enabled[s.id]);
  const totalTokens = activeSources.reduce((acc, s) => acc + s.tokens, 0);
  const budgetRatio = Math.min(1, totalTokens / 12000);
  const confidencePct = Math.round(
    (activeSources.reduce((acc, s) => acc + s.score, 0) /
      Math.max(1, activeSources.length)) *
      100
  );

  const ringCircumference = 2 * Math.PI * 16;

  // Strictly bottom-only whisper shadow (zero top glow bleed)
  const bottomShadow =
    "shadow-[0_6px_14px_-8px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none";

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[696px] flex-col font-sans select-none",
        className
      )}
    >
      {/* MINIMAL FLOATING TOP BAR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <Layers className="size-3.5 text-muted-foreground" strokeWidth={1.85} />
          <span className="text-[13px] font-medium tracking-[-0.018em] text-foreground">
            Context Router
          </span>
          <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
            <MorphText text={`${activeSources.length}/4 active`} />
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground tabular-nums">
          <span>
            <MorphText
              text={`${(totalTokens / 1000).toFixed(1)}k`}
              className="font-medium text-foreground/85"
            />{" "}
            / 12k tok
          </span>
          <span className="opacity-35">·</span>
          <span>
            <MorphText
              text={`${confidencePct}%`}
              className="font-medium text-emerald-600 dark:text-emerald-400"
            />{" "}
            grounded
          </span>
        </div>
      </div>

      {/* PRE-RESERVED FIXED-HEIGHT 3-STAGE CONVERGENCE CANVAS */}
      <div className="no-scrollbar w-full overflow-x-auto pb-2">
        <div
          className="relative mx-auto"
          style={{ width: CANVAS_W, height: CANVAS_H }}
        >
          {/* RAZOR-THIN SYMMETRIC CUBIC BÉZIER WIRES + SYNCHRONIZED TAPERED FILAMENT BEAMS */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            {SOURCES.map((s, idx) => {
              const isOn = enabled[s.id];
              const isLit = hoveredCite === s.id;
              const d = `M 204 ${s.y} C 242 ${s.y}, 242 143, 280 143`;
              const showPulse = isOn && phase !== "skeleton";

              return (
                <g key={s.id}>
                  <path
                    d={d}
                    stroke={isLit ? s.color : isOn ? s.color : "currentColor"}
                    strokeOpacity={isLit ? 0.52 : isOn ? 0.18 : 0.1}
                    strokeWidth={isLit ? 1.3 : 1.05}
                    strokeDasharray={isOn ? undefined : "3 3"}
                    strokeLinecap="round"
                    className={!isOn ? "text-foreground" : undefined}
                  />

                  {showPulse && (
                    <TaperedSvgBeam
                      key={`beam-${s.id}-${isLit ? "lit" : "idle"}`}
                      d={d}
                      color={s.color}
                      duration={isLit ? 0.95 : 1.55}
                      delay={isLit ? 0 : idx * 0.34}
                      repeatDelay={isLit ? 0.25 : 1.05}
                      emphasized={isLit}
                    />
                  )}
                </g>
              );
            })}

            {/* Gate -> Synthesis Fine Hairline Bridge */}
            <path
              d="M 416 143 L 462 143"
              stroke={phase !== "skeleton" ? primaryColor : "currentColor"}
              strokeOpacity={phase !== "skeleton" ? 0.26 : 0.12}
              strokeWidth="1.15"
              strokeLinecap="round"
              className={phase === "skeleton" ? "text-foreground" : undefined}
            />
            {phase !== "skeleton" && activeSources.length > 0 && (
              <TaperedSvgBeam
                key={`beam-out-${phase === "streaming" || phase === "routing" ? "fast" : "calm"}`}
                d="M 416 143 L 462 143"
                color={primaryColor}
                duration={phase === "streaming" || phase === "routing" ? 0.85 : 1.35}
                delay={0.45}
                repeatDelay={phase === "streaming" || phase === "routing" ? 0.2 : 1.0}
                emphasized={phase === "streaming"}
              />
            )}
          </svg>

          {/* STAGE 1 (LEFT): 4 INTERACTIVE BRAND KNOWLEDGE SOURCES (Larger Icons + Subtle Hover Gradient) */}
          {SOURCES.map((s) => {
            const isOn = enabled[s.id];
            const isLit = hoveredCite === s.id;
            const showMist = mistBurst?.id === s.id;

            return (
              <div
                key={s.id}
                style={{ left: 0, top: s.y, width: 204, transform: "translateY(-50%)" }}
                className="absolute z-20 overflow-visible"
              >
                {showMist && mistBurst && (
                  <span
                    key={mistBurst.key}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-visible"
                  >
                    {SOURCE_MOTES.map((m, idx) =>
                      mistBurst.mode === "evaporate" ? (
                        <motion.span
                          key={idx}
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
                            backgroundColor: s.color,
                          }}
                          className="absolute rounded-full"
                        />
                      ) : (
                        <motion.span
                          key={idx}
                          initial={{ opacity: 0, x: m.dx, y: m.dy * 0.6, scale: 0.4 }}
                          animate={{
                            opacity: [0, 0.85, 0],
                            x: 0,
                            y: 0,
                            scale: [0.4, 1, 0.15],
                          }}
                          transition={{
                            duration: m.duration * 0.72,
                            delay: m.delay,
                            ease: SILK_EASE,
                          }}
                          style={{
                            left: `${m.leftPct}%`,
                            top: `${m.topPct}%`,
                            width: m.size,
                            height: m.size,
                            backgroundColor: s.color,
                          }}
                          className="absolute rounded-full"
                        />
                      )
                    )}
                  </span>
                )}

                {phase === "skeleton" ? (
                  <div
                    className={cn(
                      "relative h-[56px] w-full overflow-hidden rounded-[12px] border border-black/[0.07] bg-white p-2.5 dark:border-transparent dark:bg-[#19191e]",
                      bottomShadow
                    )}
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={{ x: ["-100%", "220%"] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-black/[0.04] to-transparent dark:via-white/[0.05]"
                    />
                    <div className="h-2.5 w-24 rounded-[4px] bg-black/[0.06] dark:bg-white/[0.07]" />
                    <div className="mt-2.5 h-2 w-16 rounded-[4px] bg-black/[0.04] dark:bg-white/[0.045]" />
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    onClick={() => toggleSource(s.id)}
                    onMouseEnter={() => setHoveredCite(s.id)}
                    onMouseLeave={() => setHoveredCite(null)}
                    whileTap={{ scale: 0.975, y: 1 }}
                    transition={{ type: "spring", stiffness: 460, damping: 28 }}
                    style={
                      isLit && isOn
                        ? {
                            backgroundImage: `linear-gradient(95deg, color-mix(in srgb, ${s.color} 7%, transparent) 0%, transparent 72%)`,
                          }
                        : undefined
                    }
                    className={cn(
                      "relative flex h-[56px] w-full cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-[12px] border bg-white px-2.5 text-left transition-all duration-200 outline-none dark:border-transparent dark:bg-[#19191e]",
                      isOn
                        ? cn(
                            "border-black/[0.08] hover:border-black/[0.14] dark:hover:bg-[#1f1f26]",
                            bottomShadow
                          )
                        : "border-dashed border-black/[0.08] opacity-45 hover:opacity-75 dark:bg-[#141418]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-[8.5px] bg-black/[0.035] dark:bg-white/[0.06]">
                        <BrandSourceGlyph id={s.id} />
                      </span>
                      <div className="min-w-0">
                        <ShimmerText
                          text={s.label}
                          active={phase === "routing" && isOn}
                          className="block truncate text-[12px] leading-tight"
                        />
                        <div className="mt-[2.5px] truncate text-[10px] text-muted-foreground">
                          {s.sub}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 text-[10px] font-medium text-muted-foreground tabular-nums">
                      {isOn ? s.score.toFixed(2) : "Off"}
                    </span>
                  </motion.button>
                )}
              </div>
            );
          })}

          {/* STAGE 2 (CENTER): RERANKER & LIVE TOKEN BUDGET HUB */}
          <div
            style={{
              left: 280,
              top: 143,
              width: 136,
              transform: "translateY(-50%)",
            }}
            className="absolute z-20"
          >
            <div
              className={cn(
                "relative flex flex-col items-center rounded-[14px] border border-black/[0.08] bg-white px-3 py-3.5 text-center dark:border-transparent dark:bg-[#19191f]",
                bottomShadow
              )}
            >
              <div className="relative grid size-11 place-items-center">
                <svg viewBox="0 0 40 40" className="size-11 -rotate-90" fill="none">
                  <circle
                    cx="20"
                    cy="20"
                    r="16"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="text-black/[0.07] dark:text-white/[0.08]"
                  />
                  <motion.circle
                    cx="20"
                    cy="20"
                    r="16"
                    stroke={primaryColor}
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    animate={{
                      strokeDashoffset:
                        ringCircumference *
                        (1 - (phase === "skeleton" ? 0 : budgetRatio)),
                    }}
                    transition={{ duration: 0.55, ease: SILK_EASE }}
                  />
                </svg>
                <span className="absolute text-[10.5px] font-semibold text-foreground tabular-nums">
                  {Math.round(budgetRatio * 100)}%
                </span>
              </div>

              <div className="mt-2">
                <ShimmerText
                  text="Context Gate"
                  active={phase === "routing"}
                  className="block text-[11.5px]"
                />
                <span className="mt-0.5 block text-[9.5px] text-muted-foreground tabular-nums">
                  <MorphText
                    text={
                      phase === "routing"
                        ? "Reranking..."
                        : `${(totalTokens / 1000).toFixed(1)}k packed`
                    }
                  />
                </span>
              </div>

              <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2 py-[2px] text-[9.5px] font-medium text-muted-foreground dark:bg-white/[0.06]">
                <ClaudeSmallMark className="size-2.5" />
                <span>Sonnet 3.7</span>
              </div>
            </div>
          </div>

          {/* STAGE 3 (RIGHT): STRUCTURED GROUNDED SYNTHESIS CARD (Zero Green Shimmer!) */}
          <div
            style={{
              left: 462,
              top: 143,
              width: 234,
              transform: "translateY(-50%)",
            }}
            className="absolute z-20"
          >
            <div
              className={cn(
                "flex min-h-[214px] flex-col justify-between rounded-[14px] border border-black/[0.08] bg-white p-3.5 dark:border-transparent dark:bg-[#19191f]",
                bottomShadow
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-black/[0.055] pb-2 dark:border-white/[0.055]">
                  {phase === "streaming" || phase === "routing" ? (
                    <ShimmerText
                      text={phase === "routing" ? "Reranking..." : "Synthesizing..."}
                      active
                      className="text-[11.5px]"
                    />
                  ) : (
                    <MorphText
                      text="Synthesis"
                      className="text-[11.5px] font-medium text-foreground"
                    />
                  )}
                  <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                    <MorphText text={`${activeSources.length} cited`} />
                  </span>
                </div>

                {phase === "skeleton" || phase === "routing" ? (
                  <div className="mt-3 space-y-2.5">
                    {["w-full", "w-[90%]", "w-[95%]", "w-[72%]"].map((w, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "relative h-2.5 overflow-hidden rounded-[4px] bg-black/[0.05] dark:bg-white/[0.06]",
                          w
                        )}
                      >
                        <motion.span
                          aria-hidden="true"
                          animate={{ x: ["-100%", "220%"] }}
                          transition={{
                            duration: 1.25,
                            repeat: Infinity,
                            delay: idx * 0.08,
                            ease: "easeInOut",
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent dark:via-white/[0.12]"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {SYNTHESIS_BULLETS.slice(0, shownBullets).map((b, bIdx) => (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: bIdx * 0.08, ease: SILK_EASE }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-medium text-foreground">
                            {b.lead}
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {b.cites.map((c) => {
                              const src = SOURCES.find((s) => s.id === c.id)!;
                              const isOn = enabled[c.id];
                              const isLit = hoveredCite === c.id;
                              return (
                                <span
                                  key={c.id}
                                  onMouseEnter={() => setHoveredCite(c.id)}
                                  onMouseLeave={() => setHoveredCite(null)}
                                  style={{
                                    backgroundColor: isLit
                                      ? src.color
                                      : `color-mix(in srgb, ${src.color} 12%, transparent)`,
                                    color: isLit ? "#ffffff" : src.color,
                                  }}
                                  className={cn(
                                    "inline-flex size-[16px] cursor-pointer items-center justify-center rounded-[4px] text-[9.5px] font-semibold tabular-nums transition-all",
                                    !isOn && "opacity-35"
                                  )}
                                >
                                  {c.num}
                                </span>
                              );
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-[1.48] text-muted-foreground">
                          <StreamWords
                            key={`${b.id}-${shownBullets >= bIdx + 1 ? "on" : "off"}`}
                            text={b.body}
                            animate={interactive}
                            wordDelay={0.048}
                            startDelay={0.08}
                            showCursor={phase === "streaming" && bIdx === shownBullets - 1}
                          />
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2 text-[10px] text-muted-foreground/75 tabular-nums dark:border-white/[0.05]">
                <span>Hover pills to trace</span>
                <span>312ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
