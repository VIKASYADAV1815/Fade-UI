"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Cpu,
  Gauge,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Wallet,
  X,
} from "lucide-react";
import {
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  buildSmoothAreaPath,
  getDashboardData,
  INITIAL_INFERENCE_LOGS,
  MODEL_BREAKDOWN,
  MODEL_FILTER_LIST,
  RANGE_LIST,
  SIMULATED_INFERENCE_QUEUE,
} from "./constants";
import { FadeWorkspaceMark, ModelBrandIcon } from "./model-icons";
import type {
  AiUsageDashboardBlockProps,
  ChartSeriesMode,
  DashboardNavId,
  DashboardRangeId,
  InferenceLogRow,
  ModelFilterId,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_CROSS = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.7 };

const NAV_ITEMS: { id: DashboardNavId; label: string; Icon: typeof BarChart3 }[] = [
  { id: "overview", label: "Overview", Icon: BarChart3 },
  { id: "models", label: "Models", Icon: Cpu },
  { id: "requests", label: "Requests", Icon: Activity },
  { id: "budgets", label: "Budgets", Icon: Wallet },
];

export default function AiUsageDashboardBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: AiUsageDashboardBlockProps) {
  const uid = useId();
  const chartSvgRef = useRef<SVGSVGElement | null>(null);
  const kpiRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const simCursorRef = useRef<number>(0);

  const primaryAccent = accent && accent !== "#141416" ? accent : "#2563eb";

  const [navId, setNavId] = useState<DashboardNavId>("overview");
  const [range, setRange] = useState<DashboardRangeId>("7d");
  const [modelFilter, setModelFilter] = useState<ModelFilterId>("all");
  const [chartMode, setChartMode] = useState<ChartSeriesMode>("tokens");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [isLive, setIsLive] = useState<boolean>(!compact && interactive);
  const [liveReqDelta, setLiveReqDelta] = useState<number>(0);
  const [logFilter, setLogFilter] = useState<"all" | "cached" | "slow">("all");
  const [logs, setLogs] = useState<InferenceLogRow[]>(INITIAL_INFERENCE_LOGS);
  const [budgetCap, setBudgetCap] = useState<number>(2500);

  const data = useMemo(
    () => getDashboardData(range, modelFilter),
    [modelFilter, range]
  );

  // Live gentle request pulse
  useEffect(() => {
    if (!isLive || !interactive) return;
    const id = window.setInterval(() => {
      setLiveReqDelta((d) => (d + 1) % 24);
    }, 2200);
    return () => window.clearInterval(id);
  }, [interactive, isLive]);

  const filteredLogs = useMemo(() => {
    return logs.filter((row) => {
      const matchModel = modelFilter === "all" || row.modelId === modelFilter;
      const matchStatus = logFilter === "all" || row.status === logFilter;
      return matchModel && matchStatus;
    });
  }, [logFilter, logs, modelFilter]);

  const handleDismissLog = (row: InferenceLogRow) => {
    if (!interactive) return;
    const el = rowRefs.current[row.id];
    if (el) {
      triggerPixelDispersion({
        element: el,
        label: row.endpoint,
        subtitle: row.modelLabel,
        accent: primaryAccent,
        direction: "up-right",
        durationScale: 0.88,
        intensity: "normal",
        maxParticles: 680,
      });
    }
    if (soundEnabled) playSound("morph");
    setLogs((prev) => prev.filter((r) => r.id !== row.id));
  };

  const handleSimulateCall = () => {
    if (!interactive) return;
    const template =
      SIMULATED_INFERENCE_QUEUE[simCursorRef.current % SIMULATED_INFERENCE_QUEUE.length];
    simCursorRef.current += 1;
    const newId = `req-live-${Date.now()}`;
    const created: InferenceLogRow = {
      ...template,
      id: newId,
      timestamp: "Just now",
    };
    setLogs((prev) => [created, ...prev.slice(0, 6)]);
    if (soundEnabled) playSound("copy");
  };

  const handleResetLogs = () => {
    setLogs(INITIAL_INFERENCE_LOGS);
    if (soundEnabled) playSound("tick");
  };

  // Main Analytics Chart Geometry
  const svgW = 540;
  const svgH = 196;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 22;
  const padBottom = 26;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const seriesValues = useMemo(
    () => data.series.map((p) => (chartMode === "tokens" ? p.tokensM : p.spendUsd)),
    [chartMode, data.series]
  );
  const maxVal = Math.max(...seriesValues, 1) * 1.18;

  const coords = useMemo(() => {
    const n = data.series.length;
    return data.series.map((pt, i) => {
      const val = chartMode === "tokens" ? pt.tokensM : pt.spendUsd;
      const x = padLeft + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
      const y = baseY - (val / maxVal) * plotH;
      return { idx: i, pt, val, x, y };
    });
  }, [baseY, chartMode, data.series, maxVal, padLeft, plotH, plotW]);

  const { line: splineLine, area: splineArea } = useMemo(
    () => buildSmoothAreaPath(coords, baseY),
    [baseY, coords]
  );

  const handleChartPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!interactive) return;
      const svg = chartSvgRef.current;
      if (!svg || coords.length === 0) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const norm = Math.max(0, Math.min(1, (px - padLeft) / plotW));
      const idx = Math.round(norm * (coords.length - 1));
      setHoverIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
    },
    [coords.length, interactive, padLeft, plotW, soundEnabled]
  );

  const hoveredCoord = hoverIdx !== null ? coords[hoverIdx] : null;
  const budgetPct = Math.min(100, Math.round((data.totalSpendUsd / Math.max(100, budgetCap)) * 100));

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f5f5f7] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
        className
      )}
    >
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[860px]:grid-cols-[196px_minmax(0,1fr)]">
        {/* ================================================================
            LEFT SLIM WORKSPACE RAIL (Borderless Matte Surface)
           ================================================================ */}
        <aside className="hidden flex-col justify-between bg-[#f5f5f7] p-3.5 @[860px]:flex dark:bg-[#0b0b0f]">
          <div>
            {/* Workspace Identity */}
            <div className="flex items-center gap-2 px-1.5 pb-4">
              <span className="grid size-7 place-items-center rounded-[8px] bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#171721] dark:text-[#f4f4f7] dark:shadow-none">
                <FadeWorkspaceMark className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                  Fade Gateway
                </div>
                <div className="flex items-center gap-1 text-[10px] text-black/45 dark:text-white/45">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>Production</span>
                </div>
              </div>
            </div>

            {/* Clean Navigation */}
            <nav className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = navId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setNavId(id);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 text-[11.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`dash-nav-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181822] dark:shadow-none"
                      />
                    )}
                    <Icon className="relative z-10 size-3.5 shrink-0" strokeWidth={1.8} />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Model Shortcuts */}
            <div className="mt-5 px-1.5">
              <div className="mb-2 text-[10px] font-medium text-black/40 dark:text-white/40">
                Active Routers
              </div>
              <div className="space-y-1.5">
                {MODEL_BREAKDOWN.map((m) => {
                  const active = modelFilter === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModelFilter((prev) => (prev === m.id ? "all" : m.id));
                        if (soundEnabled) playSound("morph");
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-[11px] transition-colors",
                        active
                          ? "bg-white font-medium text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181822] dark:text-[#f4f4f7] dark:shadow-none"
                          : "text-black/55 hover:bg-black/[0.035] dark:text-white/55 dark:hover:bg-white/[0.04]"
                      )}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <ModelBrandIcon id={m.id} className="size-3.5" />
                        <span className="truncate">{m.name.split(" ")[0]}</span>
                      </span>
                      <span className="tabular-nums text-[10px] text-black/40 dark:text-white/40">
                        {m.sharePct}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Monthly Spend Quota Gauge — Concentric Double-Bezel Soft-Dock Box */}
          <div className="rounded-[13px] bg-black/[0.045] p-[3.5px] dark:bg-[#13131b]">
            <div className="flex items-center justify-between px-2 py-1 text-[9.5px] font-medium">
              <span className="text-black/50 dark:text-white/50">Monthly Budget</span>
              <span className="tabular-nums text-[#141416] dark:text-[#f4f4f7]">
                {budgetPct}%
              </span>
            </div>
            <div className="rounded-[9.5px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#262636]">
                <motion.div
                  animate={{ width: `${budgetPct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: budgetPct > 85 ? "#f43f5e" : primaryAccent }}
                  className="h-full rounded-full"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] tabular-nums">
                <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                  ${data.totalSpendUsd.toLocaleString()}
                </span>
                <span className="text-black/45 dark:text-white/45">
                  / ${budgetCap.toLocaleString()}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[9.5px] text-black/45 dark:text-white/45">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Auto-cap active</span>
              </div>
            </div>
          </div>
        </aside>

        {/* ================================================================
            MAIN WORKSPACE SHEET (Pure Elevated Matte Canvas)
           ================================================================ */}
        <main className="flex min-h-0 min-w-0 flex-col bg-white p-4 @[860px]:my-1.5 @[860px]:mr-1.5 @[860px]:rounded-[14px] @[860px]:p-5 dark:bg-[#121218]">
          {/* Top Command Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-medium tracking-[-0.022em] text-[#141416] dark:text-[#f6f6f9]">
                  {navId === "overview"
                    ? "AI Usage & FinOps"
                    : navId === "models"
                      ? "Model Efficiency"
                      : navId === "requests"
                        ? "Live Inference Log"
                        : "Budget Controls"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.1] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>{412 + liveReqDelta} req/m</span>
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-black/45 dark:text-white/45">
                Real-time token telemetry, prompt cache savings, and multi-model routing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Model Filter Segmented Pill with Official Brand Icons */}
              <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.045] p-[3px] dark:bg-[#1a1a24]">
                {MODEL_FILTER_LIST.map((m) => {
                  const active = modelFilter === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModelFilter(m.id);
                        setHoverIdx(null);
                        if (soundEnabled) playSound("morph");
                      }}
                      className={cn(
                        "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6.5px] px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                        active
                          ? "text-[#141416] dark:text-[#f4f4f7]"
                          : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`dash-mf-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[6.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {m.id === "all" ? (
                          <Layers className="size-3 opacity-65" strokeWidth={1.9} />
                        ) : (
                          <ModelBrandIcon id={m.id} className="size-3" />
                        )}
                        <span>{m.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Timeframe Switcher */}
              <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1a1a24]">
                {RANGE_LIST.map((r) => {
                  const active = range === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRange(r);
                        setHoverIdx(null);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[6px] px-2 py-1 text-[10.5px] font-medium uppercase tabular-nums transition-colors",
                        active
                          ? "text-[#141416] dark:text-[#f4f4f7]"
                          : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`dash-rng-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{r}</span>
                    </button>
                  );
                })}
              </div>

              {/* Live Feed Toggle */}
              <button
                type="button"
                onClick={() => {
                  setIsLive((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
                  isLive
                    ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                    : "bg-black/[0.045] text-black/55 dark:bg-[#1a1a24] dark:text-white/55"
                )}
              >
                {isLive ? (
                  <Pause className="size-2.5" strokeWidth={2.3} />
                ) : (
                  <Play className="size-2.5 fill-current" />
                )}
                <span>{isLive ? "Live" : "Paused"}</span>
              </button>
            </div>
          </div>

          {/* 4-Card KPI Metric Strip with Micro-Sparklines & Fade Crystallization */}
          <div className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
            {/* KPI 1: Total Spend */}
            <div
              ref={(el) => {
                kpiRefs.current[0] = el;
              }}
              className="rounded-[11px] bg-[#fafafa] p-3 dark:bg-[#171720]"
            >
              <div className="flex items-center justify-between text-[10.5px] font-medium text-black/45 dark:text-white/45">
                <span>Total Spend</span>
                <span className="rounded-[4px] bg-emerald-500/[0.11] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                  −14.2%
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2 tabular-nums">
                <span className="text-[20px] font-medium leading-none tracking-[-0.025em] text-[#141416] dark:text-[#f6f6f9]">
                  ${data.totalSpendUsd.toLocaleString()}
                </span>
                <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden="true">
                  <path
                    d="M1 12 L9 10 L17 13 L25 7 L34 9 L43 3"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* KPI 2: Tokens Processed */}
            <div
              ref={(el) => {
                kpiRefs.current[1] = el;
              }}
              className="rounded-[11px] bg-[#fafafa] p-3 dark:bg-[#171720]"
            >
              <div className="flex items-center justify-between text-[10.5px] font-medium text-black/45 dark:text-white/45">
                <span>Tokens</span>
                <span className="rounded-[4px] bg-blue-500/[0.1] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-blue-600 dark:bg-blue-500/[0.18] dark:text-blue-400">
                  +24.8%
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2 tabular-nums">
                <span className="text-[20px] font-medium leading-none tracking-[-0.025em] text-[#141416] dark:text-[#f6f6f9]">
                  {data.totalTokensM}M
                </span>
                <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden="true">
                  <path
                    d="M1 13 L10 11 L18 8 L26 9 L35 4 L43 2"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* KPI 3: Prompt Cache Savings */}
            <div
              ref={(el) => {
                kpiRefs.current[2] = el;
              }}
              className="rounded-[11px] bg-[#fafafa] p-3 dark:bg-[#171720]"
            >
              <div className="flex items-center justify-between text-[10.5px] font-medium text-black/45 dark:text-white/45">
                <span>Cache Hit</span>
                <span className="text-[9.5px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                  +${data.savedUsd} saved
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2 tabular-nums">
                <span className="text-[20px] font-medium leading-none tracking-[-0.025em] text-[#141416] dark:text-[#f6f6f9]">
                  {data.cacheHitPct.toFixed(1)}%
                </span>
                <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden="true">
                  <path
                    d="M1 11 L9 12 L18 7 L27 6 L35 5 L43 3"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* KPI 4: Median TTFT */}
            <div
              ref={(el) => {
                kpiRefs.current[3] = el;
              }}
              className="rounded-[11px] bg-[#fafafa] p-3 dark:bg-[#171720]"
            >
              <div className="flex items-center justify-between text-[10.5px] font-medium text-black/45 dark:text-white/45">
                <span>Median TTFT</span>
                <span className="text-[9.5px] font-medium tabular-nums text-black/45 dark:text-white/45">
                  p95 {Math.round(data.avgTtftMs * 1.75)}ms
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2 tabular-nums">
                <span className="text-[20px] font-medium leading-none tracking-[-0.025em] text-[#141416] dark:text-[#f6f6f9]">
                  {data.avgTtftMs}ms
                </span>
                <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden="true">
                  <path
                    d="M1 6 L9 9 L18 5 L27 11 L35 8 L43 12"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Budgets Interactive Strip (visible when Budgets tab is active) */}
          <AnimatePresence>
            {navId === "budgets" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[11px] bg-[#fafafa] px-4 py-3 dark:bg-[#171720]">
                  <div>
                    <div className="text-[11.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                      Soft Monthly Spend Alert Cap
                    </div>
                    <div className="text-[10.5px] text-black/45 dark:text-white/45">
                      Auto-routes non-critical jobs to Gemini Flash if threshold is reached.
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1000}
                      max={6000}
                      step={250}
                      value={budgetCap}
                      onChange={(e) => setBudgetCap(Number(e.target.value))}
                      className="h-1.5 w-32 cursor-pointer accent-[#2563eb]"
                    />
                    <span className="rounded-[6px] bg-white px-2 py-1 text-[11px] font-medium tabular-nums text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#232330] dark:text-[#f4f4f7] dark:shadow-none">
                      ${budgetCap.toLocaleString()} / mo
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Visual Analytics Grid: Left Interactive Spline Chart | Right Model Breakdown */}
          <div className="mt-3 grid grid-cols-1 gap-3 @[760px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            {/* Left: Interactive Token & Spend Spline + Volume Chart */}
            <div className="flex min-w-0 flex-col rounded-[12px] bg-[#fafafa] p-3.5 dark:bg-[#171720]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[12px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                    {chartMode === "tokens" ? "Token Throughput" : "Daily Spend Velocity"}
                  </div>
                  <div className="text-[10.5px] tabular-nums text-black/45 dark:text-white/45">
                    {hoveredCoord
                      ? `${hoveredCoord.pt.label} · ${hoveredCoord.pt.tokensM}M tok · $${hoveredCoord.pt.spendUsd} · ${hoveredCoord.pt.cachePct}% cache`
                      : "Hover across curve to inspect bucket telemetry"}
                  </div>
                </div>

                <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#20202d]">
                  {(
                    [
                      { id: "tokens", label: "Tokens" },
                      { id: "spend", label: "Spend" },
                    ] as const
                  ).map((m) => {
                    const active = chartMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setChartMode(m.id);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                          active
                            ? "text-[#141416] dark:text-[#f4f4f7]"
                            : "text-black/45 hover:text-black/80 dark:text-white/45"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`dash-cm-${uid}`}
                            transition={SPRING_PILL}
                            className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#2b2b3b] dark:shadow-none"
                          />
                        )}
                        <span className="relative z-10">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="relative flex-1"
                onMouseLeave={() => setHoverIdx(null)}
              >
                <svg
                  ref={chartSvgRef}
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  onPointerMove={handleChartPointerMove}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="h-auto w-full cursor-crosshair touch-none overflow-visible"
                  role="img"
                  aria-label="AI Token and Spend Telemetry Chart"
                >
                  <defs>
                    <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={primaryAccent} stopOpacity="0.22" />
                      <stop offset="85%" stopColor={primaryAccent} stopOpacity="0.02" />
                      <stop offset="100%" stopColor={primaryAccent} stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Dashed Gridlines */}
                  {[0.25, 0.5, 0.75, 1].map((frac) => {
                    const gy = baseY - frac * plotH;
                    const labelVal = maxVal * frac;
                    return (
                      <g key={frac}>
                        <line
                          x1={padLeft}
                          x2={svgW - padRight}
                          y1={gy}
                          y2={gy}
                          stroke="currentColor"
                          strokeOpacity={0.055}
                          strokeDasharray="2.5 3"
                        />
                        <text
                          x={padLeft - 6}
                          y={gy + 3}
                          textAnchor="end"
                          className="fill-current text-[8.5px] font-medium tabular-nums opacity-35"
                        >
                          {chartMode === "tokens"
                            ? `${labelVal.toFixed(0)}M`
                            : `$${Math.round(labelVal)}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Subtle Background Volume Bars */}
                  {coords.map((c) => {
                    const isLit = hoverIdx === c.idx;
                    const bw = Math.min(20, plotW / coords.length - 10);
                    return (
                      <rect
                        key={c.idx}
                        x={c.x - bw / 2}
                        y={c.y + 8}
                        width={Math.max(6, bw)}
                        height={Math.max(2, baseY - (c.y + 8))}
                        rx={3}
                        fill={primaryAccent}
                        fillOpacity={isLit ? 0.16 : 0.055}
                        style={{ transition: "fill-opacity 150ms ease" }}
                      />
                    );
                  })}

                  {/* Primary Smooth Morphing Area & Spline */}
                  <motion.path
                    d={splineArea}
                    animate={{ d: splineArea }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    fill={`url(#${uid}-area)`}
                    className="pointer-events-none"
                  />
                  <motion.path
                    d={splineLine}
                    animate={{ d: splineLine }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    fill="none"
                    stroke={primaryAccent}
                    strokeWidth={2.1}
                    strokeLinecap="round"
                    className="pointer-events-none"
                  />

                  {/* Hovered Laser Crosshair + Floating Tooltip */}
                  {hoveredCoord && (
                    <g className="pointer-events-none">
                      <motion.line
                        animate={{ x1: hoveredCoord.x, x2: hoveredCoord.x }}
                        transition={SPRING_CROSS}
                        y1={padTop}
                        y2={baseY}
                        stroke={primaryAccent}
                        strokeOpacity={0.35}
                        strokeWidth={1.1}
                        strokeDasharray="2.5 2.5"
                      />
                      <motion.circle
                        animate={{ cx: hoveredCoord.x, cy: hoveredCoord.y }}
                        transition={SPRING_CROSS}
                        r={4.2}
                        fill={primaryAccent}
                        className="stroke-white dark:stroke-[#171720]"
                        strokeWidth={2}
                      />
                      <motion.g
                        animate={{
                          x: Math.min(svgW - 58, Math.max(padLeft + 54, hoveredCoord.x)),
                          y: Math.max(14, hoveredCoord.y - 18),
                        }}
                        transition={SPRING_CROSS}
                      >
                        <rect
                          x={-52}
                          y={-9.5}
                          width={104}
                          height={19}
                          rx={5}
                          className="fill-[#141416] dark:fill-[#f2f2f5]"
                        />
                        <text
                          x={0}
                          y={3}
                          textAnchor="middle"
                          className="fill-white text-[9px] font-medium tabular-nums dark:fill-[#0d0d11]"
                        >
                          {hoveredCoord.pt.label} ·{" "}
                          {chartMode === "tokens"
                            ? `${hoveredCoord.pt.tokensM}M tok`
                            : `$${hoveredCoord.pt.spendUsd}`}
                        </text>
                      </motion.g>
                    </g>
                  )}

                  {/* X-Axis Labels */}
                  {coords.map((c) => (
                    <text
                      key={`xl-${c.idx}`}
                      x={c.x}
                      y={svgH - 6}
                      textAnchor="middle"
                      className="fill-current text-[8.5px] font-medium tabular-nums opacity-40"
                    >
                      {c.pt.label}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            {/* Right: Model Mix & Efficiency Breakdown */}
            <div className="flex min-w-0 flex-col justify-between rounded-[12px] bg-[#fafafa] p-3.5 dark:bg-[#171720]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                    Model Mix
                  </span>
                  <span className="text-[10px] font-medium text-black/40 dark:text-white/40">
                    Click to filter
                  </span>
                </div>

                {/* Stacked Share Bar */}
                <div className="mt-2.5 flex h-[6px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#222230]">
                  {MODEL_BREAKDOWN.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        width: `${m.sharePct}%`,
                        backgroundColor: m.color,
                        opacity: modelFilter === "all" || modelFilter === m.id ? 1 : 0.25,
                      }}
                      className="h-full transition-opacity duration-200"
                    />
                  ))}
                </div>

                {/* Model Rows */}
                <div className="mt-3 space-y-2">
                  {MODEL_BREAKDOWN.map((m) => {
                    const active = modelFilter === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setModelFilter((prev) => (prev === m.id ? "all" : m.id));
                          if (soundEnabled) playSound("morph");
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-2.5 py-2 text-left transition-colors",
                          active
                            ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#222230] dark:shadow-none"
                            : "bg-white/60 hover:bg-white dark:bg-[#1d1d28]/70 dark:hover:bg-[#222230]"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="grid size-6 shrink-0 place-items-center rounded-[6px] bg-black/[0.04] dark:bg-[#14141c]">
                            <ModelBrandIcon id={m.id} className="size-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                              {m.name}
                            </div>
                            <div className="text-[9.5px] tabular-nums text-black/45 dark:text-white/45">
                              {m.avgTtftMs}ms TTFT · {m.cacheHitPct}% cache
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right tabular-nums">
                          <div className="text-[11px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                            ${m.spendUsd.toFixed(0)}
                          </div>
                          <div className="text-[9.5px] text-black/45 dark:text-white/45">
                            {m.tokensM}M tok
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-black/[0.055] pt-2.5 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:text-white/45">
                <span>Edge · iad1 · fra1 · bom1</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>99.98%</span>
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Live Inference Requests Stream (with Real Fade UI Pixel Dispersion on Dismiss!) */}
          <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-[12px] bg-[#fafafa] p-3.5 dark:bg-[#171720]">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                  Live Inference Stream
                </span>
                <div className="inline-flex items-center gap-0.5 rounded-[6px] bg-black/[0.045] p-0.5 dark:bg-[#20202d]">
                  {(["all", "cached", "slow"] as const).map((f) => {
                    const active = logFilter === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setLogFilter(f);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "cursor-pointer rounded-[4px] px-1.5 py-0.5 text-[9.5px] font-medium capitalize transition-colors",
                          active
                            ? "bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#2a2a3a] dark:text-[#f4f4f7] dark:shadow-none"
                            : "text-black/45 hover:text-black/75 dark:text-white/45"
                        )}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {logs.length < INITIAL_INFERENCE_LOGS.length && (
                  <button
                    type="button"
                    onClick={handleResetLogs}
                    className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-black/[0.045] px-2 text-[10px] font-medium text-black/60 transition-colors hover:text-[#141416] dark:bg-[#20202d] dark:text-white/60 dark:hover:text-white"
                  >
                    <RotateCcw className="size-2.5" />
                    <span>Restore</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSimulateCall}
                  className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-[#141416] px-2 text-[10px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                >
                  <Plus className="size-2.5" />
                  <span>Simulate Call</span>
                </button>
              </div>
            </div>

            {/* Stream Table Rows — Locked height so toggling models NEVER resizes the dashboard! */}
            <div className="h-[178px] space-y-1 overflow-y-auto pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence initial={false}>
                {filteredLogs.slice(0, 5).map((row) => (
                  <motion.div
                    key={row.id}
                    layout
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                    ref={(el) => {
                      rowRefs.current[row.id] = el;
                    }}
                    className="grid grid-cols-[minmax(0,1.4fr)_auto_auto_auto] items-center gap-3 rounded-[8px] bg-white px-2.5 py-1.5 text-[11px] tabular-nums dark:bg-[#1d1d28] @[640px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_74px_62px_54px_22px]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ModelBrandIcon id={row.modelId} className="size-3.5" />
                      <span className="truncate font-medium text-[#141416] dark:text-[#f2f2f5]">
                        {row.endpoint}
                      </span>
                    </div>

                    <div className="hidden truncate text-[10.5px] text-black/50 @[640px]:block dark:text-white/50">
                      {(row.inputTok / 1000).toFixed(1)}k → {(row.outputTok / 1000).toFixed(1)}k tok
                    </div>

                    <span
                      className={cn(
                        "inline-flex w-fit items-center rounded-[4px] px-1.5 py-0.5 text-[9.5px] font-medium",
                        row.status === "cached"
                          ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                          : row.status === "slow"
                            ? "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                            : "bg-blue-500/[0.1] text-blue-600 dark:bg-blue-500/[0.16] dark:text-blue-400"
                      )}
                    >
                      {row.status === "cached"
                        ? `HIT ${row.cachePct}%`
                        : row.status === "slow"
                          ? "SLOW"
                          : "200 OK"}
                    </span>

                    <span
                      className={cn(
                        "text-right text-[10.5px] font-medium",
                        row.latencyMs > 300
                          ? "text-rose-500 dark:text-rose-400"
                          : "text-black/65 dark:text-white/65"
                      )}
                    >
                      {row.latencyMs}ms
                    </span>

                    <span className="hidden text-right text-[10.5px] text-black/50 @[640px]:block dark:text-white/50">
                      ${row.costUsd.toFixed(3)}
                    </span>

                    <button
                      type="button"
                      title="Dissolve log row"
                      onClick={() => handleDismissLog(row)}
                      className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-black/30 transition-colors hover:bg-black/[0.06] hover:text-black/75 dark:text-white/30 dark:hover:bg-white/[0.08] dark:hover:text-white/80"
                    >
                      <X className="size-3" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredLogs.length === 0 && (
                <div className="py-5 text-center text-[11px] text-black/40 dark:text-white/40">
                  No matching inference calls — click Simulate Call to stream a new request.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
