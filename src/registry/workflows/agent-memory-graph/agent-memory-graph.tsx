"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  ChevronRight,
  Crosshair,
  FileCode2,
  Mic,
  Paperclip,
  Pause,
  Play,
  Plus,
  Square,
  Table2,
  Upload,
  X,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export interface AgentMemoryGraphProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface ContextPill {
  id: string;
  label: string;
  kind: "table" | "file";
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

interface WorkflowStepSpec {
  id: string;
  title: string;
  runningTitle: string;
  duration: string;
  detailSql: string;
  outputBySort: Record<(typeof SORT_MODES)[number], string>;
}

/** 72 ultra-fine dense microscopic mist grains — slow, subtle, organic vapor dissolve */
const CHIP_MOTES: MistMote[] = Array.from({ length: 72 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 17.5) * 94)));
  const topPct = row === 0 ? 18 : row === 1 ? 42 : row === 2 ? 66 : 86;
  const dx = (i % 2 === 0 ? 1 : -1) * (2 + ((i * 7) % 11));
  const dy = -(14 + ((i * 11) % 26));
  const size = i % 6 === 0 ? 1.15 : i % 2 === 0 ? 0.85 : 0.65;
  const delay = Number(((i % 12) * 0.024).toFixed(3));
  const duration = Number((1.05 + ((i * 5) % 8) * 0.065).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

const SHIMMER_PIXELS = Array.from({ length: 24 }, (_, i) => {
  const col = i % 12;
  const row = Math.floor(i / 12);
  const leftPct = Math.min(
    96,
    Math.max(3, Number((4 + (col / 11) * 92 + ((i * 5) % 4) - 2).toFixed(1)))
  );
  const topPct = row === 0 ? 25 + ((i * 9) % 24) : 55 + ((i * 11) % 24);
  const size = i % 4 === 0 ? 2.0 : 1.5;
  const delay = Number(((leftPct / 100) * 0.75 + (i % 4) * 0.05).toFixed(3));
  const driftY = i % 2 === 0 ? -1.4 : 1.4;
  return { i, leftPct, topPct, size, delay, driftY };
});

const DITHER_3X3 = [0.0, 0.34, 0.14, 0.48, 0.18, 0.62, 0.26, 0.54, 0.08];

const AVAILABLE_CONTEXTS: ContextPill[] = [
  { id: "bench", label: "Edge Benchmarks", kind: "table" },
  { id: "kv", label: "kv-edge.ts", kind: "file" },
  { id: "pops", label: "EU POP Metrics", kind: "table" },
  { id: "auth", label: "middleware.ts", kind: "file" },
];

const METRIC_MODES = ["page load time", "cold-start p99", "origin error rate"] as const;
const SORT_MODES = ["descending", "ascending", "p99 delta"] as const;

const EXECUTION_STEPS: WorkflowStepSpec[] = [
  {
    id: "parse",
    title: "Parse attached context",
    runningTitle: "Parsing attached context...",
    duration: "140ms",
    detailSql: "SELECT route, region, p99_ms FROM edge_benchmarks WHERE env = 'prod'",
    outputBySort: {
      descending: "Indexed attached sources + 12 active production route definitions.",
      ascending: "Indexed attached sources + 12 active production route definitions.",
      "p99 delta": "Indexed attached sources + baseline v2.3 latency fixtures.",
    },
  },
  {
    id: "query",
    title: "Sample regional POP latency",
    runningTitle: "Sampling 34 regional POPs...",
    duration: "480ms",
    detailSql: "edge.telemetry.window({ pops: 34, quantile: 0.99, cacheState: 'all' })",
    outputBySort: {
      descending: "Measured cold KV fallback across 34 POPs — isolated 2 spikes.",
      ascending: "Measured warm KV hit ratios across 34 POPs — 99.4% peak.",
      "p99 delta": "Computed v2.4 vs v2.3 p99 delta across 34 edge regions.",
    },
  },
  {
    id: "rank",
    title: "Rank & synthesize findings",
    runningTitle: "Synthesizing ranked routes...",
    duration: "320ms",
    detailSql: "rank.output({ limit: 12, highlightThresholdMs: 40 })",
    outputBySort: {
      descending:
        "eu-central-1 leads at 418ms (+382ms over budget) · 12 routes sorted.",
      ascending:
        "us-east-1 fastest at 24ms with 0ms lock overhead · 12 routes sorted.",
      "p99 delta":
        "Flagged eu-central-1 (+382ms) and ap-south-1 (+114ms) above 40ms SLA.",
    },
  },
];

function PixelDitherPulse({
  color,
  className,
}: {
  color?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid size-[11px] shrink-0 grid-cols-3 gap-[1px]", className)}
    >
      {DITHER_3X3.map((d, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.16, 0.92, 0.16] }}
          transition={{
            duration: 1.0,
            delay: d,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={color ? { backgroundColor: color } : undefined}
          className={cn("rounded-[0.5px]", !color && "bg-foreground")}
        />
      ))}
    </span>
  );
}

function ParticlePixelBar({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[4px] bg-black/[0.03] dark:bg-white/[0.04]",
        className
      )}
    >
      {SHIMMER_PIXELS.map((p) => (
        <motion.span
          key={p.i}
          aria-hidden="true"
          animate={{
            opacity: [0.08, 0.72, 0.1],
            scale: [0.75, 1.1, 0.75],
            y: [0, p.driftY, 0],
          }}
          transition={{
            duration: 1.3,
            delay: p.delay + delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: `${p.leftPct}%`,
            top: `${p.topPct}%`,
            width: p.size,
            height: p.size,
          }}
          className="pointer-events-none absolute rounded-[0.5px] bg-foreground/50 dark:bg-white/55"
        />
      ))}
    </div>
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
      transition={{ duration: 1.55, repeat: Infinity, ease: "easeInOut" }}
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

function StreamWords({
  text,
  animate = true,
  wordDelay = 0.036,
  showCursor = false,
  className,
}: {
  text: string;
  animate?: boolean;
  wordDelay?: number;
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
            initial={{ opacity: 0, y: 2.5, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.24,
              delay: idx * wordDelay,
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
          animate={{ opacity: [1, 0.15, 1] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          className="ml-1 inline-block size-[4.5px] translate-y-[-0.5px] rounded-[1px] bg-current opacity-70"
        />
      )}
    </span>
  );
}

function TypewriterPrompt({
  text,
  animate = true,
  onComplete,
}: {
  text: string;
  animate?: boolean;
  onComplete?: () => void;
}) {
  const [count, setCount] = useState(animate ? 0 : text.length);

  useEffect(() => {
    if (!animate) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let idx = 0;
    const iv = window.setInterval(() => {
      idx += 1;
      setCount(idx);
      if (idx >= text.length) {
        window.clearInterval(iv);
        onComplete?.();
      }
    }, 17);
    return () => window.clearInterval(iv);
  }, [text, animate, onComplete]);

  const shown = animate ? text.slice(0, count) : text;
  const typing = animate && count < text.length;

  return (
    <span>
      {shown}
      {typing && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0.12, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="ml-[2px] inline-block h-[13px] w-[2px] translate-y-[2px] rounded-full bg-foreground/75"
        />
      )}
    </span>
  );
}

type RunStatus = "typing" | "running" | "paused" | "done";

export default function AgentMemoryGraph({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentMemoryGraphProps) {
  const timersRef = useRef<number[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chipContainerRef = useRef<HTMLDivElement>(null);
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [status, setStatus] = useState<RunStatus>(
    interactive ? "typing" : "done"
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(
    interactive ? -1 : 3
  );
  const [runId, setRunId] = useState<number>(0);
  const [contexts, setContexts] = useState<ContextPill[]>([
    AVAILABLE_CONTEXTS[0],
    AVAILABLE_CONTEXTS[1],
  ]);
  const [metricIdx, setMetricIdx] = useState<number>(0);
  const [sortIdx, setSortIdx] = useState<number>(0);
  const [editScope, setEditScope] = useState<boolean>(false);
  const [attachOpen, setAttachOpen] = useState<boolean>(false);
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState<boolean>(false);
  const chipNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const freshChipIdsRef = useRef<Set<string>>(new Set());

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const scheduleWorkflowSteps = useCallback(() => {
    clearTimers();
    setStatus("running");
    setActiveStepIdx(0);
    if (soundEnabled) playSound("tick");

    const t1 = window.setTimeout(() => {
      setActiveStepIdx(1);
      if (soundEnabled) playSound("tick");
    }, 1080);

    const t2 = window.setTimeout(() => {
      setActiveStepIdx(2);
      if (soundEnabled) playSound("tick");
    }, 2240);

    const t3 = window.setTimeout(() => {
      setActiveStepIdx(3);
      setStatus("done");
      if (soundEnabled) playSound("copy");
    }, 3380);

    timersRef.current.push(t1, t2, t3);
  }, [clearTimers, soundEnabled]);

  const startFullWorkflow = useCallback(() => {
    clearTimers();
    setVoiceActive(false);
    setAttachOpen(false);
    setStatus("typing");
    setActiveStepIdx(-1);
    setRunId((n) => n + 1);
  }, [clearTimers]);

  useEffect(() => {
    if (!interactive) return;
    startFullWorkflow();
    return clearTimers;
  }, [interactive, startFullWorkflow, clearTimers]);

  const metricMode = METRIC_MODES[metricIdx];
  const sortMode = SORT_MODES[sortIdx];

  const handleToggleContext = (pill: ContextPill) => {
    if (!interactive) return;
    const exists = contexts.some((c) => c.id === pill.id);
    if (exists) {
      if (contexts.length <= 1) return;
      const chipEl = chipNodesRef.current.get(pill.id);
      if (chipEl) {
        triggerPixelDispersion({
          element: chipEl,
          label: pill.label,
          hasClose: true,
          accent,
          direction: "up-right",
          durationScale: 1.0,
          maxParticles: 860,
        });
      }
      if (soundEnabled) playSound("morph");
      setContexts((prev) => prev.filter((c) => c.id !== pill.id));
    } else {
      if (soundEnabled) playSound("tick");
      freshChipIdsRef.current.add(pill.id);
      setContexts((prev) => [...prev, pill]);
    }
  };

  const handleRemoveContext = (
    pill: ContextPill,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!interactive || contexts.length <= 1) return;
    if (soundEnabled) playSound("morph");

    const chipEl =
      chipNodesRef.current.get(pill.id) ??
      (e.currentTarget.closest("[data-context-chip]") as HTMLElement | null);
    if (chipEl) {
      triggerPixelDispersion({
        element: chipEl,
        label: pill.label,
        hasClose: true,
        accent,
        direction: "up-right",
        durationScale: 1.04,
        maxParticles: 880,
      });
    }

    setContexts((prev) => prev.filter((c) => c.id !== pill.id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (soundEnabled) playSound("copy");
    const newId = `upload-${Date.now()}`;
    const newPill: ContextPill = {
      id: newId,
      label: file.name,
      kind: "file",
    };
    freshChipIdsRef.current.add(newId);
    setContexts((prev) => [...prev, newPill]);
    setAttachOpen(false);
    e.target.value = "";
  };

  useEffect(() => {
    if (freshChipIdsRef.current.size === 0) return;
    const raf = window.requestAnimationFrame(() => {
      freshChipIdsRef.current.forEach((id) => {
        const el = chipNodesRef.current.get(id);
        const pill = contexts.find((c) => c.id === id);
        if (el && pill) {
          triggerPixelCoalescence({
            element: el,
            label: pill.label,
            hasClose: true,
            accent,
            maxParticles: 600,
          });
        }
      });
      freshChipIdsRef.current.clear();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [contexts, accent]);

  const handleTogglePause = () => {
    if (!interactive) return;
    if (status === "running" || status === "typing") {
      clearTimers();
      setStatus("paused");
      if (soundEnabled) playSound("tick");
    } else {
      scheduleWorkflowSteps();
    }
  };

  const handleCycleSort = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSortIdx((prev) => (prev + 1) % SORT_MODES.length);
    scheduleWorkflowSteps();
  };

  const handleCycleMetric = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setMetricIdx((prev) => (prev + 1) % METRIC_MODES.length);
    scheduleWorkflowSteps();
  };

  const headerActivity = voiceActive
    ? "Listening for voice prompt..."
    : status === "typing"
      ? "Composing agent prompt..."
      : status === "paused"
        ? "Workflow paused"
        : status === "done"
          ? `Completed · ${contexts.length} sources indexed`
          : EXECUTION_STEPS[Math.min(2, Math.max(0, activeStepIdx))]
              .runningTitle;

  const isWorking = status === "running" || status === "typing" || voiceActive;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[540px] flex-col font-sans select-none",
        className
      )}
    >
      {/* Hidden Real File Picker for Functional Attach */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* LAYER 1: SUBTLE NEUTRAL PEEKING STATUS TRAY */}
      <div className="relative z-0 flex items-center justify-between gap-2 rounded-t-[18px] border border-b-0 border-black/[0.08] bg-[#f3f4f6] px-4 pt-2.5 pb-5 dark:border-transparent dark:bg-[#131317]">
        <div className="flex min-w-0 items-center gap-2">
          {isWorking ? (
            <PixelDitherPulse color={primaryColor} />
          ) : status === "done" ? (
            <span className="grid size-4 shrink-0 place-items-center rounded-full bg-emerald-500/14 text-emerald-600 dark:text-emerald-400">
              <Check className="size-2.5" strokeWidth={2.6} />
            </span>
          ) : (
            <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
          )}

          {isWorking ? (
            <ShimmerText
              text={headerActivity}
              active
              className="truncate text-[12px]"
            />
          ) : (
            <MorphText
              text={headerActivity}
              className="truncate text-[12px] font-medium text-foreground/85"
            />
          )}
        </div>

        <button
          type="button"
          onClick={handleTogglePause}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
        >
          {status === "running" || status === "typing" ? (
            <>
              <Pause className="size-2.5 fill-current" />
              <span>Pause</span>
            </>
          ) : status === "paused" ? (
            <>
              <Play className="size-2.5 fill-current" />
              <span>Resume</span>
            </>
          ) : (
            <span className="tabular-nums text-foreground/75">940ms</span>
          )}
        </button>
      </div>

      {/* LAYER 2: CRISP MATTE WHITE COMPOSER + LIVE 3-STEP EXECUTION CHAIN */}
      <div className="relative z-10 -mt-3 rounded-[18px] border border-black/[0.085] bg-white p-4 shadow-[0_10px_26px_-14px_rgba(15,23,42,0.12),0_2px_4px_-1px_rgba(15,23,42,0.03)] dark:border-transparent dark:bg-[#19191f] dark:shadow-none">
        {/* ROW 1: CONTEXT CHIPS + REAL PIXEL DISPERSION & CRYSTALLIZATION */}
        <div
          ref={chipContainerRef}
          className="relative flex flex-wrap items-center gap-1.5 overflow-visible"
        >
          <AnimatePresence initial={false}>
            {contexts.map((pill) => (
              <motion.span
                key={pill.id}
                ref={(el) => {
                  if (el) chipNodesRef.current.set(pill.id, el);
                  else chipNodesRef.current.delete(pill.id);
                }}
                data-context-chip
                layout
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  width: 0,
                  paddingLeft: 0,
                  paddingRight: 0,
                  overflow: "hidden",
                  transition: {
                    opacity: { duration: 0.03 },
                    width: { duration: 0.38, delay: 0.28, ease: SILK_EASE },
                    paddingLeft: { duration: 0.38, delay: 0.28, ease: SILK_EASE },
                    paddingRight: { duration: 0.38, delay: 0.28, ease: SILK_EASE },
                  },
                }}
                transition={{ duration: 0.34, ease: SILK_EASE }}
                className="inline-flex h-[28px] max-w-[180px] items-center gap-1.5 rounded-[8px] border border-black/[0.085] bg-white px-2.5 text-[12px] font-medium text-foreground/85 dark:border-white/[0.07] dark:bg-[#222229]"
              >
                {pill.kind === "table" ? (
                  <Table2 className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                ) : (
                  <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                )}
                <span data-tag-label="" className="truncate">{pill.label}</span>
                {contexts.length > 1 && (
                  <button
                    type="button"
                    data-tag-close=""
                    onClick={(e) => handleRemoveContext(pill, e)}
                    aria-label={`Remove ${pill.label}`}
                    className="ml-0.5 grid size-3.5 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground/60 transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
                  >
                    <X className="size-2.5" strokeWidth={2.2} />
                  </button>
                )}
              </motion.span>
            ))}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              if (!interactive) return;
              if (soundEnabled) playSound("tick");
              setAttachOpen((o) => !o);
            }}
            title="Choose workspace context or upload file"
            className="grid size-[28px] cursor-pointer place-items-center rounded-[8px] border border-dashed border-black/[0.16] text-muted-foreground transition-colors hover:border-black/[0.3] hover:text-foreground dark:border-white/[0.16] dark:hover:border-white/[0.3]"
          >
            <Plus className="size-3.5" strokeWidth={1.85} />
          </motion.button>
        </div>

        {/* ROW 2: LIVE TYPEWRITER PROMPT + 2 INTERACTIVE PARAMETER TOKENS */}
        <p className="mt-3 text-[14px] leading-[1.6] tracking-[-0.012em] text-foreground/90">
          <TypewriterPrompt
            key={`prompt-${runId}`}
            text="Show which routes missed the H1 cache target, sorted by "
            animate={interactive}
            onComplete={scheduleWorkflowSteps}
          />
          {status !== "typing" && (
            <>
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                onClick={handleCycleMetric}
                title="Click to cycle telemetry metric"
                className={cn(
                  "inline-flex cursor-pointer items-center rounded-[6px] bg-black/[0.05] px-1.5 py-[1px] font-medium text-foreground transition-all hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]",
                  editScope && "ring-2 ring-foreground/25 ring-offset-1 dark:ring-offset-[#19191f]"
                )}
              >
                <MorphText text={metricMode} />
              </motion.button>{" "}
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.2, delay: 0.04, ease: SILK_EASE }}
                onClick={handleCycleSort}
                title="Click to cycle sort order & re-run workflow"
                style={{
                  backgroundColor: `color-mix(in srgb, ${primaryColor} 10%, transparent)`,
                  color: primaryColor,
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center rounded-[6px] px-1.5 py-[1px] font-medium transition-all hover:opacity-85",
                  editScope && "ring-2 ring-current/35 ring-offset-1 dark:ring-offset-[#19191f]"
                )}
              >
                <MorphText text={sortMode} />
              </motion.button>
            </>
          )}
        </p>

        {/* ROW 3: CONNECTED 3-STEP LIVE AGENT EXECUTION TREE (CLICK STEP TO INSPECT QUERY) */}
        <div className="relative mt-4 rounded-[12px] border border-black/[0.06] bg-[#fafafa] px-3.5 py-3 dark:border-transparent dark:bg-[#141416]">
          <div className="relative pl-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[6px] top-[8px] bottom-[10px] w-px bg-black/[0.1] dark:bg-white/[0.1]"
            />

            <div className="space-y-3">
              {EXECUTION_STEPS.map((step, idx) => {
                const isRunning = status === "running" && activeStepIdx === idx;
                const isDone = activeStepIdx > idx || status === "done";
                const isQueued = activeStepIdx < idx && status !== "done";
                const isExpanded = expandedStepId === step.id;

                return (
                  <div key={step.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[14px] top-[9px] h-[9px] w-[10px] -translate-y-full rounded-bl-[5px] border-b border-l border-black/[0.1] dark:border-white/[0.1]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (!interactive || isQueued) return;
                        if (soundEnabled) playSound("tick");
                        setExpandedStepId((prev) => (prev === step.id ? null : step.id));
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 text-left outline-none",
                        !isQueued && "cursor-pointer"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {isRunning ? (
                          <PixelDitherPulse color={primaryColor} />
                        ) : isDone ? (
                          <motion.span
                            initial={{ scale: 0.7 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.2, ease: SILK_EASE }}
                            className="grid size-3.5 shrink-0 place-items-center rounded-full bg-foreground/85 text-background"
                          >
                            <Check className="size-2" strokeWidth={3} />
                          </motion.span>
                        ) : (
                          <span className="size-2.5 shrink-0 rounded-full border border-black/[0.2] dark:border-white/[0.2]" />
                        )}

                        {isRunning ? (
                          <ShimmerText
                            text={step.runningTitle}
                            active
                            className="truncate text-[12px]"
                          />
                        ) : (
                          <span
                            className={cn(
                              "truncate text-[12px] font-medium transition-colors",
                              isQueued
                                ? "text-muted-foreground/55"
                                : "text-foreground/90"
                            )}
                          >
                            {step.title}
                          </span>
                        )}
                      </div>

                      <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground/75 tabular-nums">
                        <MorphText
                          text={
                            isRunning
                              ? "Running"
                              : isDone
                                ? step.duration
                                : "Queued"
                          }
                        />
                        {isDone && (
                          <ChevronRight
                            className={cn(
                              "size-3 opacity-55 transition-transform",
                              isExpanded && "rotate-90"
                            )}
                            strokeWidth={2}
                          />
                        )}
                      </span>
                    </button>

                    <div className="mt-1 pl-[22px]">
                      {isRunning ? (
                        <ParticlePixelBar
                          className="h-[11px] w-[76%]"
                          delay={idx * 0.12}
                        />
                      ) : isDone ? (
                        <>
                          <p className="text-[11.5px] leading-[1.45] text-muted-foreground">
                            <StreamWords
                              key={`${step.id}-${sortMode}-${metricMode}-${runId}`}
                              text={step.outputBySort[sortMode]}
                              animate={interactive}
                              wordDelay={0.032}
                              showCursor={idx === 2 && status !== "done"}
                            />
                          </p>
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                animate={{ opacity: 1, height: "auto", marginTop: 6 }}
                                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                transition={{ duration: 0.2, ease: SILK_EASE }}
                                className="overflow-hidden"
                              >
                                <div className="truncate rounded-[6px] bg-black/[0.04] px-2 py-1 text-[10.5px] text-foreground/75 dark:bg-white/[0.05]">
                                  {step.detailSql}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <span className="block text-[11px] text-muted-foreground/45">
                          Waiting for previous stage...
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ROW 4: REAL CONTEXT PICKER POPOVER + BOTTOM TACTILE COMPOSER TOOLBAR */}
        <div className="relative mt-3.5 flex items-center justify-between gap-2">
          <div className="relative flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setAttachOpen((o) => !o);
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border px-2.5 text-[12px] font-medium transition-colors",
                attachOpen
                  ? "border-foreground/25 bg-black/[0.04] text-foreground dark:border-white/20 dark:bg-white/[0.1]"
                  : "border-black/[0.09] bg-white text-foreground/85 hover:border-black/[0.16] hover:bg-black/[0.02] dark:border-white/[0.07] dark:bg-[#222229] dark:hover:bg-[#282831]"
              )}
            >
              <Paperclip className="size-3.5 text-muted-foreground" strokeWidth={1.85} />
              <span>Attach</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setEditScope((prev) => !prev);
                setAttachOpen(false);
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border px-2.5 text-[12px] font-medium transition-colors",
                editScope
                  ? "border-foreground/25 bg-black/[0.04] text-foreground dark:border-white/20 dark:bg-white/[0.1]"
                  : "border-black/[0.09] bg-white text-foreground/85 hover:border-black/[0.16] hover:bg-black/[0.02] dark:border-white/[0.07] dark:bg-[#222229] dark:hover:bg-[#282831]"
              )}
            >
              <Crosshair className="size-3.5 text-muted-foreground" strokeWidth={1.85} />
              <span>Scope</span>
            </motion.button>

            {/* Functional Workspace Context & Local File Picker Popover */}
            <AnimatePresence>
              {attachOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="absolute bottom-10 left-0 z-30 w-52 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_14px_30px_-10px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#23232c] dark:shadow-none"
                >
                  <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground">
                    Workspace Context
                  </div>
                  {AVAILABLE_CONTEXTS.map((item) => {
                    const checked = contexts.some((c) => c.id === item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleToggleContext(item)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] font-medium text-foreground/85 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          {item.kind === "table" ? (
                            <Table2 className="size-3 text-muted-foreground" />
                          ) : (
                            <FileCode2 className="size-3 text-muted-foreground" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {checked && (
                          <Check className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 h-px bg-black/[0.06] dark:bg-white/[0.07]" />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1.5 text-left text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
                  >
                    <Upload className="size-3" strokeWidth={2} />
                    <span>Upload local file...</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setVoiceActive((v) => !v);
              }}
              aria-label="Toggle voice input"
              className={cn(
                "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
                voiceActive
                  ? "bg-black/[0.06] text-foreground dark:bg-white/[0.1]"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]"
              )}
            >
              {voiceActive ? (
                <span className="flex items-center gap-[2px]">
                  {[0, 0.14, 0.28, 0.1].map((d, i) => (
                    <motion.span
                      key={i}
                      animate={{ height: ["5px", "13px", "5px"] }}
                      transition={{
                        duration: 0.65,
                        delay: d,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-[2px] rounded-full bg-current"
                    />
                  ))}
                </span>
              ) : (
                <Mic className="size-4" strokeWidth={1.8} />
              )}
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                if (!interactive) return;
                if (status === "running" || status === "typing") {
                  clearTimers();
                  setStatus("paused");
                  if (soundEnabled) playSound("tick");
                } else {
                  startFullWorkflow();
                }
              }}
              aria-label={
                status === "running" || status === "typing"
                  ? "Stop workflow"
                  : "Run workflow"
              }
              className="grid size-8.5 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-opacity hover:opacity-90"
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === "running" || status === "typing" ? (
                  <motion.span
                    key="stop"
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.65, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Square className="size-2.5 fill-current" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="run"
                    initial={{ scale: 0.65, opacity: 0, y: 2 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.65, opacity: 0, y: -2 }}
                    transition={{ duration: 0.15 }}
                  >
                    <ArrowUp className="size-4" strokeWidth={2.2} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
