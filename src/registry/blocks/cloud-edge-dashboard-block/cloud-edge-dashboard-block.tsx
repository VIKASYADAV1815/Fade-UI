"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Box,
  Check,
  GitBranch,
  Globe,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Server,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  CacheOffloadRing,
  CompactLatencySpline,
  IsometricRegionPillars,
} from "./charts";
import {
  DEPLOY_FILTER_LIST,
  EDGE_ENV_LIST,
  EDGE_RANGE_LIST,
  EDGE_REGIONS,
  getCloudEdgeData,
  INITIAL_DEPLOYMENTS,
  INITIAL_REQUEST_TRACES,
  PIPELINE_STAGES,
  SIMULATED_DEPLOY_QUEUE,
  SIMULATED_TRACES,
  UPTIME_BARS,
} from "./constants";
import { FadeCloudMark, RuntimeBrandIcon } from "./icons";
import { EdgeBadge, EdgePanel, EdgeSegmented } from "./parts";
import type {
  CloudEdgeDashboardBlockProps,
  CloudNavId,
  DeployFilterId,
  DeploymentRow,
  EdgeEnvFilterId,
  EdgeRangeId,
  EdgeRequestTrace,
  EdgeTimePoint,
  RegionId,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const MAX_DEPLOYS = 8;

const NAV_ITEMS: { id: CloudNavId; label: string; Icon: typeof Activity }[] = [
  { id: "overview", label: "Mission Control", Icon: Activity },
  { id: "deployments", label: "Deployments", Icon: Server },
  { id: "regions", label: "Edge Mesh", Icon: Globe },
  { id: "incidents", label: "Shield & WAF", Icon: ShieldAlert },
];

const HEADINGS: Record<CloudNavId, { title: string; hint: string }> = {
  overview: {
    title: "Mission Control",
    hint: "CI/CD rollout pipeline, 3D Anycast PoP latency, and live edge request telemetry.",
  },
  deployments: {
    title: "Deployments",
    hint: "Promote preview builds to production or dissolve stale releases into Fade particles.",
  },
  regions: {
    title: "Global Edge Mesh",
    hint: "3D isometric PoP latency comparison across US, EU, India, and Singapore.",
  },
  incidents: {
    title: "Shield & WAF",
    hint: "Real-time edge request stream, cache offload rings, and bot mitigation.",
  },
};

const STATUS_BADGE = {
  ready: { label: "Ready", tone: "good" as const },
  building: { label: "Building", tone: "info" as const },
  degraded: { label: "Slow", tone: "bad" as const },
};

export default function CloudEdgeDashboardBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: CloudEdgeDashboardBlockProps) {
  const uid = useId();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const traceRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const queueCursor = useRef(0);
  const traceCursor = useRef(0);
  const firstRender = useRef(true);

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [navId, setNavId] = useState<CloudNavId>("overview");
  const [range, setRange] = useState<EdgeRangeId>("24h");
  const [envFilter, setEnvFilter] = useState<EdgeEnvFilterId>("all");
  const [regionFilter, setRegionFilter] = useState<RegionId>("all");
  const [is3D, setIs3D] = useState<boolean>(true);
  const [deployFilter, setDeployFilter] = useState<DeployFilterId>("all");
  const [traceFilter, setTraceFilter] = useState<"all" | "HIT" | "WAF">("all");
  const [deployments, setDeployments] = useState<DeploymentRow[]>(INITIAL_DEPLOYMENTS);
  const [traces, setTraces] = useState<EdgeRequestTrace[]>(INITIAL_REQUEST_TRACES);
  const [isLive, setIsLive] = useState<boolean>(!compact && interactive);
  const [hoveredPt, setHoveredPt] = useState<EdgeTimePoint | null>(null);

  // Live animated CI/CD workflow runner state (4 = all green/live, 0..3 = shipping step in progress)
  const [pipelineStep, setPipelineStep] = useState<number>(4);
  const [isShipping, setIsShipping] = useState<boolean>(false);

  const data = useMemo(
    () => getCloudEdgeData(range, envFilter, regionFilter),
    [envFilter, range, regionFilter]
  );

  // Live edge request tail stream
  useEffect(() => {
    if (!isLive || !interactive) return;
    const id = window.setInterval(() => {
      const tpl = SIMULATED_TRACES[traceCursor.current % SIMULATED_TRACES.length];
      traceCursor.current += 1;
      const newTrace: EdgeRequestTrace = { ...tpl, id: `tr-live-${Date.now()}` };
      setTraces((prev) => [newTrace, ...prev.slice(0, 6)]);
    }, 2400);
    return () => window.clearInterval(id);
  }, [interactive, isLive]);

  // Animated 5-stage CI/CD pipeline runner when user triggers "Ship Release"
  useEffect(() => {
    if (!isShipping) return;
    if (pipelineStep >= PIPELINE_STAGES.length - 1) {
      setIsShipping(false);
      const tpl = SIMULATED_DEPLOY_QUEUE[queueCursor.current % SIMULATED_DEPLOY_QUEUE.length];
      queueCursor.current += 1;
      const id = `dep-live-${Date.now()}`;
      const created: DeploymentRow = { ...tpl, id, timeAgo: "Just now" };
      setDeployments((prev) => [created, ...prev.slice(0, MAX_DEPLOYS - 1)]);
      if (soundEnabled) playSound("copy");
      return;
    }
    const timer = window.setTimeout(() => {
      setPipelineStep((s) => s + 1);
      if (soundEnabled) playSound("tick");
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isShipping, pipelineStep, soundEnabled]);

  const handleShipRelease = () => {
    if (!interactive || isShipping) return;
    if (soundEnabled) playSound("morph");
    setPipelineStep(0);
    setIsShipping(true);
  };

  const handlePromote = (row: DeploymentRow) => {
    if (!interactive) return;
    setDeployments((prev) =>
      prev.map((d) =>
        d.id === row.id
          ? { ...d, env: "production", status: "ready", timeAgo: "Promoted" }
          : d
      )
    );
    if (soundEnabled) playSound("morph");
    window.requestAnimationFrame(() => {
      const el = rowRefs.current[row.id];
      if (el) {
        triggerPixelCoalescence({
          element: el,
          label: `${row.service} -> prod`,
          accent: "#10b981",
          durationScale: 0.72,
          intensity: "normal",
          maxParticles: 520,
        });
      }
    });
  };

  const handleDismiss = (row: DeploymentRow) => {
    if (!interactive) return;
    const el = rowRefs.current[row.id];
    if (el) {
      triggerPixelDispersion({
        element: el,
        label: row.service,
        subtitle: row.commitSha,
        accent: primary,
        direction: "up-right",
        durationScale: 0.85,
        intensity: "normal",
        maxParticles: 640,
      });
    }
    if (soundEnabled) playSound("morph");
    setDeployments((prev) => prev.filter((d) => d.id !== row.id));
  };

  const visibleDeployments = useMemo(() => {
    return deployments.filter((d) => {
      const mEnv = envFilter === "all" || d.env === envFilter;
      const mReg = regionFilter === "all" || d.region === regionFilter;
      const mStat = deployFilter === "all" || d.status === deployFilter;
      return mEnv && mReg && mStat;
    });
  }, [deployFilter, deployments, envFilter, regionFilter]);

  const visibleTraces = useMemo(() => {
    return traces.filter((t) => {
      const mReg = regionFilter === "all" || t.region === regionFilter;
      const mCat = traceFilter === "all" || t.cacheState === traceFilter;
      return mReg && mCat;
    });
  }, [regionFilter, traceFilter, traces]);

  const bandwidthPct = Math.min(100, Math.round((data.bandwidthTb / 2.0) * 100));
  const heading = HEADINGS[navId];

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f5f5f7] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[580px]" : "min-h-[650px]",
        className
      )}
    >
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[880px]:grid-cols-[206px_minmax(0,1fr)]">
        {/* ================================================================
            LEFT WORKSPACE RAIL (Rich Cluster Telemetry — Zero Empty Space!)
           ================================================================ */}
        <aside className="hidden flex-col justify-between gap-4 bg-[#f5f5f7] p-3.5 @[880px]:flex dark:bg-[#0b0b0f]">
          <div className="space-y-4">
            {/* Project Switcher Header */}
            <div className="flex items-center justify-between rounded-[10px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#14141c] dark:shadow-none">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#141416] text-white dark:bg-[#2563eb]">
                  <FadeCloudMark className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                    fade-cloud
                  </div>
                  <div className="flex items-center gap-1 text-[9.5px] text-black/45 dark:text-white/45">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>git:main</span>
                  </div>
                </div>
              </div>
              <span className="rounded-[4px] bg-emerald-500/[0.12] px-1.5 py-0.5 text-[9px] font-medium text-emerald-700 dark:text-emerald-400">
                v4.2
              </span>
            </div>

            {/* Navigation */}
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
                        layoutId={`cl-nav-${uid}`}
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

            {/* 30-Day Edge SLA Heartbeat Card (Fills middle sidebar naturally) */}
            <div className="rounded-[11px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#14141c] dark:shadow-none">
              <div className="flex items-center justify-between text-[10px] font-medium">
                <span className="text-black/50 dark:text-white/50">30d SLA Status</span>
                <span className="tabular-nums text-emerald-600 dark:text-emerald-400">99.99%</span>
              </div>
              <div className="mt-2 flex h-4 items-end gap-[2px]">
                {UPTIME_BARS.map((state, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "flex-1 rounded-[1.5px]",
                      state === "ok"
                        ? "h-full bg-emerald-500/80"
                        : state === "warm"
                          ? "h-[75%] bg-amber-400"
                          : "h-[60%] bg-rose-500"
                    )}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[9px] text-black/40 dark:text-white/40">
                <span>4/4 PoPs online</span>
                <span>0 P1 alerts</span>
              </div>
            </div>

            {/* Active Runtime Services with Custom Brand SVGs */}
            <div className="px-1">
              <div className="mb-1.5 text-[10px] font-medium text-black/40 dark:text-white/40">
                Active Services
              </div>
              <div className="space-y-1">
                {INITIAL_DEPLOYMENTS.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setRegionFilter(srv.region);
                      if (soundEnabled) playSound("tick");
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1 text-[10.5px] text-black/65 transition-colors hover:bg-white dark:text-white/65 dark:hover:bg-[#181822]"
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <RuntimeBrandIcon runtime={srv.runtime} className="size-3.5" />
                      <span className="truncate font-medium">{srv.service}</span>
                    </span>
                    <span className="tabular-nums text-[9.5px] text-black/40 dark:text-white/40">
                      {srv.region}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Edge Bandwidth Quota — Concentric Double-Bezel Soft-Dock Box */}
          <div className="rounded-[13px] bg-black/[0.045] p-[3.5px] dark:bg-[#13131b]">
            <div className="flex items-center justify-between px-2 py-1 text-[9.5px] font-medium">
              <span className="text-black/50 dark:text-white/50">Edge Bandwidth</span>
              <span className="tabular-nums text-[#141416] dark:text-[#f4f4f7]">
                {bandwidthPct}%
              </span>
            </div>
            <div className="rounded-[9.5px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#262636]">
                <motion.div
                  animate={{ width: `${bandwidthPct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: primary }}
                  className="h-full rounded-full"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] tabular-nums">
                <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                  {data.bandwidthTb} TB
                </span>
                <span className="text-black/45 dark:text-white/45">/ 2.0 TB</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[9.5px] text-black/45 dark:text-white/45">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Anycast DDoS shield</span>
              </div>
            </div>
          </div>
        </aside>

        {/* ================================================================
            MAIN WORKSPACE SHEET (Distinct Workflow + 3D Bento + Split Desk)
           ================================================================ */}
        <main className="flex min-h-0 min-w-0 flex-col bg-white p-4 @[880px]:my-1.5 @[880px]:mr-1.5 @[880px]:rounded-[14px] @[880px]:p-5 dark:bg-[#121218]">
          {/* Compact Mobile Nav Strip (< 880px) */}
          <div className="mb-3 flex items-center gap-1 overflow-x-auto pb-1 @[880px]:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                    active
                      ? "bg-[#141416] text-white dark:bg-[#252534] dark:text-[#f4f4f7]"
                      : "bg-black/[0.045] text-black/55 dark:bg-[#1a1a24] dark:text-white/55"
                  )}
                >
                  <Icon className="size-3" strokeWidth={1.8} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-medium tracking-[-0.022em] text-[#141416] dark:text-[#f6f6f9]">
                  {heading.title}
                </h2>
                <EdgeBadge tone="good">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>4 PoPs Live</span>
                </EdgeBadge>
              </div>
              <p className="mt-0.5 text-[11px] text-black/45 dark:text-white/45">
                {heading.hint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <EdgeSegmented
                items={EDGE_ENV_LIST}
                value={envFilter}
                onChange={(v) => {
                  setEnvFilter(v);
                  if (soundEnabled) playSound("morph");
                }}
              />
              <EdgeSegmented
                items={EDGE_RANGE_LIST.map((r) => ({ id: r, label: r }))}
                value={range}
                uppercase
                onChange={(r) => {
                  setRange(r);
                  if (soundEnabled) playSound("tick");
                }}
              />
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

          {/* ==============================================================
              1) TOP WORKFLOW STRIP: Interactive Live CI/CD Rollout Pipeline
             ============================================================== */}
          <div className="mb-3 rounded-[13px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
              <div className="flex items-center gap-2 text-[10.5px] font-medium text-black/60 dark:text-white/60">
                <GitBranch className="size-3 text-[#2563eb]" />
                <span>Edge Release Pipeline</span>
                <span className="text-black/35 dark:text-white/35">·</span>
                <span className="tabular-nums text-black/45 dark:text-white/45">
                  {isShipping
                    ? `Shipping step ${pipelineStep + 1}/${PIPELINE_STAGES.length}...`
                    : "All 4 Anycast PoPs synced in 15.8s"}
                </span>
              </div>
              <button
                type="button"
                onClick={handleShipRelease}
                disabled={isShipping}
                className={cn(
                  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10px] font-medium transition-opacity",
                  isShipping
                    ? "bg-[#2563eb]/15 text-[#2563eb] dark:text-[#60a5fa]"
                    : "bg-[#141416] text-white hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                )}
              >
                <Plus className="size-2.5" />
                <span>{isShipping ? "Shipping..." : "Ship Release"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-[10px] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] @[700px]:grid-cols-5 dark:bg-[#1a1a25] dark:shadow-none">
              {PIPELINE_STAGES.map((st, idx) => {
                const done = idx < pipelineStep || (!isShipping && idx === pipelineStep);
                const active = isShipping && idx === pipelineStep;
                return (
                  <div
                    key={st.id}
                    className={cn(
                      "relative flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 transition-colors",
                      active
                        ? "bg-blue-500/[0.08] dark:bg-blue-500/[0.15]"
                        : "bg-[#fafafa] dark:bg-[#14141d]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-medium transition-colors",
                          done
                            ? "bg-emerald-500/[0.14] text-emerald-600 dark:text-emerald-400"
                            : active
                              ? "bg-[#2563eb] text-white"
                              : "bg-black/[0.06] text-black/40 dark:bg-white/[0.08] dark:text-white/40"
                        )}
                      >
                        {done ? <Check className="size-2.5" strokeWidth={2.6} /> : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[10.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                          {st.label}
                        </div>
                        <div className="truncate text-[9px] text-black/45 dark:text-white/45">
                          {st.sublabel}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 text-[9px] font-medium tabular-nums text-black/40 dark:text-white/40">
                      {st.durationLabel}
                    </span>

                    {/* Traveling bottom progress filament when stage is active */}
                    {active && (
                      <motion.span
                        layoutId={`pipe-active-${uid}`}
                        className="absolute inset-x-2 bottom-0.5 h-[2px] rounded-full bg-[#2563eb]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ==============================================================
              2) MIDDLE BENTO GRID: 3D PoP Latency | Cache Ring | Global Spline
             ============================================================== */}
          {(navId === "overview" || navId === "regions") && (
            <div className="grid grid-cols-1 gap-3 @[820px]:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)_minmax(0,1.05fr)]">
              {/* Card 1: 3D Isometric PoP Latency & Traffic Chart */}
              <div
                ref={(el) => {
                  cardRefs.current[0] = el;
                }}
              >
                <EdgePanel
                  title="3D Edge PoP Latency"
                  subtitle={
                    regionFilter === "all"
                      ? "p50 solid core + p99 tail · click bar"
                      : `Isolated: ${regionFilter} PoP`
                  }
                  actions={
                    <div className="flex items-center gap-1">
                      {regionFilter !== "all" && (
                        <button
                          type="button"
                          onClick={() => setRegionFilter("all")}
                          className="cursor-pointer rounded-[5px] bg-black/[0.05] px-1.5 py-0.5 text-[9px] font-medium text-black/60 dark:bg-white/[0.08] dark:text-white/70"
                        >
                          All
                        </button>
                      )}
                      <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#14141d]">
                        {[
                          { id: true, label: "3D", Icon: Box },
                          { id: false, label: "2D", Icon: Layers },
                        ].map(({ id, label, Icon }) => {
                          const active = is3D === id;
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => {
                                if (is3D !== id) {
                                  setIs3D(id);
                                  if (soundEnabled) playSound("morph");
                                }
                              }}
                              className={cn(
                                "relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium",
                                active
                                  ? "bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:text-[#f4f4f7] dark:shadow-none"
                                  : "text-black/45 dark:text-white/45"
                              )}
                            >
                              <Icon className="size-2.5" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  }
                >
                  <IsometricRegionPillars
                    regions={EDGE_REGIONS}
                    selectedRegion={regionFilter}
                    is3D={is3D}
                    soundEnabled={soundEnabled}
                    onSelectRegion={(id) =>
                      setRegionFilter((prev) => (prev === id ? "all" : id))
                    }
                  />
                </EdgePanel>
              </div>

              {/* Card 2: Edge Cache Offload Orbital Ring */}
              <div
                ref={(el) => {
                  cardRefs.current[1] = el;
                }}
              >
                <EdgePanel
                  title="Cache Offload"
                  subtitle="CDN vs Origin SSR split"
                >
                  <CacheOffloadRing
                    cacheHitPct={data.cacheHitPct}
                    blockedK={data.blockedK}
                  />
                </EdgePanel>
              </div>

              {/* Card 3: Global p50 Latency Spline + Error Budget */}
              <div
                ref={(el) => {
                  cardRefs.current[2] = el;
                }}
              >
                <EdgePanel
                  title="Response Velocity"
                  subtitle={
                    hoveredPt
                      ? `${hoveredPt.label} · ${hoveredPt.p50Ms}ms p50 · ${hoveredPt.requestsK}k req`
                      : `p95 ${data.avgP95}ms · ${data.errorRatePct.toFixed(2)}% 5xx`
                  }
                >
                  <div className="flex items-baseline justify-between gap-2 tabular-nums">
                    <span className="text-[24px] font-medium leading-none tracking-[-0.03em] text-[#141416] dark:text-[#f6f6f9]">
                      {hoveredPt ? `${hoveredPt.p50Ms}ms` : `${data.avgP50}ms`}
                    </span>
                    <EdgeBadge tone={data.errorRatePct > 0.04 ? "bad" : "good"}>
                      {hoveredPt ? `${hoveredPt.cachePct}% hit` : "−3.4ms vs prev"}
                    </EdgeBadge>
                  </div>
                  <div className="mt-2">
                    <CompactLatencySpline
                      series={data.series}
                      accent={primary}
                      interactive={interactive}
                      soundEnabled={soundEnabled}
                      onHover={setHoveredPt}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between border-t border-black/[0.05] pt-2 text-[9.5px] tabular-nums text-black/45 dark:border-white/[0.05] dark:text-white/45">
                    <span>Total {data.totalReqK >= 1000 ? `${(data.totalReqK / 1000).toFixed(1)}M` : `${data.totalReqK}k`} req</span>
                    <span>Err {data.errorRatePct.toFixed(2)}%</span>
                  </div>
                </EdgePanel>
              </div>
            </div>
          )}

          {/* ==============================================================
              3) BOTTOM SPLIT ACTION DESK: Deployments | Live Edge Terminal Tail
             ============================================================== */}
          <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 @[820px]:grid-cols-[minmax(0,1.35fr)_minmax(0,0.95fr)]">
            {/* Left: Active Deployments with Custom Runtime SVGs + Fade Dispersion */}
            <EdgePanel
              title="Active Deployments"
              subtitle="Promote preview or dissolve build"
              actions={
                <div className="flex items-center gap-1">
                  <EdgeSegmented
                    items={DEPLOY_FILTER_LIST}
                    value={deployFilter}
                    onChange={(f) => {
                      setDeployFilter(f);
                      if (soundEnabled) playSound("tick");
                    }}
                  />
                  {deployments.length < INITIAL_DEPLOYMENTS.length && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeployments(INITIAL_DEPLOYMENTS);
                        if (soundEnabled) playSound("tick");
                      }}
                      title="Restore builds"
                      className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] bg-white text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#222230] dark:text-white/70 dark:shadow-none"
                    >
                      <RotateCcw className="size-3" />
                    </button>
                  )}
                </div>
              }
            >
              <div className="h-[178px] space-y-1.5 overflow-y-auto py-1 pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <AnimatePresence initial={false}>
                  {visibleDeployments.slice(0, 6).map((row) => {
                    const st = STATUS_BADGE[row.status];
                    return (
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
                        className="grid grid-cols-[minmax(0,1.4fr)_auto_auto_auto] items-center gap-2 rounded-[8px] bg-[#fafafa] px-2.5 py-1.5 text-[11px] tabular-nums dark:bg-[#14141d]"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <RuntimeBrandIcon runtime={row.runtime} className="size-3.5" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-medium text-[#141416] dark:text-[#f2f2f5]">
                                {row.service}
                              </span>
                              <span className="hidden rounded-[4px] bg-black/[0.045] px-1 text-[9px] text-black/50 @[520px]:inline dark:bg-white/[0.07] dark:text-white/55">
                                {row.region}
                              </span>
                            </div>
                            <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                              {row.branch} · {row.commitSha}
                            </div>
                          </div>
                        </div>

                        <EdgeBadge tone={st.tone}>{st.label}</EdgeBadge>

                        <div>
                          {row.env === "preview" ? (
                            <button
                              type="button"
                              onClick={() => handlePromote(row)}
                              className="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] bg-[#2563eb]/[0.1] px-1.5 py-0.5 text-[9.5px] font-medium text-[#2563eb] transition-colors hover:bg-[#2563eb]/[0.18] dark:bg-[#3b82f6]/[0.18] dark:text-[#93c5fd]"
                            >
                              <span>Promote</span>
                              <ArrowUpRight className="size-2.5" />
                            </button>
                          ) : (
                            <span className="text-[9.5px] text-black/40 dark:text-white/40">
                              {row.latencyMs}ms · {row.timeAgo}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          title="Dissolve deployment"
                          onClick={() => handleDismiss(row)}
                          className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-black/30 transition-colors hover:bg-black/[0.06] hover:text-black/75 dark:text-white/30 dark:hover:bg-white/[0.08] dark:hover:text-white/80"
                        >
                          <X className="size-3" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {visibleDeployments.length === 0 && (
                  <div className="py-6 text-center text-[11px] text-black/40 dark:text-white/40">
                    No matching deployments — click Ship Release above.
                  </div>
                )}
              </div>
            </EdgePanel>

            {/* Right: Live Edge Request Tail */}
            <EdgePanel
              title="Edge Request Tail"
              subtitle="Live Anycast PoP stream"
              actions={
                <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#14141d]">
                  {(["all", "HIT", "WAF"] as const).map((tf) => {
                    const active = traceFilter === tf;
                    return (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => {
                          setTraceFilter(tf);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "cursor-pointer rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium transition-colors",
                          active
                            ? "bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:text-[#f4f4f7] dark:shadow-none"
                            : "text-black/45 dark:text-white/45"
                        )}
                      >
                        {tf === "all" ? "All" : tf}
                      </button>
                    );
                  })}
                </div>
              }
            >
              <div className="h-[178px] space-y-1 overflow-y-auto py-1 pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <AnimatePresence initial={false}>
                  {visibleTraces.slice(0, 6).map((tr) => (
                    <motion.div
                      key={tr.id}
                      layout
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      ref={(el) => {
                        traceRefs.current[tr.id] = el;
                      }}
                      className="flex items-center justify-between gap-2 rounded-[7px] bg-[#fafafa] px-2.5 py-1.5 text-[10.5px] tabular-nums dark:bg-[#14141d]"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <Terminal className="size-3 shrink-0 text-black/35 dark:text-white/35" />
                        <span className="truncate font-medium text-[#141416] dark:text-[#f2f2f5]">
                          {tr.path}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-[9.5px] text-black/40 dark:text-white/40">
                          {tr.region}
                        </span>
                        <EdgeBadge
                          tone={
                            tr.cacheState === "HIT"
                              ? "good"
                              : tr.cacheState === "WAF"
                                ? "bad"
                                : "info"
                          }
                        >
                          {tr.statusCode} {tr.cacheState}
                        </EdgeBadge>
                        <span className="w-8 text-right text-[10px] font-medium text-black/65 dark:text-white/65">
                          {tr.ms}ms
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </EdgePanel>
          </div>
        </main>
      </div>
    </div>
  );
}
