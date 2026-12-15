"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface ConversionLiftCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type RangeKey = "30d" | "90d";

interface PointSpec {
  label: string;
  value: string;
  x: number;
  y: number;
}

const SERIES: Record<
  RangeKey,
  {
    headline: string;
    delta: string;
    linePath: string;
    areaPath: string;
    points: PointSpec[];
  }
> = {
  "30d": {
    headline: "$84,290",
    delta: "+28.4%",
    linePath: "M 6 66 C 48 64, 72 52, 112 48 C 152 44, 184 30, 224 24 C 258 19, 286 14, 308 10",
    areaPath:
      "M 6 66 C 48 64, 72 52, 112 48 C 152 44, 184 30, 224 24 C 258 19, 286 14, 308 10 L 308 78 L 6 78 Z",
    points: [
      { label: "Nov 02", value: "$62.1k", x: 6, y: 66 },
      { label: "Nov 10", value: "$70.4k", x: 112, y: 48 },
      { label: "Nov 18", value: "$79.8k", x: 224, y: 24 },
      { label: "Nov 26", value: "$84.3k", x: 308, y: 10 },
    ],
  },
  "90d": {
    headline: "$112,640",
    delta: "+46.8%",
    linePath: "M 6 70 C 48 66, 78 58, 112 52 C 152 45, 182 36, 224 20 C 260 12, 286 9, 308 6",
    areaPath:
      "M 6 70 C 48 66, 78 58, 112 52 C 152 45, 182 36, 224 20 C 260 12, 286 9, 308 6 L 308 78 L 6 78 Z",
    points: [
      { label: "Sep 15", value: "$74.2k", x: 6, y: 70 },
      { label: "Oct 12", value: "$88.6k", x: 112, y: 52 },
      { label: "Nov 08", value: "$103.4k", x: 224, y: 20 },
      { label: "Dec 01", value: "$112.6k", x: 308, y: 6 },
    ],
  },
};

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function ConversionLiftCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: ConversionLiftCardProps) {
  const uid = useId().replace(/:/g, "");
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [range, setRange] = useState<RangeKey>("30d");
  const [activePt, setActivePt] = useState(2);

  const data = SERIES[range];
  const focused = data.points[activePt] ?? data.points[2];

  const switchRange = (next: RangeKey) => {
    if (!interactive || next === range) return;
    setRange(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* WIDE ARCHITECTURAL KPI + CUBIC SPARKLINE VIGNETTE */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[352px] rounded-[16px] bg-white p-4 font-sans shadow-[0_12px_30px_-14px_rgba(15,23,42,0.13),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] select-none dark:bg-[#141416] dark:shadow-none dark:ring-0",
        className
      )}
    >
      {/* TOP KPI HEADER */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10.5px] font-medium text-muted-foreground">
            Net Recurring Revenue
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="relative inline-flex overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={data.headline}
                  initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  className="text-[22px] font-medium leading-none tracking-[-0.032em] text-foreground tabular-nums"
                >
                  {data.headline}
                </motion.span>
              </AnimatePresence>
            </span>

            <span className="relative inline-flex overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={data.delta}
                  initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                  transition={{ duration: 0.24, ease: SILK_EASE }}
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0.09) 100%)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55)",
                  }}
                  className="rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400"
                >
                  {data.delta}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>
        </div>

        {/* 30D / 90D GLIDING SWITCH */}
        <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-[#f4f4f6] p-0.5 dark:bg-[#101014]">
          {(["30d", "90d"] as RangeKey[]).map((key) => {
            const active = range === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchRange(key)}
                className={cn(
                  "relative rounded-[5px] px-2 py-0.5 text-[10px] font-medium tabular-nums transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-range`}
                    transition={{ type: "spring", stiffness: 360, damping: 32, mass: 0.8 }}
                    className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#23232c] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{key}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* INTERACTIVE CUBIC BEZIER AREA SPARKLINE */}
      <div className="relative mt-4 h-[84px] w-full">
        <svg
          viewBox="0 0 316 80"
          className="h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.path
            d={data.areaPath}
            fill={`url(#${uid}-fill)`}
            transition={{ duration: 0.35, ease: SILK_EASE }}
          />
          <motion.path
            d={data.linePath}
            stroke={primaryColor}
            strokeWidth={1.85}
            strokeLinecap="round"
            transition={{ duration: 0.35, ease: SILK_EASE }}
          />

          {/* Vertical subtle crosshair hairline */}
          <line
            x1={focused.x}
            y1={focused.y}
            x2={focused.x}
            y2={78}
            stroke={primaryColor}
            strokeOpacity={0.28}
            strokeWidth={1}
            strokeDasharray="2 2.5"
          />

          {/* Interactive hit points */}
          {data.points.map((pt, idx) => {
            const isSelected = idx === activePt;
            return (
              <g
                key={pt.label}
                onMouseEnter={() => {
                  if (!interactive || idx === activePt) return;
                  setActivePt(idx);
                  if (soundEnabled) playSound("tick");
                }}
                onClick={() => {
                  if (!interactive || idx === activePt) return;
                  setActivePt(idx);
                  if (soundEnabled) playSound("tick");
                }}
                className={interactive ? "cursor-pointer" : undefined}
              >
                <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                {isSelected && (
                  <>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={5}
                      className="fill-white dark:fill-[#141416]"
                      stroke={primaryColor}
                      strokeWidth={1.75}
                    />
                    <circle cx={pt.x} cy={pt.y} r={2} fill={primaryColor} />
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* FOOTER WITH OFFICIAL STRIPE MARK + HOVERED POINT READOUT */}
      <div className="mt-2 flex items-center justify-between border-t border-black/[0.05] pt-2.5 text-[10.5px] text-muted-foreground dark:border-white/[0.05]">
        <div className="flex items-center gap-1.5">
          <span className="grid size-5 place-items-center rounded-[5px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
            <svg viewBox="0 0 24 24" className="size-3 fill-[#635BFF]" aria-hidden="true">
              <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
            </svg>
          </span>
          <span className="text-shimmer font-medium" style={{ animationDuration: "2.6s" }}>
            Stripe Sync
          </span>
        </div>

        <span className="relative inline-flex overflow-hidden tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${range}-${focused.label}`}
              initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
            >
              {focused.label} ·{" "}
              <span className="font-medium text-foreground">{focused.value}</span>
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
    </div>
  );
}
