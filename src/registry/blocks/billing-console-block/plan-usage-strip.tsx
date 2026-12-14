"use client";

import React, { useId } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Check, CreditCard, Minus, Plus, Repeat } from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { cn } from "@/lib/utils";
import {
  computeMonthlyTotal,
  computeUsageMeters,
  PLANS,
  SILK_EASE,
  SPRING_SNAPPY,
} from "./constants";
import { RollingCounter, ShimmerBar } from "./rolling-counter";
import type { BillingCycle, PlanId } from "./types";

interface PlanUsageStripProps {
  planId: PlanId;
  cycle: BillingCycle;
  seats: number;
  auraStamp: number;
  isRecalculating: boolean;
  accentColor: string;
  interactive: boolean;
  onTogglePlan: () => void;
  onChangeCycle: (cycle: BillingCycle) => void;
  onChangeSeats: (delta: number) => void;
}

const SEGMENT_COUNT = 34;

/**
 * Precision Segmented Telemetry Meter — 34 discrete hardware-grade micro-bars
 * with optical leading-edge concentration, subtle peak cap, and wave shimmer on sync.
 */
function SegmentedQuotaBar({
  pct,
  color,
  isWarning,
  isRecalculating,
  delayOffset,
}: {
  pct: number;
  color: string;
  isWarning: boolean;
  isRecalculating: boolean;
  delayOffset: number;
}) {
  const filledCount = Math.max(
    1,
    Math.min(SEGMENT_COUNT, Math.round((pct / 100) * SEGMENT_COUNT))
  );
  const activeColor = isWarning ? "#d97706" : color;

  return (
    <div className="relative h-[13px] w-full overflow-hidden rounded-[5px] bg-[#eceef3] p-[2px] dark:bg-[#101016]">
      {isRecalculating ? (
        <ShimmerBar className="h-full w-full rounded-[3.5px]" delay={delayOffset} />
      ) : (
        <div className="grid h-full w-full grid-cols-[repeat(34,minmax(0,1fr))] gap-[1.5px]">
          {Array.from({ length: SEGMENT_COUNT }).map((_, i) => {
            const active = i < filledCount;
            const isFrontier = i === filledCount - 1;
            const ratio = filledCount > 1 ? i / (filledCount - 1) : 1;
            // Deeper optical concentration toward the active leading edge
            const opacity = active ? 0.42 + ratio * 0.58 : 1;

            return (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  opacity: active ? opacity : 1,
                  scaleY: active ? 1 : 0.72,
                }}
                transition={{
                  duration: 0.24,
                  delay: active ? i * 0.006 : 0,
                  ease: SILK_EASE,
                }}
                style={
                  active
                    ? {
                        backgroundColor: isFrontier
                          ? `color-mix(in srgb, ${activeColor} 88%, #0a1026)`
                          : activeColor,
                        boxShadow: isFrontier
                          ? `0 0 6px color-mix(in srgb, ${activeColor} 55%, transparent)`
                          : undefined,
                      }
                    : undefined
                }
                className={cn(
                  "h-full w-full origin-bottom rounded-[1.5px]",
                  !active && "bg-black/[0.055] dark:bg-white/[0.055]"
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PlanUsageStrip({
  planId,
  cycle,
  seats,
  auraStamp,
  isRecalculating,
  accentColor,
  interactive,
  onTogglePlan,
  onChangeCycle,
  onChangeSeats,
}: PlanUsageStripProps) {
  const uid = useId();
  const plan = PLANS[planId];
  const total = computeMonthlyTotal(planId, cycle, seats);
  const monthlyFull = plan.monthlySeatPrice * seats;
  const annualSavings = Math.max(0, monthlyFull - total);
  const perSeat =
    cycle === "annual" ? plan.annualSeatPrice : plan.monthlySeatPrice;
  const meters = computeUsageMeters(planId, seats);

  const meterHints = [
    planId === "studio" ? "5.18M remaining" : "760k remaining",
    planId === "studio" ? "1.36 TB remaining" : "158 GB remaining",
    seats >= Math.max(plan.includedSeats, seats) ? "At seat cap" : "Headroom ready",
  ];

  return (
    <div className="grid shrink-0 grid-cols-1 gap-2 @min-[740px]:grid-cols-12">
      {/* ARCHETYPE A (5 cols): Signature Double-Bezel Active Plan Card with Deep-Edge Bloom Aura */}
      <div className="flex h-[176px] flex-col overflow-hidden rounded-[13px] bg-[#e5e7ee]/90 p-[3px] @min-[740px]:col-span-5 dark:bg-[#14141a]">
        <div className="relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-[10px] bg-white px-3 py-2.5 shadow-[0_2px_7px_-3px_rgba(15,23,42,0.09),0_1px_2px_rgba(15,23,42,0.04)] dark:bg-[#1c1c25] dark:shadow-none">
          {/* Zero beam initially — blended lighter wash + bouncing dithered micro-pixels ONLY on toggle! */}
          <DitherTopAura
            stamp={auraStamp}
            accentColor={accentColor}
            roundedClassName="rounded-[10px]"
          />

          {/* Top Row: Plan Title + Authentic Gold Pro Badge + Cycle Switch */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <h4 className="truncate text-[12.5px] font-medium tracking-[-0.016em] text-foreground">
                {plan.name}
              </h4>
              <span className="badge-pro shrink-0 rounded-[5px] px-1.5 py-[1px] text-[9px] font-medium leading-[1.3]">
                {plan.badge}
              </span>
            </div>

            <LayoutGroup id={`${uid}-cycle`}>
              <div className="inline-flex shrink-0 items-center gap-0.5 rounded-[7px] bg-[#eceef3]/90 p-[2px] dark:bg-[#121218]">
                {(
                  [
                    { id: "monthly" as const, label: "Mo" },
                    { id: "annual" as const, label: "Yr -20%" },
                  ] as const
                ).map((c) => {
                  const active = cycle === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        if (interactive) onChangeCycle(c.id);
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[5px] px-1.5 py-[2px] text-[9px] font-medium transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-cycle-pill`}
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#262633] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Middle Row: Rolling Price + Savings Tag + Seat Stepper */}
          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <RollingCounter
                  value={total}
                  prefix="$"
                  className="text-[24px] font-medium leading-none tracking-[-0.034em] text-foreground"
                />
                <span className="text-[10.5px] text-muted-foreground">/mo</span>
                <AnimatePresence>
                  {annualSavings > 0 && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.18, ease: SILK_EASE }}
                      className="rounded-[4.5px] bg-emerald-500/[0.1] px-1.5 py-[1px] text-[8.5px] font-medium text-emerald-700 tabular-nums dark:bg-emerald-400/[0.14] dark:text-emerald-300"
                    >
                      Save ${annualSavings}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <p className="mt-1 text-[9.5px] text-muted-foreground/80 tabular-nums">
                ${perSeat}/seat · {cycle === "annual" ? "billed yearly" : "billed monthly"}
              </p>
            </div>

            {/* Tactile Seat Stepper */}
            <div className="inline-flex shrink-0 items-center gap-1 rounded-[8px] bg-[#f1f3f7] p-0.5 dark:bg-[#14141b]">
              <button
                type="button"
                disabled={seats <= 2}
                aria-label="Decrease seats"
                onClick={() => {
                  if (interactive) onChangeSeats(-1);
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-white hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-[#242430]"
              >
                <Minus className="size-3" strokeWidth={2.2} />
              </button>
              <span className="min-w-[50px] text-center text-[10.5px] font-medium text-foreground tabular-nums">
                {seats} seats
              </span>
              <button
                type="button"
                disabled={seats >= 25}
                aria-label="Increase seats"
                onClick={() => {
                  if (interactive) onChangeSeats(1);
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-white hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-[#242430]"
              >
                <Plus className="size-3" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Crisp Included Entitlements Micro-Strip (Eliminates Middle Blank Void!) */}
          <div className="relative z-10 flex items-center gap-2 border-t border-black/[0.045] pt-2 text-[9px] text-muted-foreground dark:border-white/[0.05]">
            {(planId === "studio"
              ? ["SSO & SAML", "38 Edge PoPs", "Priority MCP"]
              : ["Unlimited CLI", "38 Edge PoPs", "MCP Sync"]
            ).map((perk) => (
              <span key={perk} className="inline-flex items-center gap-1 truncate">
                <Check
                  className="size-2.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  strokeWidth={2.6}
                />
                <span className="truncate">{perk}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Outer Bezel Footer Well: Card-on-file + Instant Plan Switch */}
        <div className="flex shrink-0 items-center justify-between gap-2 px-2.5 pt-[5px] pb-[3px] text-[9.5px] tabular-nums">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <CreditCard className="size-3 shrink-0 opacity-70" strokeWidth={1.8} />
            <span className="truncate">Visa ···· 4242 · Renews Jan 14</span>
          </span>

          <button
            type="button"
            onClick={() => {
              if (interactive) onTogglePlan();
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[5px] bg-white/90 px-1.5 py-[1.5px] text-[9.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-white dark:bg-[#23232f] dark:shadow-none dark:hover:bg-[#2c2c3a]"
          >
            <Repeat className="size-2.5 opacity-70" strokeWidth={2} />
            <span>{planId === "pro" ? "Try Studio" : "Back to Pro"}</span>
          </button>
        </div>
      </div>

      {/* ARCHETYPE B (7 cols): Borderless Precision Segmented Quota Card */}
      <div className="flex h-[176px] flex-col justify-between overflow-hidden rounded-[12px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] @min-[740px]:col-span-7 dark:bg-[#16161d] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-[12px] font-medium tracking-[-0.014em] text-foreground">
              Cycle Quotas &amp; Utilization
            </h4>
            <p className="text-[9.5px] text-muted-foreground/80 tabular-nums">
              Resets in 14 days · $0.00 projected overage
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="hidden rounded-[5.5px] bg-emerald-500/[0.09] px-1.5 py-[1.5px] text-[9px] font-medium text-emerald-700 @min-[640px]:inline dark:bg-emerald-400/[0.12] dark:text-emerald-300">
              Healthy
            </span>
            <span className="rounded-[5.5px] bg-[#f3f4f7] px-2 py-[1.5px] text-[9.5px] font-medium text-foreground/80 tabular-nums dark:bg-[#22222d]">
              {plan.name}
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-2">
          {meters.map((meter, idx) => {
            const isNearLimit =
              meter.warnThreshold !== undefined && meter.pct >= meter.warnThreshold;
            const barColor =
              idx === 0 ? accentColor : idx === 1 ? "#10b981" : "#475569";

            return (
              <div key={meter.id}>
                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] tabular-nums">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-medium text-foreground/90">
                      {meter.label}
                    </span>
                    <span className="hidden text-[9px] text-muted-foreground/70 @min-[640px]:inline">
                      · {meterHints[idx]}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-muted-foreground">
                      <strong className="font-medium text-foreground">
                        {meter.usedLabel}
                      </strong>{" "}
                      / {meter.limitLabel}
                    </span>
                    <span
                      className={cn(
                        "w-[34px] rounded-[4px] py-[0.5px] text-center text-[9px] font-medium",
                        isNearLimit
                          ? "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.15] dark:text-amber-300"
                          : "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.06]"
                      )}
                    >
                      {meter.pct}%
                    </span>
                  </div>
                </div>

                <SegmentedQuotaBar
                  pct={meter.pct}
                  color={barColor}
                  isWarning={isNearLimit}
                  isRecalculating={isRecalculating}
                  delayOffset={idx * 0.05}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
