"use client";

import React, { useCallback, useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { DAYS, HEATMAP_DATASETS, HEATMAP_TABS, WEEKS } from "./constants";
import type {
  HeatmapCell,
  HeatmapDatasetId,
  MagneticHeatmapChartProps,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_CELL = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.7 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const LEVEL_OPACITY: Record<0 | 1 | 2 | 3 | 4, number> = {
  0: 0,
  1: 0.22,
  2: 0.44,
  3: 0.7,
  4: 1,
};

function computeLevel(value: number, maxVal: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0) return 0;
  const ratio = value / Math.max(1, maxVal);
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.76) return 3;
  return 4;
}

export default function MagneticHeatmapChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: MagneticHeatmapChartProps) {
  const uid = useId();
  const [datasetId, setDatasetId] = useState<HeatmapDatasetId>("deployments");
  const [hovered, setHovered] = useState<{ row: number; col: number } | null>(null);
  const [filterLevel, setFilterLevel] = useState<0 | 1 | 2 | 3 | 4 | null>(null);

  const dataset = useMemo(() => HEATMAP_DATASETS[datasetId], [datasetId]);

  const { cells, maxVal } = useMemo(() => {
    const flat = dataset.matrix.flat();
    const max = Math.max(...flat, 1);
    const list: HeatmapCell[] = [];
    for (let r = 0; r < DAYS.length; r++) {
      for (let c = 0; c < WEEKS.length; c++) {
        const value = dataset.matrix[r]?.[c] ?? 0;
        list.push({
          row: r,
          col: c,
          day: DAYS[r],
          week: WEEKS[c],
          value,
          level: computeLevel(value, max),
        });
      }
    }
    return { cells: list, maxVal: max };
  }, [dataset]);

  const activeCell = useMemo(() => {
    if (!hovered) return null;
    return cells.find((c) => c.row === hovered.row && c.col === hovered.col) ?? null;
  }, [cells, hovered]);

  const handleCellEnter = useCallback(
    (row: number, col: number) => {
      setHovered((prev) => {
        if (prev?.row === row && prev?.col === col) return prev;
        if (soundEnabled) playSound("tick");
        return { row, col };
      });
    },
    [soundEnabled]
  );

  const handleToggleLevel = useCallback(
    (lvl: 0 | 1 | 2 | 3 | 4) => {
      setFilterLevel((prev) => (prev === lvl ? null : lvl));
      if (soundEnabled) playSound("tick");
    },
    [soundEnabled]
  );

  const headline = activeCell
    ? `${activeCell.value} ${dataset.unitLabel}`
    : dataset.totalLabel;

  const subline = activeCell
    ? `${activeCell.day} · ${activeCell.week} · ${Math.round((activeCell.value / maxVal) * 100)}% of peak`
    : filterLevel !== null
      ? `Filtering intensity level ${filterLevel}/4 · click again to clear`
      : `Peak ${dataset.peakLabel}`;

  return (
    <div
      className={cn(
        "relative w-full max-w-[660px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
        {/* Top Bar: Dataset Tabs + Live Peak Chip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {HEATMAP_TABS.map((t) => {
              const active = t.id === datasetId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(t.id);
                    setHovered(null);
                    setFilterLevel(null);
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
                      layoutId={`heat-tab-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <span className="rounded-[6px] bg-emerald-500/[0.11] px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
            {dataset.deltaLabel}
          </span>
        </div>

        {/* Live Rolling KPI Readout */}
        <div className="mt-4">
          <motion.div
            key={headline}
            initial={{ opacity: 0.45, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: SILK_EASE }}
            className="text-[26px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f6f6f9]"
          >
            {headline}
          </motion.div>
          <p className="mt-1.5 text-[11.5px] text-black/45 dark:text-white/45">
            {subline}
          </p>
        </div>

        {/* Magnetic 7x12 Matrix Grid with Crosshair Axis Highlighting */}
        <div
          className="mt-4"
          onMouseLeave={() => setHovered(null)}
        >
          {/* Top Week Axis Labels */}
          <div className="mb-1.5 grid grid-cols-[32px_repeat(12,minmax(0,1fr))] items-center gap-1.5">
            <span />
            {WEEKS.map((w, cIdx) => {
              const isColActive = hovered?.col === cIdx;
              return (
                <span
                  key={w}
                  className={cn(
                    "text-center text-[9.5px] font-medium tabular-nums transition-opacity duration-150",
                    isColActive
                      ? "text-[#141416] opacity-100 dark:text-[#f4f4f7]"
                      : hovered
                        ? "opacity-25"
                        : "opacity-40"
                  )}
                >
                  {w}
                </span>
              );
            })}
          </div>

          {/* 7 Day Rows */}
          <div className="space-y-1.5">
            {DAYS.map((day, rIdx) => {
              const isRowActive = hovered?.row === rIdx;
              return (
                <div
                  key={day}
                  className="grid grid-cols-[32px_repeat(12,minmax(0,1fr))] items-center gap-1.5"
                >
                  <span
                    className={cn(
                      "text-[10px] font-medium transition-opacity duration-150",
                      isRowActive
                        ? "text-[#141416] opacity-100 dark:text-[#f4f4f7]"
                        : hovered
                          ? "opacity-25"
                          : "opacity-40"
                    )}
                  >
                    {day}
                  </span>

                  {WEEKS.map((_, cIdx) => {
                    const cell = cells[rIdx * WEEKS.length + cIdx];
                    const isExact =
                      hovered?.row === rIdx && hovered?.col === cIdx;
                    const dist = hovered
                      ? Math.max(
                          Math.abs(hovered.row - rIdx),
                          Math.abs(hovered.col - cIdx)
                        )
                      : null;
                    const isCrosshair =
                      hovered !== null &&
                      !isExact &&
                      (hovered.row === rIdx || hovered.col === cIdx);
                    const isFilteredOut =
                      filterLevel !== null && cell.level !== filterLevel;

                    const cellScale = isExact
                      ? 1.18
                      : dist === 1
                        ? 1.05
                        : 1;

                    const cellOpacity = isFilteredOut
                      ? 0.14
                      : hovered === null
                        ? 1
                        : isExact
                          ? 1
                          : isCrosshair
                            ? 0.82
                            : 0.32;

                    const fillAlpha = LEVEL_OPACITY[cell.level];

                    return (
                      <motion.button
                        key={`${datasetId}-${rIdx}-${cIdx}`}
                        type="button"
                        aria-label={`${cell.day} ${cell.week}: ${cell.value} ${dataset.unitLabel}`}
                        onMouseEnter={() => handleCellEnter(rIdx, cIdx)}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{
                          scale: cellScale,
                          opacity: cellOpacity,
                        }}
                        transition={{
                          ...SPRING_CELL,
                          opacity: { duration: 0.16 },
                        }}
                        className={cn(
                          "relative h-[22px] w-full cursor-pointer overflow-hidden rounded-[5px] bg-black/[0.045] dark:bg-[#1d1d27]",
                          isExact && "z-10 ring-2 ring-[#141416]/25 dark:ring-white/30"
                        )}
                      >
                        {fillAlpha > 0 && (
                          <span
                            style={{
                              backgroundColor: accent,
                              opacity: fillAlpha,
                            }}
                            className="absolute inset-0 rounded-[5px]"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer: Interactive Intensity Filter Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] pt-3 text-[10.5px] dark:border-transparent">
          <span className="text-black/45 dark:text-white/45">
            Click a swatch to isolate intensity
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-black/40 dark:text-white/40">Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => {
              const selected = filterLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleToggleLevel(lvl)}
                  title={`Filter intensity ${lvl}`}
                  className={cn(
                    "relative size-3.5 cursor-pointer overflow-hidden rounded-[4px] bg-black/[0.055] transition-transform active:scale-90 dark:bg-[#22222f]",
                    selected && "scale-115 ring-2 ring-[#141416]/40 dark:ring-white/50"
                  )}
                >
                  {LEVEL_OPACITY[lvl] > 0 && (
                    <span
                      style={{
                        backgroundColor: accent,
                        opacity: LEVEL_OPACITY[lvl],
                      }}
                      className="absolute inset-0"
                    />
                  )}
                </button>
              );
            })}
            <span className="text-black/40 dark:text-white/40">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
