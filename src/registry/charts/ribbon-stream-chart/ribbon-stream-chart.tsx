"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Rotate3d, RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { RIBBON_DATASETS, RIBBON_RANGES } from "./constants";
import type { RibbonRangeId, RibbonStreamChartProps } from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_SLICE = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.7 };

const VIEW_MODES = [
  { id: "iso", label: "Iso", yaw: -22, pitch: 18, spread: 58 },
  { id: "spread", label: "Spread", yaw: -34, pitch: 26, spread: 92 },
  { id: "flat", label: "Flat", yaw: 0, pitch: 0, spread: 0 },
] as const;

type ViewModeId = (typeof VIEW_MODES)[number]["id"];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

interface XY {
  x: number;
  y: number;
}

function buildSmoothCurve(coords: XY[]): string {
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

/** Per-digit rolling odometer with deep feathered top/bottom mist fade */
function RollingMetric({ value }: { value: string }) {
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

export default function RibbonStreamChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: RibbonStreamChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [range, setRange] = useState<RibbonRangeId>("30d");
  const [viewMode, setViewMode] = useState<ViewModeId | null>("iso");
  const [focusedLayerId, setFocusedLayerId] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const dataset = useMemo(() => RIBBON_DATASETS[range], [range]);
  const layers = useMemo(
    () =>
      dataset.layers.map((l, i) => ({
        ...l,
        color: i === 0 ? accent : l.color,
      })),
    [accent, dataset.layers]
  );

  // Smooth rAF-interpolated 3D camera + layer values
  const [cam, setCam] = useState({ yaw: -22, pitch: 18, spread: 58 });
  const curCamRef = useRef({ yaw: -22, pitch: 18, spread: 58 });
  const tgtCamRef = useRef({ yaw: -22, pitch: 18, spread: 58 });

  const [animValues, setAnimValues] = useState<number[][]>(() =>
    layers.map((l) => [...l.values])
  );
  const curValRef = useRef<number[][]>(layers.map((l) => [...l.values]));
  const tgtValRef = useRef<number[][]>(layers.map((l) => [...l.values]));

  const dragRef = useRef<{
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    tgtValRef.current = layers.map((l) => [...l.values]);
  }, [layers]);

  // Smooth 60fps rAF loop for 3D camera orbit, Iso/Spread/Flat morph & range transitions
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      let dirty = false;

      const cc = curCamRef.current;
      const tc = tgtCamRef.current;
      if (
        Math.abs(tc.yaw - cc.yaw) > 0.05 ||
        Math.abs(tc.pitch - cc.pitch) > 0.05 ||
        Math.abs(tc.spread - cc.spread) > 0.08
      ) {
        cc.yaw = lerp(cc.yaw, tc.yaw, 0.16);
        cc.pitch = lerp(cc.pitch, tc.pitch, 0.16);
        cc.spread = lerp(cc.spread, tc.spread, 0.16);
        setCam({ yaw: cc.yaw, pitch: cc.pitch, spread: cc.spread });
        dirty = true;
      }

      const cv = curValRef.current;
      const tv = tgtValRef.current;
      let vDirty = false;
      for (let l = 0; l < tv.length; l++) {
        if (!cv[l]) cv[l] = [...tv[l]];
        for (let i = 0; i < tv[l].length; i++) {
          const diff = tv[l][i] - cv[l][i];
          if (Math.abs(diff) > 0.04) {
            cv[l][i] = lerp(cv[l][i], tv[l][i], 0.16);
            vDirty = true;
          } else if (cv[l][i] !== tv[l][i]) {
            cv[l][i] = tv[l][i];
            vDirty = true;
          }
        }
      }
      if (vDirty) {
        setAnimValues(cv.map((row) => [...row]));
        dirty = true;
      }

      if (dirty || dragRef.current) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [range, viewMode, cam.yaw, cam.pitch, cam.spread]);

  const wake = useCallback(() => {
    setCam((c) => ({ ...c, yaw: c.yaw + 0.0001 }));
  }, []);

  const handleSelectView = useCallback(
    (m: (typeof VIEW_MODES)[number]) => {
      setViewMode(m.id);
      tgtCamRef.current = { yaw: m.yaw, pitch: m.pitch, spread: m.spread };
      wake();
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled, wake]
  );

  const svgW = 560;
  const svgH = 264;
  const cx = svgW / 2;
  const cy = 178;
  const spanX = 360;
  const maxH = 114;

  const maxVal = useMemo(() => {
    const all = animValues.flat();
    return Math.max(...all, 1) * 1.12;
  }, [animValues]);

  // True 3D camera projection
  const project = useCallback(
    (gx: number, gy: number, gz: number) => {
      const yawRad = (cam.yaw * Math.PI) / 180;
      const pitchRad = (cam.pitch * Math.PI) / 180;

      const x1 = gx * Math.cos(yawRad) - gz * Math.sin(yawRad);
      const z1 = gx * Math.sin(yawRad) + gz * Math.cos(yawRad);

      const y2 = gy * Math.cos(pitchRad) - z1 * Math.sin(pitchRad);
      const z2 = gy * Math.sin(pitchRad) + z1 * Math.cos(pitchRad);

      const persp = 760 / (760 + z2);
      return {
        x: cx + x1 * persp,
        y: cy - y2 * persp,
        depth: z2,
      };
    },
    [cam.pitch, cam.yaw, cx]
  );

  // Project all 3 Z-depth ribbons back-to-front
  const computedLayers = useMemo(() => {
    const halfX = spanX / 2;
    return layers.map((layer, zIdx) => {
      // zIdx: 0 = front (+spread), 1 = middle (0), 2 = back (-spread)
      const gz = (1 - zIdx) * cam.spread;
      const vals = animValues[zIdx] ?? layer.values;
      const topCoords: XY[] = [];
      const floorCoords: XY[] = [];

      vals.forEach((v, i) => {
        const gx = -halfX + (i / Math.max(1, vals.length - 1)) * spanX;
        const gy = (v / maxVal) * maxH;
        const ptTop = project(gx, gy, gz);
        const ptFloor = project(gx, 0, gz);
        topCoords.push({ x: ptTop.x, y: ptTop.y });
        floorCoords.push({ x: ptFloor.x, y: ptFloor.y });
      });

      const linePath = buildSmoothCurve(topCoords);
      const lastFloor = floorCoords[floorCoords.length - 1];
      const firstFloor = floorCoords[0];
      const areaPath =
        topCoords.length > 0 && lastFloor && firstFloor
          ? `${linePath} L ${lastFloor.x.toFixed(2)} ${lastFloor.y.toFixed(2)} L ${firstFloor.x.toFixed(2)} ${firstFloor.y.toFixed(2)} Z`
          : "";

      return {
        ...layer,
        zIdx,
        topCoords,
        floorCoords,
        linePath,
        areaPath,
      };
    });
  }, [animValues, cam.spread, layers, maxVal, project]);

  const drawOrder = useMemo(() => [...computedLayers].reverse(), [computedLayers]);

  const handlePointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startYaw: tgtCamRef.current.yaw,
      startPitch: tgtCamRef.current.pitch,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (dragRef.current) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (Math.hypot(dx, dy) > 4) {
          dragRef.current.moved = true;
          setViewMode(null);
        }
        tgtCamRef.current.yaw = Math.max(
          -52,
          Math.min(24, dragRef.current.startYaw + dx * 0.3)
        );
        tgtCamRef.current.pitch = Math.max(
          4,
          Math.min(48, dragRef.current.startPitch + dy * 0.25)
        );
        if (tgtCamRef.current.spread < 24) tgtCamRef.current.spread = 58;
        wake();
        return;
      }

      // Hover scrub along front ribbon X coordinates
      const svg = svgRef.current;
      if (!svg || computedLayers.length === 0) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const front = computedLayers[0].topCoords;
      let nearest = 0;
      let bestDist = Infinity;
      front.forEach((pt, i) => {
        const d = Math.abs(pt.x - px);
        if (d < bestDist) {
          bestDist = d;
          nearest = i;
        }
      });
      setHoverIdx((prev) => {
        if (prev !== nearest && soundEnabled) playSound("tick");
        return nearest;
      });
    },
    [computedLayers, soundEnabled, wake]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const activeLayer = useMemo(
    () => layers.find((l) => l.id === focusedLayerId) ?? null,
    [focusedLayerId, layers]
  );

  const headline = useMemo(() => {
    if (hoverIdx !== null) {
      if (activeLayer) {
        return `${activeLayer.values[hoverIdx]}${activeLayer.unitSuffix}`;
      }
      const sum = layers.reduce((acc, l) => acc + l.values[hoverIdx], 0);
      return `${sum >= 100 ? Math.round(sum) : sum.toFixed(1)}k`;
    }
    if (activeLayer) {
      const sum = activeLayer.values.reduce((a, b) => a + b, 0);
      return `${sum >= 100 ? Math.round(sum) : sum.toFixed(1)}${activeLayer.unitSuffix}`;
    }
    return dataset.totalLabel;
  }, [activeLayer, dataset.totalLabel, hoverIdx, layers]);

  const deltaDisplay = activeLayer ? activeLayer.deltaLabel : dataset.deltaLabel;

  return (
    <div
      className={cn(
        "relative w-full max-w-[644px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
        {/* Top Bar: Clean Segmented Controls (Range Left | 3D Camera Morph Right) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {RIBBON_RANGES.map((r) => {
              const active = r.id === range;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRange(r.id);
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
                      layoutId={`ribbon-range-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{r.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {VIEW_MODES.map((m) => {
              const active = viewMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectView(m)}
                  className={cn(
                    "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`ribbon-view-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
            {viewMode === null && (
              <button
                type="button"
                onClick={() => handleSelectView(VIEW_MODES[0])}
                title="Reset 3D angle"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] text-black/50 hover:text-black/90 dark:text-white/50 dark:hover:text-white"
              >
                <RotateCcw className="size-3" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        {/* Rolling Odometer KPI Header */}
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[28px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
                <RollingMetric value={headline} />
              </span>
              <span className="rounded-[5px] bg-emerald-500/[0.11] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                {deltaDisplay}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-black/45 dark:text-white/45">
              {hoverIdx !== null
                ? `${dataset.labels[hoverIdx]} · ${
                    activeLayer ? activeLayer.label : "All 3 Fade UI telemetry planes"
                  }`
                : "Drag to orbit 3D ribbons · click any plane to isolate"}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-black/[0.045] px-2 py-1 text-[10px] font-medium tabular-nums text-black/60 dark:bg-[#1a1a24] dark:text-white/60">
            <Rotate3d className="size-3 shrink-0" strokeWidth={1.9} />
            <span>360° Drag · {Math.round(cam.yaw)}°/{Math.round(cam.pitch)}°</span>
          </span>
        </div>

        {/* True 3D Orbitable Multi-Plane Ribbon Stage */}
        <div
          className="relative mt-1 w-full"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${svgW} ${svgH}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-auto w-full cursor-grab touch-none overflow-visible active:cursor-grabbing"
            role="img"
            aria-label="3D Ribbon Stream Chart"
          >
            <defs>
              {layers.map((l) => (
                <linearGradient
                  key={l.id}
                  id={`${uid}-grad-${l.id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={l.color} stopOpacity="0.34" />
                  <stop offset="70%" stopColor={l.color} stopOpacity="0.09" />
                  <stop offset="100%" stopColor={l.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
            </defs>

            {/* Perspective Floor Rails per Z-Plane */}
            {drawOrder.map((layer) => {
              const first = layer.floorCoords[0];
              const last = layer.floorCoords[layer.floorCoords.length - 1];
              if (!first || !last) return null;
              return (
                <line
                  key={`rail-${layer.id}`}
                  x1={first.x}
                  y1={first.y}
                  x2={last.x}
                  y2={last.y}
                  stroke="currentColor"
                  strokeOpacity={layer.zIdx === 0 ? 0.14 : 0.065}
                  strokeDasharray={layer.zIdx === 0 ? undefined : "2.5 3.5"}
                />
              );
            })}

            {/* 3D Ribbons (Painter Back-to-Front Order) */}
            {drawOrder.map((layer) => {
              const isFocused = focusedLayerId === layer.id;
              const isDimmed = focusedLayerId !== null && !isFocused;
              return (
                <g
                  key={layer.id}
                  onClick={() => {
                    if (dragRef.current?.moved) return;
                    setFocusedLayerId((prev) => (prev === layer.id ? null : layer.id));
                    if (soundEnabled) playSound("toggleOn");
                  }}
                  style={{
                    opacity: isDimmed ? 0.14 : 1,
                    transition: "opacity 200ms ease",
                  }}
                  className="cursor-pointer"
                >
                  <path d={layer.areaPath} fill={`url(#${uid}-grad-${layer.id})`} />
                  <path
                    d={layer.linePath}
                    fill="none"
                    stroke={layer.color}
                    strokeWidth={isFocused ? 2.6 : layer.zIdx === 0 ? 2.2 : 1.75}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* 3D Cross-Plane Laser Slice + Floating Value Callouts on Hover */}
            {hoverIdx !== null && (
              <g className="pointer-events-none">
                {cam.spread > 4 && (
                  <motion.line
                    animate={{
                      x1: computedLayers[0].floorCoords[hoverIdx].x,
                      y1: computedLayers[0].floorCoords[hoverIdx].y,
                      x2: computedLayers[2].floorCoords[hoverIdx].x,
                      y2: computedLayers[2].floorCoords[hoverIdx].y,
                    }}
                    transition={SPRING_SLICE}
                    stroke="currentColor"
                    strokeOpacity={0.22}
                    strokeDasharray="2 3"
                  />
                )}

                {drawOrder.map((layer) => {
                  const isDimmed =
                    focusedLayerId !== null && focusedLayerId !== layer.id;
                  const top = layer.topCoords[hoverIdx];
                  const flr = layer.floorCoords[hoverIdx];
                  if (isDimmed || !top || !flr) return null;
                  return (
                    <g key={`slice-${layer.id}`}>
                      <motion.line
                        animate={{ x1: top.x, y1: top.y, x2: flr.x, y2: flr.y }}
                        transition={SPRING_SLICE}
                        stroke={layer.color}
                        strokeOpacity={0.45}
                        strokeWidth={1.1}
                        strokeDasharray="2 2"
                      />
                      <motion.circle
                        animate={{ cx: top.x, cy: top.y }}
                        transition={SPRING_SLICE}
                        r={7}
                        fill={layer.color}
                        fillOpacity={0.18}
                      />
                      <motion.circle
                        animate={{ cx: top.x, cy: top.y }}
                        transition={SPRING_SLICE}
                        r={3.5}
                        fill={layer.color}
                        className="stroke-white dark:stroke-[#14141b]"
                        strokeWidth={1.7}
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Front Plane X-Axis Labels */}
            {computedLayers[0]?.floorCoords.map((pt, i) => {
              const isLit = hoverIdx === i;
              return (
                <text
                  key={`${range}-x-${i}`}
                  x={pt.x}
                  y={pt.y + 18}
                  textAnchor="middle"
                  className={cn(
                    "pointer-events-none text-[10px] font-medium tabular-nums transition-opacity duration-150",
                    isLit
                      ? "fill-[#141416] opacity-100 dark:fill-[#f4f4f7]"
                      : "fill-current opacity-40"
                  )}
                >
                  {dataset.labels[i]}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Bottom Clean Interactive Layer Legend Bar */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] pt-3 dark:border-transparent">
          <div className="flex flex-wrap items-center gap-1.5">
            {layers.map((l) => {
              const isFocused = focusedLayerId === l.id;
              const isDim = focusedLayerId !== null && !isFocused;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setFocusedLayerId((prev) => (prev === l.id ? null : l.id));
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium transition-all",
                    isFocused
                      ? "bg-black/[0.07] text-[#141416] dark:bg-[#242432] dark:text-white"
                      : "text-black/60 hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-[#1c1c26]",
                    isDim && "opacity-40"
                  )}
                >
                  <span
                    style={{ backgroundColor: l.color }}
                    className="size-2 rounded-full"
                  />
                  <span>{l.label}</span>
                  {hoverIdx !== null && (
                    <span className="tabular-nums text-[#141416] dark:text-[#f2f2f5]">
                      {l.values[hoverIdx]}
                      {l.unitSuffix}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {focusedLayerId && (
            <button
              type="button"
              onClick={() => {
                setFocusedLayerId(null);
                if (soundEnabled) playSound("tick");
              }}
              className="cursor-pointer text-[10.5px] font-medium text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
            >
              Show all
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
