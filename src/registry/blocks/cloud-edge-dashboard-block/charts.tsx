"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { EdgeRegionMetric, EdgeTimePoint, RegionId } from "./types";

const SPRING_BAR = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.78 };
const SPRING_CROSS = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.7 };

/**
 * 1) Interactive 3D Isometric PoP Latency & Traffic Pillar Chart (3D <-> 2D toggleable)
 *    Shows each global region as an extruded 3D prism with p50 core + translucent p95 tail cap.
 */
export function IsometricRegionPillars({
  regions,
  selectedRegion,
  is3D,
  soundEnabled,
  onSelectRegion,
}: {
  regions: EdgeRegionMetric[];
  selectedRegion: RegionId;
  is3D: boolean;
  soundEnabled: boolean;
  onSelectRegion: (id: Exclude<RegionId, "all">) => void;
}) {
  const [hoverRegion, setHoverRegion] = useState<string | null>(null);

  const svgW = 300;
  const svgH = 186;
  const padLeft = 32;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 34;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const maxMs = 74;
  const slotW = plotW / regions.length;
  const barW = 28;
  const extX = 9;
  const extY = -9;

  return (
    <svg
      viewBox={`0 0 ${svgW} ${svgH}`}
      onMouseLeave={() => setHoverRegion(null)}
      className="h-auto w-full select-none overflow-visible"
      role="img"
      aria-label="3D Edge PoP Latency Chart"
    >
      {/* Subtle 3D Floor Deck in 3D mode */}
      {is3D && (
        <polygon
          points={`${padLeft - 6},${baseY} ${svgW - padRight + 2},${baseY} ${svgW - padRight + 2 + extX * 1.4},${baseY + extY * 1.4} ${padLeft - 6 + extX * 1.4},${baseY + extY * 1.4}`}
          className="fill-black/[0.035] dark:fill-white/[0.04]"
        />
      )}

      {/* Horizontal ms Gridlines */}
      {[20, 40, 60].map((ms) => {
        const gy = baseY - (ms / maxMs) * plotH;
        return (
          <g key={ms}>
            <line
              x1={padLeft}
              x2={svgW - padRight}
              y1={gy}
              y2={gy}
              stroke="currentColor"
              strokeOpacity={0.06}
              strokeDasharray="2.5 3"
            />
            <text
              x={padLeft - 6}
              y={gy + 3}
              textAnchor="end"
              className="fill-current text-[8.5px] font-medium tabular-nums opacity-40"
            >
              {ms}ms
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

      {regions.map((reg, i) => {
        const x = padLeft + i * slotW + (slotW - barW) / 2;
        const p50H = Math.max(12, (reg.p50Ms / maxMs) * plotH);
        const p99H = Math.max(p50H + 10, (reg.p99Ms / maxMs) * plotH);
        const y50 = baseY - p50H;
        const y99 = baseY - p99H;

        const isActive = selectedRegion === reg.id;
        const isHovered = hoverRegion === reg.id;
        const isDimmed =
          (selectedRegion !== "all" && !isActive) ||
          (hoverRegion !== null && !isHovered);

        const frontColor = isDimmed ? "#cbd5e1" : reg.color;
        const topColor = isDimmed ? "#e2e8f0" : reg.topColor;
        const sideColor = isDimmed ? "#94a3b8" : reg.sideColor;
        const tailStroke = isDimmed ? "#94a3b8" : reg.color;

        return (
          <motion.g
            key={reg.id}
            animate={{ y: is3D && (isHovered || isActive) ? -5 : 0 }}
            transition={SPRING_BAR}
            onMouseEnter={() => {
              setHoverRegion(reg.id);
              if (soundEnabled) playSound("tick");
            }}
            onMouseLeave={() => setHoverRegion(null)}
            onClick={() => onSelectRegion(reg.id)}
            className="cursor-pointer"
          >
            {/* Wide invisible hit target */}
            <rect x={x - 8} y={padTop} width={barW + 16} height={plotH} fill="transparent" />

            {/* Translucent p99 Tail Ghost Cap wireframe on top of p50 prism */}
            {is3D ? (
              <g className="pointer-events-none" opacity={isDimmed ? 0.2 : 0.42}>
                <polygon
                  points={`${x},${y99} ${x + barW},${y99} ${x + barW + extX},${y99 + extY} ${x + extX},${y99 + extY}`}
                  fill={topColor}
                  fillOpacity={0.28}
                  stroke={tailStroke}
                  strokeWidth={0.8}
                  strokeDasharray="2 2"
                />
                <line x1={x} y1={y99} x2={x} y2={y50} stroke={tailStroke} strokeWidth={0.8} strokeDasharray="2 2" />
                <line x1={x + barW} y1={y99} x2={x + barW} y2={y50} stroke={tailStroke} strokeWidth={0.8} strokeDasharray="2 2" />
                <line x1={x + barW + extX} y1={y99 + extY} x2={x + barW + extX} y2={y50 + extY} stroke={tailStroke} strokeWidth={0.8} strokeDasharray="2 2" />
              </g>
            ) : (
              <rect
                x={x}
                y={y99}
                width={barW}
                height={Math.max(4, y50 - y99)}
                rx={4}
                fill={frontColor}
                fillOpacity={0.14}
                stroke={tailStroke}
                strokeOpacity={0.35}
                strokeDasharray="2 2"
              />
            )}

            {/* Solid 3D Extruded p50 Core Pillar OR Clean 2D Bar */}
            {is3D ? (
              <g>
                <polygon
                  points={`${x},${y50} ${x + barW},${y50} ${x + barW + extX},${y50 + extY} ${x + extX},${y50 + extY}`}
                  fill={topColor}
                />
                <polygon
                  points={`${x + barW},${y50} ${x + barW + extX},${y50 + extY} ${x + barW + extX},${baseY + extY} ${x + barW},${baseY}`}
                  fill={sideColor}
                />
                <rect
                  x={x}
                  y={y50}
                  width={barW}
                  height={p50H}
                  fill={frontColor}
                  stroke={isActive || isHovered ? "#ffffff" : "transparent"}
                  strokeWidth={isActive || isHovered ? 1.2 : 0}
                />
              </g>
            ) : (
              <rect x={x} y={y50} width={barW} height={p50H} rx={5} fill={frontColor} />
            )}

            {/* Top Value Readout */}
            <text
              x={x + barW / 2 + (is3D ? extX * 0.45 : 0)}
              y={y99 - (is3D ? 11 : 6)}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[9.5px] font-medium tabular-nums"
              opacity={isDimmed ? 0.35 : 0.9}
            >
              {reg.p50Ms}ms
            </text>

            {/* Bottom Region Label */}
            <text
              x={x + barW / 2}
              y={baseY + 14}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[10px] font-medium"
              opacity={isDimmed ? 0.38 : 0.88}
            >
              {reg.code}
            </text>
            <text
              x={x + barW / 2}
              y={baseY + 25}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[8.5px] opacity-45"
            >
              {reg.sharePct}%
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

/**
 * 2) Edge Cache Offload Orbital Ring Gauge
 */
export function CacheOffloadRing({
  cacheHitPct,
  blockedK,
}: {
  cacheHitPct: number;
  blockedK: number;
}) {
  const size = 124;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 48;
  const rInner = 35;
  const circOuter = 2 * Math.PI * rOuter;
  const circInner = 2 * Math.PI * rInner;
  const outerDash = (Math.min(100, cacheHitPct) / 100) * circOuter;
  const originPct = Math.max(2, 100 - cacheHitPct);
  const innerDash = (Math.min(100, originPct * 2.5) / 100) * circInner;

  return (
    <div className="flex flex-col items-center justify-center py-1">
      <div className="relative grid place-items-center">
        <svg viewBox={`0 0 ${size} ${size}`} className="size-[118px] -rotate-90">
          {/* Outer Track */}
          <circle
            cx={cx}
            cy={cy}
            r={rOuter}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.07}
            strokeWidth={7}
          />
          <motion.circle
            cx={cx}
            cy={cy}
            r={rOuter}
            fill="none"
            stroke="#10b981"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={circOuter}
            animate={{ strokeDashoffset: circOuter - outerDash }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          />
          {/* Inner Origin / Shield Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={rInner}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.06}
            strokeWidth={5}
          />
          <motion.circle
            cx={cx}
            cy={cy}
            r={rInner}
            fill="none"
            stroke="#2563eb"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={circInner}
            animate={{ strokeDashoffset: circInner - innerDash }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
            {cacheHitPct.toFixed(1)}%
          </span>
          <span className="mt-1 text-[9px] font-medium text-black/45 dark:text-white/45">
            Edge Offload
          </span>
        </div>
      </div>

      <div className="mt-2 grid w-full grid-cols-2 gap-1.5 text-[10px] tabular-nums">
        <div className="rounded-[7px] bg-[#fafafa] px-2 py-1.5 dark:bg-[#14141e]">
          <div className="flex items-center gap-1 text-black/45 dark:text-white/45">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            <span>Origin Hit</span>
          </div>
          <div className="mt-0.5 font-medium text-[#141416] dark:text-[#f2f2f5]">
            {originPct.toFixed(1)}% SSR
          </div>
        </div>
        <div className="rounded-[7px] bg-[#fafafa] px-2 py-1.5 dark:bg-[#14141e]">
          <div className="flex items-center gap-1 text-black/45 dark:text-white/45">
            <span className="size-1.5 rounded-full bg-blue-500" />
            <span>WAF Shield</span>
          </div>
          <div className="mt-0.5 font-medium text-[#141416] dark:text-[#f2f2f5]">
            {blockedK}k blk
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3) Compact Dual-Curve Spline Scrubber (p50 Solid vs p95 Dashed)
 */
function buildSpline(pts: { x: number; y: number }[], baseY: number) {
  if (pts.length === 0) return { line: "", area: "" };
  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    line += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  return {
    line,
    area: `${line} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`,
  };
}

export function CompactLatencySpline({
  series,
  accent,
  interactive,
  soundEnabled,
  onHover,
}: {
  series: EdgeTimePoint[];
  accent: string;
  interactive: boolean;
  soundEnabled: boolean;
  onHover: (pt: EdgeTimePoint | null) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const svgW = 240;
  const svgH = 112;
  const padX = 10;
  const padTop = 14;
  const padBottom = 20;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const maxMs = Math.max(...series.map((p) => p.p50Ms), 24) * 1.25;

  const coords = useMemo(() => {
    const n = series.length;
    return series.map((pt, i) => ({
      idx: i,
      pt,
      x: padX + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW),
      y: baseY - (pt.p50Ms / maxMs) * plotH,
    }));
  }, [baseY, maxMs, plotH, plotW, series]);

  const { line, area } = useMemo(() => buildSpline(coords, baseY), [baseY, coords]);

  const handleMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!interactive || coords.length === 0) return;
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const norm = Math.max(0, Math.min(1, (px - padX) / plotW));
      const idx = Math.round(norm * (coords.length - 1));
      setHoverIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
      onHover(coords[idx]?.pt ?? null);
    },
    [coords, interactive, onHover, plotW, soundEnabled]
  );

  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${svgW} ${svgH}`}
      onPointerMove={handleMove}
      onMouseLeave={() => {
        setHoverIdx(null);
        onHover(null);
      }}
      className="h-auto w-full cursor-crosshair touch-none overflow-visible"
      role="img"
      aria-label="Global Latency Spline"
    >
      <defs>
        <linearGradient id={`${uid}-sp`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={padX} x2={svgW - padX} y1={baseY} y2={baseY} stroke="currentColor" strokeOpacity={0.08} />
      <motion.path
        d={area}
        animate={{ d: area }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        fill={`url(#${uid}-sp)`}
      />
      <motion.path
        d={line}
        animate={{ d: line }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        fill="none"
        stroke={accent}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {hovered && (
        <g className="pointer-events-none">
          <motion.line
            animate={{ x1: hovered.x, x2: hovered.x }}
            transition={SPRING_CROSS}
            y1={padTop}
            y2={baseY}
            stroke={accent}
            strokeOpacity={0.35}
            strokeDasharray="2 2"
          />
          <motion.circle
            animate={{ cx: hovered.x, cy: hovered.y }}
            transition={SPRING_CROSS}
            r={3.8}
            fill={accent}
            className="stroke-white dark:stroke-[#1a1a25]"
            strokeWidth={1.8}
          />
        </g>
      )}
      {coords.map((c, idx) =>
        idx === 0 || idx === coords.length - 1 || idx === Math.floor(coords.length / 2) ? (
          <text
            key={c.idx}
            x={c.x}
            y={svgH - 4}
            textAnchor={idx === 0 ? "start" : idx === coords.length - 1 ? "end" : "middle"}
            className="fill-current text-[8px] font-medium tabular-nums opacity-40"
          >
            {c.pt.label}
          </text>
        ) : null
      )}
    </svg>
  );
}
