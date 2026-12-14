"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Globe2, Share2 } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SILK_EASE, SPRING_SNAPPY } from "./constants";
import { ShimmerBar } from "./rolling-number";
import type { AttributionRow, AttributionTab } from "./types";

interface AttributionPanelProps {
  tab: AttributionTab;
  rows: AttributionRow[];
  isSyncing: boolean;
  accentColor: string;
  soundEnabled: boolean;
  interactive: boolean;
  onTabChange: (tab: AttributionTab) => void;
}

export function AttributionPanel({
  tab,
  rows,
  isSyncing,
  accentColor,
  soundEnabled,
  interactive,
  onTabChange,
}: AttributionPanelProps) {
  const uid = useId();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const focusedId = hoveredId ?? pinnedId;

  return (
    <div className="flex h-[152px] flex-col justify-between overflow-hidden rounded-[12px] bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:bg-[#16161d] dark:shadow-none">
      {/* Header + Segmented Switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {tab === "channels" ? (
            <Share2 className="size-3 text-muted-foreground" strokeWidth={1.8} />
          ) : (
            <Globe2 className="size-3 text-muted-foreground" strokeWidth={1.8} />
          )}
          <h4 className="text-[11.5px] font-medium tracking-[-0.012em] text-foreground">
            {tab === "channels" ? "Acquisition Channels" : "Edge Region Mix"}
          </h4>
          <span className="hidden rounded-[5px] bg-[#f1f2f6] px-1.5 py-[0.5px] text-[9px] font-medium text-muted-foreground tabular-nums @min-[640px]:inline dark:bg-white/[0.06]">
            100% share
          </span>
        </div>

        <LayoutGroup id={`${uid}-attr-tabs`}>
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-[#f1f2f5] p-[2px] dark:bg-[#101015]">
            {(
              [
                { id: "channels" as const, label: "Channels" },
                { id: "regions" as const, label: "Regions" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (interactive) {
                      setPinnedId(null);
                      onTabChange(item.id);
                    }
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5.5px] px-2 py-[2px] text-[9.5px] font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-attr-pill`}
                      transition={SPRING_SNAPPY}
                      className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#24242f] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* 4 Precision Notched Progress Rows */}
      <AnimatePresence mode="wait" initial={false}>
        {isSyncing ? (
          <motion.div
            key="attr-skel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="space-y-2 py-0.5"
          >
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2.5">
                <ShimmerBar className="h-[10px] w-[108px] shrink-0" delay={i * 0.05} />
                <ShimmerBar className="h-[7px] flex-1 rounded-[4px]" delay={i * 0.05 + 0.06} />
                <ShimmerBar className="h-[10px] w-[54px] shrink-0" delay={i * 0.05 + 0.1} />
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={`attr-${tab}`}
            initial={{ opacity: 0, filter: "blur(2px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(2px)" }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            onMouseLeave={() => setHoveredId(null)}
            className="space-y-1"
          >
            {rows.map((row, idx) => {
              const isSelected = pinnedId === row.id;
              const dimmed = focusedId !== null && focusedId !== row.id;
              const barColor =
                idx === 0
                  ? accentColor
                  : `color-mix(in srgb, ${accentColor} ${Math.max(36, 82 - idx * 18)}%, #64748b)`;

              return (
                <button
                  key={row.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(row.id)}
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setPinnedId((cur) => (cur === row.id ? null : row.id));
                  }}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-[126px_1fr_104px] items-center gap-2.5 rounded-[7px] px-1.5 py-[3.5px] text-left transition-all duration-150",
                    isSelected
                      ? "bg-[#f3f5f9] dark:bg-[#20202b]"
                      : "hover:bg-[#f6f7fa] dark:hover:bg-[#1c1c25]",
                    dimmed ? "opacity-45" : "opacity-100"
                  )}
                >
                  {/* Channel/Region Dot + Label */}
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      style={{ backgroundColor: barColor }}
                      className="size-1.5 shrink-0 rounded-full"
                    />
                    <span className="truncate text-[10.5px] font-medium text-foreground/90">
                      {row.label}
                    </span>
                  </span>

                  {/* High-Craft Recessed Notched Progress Track */}
                  <div className="relative h-[7px] overflow-hidden rounded-[4px] bg-[#eceef2] dark:bg-[#101015]">
                    {/* Quarter scale hairline ticks */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-black/[0.06] dark:bg-white/[0.05]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.06] dark:bg-white/[0.05]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-black/[0.06] dark:bg-white/[0.05]"
                    />

                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.sharePct}%` }}
                      transition={{
                        duration: 0.52,
                        delay: idx * 0.045,
                        ease: SILK_EASE,
                      }}
                      style={{
                        background: `linear-gradient(90deg, color-mix(in srgb, ${barColor} 72%, white), ${barColor})`,
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.34)",
                      }}
                      className="relative h-full rounded-[4px]"
                    >
                      {/* Razor-crisp leading luminous cap */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 right-0 w-[2px] rounded-r-[4px] bg-white/45"
                      />
                    </motion.div>
                  </div>

                  {/* Share % Pill + Volume + Delta */}
                  <div className="flex items-center justify-end gap-1.5 text-[10px] tabular-nums">
                    <span className="rounded-[4px] bg-black/[0.045] px-1 py-[0.5px] text-[9px] font-medium text-muted-foreground dark:bg-white/[0.06]">
                      {row.sharePct}%
                    </span>
                    <span className="w-[34px] text-right font-medium text-foreground">
                      {row.volume}
                    </span>
                    <span
                      className={cn(
                        "w-[28px] text-right text-[9px] font-medium",
                        row.positive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {row.delta}
                    </span>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
