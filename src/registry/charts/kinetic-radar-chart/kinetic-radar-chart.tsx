"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GitCompare, RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { RADAR_PRESETS, RADAR_TABS } from "./constants";
import type { KineticRadarChartProps, RadarPresetId } from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_NODE = { type: "spring" as const, stiffness: 360, damping: 28 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function polar(cx: number, cy: number, r: number, index: number, count: number) {
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
    angle,
  };
}

function buildPolygonPath(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return "";
  return (
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ") + " Z"
  );
}

/** Per-digit rolling odometer with feathered top/bottom mist fade */
function RollingScore({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span key={`s-${idx}-${char}`} className="inline-block leading-none">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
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

export default function KineticRadarChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: KineticRadarChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [presetId, setPresetId] = useState<RadarPresetId>("craft");
  const [showCompare, setShowCompare] = useState<boolean>(true);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [customValues, setCustomValues] = useState<number[] | null>(null);
  const lastSoundValRef = useRef<number>(0);

  const preset = useMemo(() => RADAR_PRESETS[presetId], [presetId]);
  const axes = useMemo(
    () =>
      preset.axes.map((a, i) => ({
        ...a,
        primary: customValues ? customValues[i] ?? a.primary : a.primary,
      })),
    [customValues, preset.axes]
  );

  const count = axes.length;
  const size = 324;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 108;

  const primaryPts = useMemo(
    () => axes.map((a, i) => polar(cx, cy, (a.primary / 100) * maxR, i, count)),
    [axes, count, cx, cy]
  );

  const baselinePts = useMemo(
    () => axes.map((a, i) => polar(cx, cy, (a.baseline / 100) * maxR, i, count)),
    [axes, count, cx, cy]
  );

  const primaryPath = useMemo(() => buildPolygonPath(primaryPts), [primaryPts]);
  const baselinePath = useMemo(() => buildPolygonPath(baselinePts), [baselinePts]);

  // 36 precision perimeter compass dial ticks
  const dialTicks = useMemo(() => {
    return Array.from({ length: 36 }, (_, idx) => {
      const a = -Math.PI / 2 + (idx / 36) * Math.PI * 2;
      const major = idx % 6 === 0;
      const r1 = maxR + 6;
      const r2 = major ? maxR + 12 : maxR + 8.5;
      return {
        idx,
        major,
        x1: cx + r1 * Math.cos(a),
        y1: cy + r1 * Math.sin(a),
        x2: cx + r2 * Math.cos(a),
        y2: cy + r2 * Math.sin(a),
      };
    });
  }, [cx, cy]);

  const handleHover = useCallback(
    (idx: number | null) => {
      if (draggingIdx !== null) return;
      setActiveIdx((prev) => {
        if (prev !== idx && idx !== null && soundEnabled) playSound("tick");
        return idx;
      });
    },
    [draggingIdx, soundEnabled]
  );

  const updateVertexFromPointer = useCallback(
    (idx: number, clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * size;
      const py = ((clientY - rect.top) / rect.height) * size;
      const axisAngle = -Math.PI / 2 + (idx / count) * Math.PI * 2;
      const proj = (px - cx) * Math.cos(axisAngle) + (py - cy) * Math.sin(axisAngle);
      const nextVal = Math.max(28, Math.min(100, Math.round((proj / maxR) * 100)));

      if (Math.abs(nextVal - lastSoundValRef.current) >= 4) {
        lastSoundValRef.current = nextVal;
        if (soundEnabled) playSound("tick");
      }

      setCustomValues((prev) => {
        const base = prev ? [...prev] : preset.axes.map((a) => a.primary);
        base[idx] = nextVal;
        return base;
      });
    },
    [count, cx, cy, preset.axes, soundEnabled]
  );

  useEffect(() => {
    if (draggingIdx === null) return;
    const onMove = (e: PointerEvent) => {
      updateVertexFromPointer(draggingIdx, e.clientX, e.clientY);
    };
    const onUp = () => {
      setDraggingIdx(null);
      if (soundEnabled) playSound("tap");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [draggingIdx, soundEnabled, updateVertexFromPointer]);

  const liveOverall = useMemo(() => {
    const sum = axes.reduce((acc, a) => acc + a.primary, 0);
    return Math.round(sum / Math.max(1, axes.length));
  }, [axes]);

  const activeAxis = activeIdx !== null ? axes[activeIdx] : null;
  const displayScore = activeAxis ? String(activeAxis.primary) : String(liveOverall);
  const deltaNum = activeAxis
    ? activeAxis.primary - activeAxis.baseline
    : liveOverall -
      Math.round(
        axes.reduce((acc, a) => acc + a.baseline, 0) / Math.max(1, axes.length)
      );

  return (
    <div
      className={cn(
        "relative w-full max-w-[468px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
        {/* Top Bar: Presets + Reset + Compare */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {RADAR_TABS.map((t) => {
              const active = t.id === presetId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPresetId(t.id);
                    setCustomValues(null);
                    setActiveIdx(null);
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
                      layoutId={`radar-tab-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            {customValues && (
              <button
                type="button"
                onClick={() => {
                  setCustomValues(null);
                  if (soundEnabled) playSound("morph");
                }}
                title="Reset values"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] bg-black/[0.045] text-black/60 transition-colors hover:bg-black/[0.08] dark:bg-[#1b1b24] dark:text-white/60 dark:hover:bg-[#242430]"
              >
                <RotateCcw className="size-3" strokeWidth={1.9} />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShowCompare((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11px] font-medium transition-colors",
                showCompare
                  ? "bg-black/[0.06] text-[#141416] dark:bg-[#232330] dark:text-[#f2f2f5]"
                  : "bg-black/[0.035] text-black/45 dark:bg-[#191922] dark:text-white/45"
              )}
            >
              <GitCompare className="size-3" strokeWidth={1.9} />
              <span>Compare</span>
            </button>
          </div>
        </div>

        {/* Centered Compact Rolling Score Header */}
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[26px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
              <RollingScore value={displayScore} />
            </span>
            <span className="text-[12.5px] font-medium text-black/35 dark:text-white/35">
              / 100
            </span>
            <span
              className={cn(
                "rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums",
                deltaNum >= 0
                  ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                  : "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
              )}
            >
              {deltaNum >= 0 ? `+${deltaNum}` : deltaNum}
            </span>
          </div>
          <span className="text-[11px] text-black/45 dark:text-white/45">
            {activeAxis ? activeAxis.label : "Drag any vertex"}
          </span>
        </div>

        {/* Centered Large Precision Compass Radar Graph Only */}
        <div
          className="relative mx-auto mt-1 flex w-full max-w-[336px] items-center justify-center"
          onMouseLeave={() => handleHover(null)}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${size} ${size}`}
            className="h-auto w-full touch-none overflow-visible"
            role="img"
            aria-label="Kinetic Radar Compass Chart"
          >
            <defs>
              <radialGradient id={`${uid}-poly`} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.06" />
              </radialGradient>
            </defs>

            {/* 36 Precision Perimeter Compass Ticks */}
            <g className="pointer-events-none">
              {dialTicks.map((t) => (
                <line
                  key={t.idx}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke="currentColor"
                  strokeOpacity={t.major ? 0.22 : 0.08}
                  strokeWidth={t.major ? 1.2 : 0.8}
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Concentric Calibration Rings + Subtle Scale Numbers */}
            {[0.33, 0.66, 1].map((frac) => (
              <g key={frac} className="pointer-events-none">
                <circle
                  cx={cx}
                  cy={cy}
                  r={maxR * frac}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={frac === 1 ? 0.11 : 0.055}
                  strokeDasharray={frac === 1 ? undefined : "2.5 3.5"}
                  strokeWidth={1}
                />
                {frac < 1 && (
                  <text
                    x={cx + 5}
                    y={cy - maxR * frac + 3}
                    className="fill-current text-[8.5px] font-medium tabular-nums opacity-30"
                  >
                    {Math.round(frac * 100)}
                  </text>
                )}
              </g>
            ))}

            {/* Radial Axis Spokes + Perimeter Labels */}
            {axes.map((axis, i) => {
              const edge = polar(cx, cy, maxR, i, count);
              const lbl = polar(cx, cy, maxR + 28, i, count);
              const isLit = activeIdx === i;
              return (
                <g
                  key={axis.id}
                  onMouseEnter={() => handleHover(i)}
                  className="cursor-pointer"
                >
                  <line
                    x1={cx}
                    y1={cy}
                    x2={edge.x}
                    y2={edge.y}
                    stroke={isLit ? accent : "currentColor"}
                    strokeOpacity={isLit ? 0.65 : 0.08}
                    strokeWidth={isLit ? 1.5 : 1}
                  />
                  <text
                    x={lbl.x}
                    y={lbl.y + 3.5}
                    textAnchor="middle"
                    className={cn(
                      "text-[10.5px] font-medium transition-opacity duration-150",
                      isLit
                        ? "fill-[#141416] opacity-100 dark:fill-[#f5f5f8]"
                        : activeIdx !== null
                          ? "fill-current opacity-30"
                          : "fill-current opacity-55"
                    )}
                  >
                    {axis.label}
                  </text>
                </g>
              );
            })}

            {/* Dashed Comparison Baseline Polygon */}
            {showCompare && (
              <motion.path
                animate={{ d: baselinePath }}
                transition={{ duration: 0.38, ease: SILK_EASE }}
                fill="currentColor"
                fillOpacity={0.03}
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeWidth={1.3}
                strokeDasharray="3 3"
              />
            )}

            {/* Primary Morphing Accent Polygon */}
            <motion.path
              animate={{ d: primaryPath }}
              transition={
                draggingIdx !== null
                  ? { duration: 0.03 }
                  : { duration: 0.38, ease: SILK_EASE }
              }
              fill={`url(#${uid}-poly)`}
              stroke={accent}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />

            {/* Highlighted Baseline-to-Primary Advantage Segment on Active Spoke */}
            {showCompare && activeIdx !== null && (
              <line
                x1={baselinePts[activeIdx].x}
                y1={baselinePts[activeIdx].y}
                x2={primaryPts[activeIdx].x}
                y2={primaryPts[activeIdx].y}
                stroke={accent}
                strokeWidth={3}
                strokeLinecap="round"
              />
            )}

            {/* Draggable Interactive Vertex Handles */}
            {primaryPts.map((pt, i) => {
              const isLit = activeIdx === i;
              const isDrag = draggingIdx === i;
              return (
                <g
                  key={axes[i].id}
                  onMouseEnter={() => handleHover(i)}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingIdx(i);
                    setActiveIdx(i);
                    lastSoundValRef.current = axes[i].primary;
                    if (soundEnabled) playSound("tap");
                  }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                  {(isLit || isDrag) && (
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      initial={{ r: 5, opacity: 0.45 }}
                      animate={{ r: isDrag ? 13 : 10.5, opacity: 0.18 }}
                      transition={SPRING_NODE}
                      fill={accent}
                    />
                  )}
                  <motion.circle
                    animate={{
                      cx: pt.x,
                      cy: pt.y,
                      r: isDrag ? 5.5 : isLit ? 4.8 : 3.4,
                    }}
                    transition={draggingIdx === i ? { duration: 0.03 } : SPRING_NODE}
                    fill={accent}
                    className="stroke-white dark:stroke-[#14141b]"
                    strokeWidth={1.8}
                  />
                </g>
              );
            })}

            {/* Floating Pill Readout directly beside Active / Dragged Vertex */}
            {activeIdx !== null && (
              <g
                className="pointer-events-none"
                transform={`translate(${primaryPts[activeIdx].x}, ${Math.max(
                  20,
                  primaryPts[activeIdx].y - 22
                )})`}
              >
                <rect
                  x={-28}
                  y={-10}
                  width={56}
                  height={19}
                  rx={6}
                  className="fill-[#141416] dark:fill-[#f2f2f5]"
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  className="fill-white text-[10px] font-medium tabular-nums dark:fill-[#0d0d11]"
                >
                  {axes[activeIdx].primary} / 100
                </text>
              </g>
            )}

            {/* Center Pivot Dot */}
            <circle cx={cx} cy={cy} r={2.2} fill="currentColor" fillOpacity={0.25} />
          </svg>
        </div>
      </div>
    </div>
  );
}
