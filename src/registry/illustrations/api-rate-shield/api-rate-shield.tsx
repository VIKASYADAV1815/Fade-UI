"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface ApiRateShieldProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type TrafficMode = "normal" | "burst" | "limit";

const MODES: Record<
  TrafficMode,
  {
    label: string;
    rps: string;
    status: string;
    remaining: string;
    bars: number[];
    throttled: boolean;
  }
> = {
  normal: {
    label: "Normal",
    rps: "42 req/s",
    status: "Allowed",
    remaining: "58 left",
    bars: [22, 30, 26, 38, 34, 42, 36, 40, 28, 35, 44, 38, 32, 41, 36, 30, 34, 29],
    throttled: false,
  },
  burst: {
    label: "Burst",
    rps: "94 req/s",
    status: "Near cap",
    remaining: "6 left",
    bars: [38, 48, 56, 62, 74, 82, 78, 86, 92, 88, 76, 84, 90, 82, 74, 68, 72, 64],
    throttled: false,
  },
  limit: {
    label: "Limit",
    rps: "128 req/s",
    status: "429 Guard",
    remaining: "Retry 2s",
    bars: [46, 64, 78, 92, 100, 100, 96, 100, 100, 94, 88, 100, 100, 92, 82, 76, 68, 60],
    throttled: true,
  },
};

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function ApiRateShield({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: ApiRateShieldProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [mode, setMode] = useState<TrafficMode>("burst");

  const current = MODES[mode];

  const selectMode = (next: TrafficMode) => {
    if (!interactive || next === mode) return;
    setMode(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* ANCHORED OUTER DOUBLE-BEZEL TRAY — CALM INTERACTIVE HISTOGRAM */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[356px] rounded-[17px] bg-[#f4f4f6] p-[4px] font-sans ring-1 ring-black/[0.05] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      <div className="rounded-[13px] bg-white p-4 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.11),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* TOP HEADER WITH GRAYISH SHIELD BOX */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
              <ShieldCheck
                className="size-3.5"
                style={{ color: current.throttled ? "#e11d48" : primaryColor }}
                strokeWidth={1.85}
              />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[12px] font-medium tracking-[-0.014em] text-foreground">
                /api/v2/generate
              </div>
              <div className="text-[10px] text-muted-foreground tabular-nums">
                {current.rps} · 100/s cap
              </div>
            </div>
          </div>

          <span
            style={{
              background: current.throttled
                ? "linear-gradient(180deg, rgba(225,29,72,0.18) 0%, rgba(225,29,72,0.08) 100%)"
                : `linear-gradient(180deg, ${primaryColor}20 0%, ${primaryColor}0c 100%)`,
              color: current.throttled ? "#e11d48" : primaryColor,
            }}
            className="shrink-0 rounded-[6px] px-2 py-0.5 text-[10px] font-medium tabular-nums"
          >
            {current.status}
          </span>
        </div>

        {/* 18-BAR REQUEST HISTOGRAM WITH DASHED CAP HAIRLINE */}
        <div className="relative mt-4 flex h-[68px] items-end justify-between gap-[4px] pt-2">
          {/* Threshold dashed line */}
          <div className="pointer-events-none absolute right-0 left-0 top-[14px] border-t border-dashed border-black/[0.1] dark:border-white/[0.1]" />

          {current.bars.map((val, idx) => {
            const overCap = val >= 95;
            return (
              <motion.span
                key={idx}
                animate={{ height: `${val}%` }}
                transition={{ duration: 0.36, delay: idx * 0.012, ease: SILK_EASE }}
                style={{
                  backgroundColor: overCap ? "#e11d48" : primaryColor,
                  opacity: overCap ? 0.9 : 0.28 + (val / 100) * 0.58,
                }}
                className="w-full rounded-t-[3px] rounded-b-[1.5px]"
              />
            );
          })}
        </div>
      </div>

      {/* RECESSED BOTTOM MODE SWITCHER + QUOTA READOUT */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5">
        <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
          {(["normal", "burst", "limit"] as TrafficMode[]).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => selectMode(m)}
                className={cn(
                  "relative rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-rate-thumb`}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:bg-[#23232c] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{MODES[m].label}</span>
              </button>
            );
          })}
        </div>

        <span className="pr-1 text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {current.remaining}
        </span>
      </div>
    </div>
  );
}
