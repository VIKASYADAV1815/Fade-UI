"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import type { HoldingAsset, PortfolioPoint, TokenSymbol } from "./types";

const SPRING_CROSS = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.7 };
const SPRING_BAR = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.78 };

function buildSpline(pts: { x: number; y: number }[], baseY: number) {
  if (pts.length === 0) return { line: "", area: "" };
  if (pts.length === 1) {
    return {
      line: `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`,
      area: `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baseY} Z`,
    };
  }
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

/**
 * 1) Portfolio Performance Spline + Optional BTC Benchmark Scrubber
 */
export function PortfolioPerformanceChart({
  series,
  showBenchmark,
  accent,
  interactive,
  soundEnabled,
  onHoverPoint,
}: {
  series: PortfolioPoint[];
  showBenchmark: boolean;
  accent: string;
  interactive: boolean;
  soundEnabled: boolean;
  onHoverPoint: (pt: PortfolioPoint | null) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const svgW = 540;
  const svgH = 158;
  const padLeft = 46;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 22;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const { minV, maxV } = useMemo(() => {
    const all = series.flatMap((p) =>
      showBenchmark ? [p.valueUsd, p.btcBenchmarkUsd] : [p.valueUsd]
    );
    const min = Math.min(...all);
    const max = Math.max(...all);
    const pad = Math.max(1200, (max - min) * 0.22);
    return { minV: Math.max(0, min - pad * 0.7), maxV: max + pad * 0.55 };
  }, [series, showBenchmark]);

  const coords = useMemo(() => {
    const n = series.length;
    const span = Math.max(1, maxV - minV);
    return series.map((pt, i) => {
      const x = padLeft + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
      const y = baseY - ((pt.valueUsd - minV) / span) * plotH;
      const by = baseY - ((pt.btcBenchmarkUsd - minV) / span) * plotH;
      return { idx: i, pt, x, y, by };
    });
  }, [baseY, maxV, minV, padLeft, plotH, plotW, series]);

  const { line, area } = useMemo(() => buildSpline(coords, baseY), [baseY, coords]);
  const benchLine = useMemo(
    () =>
      buildSpline(
        coords.map((c) => ({ x: c.x, y: c.by })),
        baseY
      ).line,
    [baseY, coords]
  );

  const handleMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!interactive || coords.length === 0) return;
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const norm = Math.max(0, Math.min(1, (px - padLeft) / plotW));
      const idx = Math.round(norm * (coords.length - 1));
      setHoverIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
      onHoverPoint(coords[idx]?.pt ?? null);
    },
    [coords, interactive, onHoverPoint, padLeft, plotW, soundEnabled]
  );

  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;
  const lastCoord = coords[coords.length - 1];

  return (
    <div
      className="relative w-full"
      onMouseLeave={() => {
        setHoverIdx(null);
        onHoverPoint(null);
      }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${svgW} ${svgH}`}
        onPointerMove={handleMove}
        onMouseLeave={() => {
          setHoverIdx(null);
          onHoverPoint(null);
        }}
        className="h-auto w-full cursor-crosshair touch-none overflow-visible"
        role="img"
        aria-label="Crypto Portfolio Performance Chart"
      >
        <defs>
          <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <stop offset="85%" stopColor={accent} stopOpacity="0.02" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal Currency Gridlines */}
        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const gy = baseY - frac * plotH;
          const val = minV + (maxV - minV) * frac;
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
                x={padLeft - 8}
                y={gy + 3}
                textAnchor="end"
                className="fill-current text-[8.5px] font-medium tabular-nums opacity-35"
              >
                ${Math.round(val / 1000)}k
              </text>
            </g>
          );
        })}

        {/* BTC Benchmark Dashed Curve */}
        {showBenchmark && benchLine && (
          <motion.path
            d={benchLine}
            animate={{ d: benchLine }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            fill="none"
            stroke="#f59e0b"
            strokeOpacity={0.48}
            strokeWidth={1.4}
            strokeDasharray="3 3"
            className="pointer-events-none"
          />
        )}

        {/* Primary Portfolio Gradient Area + Spline */}
        <motion.path
          d={area}
          animate={{ d: area }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          fill={`url(#${uid}-area)`}
          className="pointer-events-none"
        />
        <motion.path
          d={line}
          animate={{ d: line }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          fill="none"
          stroke={accent}
          strokeWidth={2.2}
          strokeLinecap="round"
          className="pointer-events-none"
        />

        {/* Pulsing Live Endpoint Beacon */}
        {lastCoord && !hovered && (
          <g className="pointer-events-none">
            <motion.circle
              cx={lastCoord.x}
              cy={lastCoord.y}
              animate={{ r: [4, 9, 4], opacity: [0.45, 0, 0.45] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              fill={accent}
            />
            <circle
              cx={lastCoord.x}
              cy={lastCoord.y}
              r={3.8}
              fill={accent}
              className="stroke-white dark:stroke-[#171720]"
              strokeWidth={1.8}
            />
          </g>
        )}

        {/* Hover Laser Crosshair + Dark Readout Pill */}
        {hovered && (
          <g className="pointer-events-none">
            <motion.line
              animate={{ x1: hovered.x, x2: hovered.x }}
              transition={SPRING_CROSS}
              y1={padTop}
              y2={baseY}
              stroke={accent}
              strokeOpacity={0.35}
              strokeWidth={1.1}
              strokeDasharray="2.5 2.5"
            />
            <motion.circle
              animate={{ cx: hovered.x, cy: hovered.y }}
              transition={SPRING_CROSS}
              r={4.2}
              fill={accent}
              className="stroke-white dark:stroke-[#171720]"
              strokeWidth={2}
            />
            <motion.g
              animate={{
                x: Math.min(svgW - 60, Math.max(padLeft + 56, hovered.x)),
                y: Math.max(14, hovered.y - 18),
              }}
              transition={SPRING_CROSS}
            >
              <rect
                x={-54}
                y={-9.5}
                width={108}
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
                {hovered.pt.label} · ${hovered.pt.valueUsd.toLocaleString()}
              </text>
            </motion.g>
          </g>
        )}

        {/* X-Axis Time Labels */}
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
  );
}

/**
 * 2) 3D Isometric Asset Allocation Prisms (3D <-> 2D)
 */
export function Allocation3DBarsChart({
  holdings,
  totalUsd,
  selectedSymbol,
  is3D,
  soundEnabled,
  onSelectSymbol,
}: {
  holdings: HoldingAsset[];
  totalUsd: number;
  selectedSymbol: TokenSymbol | null;
  is3D: boolean;
  soundEnabled: boolean;
  onSelectSymbol: (sym: TokenSymbol) => void;
}) {
  const [hoverSym, setHoverSym] = useState<TokenSymbol | null>(null);

  const svgW = 286;
  const svgH = 132;
  const padLeft = 16;
  const padRight = 16;
  const padTop = 22;
  const padBottom = 24;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const baseY = padTop + plotH;

  const shares = useMemo(
    () =>
      holdings.map((h) => ({
        asset: h,
        usd: h.amount * h.priceUsd,
        pct: ((h.amount * h.priceUsd) / Math.max(1, totalUsd)) * 100,
      })),
    [holdings, totalUsd]
  );

  const maxPct = Math.max(...shares.map((s) => s.pct), 30) * 1.15;
  const slotW = plotW / Math.max(1, shares.length);
  const barW = Math.min(30, slotW - 14);
  const extX = 8;
  const extY = -8;

  return (
    <svg
      viewBox={`0 0 ${svgW} ${svgH}`}
      onMouseLeave={() => setHoverSym(null)}
      className="h-auto w-full select-none overflow-visible"
      role="img"
      aria-label="3D Asset Allocation Chart"
    >
      {/* Grounded Isometric Stage Plinth in 3D mode */}
      {is3D && (
        <polygon
          points={`${padLeft - 4},${baseY} ${svgW - padRight + 2},${baseY} ${svgW - padRight + 2 + extX * 1.2},${baseY + extY * 1.2} ${padLeft - 4 + extX * 1.2},${baseY + extY * 1.2}`}
          className="fill-black/[0.035] dark:fill-white/[0.04]"
        />
      )}
      <line
        x1={padLeft - 2}
        x2={svgW - padRight + 2}
        y1={baseY}
        y2={baseY}
        stroke="currentColor"
        strokeOpacity={0.12}
      />

      {shares.map((item, i) => {
        const { asset, pct } = item;
        const x = padLeft + i * slotW + (slotW - barW) / 2;
        const h = Math.max(12, (pct / maxPct) * plotH);
        const y = baseY - h;

        const isActive = selectedSymbol === asset.symbol;
        const isHovered = hoverSym === asset.symbol;
        const isDimmed =
          (hoverSym !== null && !isHovered) ||
          (hoverSym === null && selectedSymbol !== null && !isActive);

        const frontColor = isDimmed ? "#cbd5e1" : asset.color;
        const topColor = isDimmed ? "#e2e8f0" : asset.topColor;
        const sideColor = isDimmed ? "#94a3b8" : asset.sideColor;

        return (
          <motion.g
            key={asset.symbol}
            animate={{ y: is3D && (isHovered || isActive) ? -5 : 0 }}
            transition={SPRING_BAR}
            onMouseEnter={() => {
              setHoverSym(asset.symbol);
              if (soundEnabled) playSound("tick");
            }}
            onMouseLeave={() => setHoverSym(null)}
            onClick={() => onSelectSymbol(asset.symbol)}
            className="cursor-pointer"
          >
            <rect x={x - 6} y={padTop} width={barW + 12} height={plotH} fill="transparent" />

            {is3D ? (
              <g>
                <polygon
                  points={`${x},${y} ${x + barW},${y} ${x + barW + extX},${y + extY} ${x + extX},${y + extY}`}
                  fill={topColor}
                />
                <polygon
                  points={`${x + barW},${y} ${x + barW + extX},${y + extY} ${x + barW + extX},${baseY + extY} ${x + barW},${baseY}`}
                  fill={sideColor}
                />
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  fill={frontColor}
                  stroke={isActive || isHovered ? "#ffffff" : "transparent"}
                  strokeWidth={isActive || isHovered ? 1.2 : 0}
                />
              </g>
            ) : (
              <rect x={x} y={y} width={barW} height={h} rx={5} fill={frontColor} />
            )}

            <text
              x={x + barW / 2 + (is3D ? extX * 0.45 : 0)}
              y={y - (is3D ? 11 : 6)}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[9.5px] font-medium tabular-nums"
              opacity={isDimmed ? 0.35 : 0.9}
            >
              {pct.toFixed(0)}%
            </text>
            <text
              x={x + barW / 2}
              y={baseY + 15}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[9.5px] font-medium"
              opacity={isDimmed ? 0.38 : 0.85}
            >
              {asset.symbol}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
