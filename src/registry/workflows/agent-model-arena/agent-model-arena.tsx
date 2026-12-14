"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Terminal } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export type ArenaModelId = "antigravity" | "claude" | "cursor" | "gemini";

export interface AgentModelArenaProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface ArenaCandidate {
  id: ArenaModelId;
  name: string;
  version: string;
  color: string;
  latency: string;
  score: number;
  statusVerb: string;
  statusVerb2: string;
  rationale: string;
  removedLine: string;
  addedLine: string;
  delta: { added: number; removed: number };
}

const CANDIDATES: ArenaCandidate[] = [
  {
    id: "antigravity",
    name: "Antigravity",
    version: "Agentic v2",
    color: "#3186FF",
    latency: "290ms",
    score: 99,
    statusVerb: "Tracing AST...",
    statusVerb2: "Scoring diff...",
    rationale: "Cleanest AbortController cleanup with zero extra ref allocations · 3/4 judges agreed",
    removedLine: "fetchSession(uid).then(setUser);",
    addedLine: "const ctrl = new AbortController(); fetchSession(uid, { signal: ctrl.signal });",
    delta: { added: 11, removed: 4 },
  },
  {
    id: "claude",
    name: "Claude",
    version: "Sonnet 3.7",
    color: "#D97757",
    latency: "380ms",
    score: 97,
    statusVerb: "Reasoning...",
    statusVerb2: "Guarding epoch...",
    rationale: "Guards out-of-order responses with a monotonic request epoch counter",
    removedLine: "const data = await fetchSession(uid); setUser(data);",
    addedLine: "const id = ++reqRef.current; if (id === reqRef.current) setUser(data);",
    delta: { added: 14, removed: 5 },
  },
  {
    id: "cursor",
    name: "Cursor",
    version: "Composer",
    color: "#27272a",
    latency: "410ms",
    score: 94,
    statusVerb: "Diffing...",
    statusVerb2: "Deduplicating...",
    rationale: "Deduplicates concurrent refresh promises across simultaneous route mounts",
    removedLine: "return refreshSession(token);",
    addedLine: "return (inflightRef.current ??= refreshSession(token));",
    delta: { added: 9, removed: 3 },
  },
  {
    id: "gemini",
    name: "Gemini",
    version: "2.5 Pro",
    color: "#08B962",
    latency: "340ms",
    score: 96,
    statusVerb: "Verifying...",
    statusVerb2: "Checking types...",
    rationale: "Transitions auth state through an atomic reducer barrier with unmount guard",
    removedLine: "setStatus('ready'); setUser(payload);",
    addedLine: "dispatch({ type: 'HYDRATED', epoch, payload });",
    delta: { added: 12, removed: 6 },
  },
];

/* AUTHENTIC OFFICIAL BRAND SVGs (Antigravity · Claude · Cursor · Gemini) */
function BrandModelIcon({
  id,
  className = "size-5",
}: {
  id: ArenaModelId;
  className?: string;
}) {
  const uid = useId();

  if (id === "claude") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
          fill="#D97757"
        />
      </svg>
    );
  }

  if (id === "cursor") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        fillRule="evenodd"
        className={cn(className, "text-foreground")}
        aria-hidden="true"
      >
        <path d="M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z" />
      </svg>
    );
  }

  if (id === "gemini") {
    const g0 = `${uid}-g0`;
    const g1 = `${uid}-g1`;
    const g2 = `${uid}-g2`;
    const d =
      "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d={d} fill="#3186FF" />
        <path d={d} fill={`url(#${g0})`} />
        <path d={d} fill={`url(#${g1})`} />
        <path d={d} fill={`url(#${g2})`} />
        <defs>
          <linearGradient id={g0} gradientUnits="userSpaceOnUse" x1="7" x2="11" y1="15.5" y2="12">
            <stop stopColor="#08B962" />
            <stop offset="1" stopColor="#08B962" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g1} gradientUnits="userSpaceOnUse" x1="8" x2="11.5" y1="5.5" y2="11">
            <stop stopColor="#F94543" />
            <stop offset="1" stopColor="#F94543" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g2} gradientUnits="userSpaceOnUse" x1="3.5" x2="17.5" y1="13.5" y2="12">
            <stop stopColor="#FABC12" />
            <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  const maskId = `${uid}-am`;
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="1" width="24" height="23">
        <path
          d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z"
          fill="#ffffff"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <rect x="0" y="0" width="24" height="24" fill="#3186FF" />
        <circle cx="4" cy="10" r="8" fill="#00B95C" opacity="0.85" />
        <circle cx="9" cy="3" r="6.5" fill="#FBBC04" opacity="0.9" />
        <circle cx="19" cy="6" r="7" fill="#FC413D" opacity="0.88" />
        <circle cx="14" cy="19" r="9" fill="#3186FF" opacity="0.92" />
      </g>
    </svg>
  );
}

function ShimmerText({
  text,
  active,
  className,
}: {
  text: string;
  active: boolean;
  className?: string;
}) {
  if (!active) {
    return <span className={cn("font-medium text-foreground", className)}>{text}</span>;
  }
  return (
    <motion.span
      animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 35%, color-mix(in srgb, currentColor 28%, transparent) 50%, currentColor 65%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className={cn("font-medium text-foreground", className)}
    >
      {text}
    </motion.span>
  );
}

/** Optical vertical blur-morph for live status verbs, model labels & scores */
function MorphText({
  text,
  className,
  style,
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)} style={style}>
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

/** Word-by-word soft blur-print streaming (AI rationale output) */
function StreamWords({
  text,
  animate = true,
  wordDelay = 0.045,
  startDelay = 0,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
  startDelay?: number;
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
              duration: 0.25,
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
    </span>
  );
}

/** Smooth character-by-character typewriter with vanishing razor caret */
function TypewriterLine({
  text,
  animate = true,
  charMs = 16,
  startDelayMs = 0,
  className,
}: {
  text: string;
  animate?: boolean;
  charMs?: number;
  startDelayMs?: number;
  className?: string;
}) {
  const [count, setCount] = useState(animate ? 0 : text.length);
  const [started, setStarted] = useState(!animate || startDelayMs === 0);

  useEffect(() => {
    if (!animate) {
      setCount(text.length);
      setStarted(true);
      return;
    }
    setCount(0);
    setStarted(startDelayMs === 0);

    let iv: number | undefined;
    const t = window.setTimeout(() => {
      setStarted(true);
      let idx = 0;
      iv = window.setInterval(() => {
        idx += 1;
        setCount(idx);
        if (idx >= text.length && iv !== undefined) {
          window.clearInterval(iv);
        }
      }, charMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(t);
      if (iv !== undefined) window.clearInterval(iv);
    };
  }, [text, animate, charMs, startDelayMs]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && started && count < text.length;

  return (
    <span className={cn("inline-flex min-w-0 items-center", className)}>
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

/** Curvature-aware razor-sharp tapered SVG comet beam */
function TaperedSvgBeam({
  d,
  color,
  duration = 1.35,
  delay = 0,
  repeatDelay = 0.8,
}: {
  d: string;
  color: string;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
}) {
  return (
    <CurvatureBeam
      d={d}
      color={color}
      duration={duration}
      delay={delay}
      repeatDelay={repeatDelay}
      curveSlowdown={20}
    />
  );
}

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
