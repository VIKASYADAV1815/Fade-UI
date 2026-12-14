"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export type ContextSourceId = "github" | "notion" | "linear" | "slack";

export interface AgentContextRouterProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface ContextSource {
  id: ContextSourceId;
  citeNum: number;
  label: string;
  sub: string;
  tokens: number;
  score: number;
  color: string;
  y: number;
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

const SOURCE_MOTES: MistMote[] = Array.from({ length: 44 }, (_, i) => {
  const row = i % 3;
  const col = Math.floor(i / 3);
  const leftPct = Math.round(5 + (col / 14) * 90);
  const topPct = row === 0 ? 22 : row === 1 ? 50 : 78;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 12));
  const dy = -(12 + ((i * 9) % 22));
  const size = i % 5 === 0 ? 1.3 : i % 2 === 0 ? 1.0 : 0.75;
  const delay = Number(((i % 8) * 0.016).toFixed(3));
  const duration = Number((0.68 + ((i * 5) % 6) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

const CANVAS_W = 696;
const CANVAS_H = 286;

const SOURCES: ContextSource[] = [
  {
    id: "github",
    citeNum: 1,
    label: "GitHub AST",
    sub: "src/ · 412 symbols",
    tokens: 3400,
    score: 0.96,
    color: "#6366f1",
    y: 38,
  },
  {
    id: "notion",
    citeNum: 2,
    label: "Notion RFCs",
    sub: "RFC-18 · 14 chunks",
    tokens: 2800,
    score: 0.92,
    color: "#0284c7",
    y: 108,
  },
  {
    id: "linear",
    citeNum: 3,
    label: "Linear Traces",
    sub: "ENG-418 · 3 issues",
    tokens: 2100,
    score: 0.89,
    color: "#5e6ad2",
    y: 178,
  },
  {
    id: "slack",
    citeNum: 4,
    label: "Slack Threads",
    sub: "#edge-ops · 9 msgs",
    tokens: 1900,
    score: 0.81,
    color: "#e01e5a",
    y: 248,
  },
];

function BrandSourceGlyph({ id }: { id: ContextSourceId }) {
  if (id === "github") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] text-foreground" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1-.02-1.96-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 015.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    );
  }
  if (id === "notion") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] text-foreground" aria-hidden="true">
        <path d="M4.46 4.18c.77.62 1.06.58 2.5.48l13.64-.82c.29 0 .05-.29-.05-.34L18.3 1.87c-.67-.53-1.58-.91-3.31-.77L1.82 2.06c-.48.05-.58.29-.39.48l3.03 1.64zm.82 3.17v13.87c0 .77.38 1.06 1.25 1.01l14.98-.86c.86-.05.96-.58.96-1.2V6.44c0-.62-.24-.96-.77-.91l-15.65.91c-.58.05-.77.34-.77.91zm14.79.72c.1.43 0 .86-.43.91l-.72.14v10.27c-.62.34-1.2.53-1.68.53-.77 0-.96-.24-1.54-.96l-4.7-7.39v7.15l1.49.34s0 .86-1.2.86l-3.31.19c-.1-.19 0-.67.34-.77l.86-.24V9.65l-1.2-.1c-.1-.43.14-1.06.82-1.1l3.55-.24 4.9 7.49V9.07l-1.25-.14c-.1-.53.29-.91.77-.96l3.3-.1z" />
      </svg>
    );
  }
  if (id === "linear") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#5E6AD2" />
        <path
          d="M5.4 13.8l4.8 4.8M4.8 10.6l8.6 8.6M6.8 7.6l9.6 9.6"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden="true">
      <path d="M6.2 14.5a2.1 2.1 0 11-2.1-2.1h2.1v2.1zm1 0a2.1 2.1 0 114.2 0v5.3a2.1 2.1 0 11-4.2 0v-5.3z" fill="#E01E5A" />
      <path d="M9.5 6.2a2.1 2.1 0 112.1-2.1v2.1H9.5zm0 1a2.1 2.1 0 110 4.2H4.2a2.1 2.1 0 110-4.2h5.3z" fill="#36C5F0" />
      <path d="M17.8 9.5a2.1 2.1 0 112.1 2.1h-2.1V9.5zm-1 0a2.1 2.1 0 11-4.2 0V4.2a2.1 2.1 0 114.2 0v5.3z" fill="#2EB67D" />
      <path d="M14.5 17.8a2.1 2.1 0 11-2.1 2.1v-2.1h2.1zm0-1a2.1 2.1 0 110-4.2h5.3a2.1 2.1 0 110 4.2h-5.3z" fill="#ECB22E" />
    </svg>
  );
}

function ClaudeSmallMark({ className = "size-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
        fill="#D97757"
      />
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
    return (
      <span className={cn("font-medium text-foreground", className)}>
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
      className={cn("font-medium text-foreground", className)}
    >
      {text}
    </motion.span>
  );
}

/** Optical vertical blur-morph for live status verbs, counts & metrics */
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

/** Word-by-word soft blur-print streaming (AI token output cadence) */
function StreamWords({
  text,
  animate = true,
  wordDelay = 0.048,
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
  if (!animate) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 3, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.26,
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
          initial={{ opacity: 0.9 }}
          animate={{ opacity: [0.9, 0.15, 0.9, 0] }}
          transition={{
            duration: 0.75,
            delay: startDelay + words.length * wordDelay,
            times: [0, 0.35, 0.7, 1],
          }}
          className="ml-0.5 inline-block h-[0.85em] w-[1.5px] translate-y-[1px] rounded-full bg-current"
        />
      )}
    </span>
  );
}

/**
 * Synchronized 3-layer pathLength=100 tapered SVG filament beam:
 * Enters cleanly at 0, glides along any curve/line with luminous tip + soft tail,
 * exits completely at 100 with zero pop-in or snap.
 */
function TaperedSvgBeam({
  d,
  color,
  duration = 1.65,
  delay = 0,
  repeatDelay = 0.85,
  emphasized = false,
}: {
  d: string;
  color: string;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
  emphasized?: boolean;
}) {
  return (
    <CurvatureBeam
      d={d}
      color={color}
      duration={duration}
      delay={delay}
      repeatDelay={repeatDelay}
      emphasized={emphasized}
      curveSlowdown={20}
    />
  );
}

interface BulletSpec {
  id: string;
  lead: string;
  body: string;
  cites: { id: ContextSourceId; num: number }[];
}

const SYNTHESIS_BULLETS: BulletSpec[] = [
  {
    id: "b1",
    lead: "Per-request CSP nonce",
    body: "Inject Web Crypto nonce inside middleware while enforcing RFC-18 strict script-src.",
    cites: [
      { id: "github", num: 1 },
      { id: "notion", num: 2 },
    ],
  },
  {
    id: "b2",
    lead: "Edge p99 under 28ms",
    body: "Keep PR #842 shard prefix intact so warm KV reads skip origin fallback.",
    cites: [
      { id: "linear", num: 3 },
      { id: "slack", num: 4 },
    ],
  },
];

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
