"use client";

import React, { useCallback, useId, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Layers } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { ISO_DATASETS, METRIC_OPTIONS, RANGE_OPTIONS } from "./constants";
import type {
  ChartMetricId,
  ChartRangeId,
  IsometricBarChartProps,
} from "./types";

const SPRING_BAR = { type: "spring" as const, stiffness: 280, damping: 26, mass: 0.85 };
const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function IsometricBarChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: IsometricBarChartProps) {
  const uid = useId();
  const [metric, setMetric] = useState<ChartMetricId>("revenue");
  const [range, setRange] = useState<ChartRangeId>("30d");
  const [is3D, setIs3D] = useState<boolean>(true);
  const [comparePrev, setComparePrev] = useState<boolean>(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const dataset = useMemo(() => ISO_DATASETS[metric][range], [metric, range]);
  const maxValue = useMemo(() => {
    const vals = dataset.points.flatMap((p) => [p.value, p.prev]);
    return Math.max(...vals) * 1.18;
  }, [dataset]);

  const avgValue = useMemo(() => {
    const sum = dataset.points.reduce((acc, p) => acc + p.value, 0);
    return sum / Math.max(1, dataset.points.length);
  }, [dataset]);

  const activePoint = hoveredIdx !== null ? dataset.points[hoveredIdx] : null;

  const handleHover = useCallback(
    (idx: number | null) => {
      setHoveredIdx((prev) => {
        if (prev !== idx && idx !== null && soundEnabled) {
          playSound("tick");
        }
        return idx;
      });
    },
    [soundEnabled]
  );

  // Calibrated SVG coordinate system with left Y-axis gutter
  const svgW = 540;
  const svgH = 248;
  const leftGutter = 48;
  const rightPad = 24;
  const floorY = 208;
  const maxBarH = 152;
  const barW = 26;
  const depthX = is3D ? 12 : 0;
  const depthY = is3D ? -7 : 0;

  const usableW = svgW - leftGutter - rightPad - (barW + depthX);
  const stepX = usableW / Math.max(1, dataset.points.length - 1);

  const accentTop = useMemo(() => shadeHex(accent, 1.24), [accent]);
  const accentDark = useMemo(() => shadeHex(accent, 0.72), [accent]);
  const accentDeep = useMemo(() => shadeHex(accent, 0.56), [accent]);

  const formattedHeadline = activePoint
    ? `${dataset.unitPrefix}${activePoint.value}${dataset.unitSuffix}`
    : dataset.totalLabel;

  const formattedDelta = activePoint
    ? `${activePoint.deltaPct >= 0 ? "+" : ""}${activePoint.deltaPct.toFixed(1)}%`
    : dataset.deltaLabel;

  const isNegative = activePoint ? activePoint.deltaPct < 0 : false;
  const avgY = floorY - (avgValue / maxValue) * maxBarH;

  const yTicks = [0, 0.33, 0.66, 1].map((frac) => {
    const val = maxValue * frac;
    const formatted =
      val === 0
        ? "0"
        : val >= 10
          ? `${dataset.unitPrefix}${Math.round(val)}${dataset.unitSuffix}`
          : `${dataset.unitPrefix}${val.toFixed(1)}${dataset.unitSuffix}`;
    return { frac, y: floorY - maxBarH * frac, label: formatted };
  });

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
      {/* Top Bar: Metric Tabs + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#191922]">
          {METRIC_OPTIONS.map((m) => {
            const active = m.id === metric;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMetric(m.id);
                  setHoveredIdx(null);
                  if (soundEnabled) playSound("morph");
                }}
                className={cn(
                  "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  active
                    ? "text-[#141416] dark:text-[#f4f4f7]"
                    : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`iso-metric-${uid}`}
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242430] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setComparePrev((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
              comparePrev
                ? "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                : "bg-black/[0.045] text-black/60 hover:bg-black/[0.08] dark:bg-[#191922] dark:text-white/60 dark:hover:bg-[#22222e]"
            )}
          >
            <Layers className="size-3" strokeWidth={1.9} />
            <span>Prior</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIs3D((v) => !v);
              if (soundEnabled) playSound("morph");
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
              is3D
                ? "bg-black/[0.06] text-[#141416] dark:bg-[#232330] dark:text-[#f4f4f7]"
                : "bg-black/[0.04] text-black/55 dark:bg-[#191922] dark:text-white/55"
            )}
          >
            <Box className="size-3" strokeWidth={1.9} />
            <span>{is3D ? "3D" : "2D"}</span>
          </button>
        </div>
      </div>

      {/* KPI Readout + Range Switcher */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2.5">
            <motion.span
              key={formattedHeadline}
              initial={{ opacity: 0.45, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="text-[28px] font-medium leading-none tracking-[-0.032em] tabular-nums text-[#141416] dark:text-[#f6f6f9]"
            >
              {formattedHeadline}
            </motion.span>
            <span
              className={cn(
                "rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                isNegative
                  ? "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                  : "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
              )}
            >
              {formattedDelta}
            </span>
          </div>
          <p className="mt-1.5 text-[11.5px] text-black/45 dark:text-white/45">
            {activePoint
              ? `${activePoint.label} · prior ${dataset.unitPrefix}${activePoint.prev}${dataset.unitSuffix}`
              : `Avg ${dataset.unitPrefix}${avgValue >= 10 ? avgValue.toFixed(0) : avgValue.toFixed(1)}${dataset.unitSuffix} across ${range.toUpperCase()}`}
          </p>
        </div>

        {/* Range Switch */}
        <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#191922]">
          {RANGE_OPTIONS.map((r) => {
            const active = r.id === range;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRange(r.id);
                  setHoveredIdx(null);
                  if (soundEnabled) playSound("tick");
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
                    layoutId={`iso-range-${uid}`}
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

      {/* Sculptural Isometric 3D SVG Canvas */}
      <div
        className="relative mt-4 w-full"
        onMouseLeave={() => handleHover(null)}
      >
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Isometric 3D Column Chart"
        >
          <defs>
            {/* Studio Vertical Gradients for Active Accent Prism (soft ambient-occlusion fade at base) */}
            <linearGradient id={`${uid}-acc-front`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="1" />
              <stop offset="76%" stopColor={accentDark} stopOpacity="0.96" />
              <stop offset="100%" stopColor={accentDark} stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id={`${uid}-acc-side`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentDark} stopOpacity="0.98" />
              <stop offset="76%" stopColor={accentDeep} stopOpacity="0.9" />
              <stop offset="100%" stopColor={accentDeep} stopOpacity="0.18" />
            </linearGradient>
            {/* Neutral Matte Gradients with Soft Base Grounding Fade (bulletproof currentColor stops) */}
            <linearGradient id={`${uid}-neu-front`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="1" className="text-[#d8dae4] dark:text-[#2a2a3a]" />
              <stop offset="76%" stopColor="currentColor" stopOpacity="0.88" className="text-[#d8dae4] dark:text-[#2a2a3a]" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.14" className="text-[#d8dae4] dark:text-[#2a2a3a]" />
            </linearGradient>
            <linearGradient id={`${uid}-neu-side`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.96" className="text-[#bfc3d2] dark:text-[#1e1e2c]" />
              <stop offset="76%" stopColor="currentColor" stopOpacity="0.84" className="text-[#bfc3d2] dark:text-[#1e1e2c]" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.12" className="text-[#bfc3d2] dark:text-[#1e1e2c]" />
            </linearGradient>
          </defs>

          {/* Calibrated Y-Axis Ticks & Dashed Grid */}
          {yTicks.map((t) => (
            <g key={t.frac}>
              <text
                x={leftGutter - 10}
                y={t.y + 3.5}
                textAnchor="end"
                className="fill-current text-[10px] font-medium tabular-nums opacity-35"
              >
                {t.label}
              </text>
              <line
                x1={leftGutter}
                x2={svgW - 10}
                y1={t.y}
                y2={t.y}
                stroke="currentColor"
                strokeOpacity={t.frac === 0 ? 0.12 : 0.055}
                strokeDasharray={t.frac === 0 ? undefined : "2 4"}
              />
            </g>
          ))}

          {/* Subtle Average Benchmark Line */}
          <motion.g
            animate={{ opacity: hoveredIdx === null ? 0.55 : 0.2 }}
            transition={{ duration: 0.2 }}
          >
            <line
              x1={leftGutter}
              x2={svgW - 10}
              y1={avgY}
              y2={avgY}
              stroke={accent}
              strokeOpacity={0.45}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          </motion.g>

          {/* Isometric 3D Columns — Rooted on floorY, extruding smoothly upward on hover with soft base fade */}
          {dataset.points.map((pt, idx) => {
            const x = leftGutter + idx * stepX;
            const baseH = Math.max(14, (pt.value / maxValue) * maxBarH);
            const prevH = Math.max(10, (pt.prev / maxValue) * maxBarH);

            const isHovered = hoveredIdx === idx;
            const isNeighbor =
              hoveredIdx !== null && Math.abs(hoveredIdx - idx) === 1;
            const isDimmed = hoveredIdx !== null && !isHovered && !isNeighbor;

            // Keep base permanently rooted on floorY; gently extrude top upward on hover/neighbor
            const boostH = isHovered ? 9 : isNeighbor ? 2.5 : 0;
            const h = baseH + boostH;
            const topY = floorY - h;
            const prevTopY = floorY - prevH;

            const frontFill = isHovered
              ? `url(#${uid}-acc-front)`
              : `url(#${uid}-neu-front)`;
            const topFill = isHovered ? accentTop : "var(--iso-top)";
            const sideFill = isHovered
              ? `url(#${uid}-acc-side)`
              : `url(#${uid}-neu-side)`;

            return (
              <g
                key={`${metric}-${range}-${pt.label}`}
                onMouseEnter={() => handleHover(idx)}
                className="cursor-pointer"
              >
                {/* Invisible generous hover hit corridor */}
                <rect
                  x={x - stepX * 0.35}
                  y={16}
                  width={stepX}
                  height={floorY + 12}
                  fill="transparent"
                />

                {/* Animated 3D Extruded Prism — anchored cleanly on floorY with soft bottom-fade grounding */}
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: isDimmed ? 0.38 : isNeighbor ? 0.78 : 1,
                  }}
                  transition={{
                    ...SPRING_BAR,
                    delay: hoveredIdx === null ? idx * 0.03 : 0,
                  }}
                  className="[--iso-front:#d6d8e2] [--iso-side:#bcc0cf] [--iso-top:#f1f2f7] dark:[--iso-front:#282838] dark:[--iso-side:#1d1d2a] dark:[--iso-top:#38384c]"
                >
                  {/* Front Face */}
                  <motion.rect
                    x={x}
                    width={barW}
                    rx={is3D ? 0.5 : 4}
                    initial={{ y: floorY, height: 0 }}
                    animate={{ y: topY, height: h }}
                    transition={{
                      ...SPRING_BAR,
                      delay: hoveredIdx === null ? idx * 0.03 : 0,
                    }}
                    fill={frontFill}
                  />

                  {/* Right Isometric Depth Face — bottom grounded flush at floorY */}
                  {is3D && (
                    <motion.polygon
                      initial={{
                        points: `${x + barW},${floorY} ${x + barW + depthX},${floorY} ${x + barW + depthX},${floorY} ${x + barW},${floorY}`,
                      }}
                      animate={{
                        points: `${x + barW},${topY} ${x + barW + depthX},${topY + depthY} ${x + barW + depthX},${floorY} ${x + barW},${floorY}`,
                      }}
                      transition={{
                        ...SPRING_BAR,
                        delay: hoveredIdx === null ? idx * 0.03 : 0,
                      }}
                      fill={sideFill}
                    />
                  )}

                  {/* Top Illuminated Cap + Crisp 0.75px Specular Rim */}
                  {is3D && (
                    <motion.polygon
                      initial={{
                        points: `${x},${floorY} ${x + barW},${floorY} ${x + barW + depthX},${floorY + depthY} ${x + depthX},${floorY + depthY}`,
                      }}
                      animate={{
                        points: `${x},${topY} ${x + barW},${topY} ${x + barW + depthX},${topY + depthY} ${x + depthX},${topY + depthY}`,
                      }}
                      transition={{
                        ...SPRING_BAR,
                        delay: hoveredIdx === null ? idx * 0.03 : 0,
                      }}
                      fill={topFill}
                      stroke={isHovered ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.22)"}
                      strokeWidth={0.75}
                    />
                  )}

                  {/* Clean Prior-Period Benchmark Tick (Zero messy overlapping wireframe!) */}
                  <AnimatePresence>
                    {comparePrev && (
                      <motion.line
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isHovered ? 0.95 : 0.55 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        x1={x - 3}
                        x2={x + barW + 3}
                        y1={prevTopY}
                        y2={prevTopY}
                        stroke={isHovered ? "#ffffff" : "currentColor"}
                        strokeWidth={2}
                        strokeLinecap="round"
                      />
                    )}
                  </AnimatePresence>

                  {/* Floating Value Pill on Hover */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.g
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14, ease: SILK_EASE }}
                      >
                        <rect
                          x={x + barW / 2 + depthX / 2 - 25}
                          y={topY + depthY - 27}
                          width={50}
                          height={20}
                          rx={6}
                          className="fill-[#141416] dark:fill-[#f2f2f5]"
                        />
                        <text
                          x={x + barW / 2 + depthX / 2}
                          y={topY + depthY - 13.5}
                          textAnchor="middle"
                          className="fill-white text-[10px] font-medium tabular-nums dark:fill-[#0d0d11]"
                        >
                          {dataset.unitPrefix}
                          {pt.value}
                          {dataset.unitSuffix}
                        </text>
                      </motion.g>
                    )}
                  </AnimatePresence>
                </motion.g>

                {/* X-Axis Label */}
                <text
                  x={x + barW / 2}
                  y={floorY + 20}
                  textAnchor="middle"
                  className={cn(
                    "text-[10.5px] font-medium transition-opacity duration-150",
                    isHovered
                      ? "fill-[#141416] opacity-100 dark:fill-[#f4f4f7]"
                      : "fill-current opacity-40"
                  )}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      </div>
    </div>
  );
}
