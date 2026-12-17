"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompare } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SPLINE_RANGES, SPLINE_SERIES } from "./constants";
import type { LiquidSplineChartProps, SplineRangeId } from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_CURSOR = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.7 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

interface XY {
  x: number;
  y: number;
}

/** Smooth Catmull-Rom to Cubic Bezier SVG path */
function buildSmoothPath(coords: XY[]): string {
  if (coords.length < 2) return "";
  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i - 1] ?? coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function formatUsd(val: number): string {
  return `$${Math.round(val).toLocaleString("en-US")}`;
}

function formatShortUsd(val: number): string {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${Math.round(val / 1000)}k`;
  return `$${Math.round(val)}`;
}

/** Per-digit rolling odometer with deep feathered top/bottom mist fade (zero sharp clip) */
function RollingOdometer({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span key={`sep-${idx}-${char}`} className="inline-block leading-none">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`slot-${idx}`}
            className="relative inline-block h-[1.42em] w-[0.62em] overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 210, damping: 26, mass: 0.85 }}
              className="absolute left-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.42em] items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export default function LiquidSplineChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: LiquidSplineChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [range, setRange] = useState<SplineRangeId>("1m");
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [dragStartIdx, setDragStartIdx] = useState<number | null>(null);
  const [dragEndIdx, setDragEndIdx] = useState<number | null>(null);

  const series = useMemo(() => SPLINE_SERIES[range], [range]);
  const points = series.points;

  const svgW = 556;
  const svgH = 228;
  const padLeft = 10;
  const padRight = 52;
  const padTop = 32;
  const padBottom = 32;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const { minVal, maxVal } = useMemo(() => {
    const all = points.flatMap((p) => [p.value, p.baseline]);
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const pad = (hi - lo) * 0.2 || 1;
    return { minVal: lo - pad, maxVal: hi + pad };
  }, [points]);

  const mapY = useCallback(
    (v: number) => padTop + plotH - ((v - minVal) / (maxVal - minVal)) * plotH,
    [maxVal, minVal, plotH]
  );

  const mainCoords: XY[] = useMemo(
    () =>
      points.map((p, i) => ({
        x: padLeft + (i / Math.max(1, points.length - 1)) * plotW,
        y: mapY(p.value),
      })),
    [mapY, plotW, points]
  );

  const baseCoords: XY[] = useMemo(
    () =>
      points.map((p, i) => ({
        x: padLeft + (i / Math.max(1, points.length - 1)) * plotW,
        y: mapY(p.baseline),
      })),
    [mapY, plotW, points]
  );

  const mainPath = useMemo(() => buildSmoothPath(mainCoords), [mainCoords]);
  const basePath = useMemo(() => buildSmoothPath(baseCoords), [baseCoords]);

  const areaPath = useMemo(() => {
    if (!mainPath || mainCoords.length === 0) return "";
    const last = mainCoords[mainCoords.length - 1];
    const first = mainCoords[0];
    const bottomY = padTop + plotH;
    return `${mainPath} L ${last.x.toFixed(2)} ${bottomY} L ${first.x.toFixed(2)} ${bottomY} Z`;
  }, [mainCoords, mainPath, plotH]);

  const indexFromClientX = useCallback(
    (clientX: number) => {
      const svg = svgRef.current;
      if (!svg) return 0;
      const rect = svg.getBoundingClientRect();
      const plotLeftPx = (padLeft / svgW) * rect.width;
      const plotWidthPx = (plotW / svgW) * rect.width;
      const rel = Math.max(
        0,
        Math.min(1, (clientX - rect.left - plotLeftPx) / Math.max(1, plotWidthPx))
      );
      return Math.round(rel * (points.length - 1));
    },
    [plotW, points.length]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const idx = indexFromClientX(e.clientX);
      setHoverIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
      if (dragStartIdx !== null) {
        setDragEndIdx(idx);
      }
    },
    [dragStartIdx, indexFromClientX, soundEnabled]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const idx = indexFromClientX(e.clientX);
      setDragStartIdx(idx);
      setDragEndIdx(idx);
      setHoverIdx(idx);
      if (soundEnabled) playSound("tap");
    },
    [indexFromClientX, soundEnabled]
  );

  const handlePointerUp = useCallback(() => {
    if (dragStartIdx !== null && dragEndIdx === dragStartIdx) {
      setDragStartIdx(null);
      setDragEndIdx(null);
    }
  }, [dragEndIdx, dragStartIdx]);

  const handlePointerLeave = useCallback(() => {
    setHoverIdx(null);
    if (dragStartIdx !== null && dragEndIdx === dragStartIdx) {
      setDragStartIdx(null);
      setDragEndIdx(null);
    }
  }, [dragEndIdx, dragStartIdx]);

  const selection = useMemo(() => {
    if (dragStartIdx === null || dragEndIdx === null || dragStartIdx === dragEndIdx) {
      return null;
    }
    const lo = Math.min(dragStartIdx, dragEndIdx);
    const hi = Math.max(dragStartIdx, dragEndIdx);
    const startPt = points[lo];
    const endPt = points[hi];
    const diff = endPt.value - startPt.value;
    const pct = (diff / Math.max(1, startPt.value)) * 100;
    return { lo, hi, startPt, endPt, diff, pct };
  }, [dragEndIdx, dragStartIdx, points]);

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const activeCoord = hoverIdx !== null ? mainCoords[hoverIdx] : null;
  const lastCoord = mainCoords[mainCoords.length - 1];

  const displayHeadline = selection
    ? `${selection.diff >= 0 ? "+" : ""}${formatUsd(selection.diff)}`
    : activePoint
      ? formatUsd(activePoint.value)
      : series.headline;

  const displayDelta = selection
    ? `${selection.pct >= 0 ? "+" : ""}${selection.pct.toFixed(1)}%`
    : `+${series.deltaPct.toFixed(1)}%`;

  const isNeg = selection ? selection.diff < 0 : false;

  const yTicks = [0, 0.5, 1].map((frac) => {
    const val = minVal + (maxVal - minVal) * (1 - frac);
    return { frac, y: padTop + plotH * frac, label: formatShortUsd(val) };
  });

  const clipRightX = activeCoord ? activeCoord.x : padLeft + plotW + 10;

  return (
    <div
      className={cn(
        "relative w-full max-w-[608px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-black/45 dark:text-white/45">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            <span>Net MRR · Drag curve to measure delta</span>
          </div>
          <div className="mt-1 flex items-center gap-2.5">
            <span className="text-[28px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
              <RollingOdometer value={displayHeadline} />
            </span>
            <span
              className={cn(
                "rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                isNeg
                  ? "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                  : "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
              )}
            >
              {displayDelta}
            </span>
          </div>
          <p className="mt-1.5 text-[11.5px] text-black/45 dark:text-white/45">
            {selection ? (
              <span>
                {selection.startPt.label} → {selection.endPt.label} ·{" "}
                <button
                  type="button"
                  onClick={() => {
                    setDragStartIdx(null);
                    setDragEndIdx(null);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="cursor-pointer underline decoration-current/40 hover:text-black/80 dark:hover:text-white/80"
                >
                  Reset
                </button>
              </span>
            ) : activePoint ? (
              `${activePoint.label} · +${formatUsd(activePoint.value - activePoint.baseline)} vs baseline`
            ) : (
              `Live smooth spline over ${range.toUpperCase()} period`
            )}
          </p>
        </div>

        {/* Right Controls: Baseline Toggle + Range Pills */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowBaseline((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
              showBaseline
                ? "bg-black/[0.06] text-[#141416] dark:bg-[#22222e] dark:text-[#f2f2f5]"
                : "bg-black/[0.035] text-black/45 dark:bg-[#181820] dark:text-white/45"
            )}
          >
            <GitCompare className="size-3" strokeWidth={1.9} />
            <span>Baseline</span>
          </button>

          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#191922]">
            {SPLINE_RANGES.map((r) => {
              const active = r.id === range;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRange(r.id);
                    setDragStartIdx(null);
                    setDragEndIdx(null);
                    setHoverIdx(null);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`spline-range-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242430] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Scrubbable Spline SVG */}
      <div className="relative mt-4 w-full">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className="h-auto w-full cursor-crosshair touch-none overflow-visible"
          role="img"
          aria-label="Liquid Spline Chart"
        >
          <defs>
            <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.2" />
              <stop offset="82%" stopColor={accent} stopOpacity="0.02" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </linearGradient>

            {/* Split-Stroke Active Clip (crisp accent before cursor, muted after) */}
            <clipPath id={`${uid}-active-clip`}>
              <motion.rect
                x={0}
                y={0}
                height={svgH}
                animate={{ width: clipRightX }}
                transition={SPRING_CURSOR}
              />
            </clipPath>
          </defs>

          {/* Horizontal Hairlines + Right Y-Axis Scale */}
          {yTicks.map((t) => (
            <g key={t.frac}>
              <line
                x1={padLeft}
                x2={padLeft + plotW}
                y1={t.y}
                y2={t.y}
                stroke="currentColor"
                strokeOpacity={t.frac === 1 ? 0.1 : 0.055}
                strokeDasharray={t.frac === 1 ? undefined : "2 4"}
              />
              <text
                x={svgW - 4}
                y={t.y + 3.5}
                textAnchor="end"
                className="fill-current text-[10px] font-medium tabular-nums opacity-35"
              >
                {t.label}
              </text>
            </g>
          ))}

          {/* Drag-to-Measure Range Band */}
          {selection && (
            <rect
              x={mainCoords[selection.lo].x}
              y={padTop}
              width={Math.max(2, mainCoords[selection.hi].x - mainCoords[selection.lo].x)}
              height={plotH}
              fill={selection.diff >= 0 ? "#10b981" : "#f43f5e"}
              fillOpacity={0.09}
              rx={4}
            />
          )}

          {/* Optional Dashed Baseline Comparison Curve */}
          {showBaseline && (
            <motion.path
              animate={{ d: basePath }}
              transition={{ duration: 0.42, ease: SILK_EASE }}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.2}
              strokeWidth={1.35}
              strokeDasharray="3.5 3.5"
            />
          )}

          {/* Dimmed Full Curve (visible past scrubbed cursor) */}
          <motion.path
            animate={{ d: mainPath }}
            transition={{ duration: 0.42, ease: SILK_EASE }}
            fill="none"
            stroke={accent}
            strokeOpacity={activeCoord ? 0.26 : 1}
            strokeWidth={2.1}
            strokeLinecap="round"
          />

          {/* Active Clipped Gradient Area + Full-Intensity Curve */}
          <g clipPath={`url(#${uid}-active-clip)`}>
            <motion.path
              animate={{ d: areaPath }}
              transition={{ duration: 0.42, ease: SILK_EASE }}
              fill={`url(#${uid}-area)`}
            />
            <motion.path
              animate={{ d: mainPath }}
              transition={{ duration: 0.42, ease: SILK_EASE }}
              fill="none"
              stroke={accent}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>

          {/* Live Pulsing Endpoint Beacon (when idle) */}
          {!activeCoord && lastCoord && (
            <g className="pointer-events-none">
              <motion.circle
                cx={lastCoord.x}
                cy={lastCoord.y}
                r={4}
                fill={accent}
                animate={{ r: [4, 11], opacity: [0.35, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              />
              <circle
                cx={lastCoord.x}
                cy={lastCoord.y}
                r={3.5}
                fill={accent}
                className="stroke-white dark:stroke-[#121217]"
                strokeWidth={1.8}
              />
            </g>
          )}

          {/* Selection Endpoint Dots */}
          {selection && (
            <>
              <circle
                cx={mainCoords[selection.lo].x}
                cy={mainCoords[selection.lo].y}
                r={4}
                fill={selection.diff >= 0 ? "#10b981" : "#f43f5e"}
              />
              <circle
                cx={mainCoords[selection.hi].x}
                cy={mainCoords[selection.hi].y}
                r={4}
                fill={selection.diff >= 0 ? "#10b981" : "#f43f5e"}
              />
            </>
          )}

          {/* Spring-Gliding Magnetic Crosshair + Floating Pill Tooltip */}
          <AnimatePresence>
            {activeCoord && activePoint && (
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="pointer-events-none"
              >
                <motion.line
                  animate={{ x1: activeCoord.x, x2: activeCoord.x }}
                  transition={SPRING_CURSOR}
                  y1={padTop}
                  y2={padTop + plotH}
                  stroke="currentColor"
                  strokeOpacity={0.18}
                  strokeWidth={1}
                />
                <motion.circle
                  animate={{ cx: activeCoord.x, cy: activeCoord.y }}
                  transition={SPRING_CURSOR}
                  r={8}
                  fill={accent}
                  fillOpacity={0.15}
                />
                <motion.circle
                  animate={{ cx: activeCoord.x, cy: activeCoord.y }}
                  transition={SPRING_CURSOR}
                  r={3.8}
                  fill={accent}
                  className="stroke-white dark:stroke-[#121217]"
                  strokeWidth={2}
                />

                {/* Floating Glass Tooltip Pill */}
                <motion.g
                  animate={{
                    x: Math.min(
                      padLeft + plotW - 44,
                      Math.max(padLeft + 44, activeCoord.x)
                    ),
                    y: Math.max(12, activeCoord.y - 26),
                  }}
                  transition={SPRING_CURSOR}
                >
                  <rect
                    x={-44}
                    y={-11}
                    width={88}
                    height={21}
                    rx={6}
                    className="fill-[#141416] dark:fill-[#f2f2f5]"
                  />
                  <text
                    x={0}
                    y={2.5}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-medium tabular-nums dark:fill-[#0d0d11]"
                  >
                    {activePoint.label} · {formatShortUsd(activePoint.value)}
                  </text>
                </motion.g>
              </motion.g>
            )}
          </AnimatePresence>

          {/* X-Axis Labels */}
          {points.map((pt, i) => (
            <text
              key={`${range}-${pt.label}`}
              x={mainCoords[i].x}
              y={svgH - 6}
              textAnchor={
                i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"
              }
              className={cn(
                "text-[10.5px] font-medium transition-opacity duration-150",
                hoverIdx === i
                  ? "fill-[#141416] opacity-100 dark:fill-[#f4f4f7]"
                  : "fill-current opacity-40"
              )}
            >
              {pt.label}
            </text>
          ))}
        </svg>
      </div>
      </div>
    </div>
  );
}
