"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Layers } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { formatMetricValue, SILK_EASE } from "./constants";
import type { ChartPoint, MetricSnapshot, TimeframeKey } from "./types";

interface TelemetryChartProps {
  metric: MetricSnapshot;
  timeframe: TimeframeKey;
  periodNote: string;
  compareBaseline: boolean;
  onToggleCompare: () => void;
  isSyncing: boolean;
  accentColor: string;
  soundEnabled: boolean;
  interactive: boolean;
}

const DEFAULT_W = 500;
const DEFAULT_H = 176;
const PAD = { left: 42, right: 16, top: 14, bottom: 22 };

function buildSmoothCurve(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function formatAxisTick(value: number, metric: MetricSnapshot): string {
  if (metric.prefix === "$") {
    if (value >= 1000) return `$${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
    return `$${Math.round(value)}`;
  }
  if (metric.suffix === "%") return `${value.toFixed(1)}%`;
  if (metric.suffix === "ms") return `${Math.round(value)}ms`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return `${Math.round(value)}`;
}

export function TelemetryChart({
  metric,
  timeframe,
  periodNote,
  compareBaseline,
  onToggleCompare,
  isSyncing,
  accentColor,
  soundEnabled,
  interactive,
}: TelemetryChartProps) {
  const uid = useId();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const lastSoundIdxRef = useRef<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [plotBox, setPlotBox] = useState<{ w: number; h: number }>({
    w: DEFAULT_W,
    h: DEFAULT_H,
  });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(220, Math.round(el.clientWidth));
      const h = Math.max(115, Math.round(el.clientHeight));
      setPlotBox((prev) =>
        Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2 ? { w, h } : prev
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const vbW = plotBox.w;
  const vbH = plotBox.h;
  const plotW = Math.max(120, vbW - PAD.left - PAD.right);
  const plotH = Math.max(60, vbH - PAD.top - PAD.bottom);

  const geometry = useMemo(() => {
    const series = metric.series;
    const vals = series.map((p) => p.value);
    const peakVal = Math.max(...vals);
    const avgVal = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);

    const allVals = series.flatMap((p) =>
      compareBaseline ? [p.value, p.previous] : [p.value]
    );
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const padSpan = Math.max(1, (rawMax - rawMin) * 0.16);
    const yMin = Math.max(0, rawMin - padSpan);
    const yMax = rawMax + padSpan * 0.7;
    const yRange = Math.max(0.001, yMax - yMin);

    const toY = (v: number) => PAD.top + plotH - ((v - yMin) / yRange) * plotH;
    const toX = (i: number) =>
      PAD.left + (i / Math.max(1, series.length - 1)) * plotW;

    const currPts = series.map((p, i) => ({ x: toX(i), y: toY(p.value) }));
    const prevPts = series.map((p, i) => ({ x: toX(i), y: toY(p.previous) }));

    const linePath = buildSmoothCurve(currPts);
    const prevPath = buildSmoothCurve(prevPts);
    const baseY = PAD.top + plotH;
    const areaPath =
      currPts.length > 0
        ? `${linePath} L ${currPts[currPts.length - 1].x.toFixed(1)} ${baseY.toFixed(1)} L ${currPts[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`
        : "";

    const yTicks = [0, 0.5, 1].map((ratio) => {
      const val = yMin + ratio * yRange;
      return { y: toY(val), label: formatAxisTick(val, metric) };
    });

    const avgY = toY(avgVal);
    const xTickIndices = [0, 3, 6, 9, series.length - 1];
    const stepW = plotW / Math.max(1, series.length - 1);

    return {
      currPts,
      prevPts,
      linePath,
      prevPath,
      areaPath,
      yTicks,
      xTickIndices,
      peakVal,
      avgVal,
      avgY,
      stepW,
    };
  }, [metric, compareBaseline, plotW, plotH]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    const relX = ((e.clientX - rect.left) / rect.width) * vbW;
    const clamped = Math.max(PAD.left, Math.min(vbW - PAD.right, relX));
    const ratio = (clamped - PAD.left) / plotW;
    const nextIdx = Math.round(ratio * (metric.series.length - 1));
    const safeIdx = Math.max(0, Math.min(metric.series.length - 1, nextIdx));

    if (safeIdx !== hoverIdx) {
      setHoverIdx(safeIdx);
      if (soundEnabled && lastSoundIdxRef.current !== safeIdx) {
        lastSoundIdxRef.current = safeIdx;
        playSound("tick");
      }
    }
  };

  const handlePointerLeave = () => {
    setHoverIdx(null);
    lastSoundIdxRef.current = null;
  };

  const activePoint: ChartPoint | null =
    hoverIdx !== null ? metric.series[hoverIdx] ?? null : null;
  const activeCoord =
    hoverIdx !== null ? geometry.currPts[hoverIdx] ?? null : null;
  const activePrevCoord =
    hoverIdx !== null ? geometry.prevPts[hoverIdx] ?? null : null;

  const hoverDeltaPct = activePoint
    ? ((activePoint.value - activePoint.previous) /
        Math.max(0.01, activePoint.previous)) *
      100
    : 0;
  const hoverIsGood = metric.invertDelta ? hoverDeltaPct < 0 : hoverDeltaPct >= 0;

  const tooltipLeftPct = activeCoord ? (activeCoord.x / vbW) * 100 : 50;
  const flipLeft = tooltipLeftPct > 64;

  const gradId = `fade-area-${uid.replace(/:/g, "")}`;

  return (
    <div className="relative flex h-[248px] flex-col overflow-hidden rounded-[12px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:bg-[#16161d] dark:shadow-none">
      {/* Chart Header with Dynamic Peak / Avg Micro-Telemetry */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            style={{
              backgroundColor: `color-mix(in srgb, ${accentColor} 12%, transparent)`,
              color: accentColor,
            }}
            className="grid size-6 shrink-0 place-items-center rounded-[7px]"
          >
            <Activity className="size-3.5" strokeWidth={1.85} />
          </span>
          <div className="min-w-0 leading-[1.2]">
            <div className="flex items-center gap-1.5">
              <h4 className="truncate text-[12px] font-medium tracking-[-0.014em] text-foreground">
                {metric.label}
              </h4>
              <span className="rounded-[5px] bg-[#f1f2f6] px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground uppercase tabular-nums dark:bg-white/[0.06]">
                {timeframe}
              </span>
            </div>
            <p className="truncate text-[9.5px] text-muted-foreground/75">
              {activePoint ? activePoint.timestamp : periodNote}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Quiet Peak & Avg Summary Strip (or Logical Syncing Shimmer Pill) */}
          <AnimatePresence mode="wait" initial={false}>
            {isSyncing ? (
              <motion.span
                key="sync-pill"
                initial={{ opacity: 0, filter: "blur(2px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.14 }}
                className="relative overflow-hidden rounded-[6px] bg-[#f1f2f6] px-2 py-0.5 text-[9.5px] font-medium text-muted-foreground dark:bg-white/[0.07]"
              >
                <span className="relative z-10">Syncing...</span>
                <motion.span
                  aria-hidden="true"
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/15"
                />
              </motion.span>
            ) : (
              <motion.div
                key="stats-strip"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="hidden items-center gap-2.5 rounded-[7px] bg-[#f5f6f9] px-2 py-0.5 text-[9.5px] tabular-nums @min-[640px]:flex dark:bg-[#1e1e27]"
              >
                <span className="text-muted-foreground">
                  Peak{" "}
                  <strong className="font-medium text-foreground">
                    {formatAxisTick(geometry.peakVal, metric)}
                  </strong>
                </span>
                <span className="h-2.5 w-px bg-black/[0.08] dark:bg-white/[0.08]" />
                <span className="text-muted-foreground">
                  Avg{" "}
                  <strong className="font-medium text-foreground">
                    {formatAxisTick(geometry.avgVal, metric)}
                  </strong>
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle Compare Previous Period Baseline */}
          <button
            type="button"
            onClick={() => {
              if (interactive) onToggleCompare();
            }}
            className={cn(
              "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6.5px] px-2 text-[10px] font-medium transition-colors",
              compareBaseline
                ? "bg-[#f1f2f6] text-foreground dark:bg-[#23232e] dark:text-foreground"
                : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
            )}
          >
            <Layers className="size-3 opacity-75" strokeWidth={1.8} />
            <span className="hidden @min-[640px]:inline">Compare</span>
            <span
              className={cn(
                "size-1.5 rounded-full transition-colors",
                compareBaseline ? "bg-emerald-500" : "bg-muted-foreground/35"
              )}
            />
          </button>
        </div>
      </div>

      {/* Main Interactive SVG Plot Canvas */}
      <div ref={hostRef} className="relative mt-2 min-h-0 flex-1">
        {/* Logical translucent shimmer sweep across chart only while revalidating */}
        <AnimatePresence>
          {isSyncing && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[8px] bg-white/45 backdrop-blur-[1.5px] dark:bg-[#16161d]/45"
            >
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "220%" }}
                transition={{
                  duration: 0.95,
                  repeat: Infinity,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="h-full w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/[0.07]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${vbW} ${vbH}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="h-full w-full cursor-crosshair touch-none select-none overflow-visible"
          role="img"
          aria-label={`${metric.label} over ${timeframe}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.18" />
              <stop offset="78%" stopColor={accentColor} stopOpacity="0.025" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Calibrated horizontal guide hairlines + Y labels */}
          {geometry.yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={PAD.left}
                y1={tick.y}
                x2={vbW - PAD.right}
                y2={tick.y}
                stroke="currentColor"
                strokeOpacity="0.055"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 8}
                y={tick.y + 3}
                textAnchor="end"
                className="fill-muted-foreground/65 text-[9.5px] tabular-nums"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Calibrated Period Average Reference Hairline */}
          <g>
            <line
              x1={PAD.left}
              y1={geometry.avgY}
              x2={vbW - PAD.right}
              y2={geometry.avgY}
              stroke={accentColor}
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            <text
              x={vbW - PAD.right}
              y={geometry.avgY - 4}
              textAnchor="end"
              className="fill-muted-foreground/55 text-[8.5px] font-medium"
            >
              avg
            </text>
          </g>

          {/* Soft vertical hover column spotlight behind active node */}
          {activeCoord && (
            <rect
              x={Math.max(PAD.left, activeCoord.x - geometry.stepW * 0.42)}
              y={PAD.top}
              width={Math.min(geometry.stepW * 0.84, 38)}
              height={plotH}
              rx={6}
              fill={accentColor}
              fillOpacity="0.045"
            />
          )}

          {/* X-axis sparse architectural labels */}
          {geometry.xTickIndices.map((idx) => {
            const pt = geometry.currPts[idx];
            const item = metric.series[idx];
            if (!pt || !item) return null;
            return (
              <text
                key={idx}
                x={pt.x}
                y={vbH - 4}
                textAnchor={
                  idx === 0
                    ? "start"
                    : idx === metric.series.length - 1
                      ? "end"
                      : "middle"
                }
                className={cn(
                  "text-[9.5px] tabular-nums transition-colors",
                  hoverIdx === idx
                    ? "fill-foreground font-medium"
                    : "fill-muted-foreground/60"
                )}
              >
                {item.label}
              </text>
            );
          })}

          {/* Comparison Previous Period Dashed Curve */}
          <AnimatePresence>
            {compareBaseline && (
              <motion.path
                key={`prev-${metric.id}-${timeframe}`}
                d={geometry.prevPath}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.25"
                strokeDasharray="3.5 3.5"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: SILK_EASE }}
              />
            )}
          </AnimatePresence>

          {/* Soft Gradient Area Fill */}
          <motion.path
            key={`area-${metric.id}-${timeframe}-${metric.value}`}
            d={geometry.areaPath}
            fill={`url(#${gradId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: SILK_EASE }}
          />

          {/* Subtle Optical Glow Under-Stroke */}
          <motion.path
            key={`glow-${metric.id}-${timeframe}-${metric.value}`}
            d={geometry.linePath}
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.14"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.08, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.58, ease: SILK_EASE }}
          />

          {/* Primary Razor-Crisp Smooth Spline Curve */}
          <motion.path
            key={`line-${metric.id}-${timeframe}-${metric.value}`}
            d={geometry.linePath}
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.08, opacity: 0.25 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.58, ease: SILK_EASE }}
          />

          {/* Live Hover Crosshair + Active Data Node */}
          {activeCoord && (
            <g>
              <line
                x1={activeCoord.x}
                y1={PAD.top}
                x2={activeCoord.x}
                y2={PAD.top + plotH}
                stroke={accentColor}
                strokeOpacity="0.34"
                strokeWidth="1"
                strokeDasharray="2.5 2.5"
              />
              {compareBaseline && activePrevCoord && (
                <circle
                  cx={activePrevCoord.x}
                  cy={activePrevCoord.y}
                  r="3"
                  className="fill-white stroke-muted-foreground/55 dark:fill-[#16161d]"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="8.5"
                fill={accentColor}
                fillOpacity="0.15"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="3.8"
                fill={accentColor}
                className="stroke-white dark:stroke-[#16161d]"
                strokeWidth="1.8"
              />
            </g>
          )}
        </svg>

        {/* Floating Glass Crosshair Tooltip */}
        <AnimatePresence>
          {activePoint && activeCoord && (
            <motion.div
              key="tooltip"
              initial={{ opacity: 0, scale: 0.96, filter: "blur(2px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, filter: "blur(2px)" }}
              transition={{ duration: 0.14, ease: SILK_EASE }}
              style={{
                left: `${Math.min(88, Math.max(12, tooltipLeftPct))}%`,
                top: 4,
                transform: flipLeft
                  ? "translateX(calc(-100% - 10px))"
                  : "translateX(10px)",
              }}
              className="pointer-events-none absolute z-30 w-[154px] rounded-[10px] bg-white/95 px-2.5 py-2 shadow-[0_12px_26px_-10px_rgba(15,23,42,0.2),0_1px_3px_rgba(15,23,42,0.08)] backdrop-blur-md dark:bg-[#23232f]/95 dark:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6)]"
            >
              <div className="flex items-center justify-between gap-1 text-[9.5px] text-muted-foreground">
                <span className="truncate">{activePoint.timestamp}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-medium tracking-[-0.02em] text-foreground tabular-nums">
                  {formatMetricValue(
                    activePoint.value,
                    metric.prefix,
                    metric.suffix,
                    metric.decimals
                  )}
                </span>
                <span
                  className={cn(
                    "text-[9.5px] font-medium tabular-nums",
                    hoverIsGood
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  {hoverDeltaPct >= 0 ? "+" : ""}
                  {hoverDeltaPct.toFixed(1)}%
                </span>
              </div>
              {compareBaseline && (
                <div className="mt-1 flex items-center justify-between border-t border-black/[0.05] pt-1 text-[9px] text-muted-foreground tabular-nums dark:border-white/[0.06]">
                  <span>Prev. period</span>
                  <span>
                    {formatMetricValue(
                      activePoint.previous,
                      metric.prefix,
                      metric.suffix,
                      metric.decimals
                    )}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
