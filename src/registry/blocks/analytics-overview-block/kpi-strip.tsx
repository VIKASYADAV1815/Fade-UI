"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMetricValue, SILK_EASE } from "./constants";
import { RollingNumber, ShimmerBar } from "./rolling-number";
import type { MetricId, MetricSnapshot } from "./types";

interface KpiStripProps {
  metrics: MetricSnapshot[];
  activeMetricId: MetricId;
  auraStamp: number;
  isSyncing: boolean;
  accentColor: string;
  interactive: boolean;
  onSelectMetric: (id: MetricId) => void;
}

function buildSparklinePath(values: number[], width: number, height: number): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.001, max - min);
  const padY = 2.5;
  const usableH = height - padY * 2;
  const stepX = width / (values.length - 1);

  const pts = values.map((v, i) => ({
    x: i * stepX,
    y: padY + usableH - ((v - min) / span) * usableH,
  }));

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Computes a calibrated SLA/Target progress ratio for operational metric cards */
function getOperationalProgress(metric: MetricSnapshot): {
  pct: number;
  targetPct: number;
  leftLabel: string;
  rightLabel: string;
} {
  if (metric.id === "latency") {
    // Lower latency is better: 100% health at <=20ms, SLA ceiling at 60ms
    const health = Math.max(22, Math.min(96, Math.round(115 - metric.value * 1.15)));
    return {
      pct: health,
      targetPct: 78,
      leftLabel: "SLA budget",
      rightLabel: "< 50ms",
    };
  }
  // Conversion goal: 8.5% benchmark
  const pct = Math.max(18, Math.min(96, Math.round((metric.value / 8.5) * 100)));
  return {
    pct,
    targetPct: 82,
    leftLabel: "Goal 8.5%",
    rightLabel: `${pct}%`,
  };
}

export function KpiStrip({
  metrics,
  activeMetricId,
  auraStamp,
  isSyncing,
  accentColor,
  interactive,
  onSelectMetric,
}: KpiStripProps) {
  return (
    <div className="grid shrink-0 grid-cols-2 gap-2 @min-[740px]:grid-cols-4">
      {metrics.map((metric, idx) => {
        const isActive = metric.id === activeMetricId;
        const isGood = metric.invertDelta ? metric.deltaPct < 0 : metric.deltaPct >= 0;
        const isDoubleBoxed = idx < 2; // Archetype A: Double-Bezel Hero Metric Cards (Revenue & Workspaces)

        // Previous period estimate for the outer bezel comparison strip
        const prevEstimate = metric.value / (1 + metric.deltaPct / 100);
        const sparkPath = buildSparklinePath(metric.sparkline, 58, 20);
        const strokeCol = isActive ? accentColor : isGood ? "#10b981" : "#f59e0b";

        if (isDoubleBoxed) {
          return (
            <button
              key={metric.id}
              type="button"
              onClick={() => {
                if (interactive) onSelectMetric(metric.id);
              }}
              className={cn(
                "group relative flex h-[96px] cursor-pointer flex-col overflow-hidden rounded-[13px] p-[3px] text-left transition-colors duration-200",
                isActive
                  ? "bg-[#e5e8ef] dark:bg-[#191922]"
                  : "bg-[#e8eaef]/80 hover:bg-[#e3e6ed] dark:bg-[#14141a] dark:hover:bg-[#171720]"
              )}
            >
              {/* Floating Inner Pure-White Card Sheet (Zero Outer Cage Border!) */}
              <div
                className={cn(
                  "relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-[10px] px-2.5 py-2 transition-all duration-200",
                  isActive
                    ? "bg-white shadow-[0_2px_7px_-3px_rgba(15,23,42,0.1),0_1px_2px_rgba(15,23,42,0.05)] dark:bg-[#20202a] dark:shadow-none"
                    : "bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.04)] group-hover:bg-white dark:bg-[#191921] dark:shadow-none dark:group-hover:bg-[#1d1d26]"
                )}
              >
                {/* Transient 2.1s metallic selection aura inside inner sheet */}
                <AnimatePresence>
                  {isActive && auraStamp > 0 && (
                    <motion.span
                      key={`aura-${metric.id}-${auraStamp}`}
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.9, 0.45, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2.1, ease: SILK_EASE }}
                      style={{
                        background: `radial-gradient(125% 80% at 50% 0%, color-mix(in srgb, ${accentColor} 15%, transparent) 0%, transparent 72%)`,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[10px]"
                    />
                  )}
                </AnimatePresence>

                {/* Top row: Metric name + Delta pill */}
                <div className="relative z-10 flex items-center justify-between gap-1.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      style={{
                        backgroundColor: isActive ? accentColor : "transparent",
                      }}
                      className={cn(
                        "size-1.5 shrink-0 rounded-full transition-colors",
                        !isActive && "bg-black/[0.15] dark:bg-white/[0.18]"
                      )}
                    />
                    <span
                      className={cn(
                        "truncate text-[10.5px] font-medium tracking-[-0.012em] transition-colors",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      {metric.label}
                    </span>
                  </div>

                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-[1px] text-[9px] font-medium tabular-nums",
                      isGood
                        ? "bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/[0.13] dark:text-emerald-300"
                        : "bg-amber-500/[0.1] text-amber-700 dark:bg-amber-400/[0.13] dark:text-amber-300"
                    )}
                  >
                    {metric.deltaPct >= 0 ? (
                      <ArrowUpRight className="size-2.5" strokeWidth={2.2} />
                    ) : (
                      <ArrowDownRight className="size-2.5" strokeWidth={2.2} />
                    )}
                    <span>
                      {metric.deltaPct > 0 ? "+" : ""}
                      {metric.deltaPct.toFixed(1)}%
                    </span>
                  </span>
                </div>

                {/* Middle row: Rolling Value + Mini Sparkline */}
                <div className="relative z-10 flex items-end justify-between gap-2 pt-0.5">
                  <div className="relative min-w-0">
                    <div
                      className={cn(
                        "text-[18.5px] font-medium leading-[1.08] tracking-[-0.03em] text-foreground transition-all duration-200",
                        isSyncing
                          ? "pointer-events-none opacity-0 blur-[2px]"
                          : "opacity-100 blur-0"
                      )}
                    >
                      <RollingNumber
                        value={metric.value}
                        prefix={metric.prefix}
                        suffix={metric.suffix}
                        decimals={metric.decimals}
                        paused={isSyncing}
                      />
                    </div>
                    <AnimatePresence>
                      {isSyncing && (
                        <motion.div
                          key="skel-num"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="absolute inset-0 flex items-center"
                        >
                          <ShimmerBar className="h-[18px] w-[78px]" delay={idx * 0.06} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="shrink-0">
                    {isSyncing ? (
                      <ShimmerBar className="h-[18px] w-[54px]" delay={idx * 0.05 + 0.08} />
                    ) : (
                      <svg
                        viewBox="0 0 58 20"
                        className="h-[20px] w-[56px] overflow-visible"
                        aria-hidden="true"
                      >
                        <motion.path
                          key={`${metric.id}-${metric.value}`}
                          d={sparkPath}
                          fill="none"
                          stroke={strokeCol}
                          strokeOpacity={isActive ? 0.95 : 0.65}
                          strokeWidth={isActive ? 1.7 : 1.35}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0.15, opacity: 0.35 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.5, ease: SILK_EASE }}
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {/* Recessed Outer Bezel Footer Well (Signature Double-Boxed Detail!) */}
              <div className="flex shrink-0 items-center justify-between px-2 pt-[4px] pb-[2px] text-[9px] text-muted-foreground/80 tabular-nums">
                <span className="truncate">{metric.caption}</span>
                <span className="shrink-0 font-medium text-foreground/65">
                  Prev{" "}
                  {formatMetricValue(
                    prevEstimate,
                    metric.prefix,
                    metric.suffix,
                    metric.decimals
                  )}
                </span>
              </div>
            </button>
          );
        }

        // Archetype B: Borderless Flush Operational Cards with Precision Segmented SLA/Goal Gauge
        const progress = getOperationalProgress(metric);

        return (
          <button
            key={metric.id}
            type="button"
            onClick={() => {
              if (interactive) onSelectMetric(metric.id);
            }}
            className={cn(
              "group relative flex h-[96px] cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] px-3 py-2.5 text-left transition-colors duration-200",
              isActive
                ? "bg-white shadow-[0_2px_9px_-4px_rgba(15,23,42,0.1)] dark:bg-[#1f1f29] dark:shadow-none"
                : "bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:bg-white dark:bg-[#16161d] dark:shadow-none dark:hover:bg-[#1b1b24]"
            )}
          >
            {/* Transient 2.1s metallic selection aura */}
            <AnimatePresence>
              {isActive && auraStamp > 0 && (
                <motion.span
                  key={`aura-${metric.id}-${auraStamp}`}
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.85, 0.45, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.1, ease: SILK_EASE }}
                  style={{
                    background: `radial-gradient(125% 80% at 50% 0%, color-mix(in srgb, ${accentColor} 14%, transparent) 0%, transparent 72%)`,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-[12px]"
                />
              )}
            </AnimatePresence>

            {/* Top row */}
            <div className="relative z-10 flex items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  style={{
                    backgroundColor: isActive ? accentColor : "transparent",
                  }}
                  className={cn(
                    "size-1.5 shrink-0 rounded-full transition-colors",
                    !isActive && "bg-black/[0.15] dark:bg-white/[0.18]"
                  )}
                />
                <span
                  className={cn(
                    "truncate text-[10.5px] font-medium tracking-[-0.012em] transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {metric.label}
                </span>
              </div>

              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-[1px] text-[9px] font-medium tabular-nums",
                  isGood
                    ? "bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/[0.13] dark:text-emerald-300"
                    : "bg-amber-500/[0.1] text-amber-700 dark:bg-amber-400/[0.13] dark:text-amber-300"
                )}
              >
                {metric.deltaPct >= 0 ? (
                  <ArrowUpRight className="size-2.5" strokeWidth={2.2} />
                ) : (
                  <ArrowDownRight className="size-2.5" strokeWidth={2.2} />
                )}
                <span>
                  {metric.deltaPct > 0 ? "+" : ""}
                  {metric.deltaPct.toFixed(1)}%
                </span>
              </span>
            </div>

            {/* Middle Value Row */}
            <div className="relative z-10 flex items-baseline justify-between gap-2">
              <div className="relative min-w-0">
                <div
                  className={cn(
                    "text-[18.5px] font-medium leading-[1.08] tracking-[-0.03em] text-foreground transition-all duration-200",
                    isSyncing
                      ? "pointer-events-none opacity-0 blur-[2px]"
                      : "opacity-100 blur-0"
                  )}
                >
                  <RollingNumber
                    value={metric.value}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                    decimals={metric.decimals}
                    paused={isSyncing}
                  />
                </div>
                <AnimatePresence>
                  {isSyncing && (
                    <motion.div
                      key="skel-op"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="absolute inset-0 flex items-center"
                    >
                      <ShimmerBar className="h-[18px] w-[62px]" delay={idx * 0.06} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="truncate text-[9px] text-muted-foreground/75 tabular-nums">
                {progress.leftLabel} ·{" "}
                <strong className="font-medium text-foreground/80">
                  {progress.rightLabel}
                </strong>
              </span>
            </div>

            {/* Calibrated Precision Progress Track with Subtle Notches + Target Tick */}
            <div className="relative z-10 pt-0.5">
              {isSyncing ? (
                <ShimmerBar className="h-[6px] w-full rounded-full" delay={idx * 0.05 + 0.1} />
              ) : (
                <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-[#eceef2] dark:bg-[#111116]">
                  {/* Subtle quarter notch marks */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-black/[0.06] dark:bg-white/[0.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.06] dark:bg-white/[0.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-black/[0.06] dark:bg-white/[0.06]"
                  />

                  {/* Animated Gradient Fill */}
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress.pct}%` }}
                    transition={{ duration: 0.52, ease: SILK_EASE }}
                    style={{
                      background: isActive
                        ? `linear-gradient(90deg, color-mix(in srgb, ${accentColor} 78%, white), ${accentColor})`
                        : "linear-gradient(90deg, #34d399, #10b981)",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
                    }}
                    className="relative h-full rounded-full"
                  />

                  {/* Crisp Target Benchmark Tick */}
                  <span
                    aria-hidden="true"
                    style={{ left: `${progress.targetPct}%` }}
                    className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-foreground/45 dark:bg-white/45"
                  />
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
