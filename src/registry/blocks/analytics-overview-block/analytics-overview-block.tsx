"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Download,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { AttributionPanel } from "./attribution-panel";
import {
  ATTRIBUTION_DATA,
  ENVIRONMENTS,
  getMetricsFor,
  INITIAL_EVENTS,
  SILK_EASE,
  SIMULATED_EVENT_QUEUE,
  SPRING_SNAPPY,
  TIMEFRAMES,
} from "./constants";
import { KpiStrip } from "./kpi-strip";
import { LiveStreamPanel } from "./live-stream-panel";
import { TelemetryChart } from "./telemetry-chart";
import type {
  AnalyticsOverviewBlockProps,
  AttributionTab,
  EnvironmentId,
  MetricId,
  StreamFilter,
  TelemetryEvent,
  TimeframeKey,
} from "./types";

/**
 * Fade UI — Live Telemetry & Analytics Overview Block:
 * - Multi-environment & multi-timeframe switcher with logical 340ms shimmer revalidation
 * - 4 interactive KPI cards with cubic-out rolling counters, mini sparklines & transient selection aura
 * - Bespoke smooth bezier SVG chart with pointer crosshair scrubber & toggleable comparison baseline
 * - Channels / Regions animated proportion breakdown
 * - Actionable Live Stream with Fade Canvas pixel dispersion on resolve + coalescence on live ping
 */
export default function AnalyticsOverviewBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AnalyticsOverviewBlockProps) {
  const uid = useId();
  const syncTimerRef = useRef<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const addTimerRef = useRef<number | null>(null);
  const simIndexRef = useRef<number>(0);
  const envMenuRef = useRef<HTMLDivElement | null>(null);

  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [envId, setEnvId] = useState<EnvironmentId>("production");
  const [envMenuOpen, setEnvMenuOpen] = useState<boolean>(false);
  const [timeframe, setTimeframe] = useState<TimeframeKey>("7d");
  const [activeMetricId, setActiveMetricId] = useState<MetricId>("revenue");
  const [auraStamp, setAuraStamp] = useState<number>(0);
  const [compareBaseline, setCompareBaseline] = useState<boolean>(true);
  const [attrTab, setAttrTab] = useState<AttributionTab>("channels");
  const [streamFilter, setStreamFilter] = useState<StreamFilter>("all");
  const [events, setEvents] = useState<TelemetryEvent[]>(INITIAL_EVENTS);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [lastDismissed, setLastDismissed] = useState<TelemetryEvent | null>(null);

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncCount, setSyncCount] = useState<number>(0);
  const [exported, setExported] = useState<boolean>(false);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (envMenuRef.current && !envMenuRef.current.contains(ev.target as Node)) {
        setEnvMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    };
  }, []);

  const currentEnv = useMemo(
    () => ENVIRONMENTS.find((e) => e.id === envId) ?? ENVIRONMENTS[0],
    [envId]
  );

  const currentTimeframeMeta = useMemo(
    () => TIMEFRAMES.find((t) => t.id === timeframe) ?? TIMEFRAMES[1],
    [timeframe]
  );

  const metrics = useMemo(
    () => getMetricsFor(timeframe, envId),
    [timeframe, envId]
  );

  const activeMetric = useMemo(
    () => metrics.find((m) => m.id === activeMetricId) ?? metrics[0],
    [metrics, activeMetricId]
  );

  const attributionRows = useMemo(
    () => ATTRIBUTION_DATA[timeframe][attrTab],
    [timeframe, attrTab]
  );

  /** Logical revalidation shimmer window when data scope changes */
  const runLogicalSync = () => {
    setIsSyncing(true);
    setSyncCount((c) => c + 1);
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      setIsSyncing(false);
    }, 340);
  };

  const handleSelectTimeframe = (next: TimeframeKey) => {
    if (next === timeframe) return;
    if (soundEnabled) playSound("tick");
    setTimeframe(next);
    runLogicalSync();
  };

  const handleSelectEnv = (next: EnvironmentId) => {
    setEnvMenuOpen(false);
    if (next === envId) return;
    if (soundEnabled) playSound("tick");
    setEnvId(next);
    runLogicalSync();
  };

  const handleManualSync = () => {
    if (!interactive || isSyncing) return;
    if (soundEnabled) playSound("tick");
    runLogicalSync();
  };

  const handleSelectMetric = (id: MetricId) => {
    if (soundEnabled) playSound("tick");
    setActiveMetricId(id);
    setAuraStamp(Date.now());
  };

  const handleExportCsv = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    const header = "timestamp,current,previous";
    const lines = activeMetric.series.map(
      (pt) => `"${pt.timestamp}",${pt.value},${pt.previous}`
    );
    const csv = [header, ...lines].join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(csv).catch(() => {});
    }
    setExported(true);
    if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
    exportTimerRef.current = window.setTimeout(() => setExported(false), 1800);
  };

  const handleSimulateEvent = () => {
    if (soundEnabled) playSound("copy");
    const template =
      SIMULATED_EVENT_QUEUE[simIndexRef.current % SIMULATED_EVENT_QUEUE.length];
    simIndexRef.current += 1;
    const created: TelemetryEvent = {
      ...template,
      id: `evt-live-${Date.now()}`,
    };
    setEvents((prev) => [created, ...prev]);
    if (streamFilter !== "all" && streamFilter !== created.category) {
      setStreamFilter("all");
    }
    setJustAddedId(created.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
  };

  const handleDismissEvent = (evt: TelemetryEvent) => {
    if (soundEnabled) playSound("morph");
    setEvents((prev) => prev.filter((item) => item.id !== evt.id));
    setLastDismissed(evt);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setLastDismissed(null), 4000);
  };

  const handleUndoDismiss = () => {
    if (!lastDismissed) return;
    if (soundEnabled) playSound("tick");
    setEvents((prev) => [lastDismissed, ...prev]);
    setJustAddedId(lastDismissed.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
    setLastDismissed(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative flex h-[580px] w-full flex-col overflow-hidden bg-[#f1f2f5] font-sans select-none dark:bg-[#0f0f12]",
          className
        )}
      >
        {/* TOP WORKSPACE HEADER */}
        <header className="flex h-[48px] shrink-0 items-center justify-between gap-2 bg-white px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] @min-[640px]:px-4 dark:bg-[#141419] dark:shadow-none">
          {/* Left: Environment Selector + Live Status */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div ref={envMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setEnvMenuOpen((o) => !o);
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-[8px] bg-[#f3f4f6] px-2.5 text-[11.5px] font-medium tracking-[-0.012em] text-foreground transition-colors hover:bg-[#e9ebef] dark:bg-[#1d1d25] dark:hover:bg-[#24242f]"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500 ring-[2.5px] ring-emerald-500/20"
                />
                <span className="truncate">{currentEnv.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3 text-muted-foreground transition-transform duration-150",
                    envMenuOpen && "rotate-180"
                  )}
                  strokeWidth={2}
                />
              </button>

              <AnimatePresence>
                {envMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.97, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: 3, scale: 0.97, filter: "blur(2px)" }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="absolute left-0 top-[calc(100%+6px)] z-40 w-[196px] overflow-hidden rounded-[11px] bg-white p-1 shadow-[0_14px_30px_-10px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.06)] dark:bg-[#20202a] dark:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.6)]"
                  >
                    {ENVIRONMENTS.map((env) => {
                      const selected = env.id === envId;
                      return (
                        <button
                          key={env.id}
                          type="button"
                          onClick={() => handleSelectEnv(env.id)}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left transition-colors",
                            selected
                              ? "bg-black/[0.05] text-foreground dark:bg-white/[0.08]"
                              : "text-muted-foreground hover:bg-black/[0.035] hover:text-foreground dark:hover:bg-white/[0.05]"
                          )}
                        >
                          <div className="min-w-0 leading-[1.25]">
                            <span className="block text-[11px] font-medium text-foreground">
                              {env.label}
                            </span>
                            <span className="block text-[9.5px] text-muted-foreground">
                              {env.regionHint}
                            </span>
                          </div>
                          {selected && (
                            <Check className="size-3 shrink-0 text-foreground" strokeWidth={2.2} />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span className="hidden h-3.5 w-px bg-black/[0.08] @min-[640px]:block dark:bg-white/[0.08]" />

            <span className="hidden truncate text-[10.5px] text-muted-foreground/80 tabular-nums @min-[640px]:inline">
              {isSyncing
                ? "Revalidating metrics..."
                : `${currentEnv.regionHint} · Synced`}
            </span>
          </div>

          {/* Right: Timeframe Switcher + Sync + CSV Export */}
          <div className="flex shrink-0 items-center gap-1.5">
            <LayoutGroup id={`${uid}-tf`}>
              <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[2px] dark:bg-white/[0.05]">
                {TIMEFRAMES.map((tf) => {
                  const active = timeframe === tf.id;
                  return (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => {
                        if (interactive) handleSelectTimeframe(tf.id);
                      }}
                      className={cn(
                        "relative h-6 cursor-pointer rounded-[6px] px-2.5 text-[10.5px] font-medium tabular-nums transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-tf-pill`}
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#24242f] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{tf.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <button
              type="button"
              onClick={handleManualSync}
              title="Sync telemetry"
              aria-label="Sync telemetry"
              className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
            >
              <motion.span
                key={syncCount}
                initial={syncCount > 0 ? { rotate: 0 } : false}
                animate={{ rotate: syncCount > 0 ? 360 : 0 }}
                transition={{ duration: 0.45, ease: SILK_EASE }}
                className="grid place-items-center"
              >
                <RefreshCw className="size-3.5" strokeWidth={1.8} />
              </motion.span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleExportCsv}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#31343d] px-2.5 text-[10.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors hover:bg-[#23262e] dark:bg-[#e7e9ee] dark:text-[#141416] dark:hover:bg-white"
            >
              {exported ? (
                <>
                  <Check className="size-3 text-emerald-400 dark:text-emerald-600" strokeWidth={2.4} />
                  <span className="hidden @min-[640px]:inline">Copied CSV</span>
                </>
              ) : (
                <>
                  <Download className="size-3" strokeWidth={2} />
                  <span className="hidden @min-[640px]:inline">Export</span>
                </>
              )}
            </motion.button>
          </div>
        </header>

        {/* MAIN ANALYTICS STAGE (Tighter Architectural Card Rhythm) */}
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5 @min-[740px]:overflow-hidden">
          {/* Row 1: 2 Double-Bezel Hero Cards + 2 Borderless Operational Progress Cards */}
          <KpiStrip
            metrics={metrics}
            activeMetricId={activeMetricId}
            auraStamp={auraStamp}
            isSyncing={isSyncing}
            accentColor={primaryColor}
            interactive={interactive}
            onSelectMetric={handleSelectMetric}
          />

          {/* Row 2: 12-Column Split (Chart + Attribution | Live Stream) */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 @min-[740px]:grid-cols-12">
            <div className="flex flex-col gap-2 @min-[740px]:col-span-7">
              <TelemetryChart
                metric={activeMetric}
                timeframe={timeframe}
                periodNote={currentTimeframeMeta.periodNote}
                compareBaseline={compareBaseline}
                onToggleCompare={() => {
                  if (soundEnabled) playSound("tick");
                  setCompareBaseline((c) => !c);
                }}
                isSyncing={isSyncing}
                accentColor={primaryColor}
                soundEnabled={soundEnabled}
                interactive={interactive}
              />

              <AttributionPanel
                tab={attrTab}
                rows={attributionRows}
                isSyncing={isSyncing}
                accentColor={primaryColor}
                soundEnabled={soundEnabled}
                interactive={interactive}
                onTabChange={(next) => {
                  if (soundEnabled) playSound("tick");
                  setAttrTab(next);
                }}
              />
            </div>

            <div className="@min-[740px]:col-span-5">
              <LiveStreamPanel
                events={events}
                filter={streamFilter}
                justAddedId={justAddedId}
                accentColor={primaryColor}
                interactive={interactive}
                onFilterChange={(f) => {
                  if (soundEnabled) playSound("tick");
                  setStreamFilter(f);
                }}
                onSimulateEvent={handleSimulateEvent}
                onDismissEvent={handleDismissEvent}
                onRestoreDefaults={() => {
                  if (soundEnabled) playSound("tick");
                  setEvents(INITIAL_EVENTS);
                  setStreamFilter("all");
                }}
              />
            </div>
          </div>
        </div>

        {/* FLOATING UNDO TOAST FOR DISSOLVED STREAM EVENTS */}
        <AnimatePresence>
          {lastDismissed && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-white px-3 py-1.5 text-[11px] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.2),0_1px_3px_rgba(15,23,42,0.08)] dark:bg-[#23232e] dark:shadow-none"
            >
              <span className="max-w-[200px] truncate text-muted-foreground">
                Resolved{" "}
                <span className="font-medium text-foreground">
                  {lastDismissed.traceId}
                </span>
              </span>
              <button
                type="button"
                onClick={handleUndoDismiss}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
