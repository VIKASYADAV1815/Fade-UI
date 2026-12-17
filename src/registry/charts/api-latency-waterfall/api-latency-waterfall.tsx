"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Box, Layers, Pause, Play } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  buildSmoothSpline,
  ENDPOINT_LIST,
  generateLiveBuckets,
  LATENCY_ENDPOINTS,
} from "./constants";
import type { ApiLatencyWaterfallProps, LatencyEndpointId } from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_BAR = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.75 };

function getZonePalette(msTo: number, dimmed: boolean) {
  if (dimmed) {
    return {
      front: "#cbd5e1",
      top: "#e2e8f0",
      side: "#94a3b8",
      darkFront: "#2c2c3a",
      darkTop: "#3a3a4c",
      darkSide: "#20202c",
    };
  }
  if (msTo <= 140) {
    return {
      front: "#10b981",
      top: "#34d399",
      side: "#059669",
      darkFront: "#10b981",
      darkTop: "#34d399",
      darkSide: "#059669",
    };
  }
  if (msTo <= 240) {
    return {
      front: "#3b82f6",
      top: "#60a5fa",
      side: "#2563eb",
      darkFront: "#3b82f6",
      darkTop: "#60a5fa",
      darkSide: "#2563eb",
    };
  }
  if (msTo <= 320) {
    return {
      front: "#f59e0b",
      top: "#fbbf24",
      side: "#d97706",
      darkFront: "#f59e0b",
      darkTop: "#fbbf24",
      darkSide: "#d97706",
    };
  }
  return {
    front: "#f43f5e",
    top: "#fb7185",
    side: "#e11d48",
    darkFront: "#f43f5e",
    darkTop: "#fb7185",
    darkSide: "#e11d48",
  };
}

export default function ApiLatencyWaterfall({
  className,
  soundEnabled = true,
  compact = false,
}: ApiLatencyWaterfallProps) {
  const uid = useId();
  const slaBadgeRef = useRef<HTMLSpanElement | null>(null);

  const [endpointId, setEndpointId] = useState<LatencyEndpointId>("ai-stream");
  const [is3D, setIs3D] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(!compact);
  const [tick, setTick] = useState<number>(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const cfg = LATENCY_ENDPOINTS[endpointId];

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1300);
    return () => window.clearInterval(id);
  }, [isLive]);

  useEffect(() => {
    if (compact || !slaBadgeRef.current) return;
    triggerPixelCoalescence({
      element: slaBadgeRef.current,
      accent: "#10b981",
      durationScale: 0.52,
      intensity: "subtle",
    });
  }, [compact, endpointId]);

  const { buckets, totalReqs, p50Idx, p95Idx, p99Idx, slaPct } = useMemo(
    () => generateLiveBuckets(cfg, tick),
    [cfg, tick]
  );

  const maxCount = useMemo(
    () => Math.max(...buckets.map((b) => b.count), 1) * 1.15,
    [buckets]
  );

  // SVG Geometry
  const svgW = 500;
  const svgH = 248;
  const padLeft = 34;
  const padRight = 32;
  const padTop = 30;
  const padBottom = 30;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const slotW = plotW / buckets.length;
  const barW = Math.max(8, slotW - 6);
  const extX = 5.5;
  const extY = -5.5;

  const bars = useMemo(() => {
    return buckets.map((b, i) => {
      const x = padLeft + i * slotW + (slotW - barW) / 2;
      const h = Math.max(4, (b.count / maxCount) * plotH);
      const y = baseY - h;
      const cdfY = baseY - (b.cdfPct / 100) * plotH;
      return {
        idx: i,
        bucket: b,
        x,
        cx: x + barW / 2,
        y,
        h,
        cdfY,
      };
    });
  }, [barW, baseY, buckets, maxCount, padLeft, plotH, slotW]);

  const cdfPath = useMemo(
    () => buildSmoothSpline(bars.map((b) => ({ x: b.cx, y: b.cdfY }))),
    [bars]
  );

  const hoveredBar = hoverIdx !== null ? bars[hoverIdx] : null;
  const p50Ms = buckets[p50Idx]?.msTo ?? 0;
  const p95Ms = buckets[p95Idx]?.msTo ?? 0;
  const p99Ms = buckets[p99Idx]?.msTo ?? 0;

  return (
    <div
      className={cn(
        "w-full max-w-[548px] select-none rounded-[22px] bg-[#f4f4f6] p-[5px] dark:bg-[#111116]",
        className
      )}
    >
      <div className="rounded-[17px] bg-white p-5 text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#15151d] dark:text-[#f2f2f5] dark:shadow-none">
        {/* Top Row: Endpoint Switcher + 3D/2D + Live */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1d1d28]">
            {ENDPOINT_LIST.map((eid) => {
              const active = eid === endpointId;
              return (
                <button
                  key={eid}
                  type="button"
                  onClick={() => {
                    setEndpointId(eid);
                    setHoverIdx(null);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`lat-ep-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{LATENCY_ENDPOINTS[eid].label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1d1d28]">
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
                      "relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`lat-dim-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <Icon className="size-3" strokeWidth={1.9} />
                      <span>{label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsLive((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
                isLive
                  ? "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                  : "bg-black/[0.045] text-black/55 dark:bg-[#1d1d28] dark:text-white/55"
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

        {/* Metric Headline */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[28px] font-medium leading-none tracking-[-0.032em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
                {hoveredBar
                  ? `${hoveredBar.bucket.msFrom}–${hoveredBar.bucket.msTo}ms`
                  : `${p95Ms}ms`}
              </span>
              <span
                ref={slaBadgeRef}
                className="rounded-[5px] bg-emerald-500/[0.11] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
              >
                {hoveredBar
                  ? `${hoveredBar.bucket.count} reqs · p${hoveredBar.bucket.cdfPct.toFixed(0)}`
                  : `p95 · ${slaPct.toFixed(1)}% < ${cfg.slaMs}ms`}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-black/45 dark:text-white/45">
              {cfg.subtitle}
            </p>
          </div>
          <span className="text-[10.5px] font-medium tabular-nums text-black/40 dark:text-white/40">
            {totalReqs.toLocaleString()} reqs / min
          </span>
        </div>

        {/* Pure SVG Latency Histogram + Overlaid Cumulative Percentile Curve */}
        <div
          className="relative mt-3 w-full"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            onMouseLeave={() => setHoverIdx(null)}
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label={`${cfg.label} Latency Percentile Distribution Chart`}
          >
            {/* Horizontal Gridlines + Left (Reqs) & Right (CDF %) Axes */}
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const gy = baseY - frac * plotH;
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
                    {Math.round(maxCount * frac)}
                  </text>
                  <text
                    x={svgW - padRight + 6}
                    y={gy + 3}
                    textAnchor="start"
                    className="fill-current text-[8.5px] font-medium tabular-nums opacity-35"
                  >
                    {Math.round(frac * 100)}%
                  </text>
                </g>
              );
            })}
            <line
              x1={padLeft}
              x2={svgW - padRight}
              y1={baseY}
              y2={baseY}
              stroke="currentColor"
              strokeOpacity={0.12}
            />

            {/* p50 / p95 / p99 Vertical Reference Spines */}
            {[
              { label: "p50", bar: bars[p50Idx], color: "#10b981" },
              { label: "p95", bar: bars[p95Idx], color: "#f59e0b" },
              { label: "p99", bar: bars[p99Idx], color: "#f43f5e" },
            ].map(({ label, bar, color }) => {
              if (!bar) return null;
              return (
                <g key={label} className="pointer-events-none">
                  <line
                    x1={bar.cx}
                    x2={bar.cx}
                    y1={padTop - 4}
                    y2={baseY}
                    stroke={color}
                    strokeOpacity={0.45}
                    strokeWidth={1}
                    strokeDasharray="2.5 2.5"
                  />
                  <rect
                    x={bar.cx - 14}
                    y={padTop - 19}
                    width={28}
                    height={14}
                    rx={4}
                    fill={color}
                    fillOpacity={0.14}
                  />
                  <text
                    x={bar.cx}
                    y={padTop - 9.5}
                    textAnchor="middle"
                    fill={color}
                    className="text-[8.5px] font-medium tabular-nums"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* 3D Isometric Extruded Bars OR Crisp 2D Bars */}
            {bars.map((b) => {
              const isHovered = hoverIdx === b.idx;
              const isDimmed = hoverIdx !== null && !isHovered;
              const pal = getZonePalette(b.bucket.msTo, isDimmed);

              return (
                <motion.g
                  key={b.idx}
                  animate={{ y: is3D && isHovered ? -5 : 0 }}
                  transition={SPRING_BAR}
                  onMouseEnter={() => {
                    setHoverIdx(b.idx);
                    if (soundEnabled) playSound("tick");
                  }}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="cursor-pointer"
                >
                  {/* Wide invisible hit target for effortless scrubbing */}
                  <rect
                    x={b.x - 3}
                    y={padTop}
                    width={barW + 6}
                    height={plotH}
                    fill="transparent"
                  />

                  {is3D ? (
                    <g>
                      {/* Lit Top Parallelogram Cap */}
                      <polygon
                        points={`${b.x.toFixed(1)},${b.y.toFixed(1)} ${(b.x + barW).toFixed(1)},${b.y.toFixed(1)} ${(b.x + barW + extX).toFixed(1)},${(b.y + extY).toFixed(1)} ${(b.x + extX).toFixed(1)},${(b.y + extY).toFixed(1)}`}
                        fill={pal.top}
                      />
                      {/* Shaded Right Extruded Side Wall */}
                      <polygon
                        points={`${(b.x + barW).toFixed(1)},${b.y.toFixed(1)} ${(b.x + barW + extX).toFixed(1)},${(b.y + extY).toFixed(1)} ${(b.x + barW + extX).toFixed(1)},${(baseY + extY).toFixed(1)} ${(b.x + barW).toFixed(1)},${baseY.toFixed(1)}`}
                        fill={pal.side}
                      />
                      {/* Front Bar Face */}
                      <rect
                        x={b.x}
                        y={b.y}
                        width={barW}
                        height={b.h}
                        fill={pal.front}
                      />
                    </g>
                  ) : (
                    <rect
                      x={b.x}
                      y={b.y}
                      width={barW}
                      height={b.h}
                      rx={3}
                      fill={pal.front}
                    />
                  )}
                </motion.g>
              );
            })}

            {/* Overlaid Cumulative Percentile Spline Curve (0% -> 100%) */}
            <path
              d={cdfPath}
              fill="none"
              className="pointer-events-none stroke-[#141416] dark:stroke-[#f2f2f5]"
              strokeOpacity={0.78}
              strokeWidth={1.8}
              strokeLinecap="round"
            />

            {/* Hovered CDF Dot + Laser Crosshair */}
            {hoveredBar && (
              <g className="pointer-events-none">
                <line
                  x1={hoveredBar.cx}
                  x2={hoveredBar.cx}
                  y1={padTop}
                  y2={baseY}
                  stroke="currentColor"
                  strokeOpacity={0.22}
                  strokeWidth={1}
                />
                <circle
                  cx={hoveredBar.cx}
                  cy={hoveredBar.cdfY}
                  r={4}
                  className="fill-[#141416] stroke-white dark:fill-[#f2f2f5] dark:stroke-[#15151d]"
                  strokeWidth={1.8}
                />
              </g>
            )}

            {/* Bottom X-Axis Latency Ticks */}
            {[0, 100, 200, 300, 400].map((ms) => {
              const tx = padLeft + (ms / 400) * plotW;
              return (
                <text
                  key={ms}
                  x={tx}
                  y={svgH - 8}
                  textAnchor={ms === 0 ? "start" : ms === 400 ? "end" : "middle"}
                  className="fill-current text-[9px] font-medium tabular-nums opacity-40"
                >
                  {ms}ms
                </text>
              );
            })}
          </svg>
        </div>

        {/* Minimal Footer: Interactive Percentile Pills + Latency Zone Key */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3 text-[10.5px] dark:border-white/[0.06]">
          <div className="flex items-center gap-1.5 tabular-nums">
            {[
              { label: "p50", ms: p50Ms, idx: p50Idx, dot: "bg-emerald-500" },
              { label: "p95", ms: p95Ms, idx: p95Idx, dot: "bg-amber-500" },
              { label: "p99", ms: p99Ms, idx: p99Idx, dot: "bg-rose-500" },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onMouseEnter={() => {
                  setHoverIdx(p.idx);
                  if (soundEnabled) playSound("tick");
                }}
                onMouseLeave={() => setHoverIdx(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-black/[0.035] px-2 py-0.5 font-medium transition-colors hover:bg-black/[0.07] dark:bg-[#1d1d28] dark:hover:bg-[#262635]"
              >
                <span className={cn("size-1.5 rounded-full", p.dot)} />
                <span className="text-black/45 dark:text-white/45">{p.label}</span>
                <span>{p.ms}ms</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-[10px] font-medium text-black/45 dark:text-white/45">
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>Fast</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-blue-500" />
              <span>Warm</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-rose-500" />
              <span>Tail</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
