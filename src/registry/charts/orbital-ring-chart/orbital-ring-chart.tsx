"use client";

import React, { useCallback, useId, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleDot, Disc3 } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { ORBITAL_DATASETS, ORBITAL_TABS } from "./constants";
import type {
  OrbitalDatasetId,
  OrbitalMode,
  OrbitalRingChartProps,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_ARC = { type: "spring" as const, stiffness: 320, damping: 28, mass: 0.85 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function OrbitalRingChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: OrbitalRingChartProps) {
  const uid = useId();
  const [datasetId, setDatasetId] = useState<OrbitalDatasetId>("revenue");
  const [mode, setMode] = useState<OrbitalMode>("donut");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const dataset = useMemo(() => ORBITAL_DATASETS[datasetId], [datasetId]);
  const total = useMemo(
    () => dataset.segments.reduce((acc, s) => acc + s.value, 0),
    [dataset]
  );

  const segmentsWithAngles = useMemo(() => {
    let cursor = 0;
    // Calibrated angular gap so rounded strokeLinecap endcaps never overlap
    const gapDeg = 20;
    return dataset.segments.map((seg, i) => {
      const span = (seg.value / Math.max(1, total)) * 360;
      const startAngle = cursor + gapDeg / 2;
      const endAngle = cursor + Math.max(gapDeg + 4, span) - gapDeg / 2;
      const midAngle = (startAngle + endAngle) / 2;
      cursor += span;
      return {
        ...seg,
        color: i === 0 ? accent : seg.color,
        pct: Math.round((seg.value / Math.max(1, total)) * 100),
        startAngle,
        endAngle,
        midAngle,
      };
    });
  }, [accent, dataset.segments, total]);

  const activeSeg = activeIdx !== null ? segmentsWithAngles[activeIdx] : null;

  const handleSelectIdx = useCallback(
    (idx: number | null) => {
      setActiveIdx((prev) => {
        if (prev !== idx && idx !== null && soundEnabled) {
          playSound("tick");
        }
        return idx;
      });
    },
    [soundEnabled]
  );

  const size = 212;
  const cx = size / 2;
  const cy = size / 2;
  const donutRadius = 74;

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
        {/* Top Bar: Dataset Switcher + Donut / Rings Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {ORBITAL_TABS.map((t) => {
              const active = t.id === datasetId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(t.id);
                    setActiveIdx(null);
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
                      layoutId={`orbital-tab-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {(
              [
                { id: "donut" as const, label: "Donut", icon: Disc3 },
                { id: "rings" as const, label: "Rings", icon: CircleDot },
              ] as const
            ).map((m) => {
              const active = mode === m.id;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`orbital-mode-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <Icon className="size-3" strokeWidth={1.9} />
                    <span>{m.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Content: Sculptural Radial Dial + Synchronized Breakdown List */}
        <div
          className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-[212px_minmax(0,1fr)]"
          onMouseLeave={() => handleSelectIdx(null)}
        >
          {/* Left: Interactive Radial SVG */}
          <div className="relative mx-auto flex size-[212px] items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="size-full overflow-visible"
              role="img"
              aria-label="Orbital Ring Breakdown Chart"
            >
              {mode === "donut" ? (
                <>
                  {/* Recessed Inner Track Ring */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={donutRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.055}
                    strokeWidth={14}
                  />

                  {/* Interactive Detachable Arc Segments */}
                  {segmentsWithAngles.map((seg, idx) => {
                    const isHovered = activeIdx === idx;
                    const isDimmed = activeIdx !== null && !isHovered;
                    const rad = ((seg.midAngle - 90) * Math.PI) / 180;
                    const pullX = isHovered ? Math.cos(rad) * 6.5 : 0;
                    const pullY = isHovered ? Math.sin(rad) * 6.5 : 0;

                    return (
                      <motion.path
                        key={`${datasetId}-arc-${seg.id}`}
                        d={describeArc(cx, cy, donutRadius, seg.startAngle, seg.endAngle)}
                        fill="none"
                        stroke={seg.color}
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: 1,
                          x: pullX,
                          y: pullY,
                          strokeWidth: isHovered ? 16.5 : 13.5,
                          opacity: isDimmed ? 0.28 : 1,
                        }}
                        transition={{
                          ...SPRING_ARC,
                          pathLength: { duration: 0.55, delay: idx * 0.06, ease: SILK_EASE },
                        }}
                        onMouseEnter={() => handleSelectIdx(idx)}
                        className="cursor-pointer"
                      />
                    );
                  })}

                  {/* Precision Inner Dial Indicator Dot */}
                  {activeSeg && (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={2.5}
                      fill={activeSeg.color}
                      animate={{
                        cx: polarToCartesian(cx, cy, donutRadius - 20, activeSeg.midAngle).x,
                        cy: polarToCartesian(cx, cy, donutRadius - 20, activeSeg.midAngle).y,
                      }}
                      transition={SPRING_ARC}
                    />
                  )}
                </>
              ) : (
                /* Concentric Orbital Progress Rings Mode — evenly spaced with zero overlap */
                segmentsWithAngles.map((seg, idx) => {
                  const r = 88 - idx * 18;
                  const circ = 2 * Math.PI * r;
                  const isHovered = activeIdx === idx;
                  const isDimmed = activeIdx !== null && !isHovered;
                  const fillFrac = Math.min(0.86, (seg.value / 55) * 0.84);
                  const dashOffset = circ * (1 - fillFrac);

                  return (
                    <g
                      key={`${datasetId}-ring-${seg.id}`}
                      onMouseEnter={() => handleSelectIdx(idx)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity={0.06}
                        strokeWidth={9.5}
                      />
                      <motion.circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isHovered ? 11.5 : 9.5}
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        transform={`rotate(-90 ${cx} ${cy})`}
                        initial={{ strokeDashoffset: circ }}
                        animate={{
                          strokeDashoffset: dashOffset,
                          opacity: isDimmed ? 0.24 : 1,
                        }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.06,
                          ease: SILK_EASE,
                        }}
                      />
                    </g>
                  );
                })
              )}
            </svg>

            {/* Center Core Rolling KPI Readout */}
            {mode === "donut" && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeSeg ? activeSeg.id : datasetId}
                    initial={{ opacity: 0, y: 3, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -3, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="flex flex-col items-center"
                  >
                    <span className="text-[21px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f5f5f8]">
                      {activeSeg ? activeSeg.valueLabel : dataset.totalLabel}
                    </span>
                    <span className="mt-1 text-[10.5px] font-medium text-black/45 dark:text-white/45">
                      {activeSeg ? `${activeSeg.pct}% share` : dataset.subtitle}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right: Clean Synchronized Breakdown Ledger with Sliding Plate & Sculpted Share Bars */}
          <div className="flex flex-col justify-between gap-2.5">
            <div className="space-y-1">
              {segmentsWithAngles.map((seg, idx) => {
                const isHovered = activeIdx === idx;
                const isDimmed = activeIdx !== null && !isHovered;

                return (
                  <button
                    key={seg.id}
                    type="button"
                    onMouseEnter={() => handleSelectIdx(idx)}
                    onClick={() => handleSelectIdx(isHovered ? null : idx)}
                    className={cn(
                      "relative flex w-full cursor-pointer flex-col rounded-[10px] px-3 py-2.5 text-left transition-opacity duration-150",
                      isDimmed && "opacity-40"
                    )}
                  >
                    {isHovered && (
                      <motion.span
                        layoutId={`orbital-row-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[10px] bg-black/[0.045] dark:bg-[#1e1e2a]"
                      />
                    )}

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          style={{ backgroundColor: seg.color }}
                          className="size-2 shrink-0 rounded-full"
                        />
                        <span className="truncate text-[12px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                          {seg.label}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 tabular-nums">
                        <span className="text-[12.5px] font-medium text-[#141416] dark:text-[#f5f5f8]">
                          {seg.valueLabel}
                        </span>
                        <span className="rounded-[4px] bg-emerald-500/[0.1] px-1.5 py-[1px] text-[9.5px] font-medium text-emerald-700 dark:bg-emerald-500/[0.15] dark:text-emerald-400">
                          {seg.deltaLabel}
                        </span>
                      </div>
                    </div>

                    {/* Clean Proportional Bar + Share % */}
                    <div className="relative z-10 mt-2 flex items-center gap-2.5">
                      <div className="h-[4px] flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#22222f]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${seg.pct}%` }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.05,
                            ease: SILK_EASE,
                          }}
                          style={{ backgroundColor: seg.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                      <span className="w-[30px] text-right text-[10.5px] font-medium tabular-nums text-black/45 dark:text-white/45">
                        {seg.pct}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subtle Summary Footer */}
            <div className="flex items-center justify-between rounded-[9px] bg-black/[0.03] px-3 py-2 text-[11px] dark:bg-[#191923]">
              <span className="text-black/45 dark:text-white/45">
                {activeSeg ? activeSeg.label : "Total"}
              </span>
              <span className="font-medium tabular-nums text-[#141416] dark:text-[#f2f2f5]">
                {activeSeg
                  ? `${activeSeg.valueLabel} · ${activeSeg.pct}%`
                  : `${dataset.totalLabel} · ${dataset.segments.length} segments`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
