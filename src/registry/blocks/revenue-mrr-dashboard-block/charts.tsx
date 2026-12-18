"use client";

import { useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { buildRevenueSpline } from "./constants";
import { compactK } from "./parts";
import type { MrrMonthPoint } from "./types";

const W = 540;
const H = 166;
const PAD = { left: 40, right: 14, top: 18, bottom: 22 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

type ChartProps = {
  series: MrrMonthPoint[];
  accent: string;
  interactive: boolean;
  soundEnabled: boolean;
};

function useScrubber(count: number, interactive: boolean, soundEnabled: boolean) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !svgRef.current || count === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const norm = Math.max(0, Math.min(1, (px - PAD.left) / PLOT_W));
    const idx = Math.round(norm * (count - 1));
    setHover((prev) => {
      if (prev !== idx && soundEnabled) playSound("tick");
      return idx;
    });
  };

  return { svgRef, hover, onMove, onLeave: () => setHover(null) };
}

function Tooltip({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  const w = 104;
  const h = 14 + lines.length * 13;
  const left = Math.max(PAD.left, Math.min(W - PAD.right - w, x - w / 2));
  const top = Math.max(2, y - h - 10);
  return (
    <g pointerEvents="none">
      <rect x={left} y={top} width={w} height={h} rx="7" className="fill-[#141416] dark:fill-[#f4f4f7]" />
      {lines.map((line, i) => (
        <text
          key={line}
          x={left + 9}
          y={top + 16 + i * 13}
          fontSize={i === 0 ? 9 : 10}
          fontWeight={i === 0 ? 500 : 600}
          className={i === 0 ? "fill-white/60 dark:fill-black/55" : "fill-white dark:fill-[#141416]"}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

/** Smooth MRR area chart with a hover scrubber */
export function MrrAreaChart({ series, accent, interactive, soundEnabled }: ChartProps) {
  const gradId = useId().replace(/:/g, "");
  const { svgRef, hover, onMove, onLeave } = useScrubber(series.length, interactive, soundEnabled);

  const max = Math.max(...series.map((p) => p.mrrK), 1) * 1.12;
  const min = Math.min(...series.map((p) => p.mrrK), 0) * 0.82;
  const baseY = PAD.top + PLOT_H;

  const coords = useMemo(
    () =>
      series.map((pt, i) => ({
        pt,
        x: PAD.left + (series.length <= 1 ? PLOT_W / 2 : (i / (series.length - 1)) * PLOT_W),
        y: baseY - ((pt.mrrK - min) / Math.max(1, max - min)) * PLOT_H,
      })),
    [baseY, max, min, series]
  );
  const { line, area } = useMemo(() => buildRevenueSpline(coords, baseY), [baseY, coords]);
  const last = coords[coords.length - 1];
  const active = hover !== null ? coords[hover] : null;
  const ticks = [0, 1, 2, 3].map((i) => {
    const v = min + ((max - min) * i) / 3;
    return { v, y: baseY - (i / 3) * PLOT_H };
  });

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto max-h-[172px] w-full touch-none overflow-visible"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Monthly recurring revenue over time"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.26" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t.y}>
          <line x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} className="stroke-black/[0.06] dark:stroke-white/[0.07]" strokeDasharray="3 4" />
          <text x={PAD.left - 8} y={t.y + 3} textAnchor="end" fontSize="9" className="fill-black/40 dark:fill-white/40">
            {compactK(t.v)}
          </text>
        </g>
      ))}

      {coords.map(({ pt, x }, i) =>
        series.length <= 6 || i % 2 === 0 || i === series.length - 1 ? (
          <text key={pt.month} x={x} y={H - 8} textAnchor="middle" fontSize="9" className="fill-black/40 dark:fill-white/40">
            {pt.month}
          </text>
        ) : null
      )}

      <motion.path
        key={`area-${series.length}-${series[0]?.mrrK}`}
        d={area}
        fill={`url(#${gradId})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />
      <motion.path
        key={`line-${series.length}-${series[0]?.mrrK}`}
        d={line}
        fill="none"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />

      {last && !active && (
        <g>
          <circle cx={last.x} cy={last.y} r="7" fill={accent} opacity="0.16" />
          <circle cx={last.x} cy={last.y} r="3.4" fill={accent} className="stroke-white dark:stroke-[#1a1a25]" strokeWidth="1.6" />
        </g>
      )}

      {active && (
        <g>
          <line x1={active.x} x2={active.x} y1={PAD.top - 6} y2={baseY} stroke={accent} strokeOpacity="0.3" strokeDasharray="3 3" />
          <circle cx={active.x} cy={active.y} r="4" fill={accent} className="stroke-white dark:stroke-[#1a1a25]" strokeWidth="2" />
          <Tooltip
            x={active.x}
            y={active.y}
            lines={[
              active.pt.month,
              `${compactK(active.pt.mrrK)} MRR`,
              `+${compactK(active.pt.newK + active.pt.expansionK - active.pt.churnK)} net new`,
            ]}
          />
        </g>
      )}
      {/* wide invisible target so the scrubber works anywhere on the plot */}
      <rect x={PAD.left} y={PAD.top - 6} width={PLOT_W} height={PLOT_H + 6} fill="transparent" />
    </svg>
  );
}

const MOVEMENT_COLORS = { new: "#2563eb", expansion: "#10b981", churn: "#f43f5e" };

/** Stacked new + expansion bars above the line, churn below it */
export function MovementsChart({ series, interactive, soundEnabled }: Omit<ChartProps, "accent">) {
  const { svgRef, hover, onMove, onLeave } = useScrubber(series.length, interactive, soundEnabled);

  const maxUp = Math.max(...series.map((p) => p.newK + p.expansionK), 1) * 1.1;
  const maxDown = Math.max(...series.map((p) => p.churnK), 1) * 1.6;
  const unit = PLOT_H / (maxUp + maxDown);
  const zeroY = PAD.top + maxUp * unit;
  const slot = PLOT_W / Math.max(1, series.length);
  const barW = Math.min(26, slot * 0.56);
  const ticks = [0, 0.5, 1].map((f) => ({ v: maxUp * f, y: zeroY - maxUp * f * unit }));
  const active = hover !== null ? series[hover] : null;
  const activeX = hover !== null ? PAD.left + slot * hover + slot / 2 : 0;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto max-h-[172px] w-full touch-none overflow-visible"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Monthly new, expansion and churned revenue"
    >
      {ticks.map((t) => (
        <g key={t.y}>
          <line x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} className="stroke-black/[0.06] dark:stroke-white/[0.07]" strokeDasharray={t.v === 0 ? undefined : "3 4"} />
          <text x={PAD.left - 8} y={t.y + 3} textAnchor="end" fontSize="9" className="fill-black/40 dark:fill-white/40">
            {t.v === 0 ? "$0" : compactK(t.v)}
          </text>
        </g>
      ))}

      {series.map((pt, i) => {
        const x = PAD.left + slot * i + slot / 2 - barW / 2;
        const newH = pt.newK * unit;
        const expH = pt.expansionK * unit;
        const churnH = pt.churnK * unit;
        const dim = hover !== null && hover !== i ? 0.38 : 1;
        return (
          <g key={pt.month} opacity={dim} style={{ transition: "opacity 160ms" }}>
            <motion.rect
              x={x}
              width={barW}
              rx="3"
              fill={MOVEMENT_COLORS.new}
              initial={{ y: zeroY, height: 0 }}
              animate={{ y: zeroY - newH, height: newH }}
              transition={{ duration: 0.55, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.rect
              x={x}
              width={barW}
              rx="3"
              fill={MOVEMENT_COLORS.expansion}
              initial={{ y: zeroY, height: 0 }}
              animate={{ y: zeroY - newH - expH - 1.5, height: expH }}
              transition={{ duration: 0.55, delay: i * 0.03 + 0.05, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.rect
              x={x}
              y={zeroY + 1.5}
              width={barW}
              rx="3"
              fill={MOVEMENT_COLORS.churn}
              initial={{ height: 0 }}
              animate={{ height: churnH }}
              transition={{ duration: 0.55, delay: i * 0.03 + 0.1, ease: [0.22, 1, 0.36, 1] }}
            />
            {(series.length <= 6 || i % 2 === 0 || i === series.length - 1) && (
              <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="9" className="fill-black/40 dark:fill-white/40">
                {pt.month}
              </text>
            )}
          </g>
        );
      })}

      {active && (
        <Tooltip
          x={activeX}
          y={zeroY - (active.newK + active.expansionK) * unit}
          lines={[
            active.month,
            `+${compactK(active.newK + active.expansionK)} gained`,
            `−${compactK(active.churnK)} churned`,
          ]}
        />
      )}
      <rect x={PAD.left} y={PAD.top - 6} width={PLOT_W} height={PLOT_H + 6} fill="transparent" />
    </svg>
  );
}

export function MovementLegend() {
  const items = [
    ["New", MOVEMENT_COLORS.new],
    ["Expansion", MOVEMENT_COLORS.expansion],
    ["Churn", MOVEMENT_COLORS.churn],
  ] as const;
  return (
    <div className="flex items-center gap-3 text-[10px] text-black/50 dark:text-white/50">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-[3px]" style={{ backgroundColor: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}
