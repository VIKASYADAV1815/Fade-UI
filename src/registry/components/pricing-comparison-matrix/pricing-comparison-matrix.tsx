"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Info,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  CATEGORY_TABS,
  COMPARISON_FEATURES,
  CURRENCY_META,
  PLAN_COLUMNS,
} from "./constants";
import type {
  BillingCycle,
  ComparisonFeatureRow,
  CurrencyCode,
  FeatureCategoryId,
  FeatureCellValue,
  PlanTierId,
  PricingComparisonMatrixProps,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/** Official Fade UI Overlapping-Tile Logo Mark */
function FadeLogoMark({ className = "size-4" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`pcm-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`pcm-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.66" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#pcm-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#pcm-f-${uid})`}
      />
    </svg>
  );
}

/** Smooth per-digit rolling price odometer keyed from the right so length changes never jump */
function RollingPrice({ value }: { value: string }) {
  const chars = value.split("");
  const total = chars.length;
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {chars.map((char, idx) => {
        const rightKey = total - idx;
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span
              key={`s-${rightKey}-${char}`}
              className="inline-flex h-[1.28em] shrink-0 items-center justify-center leading-none"
            >
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${rightKey}`}
            className="relative inline-block h-[1.28em] w-[0.6em] shrink-0 overflow-hidden"
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 225, damping: 28, mass: 0.8 }}
              className="absolute inset-x-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.28em] shrink-0 items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function renderCell(
  val: FeatureCellValue,
  isHighlighted: boolean,
  accentColor: string
) {
  if (val === true) {
    return (
      <span
        className="inline-flex size-5 items-center justify-center rounded-full"
        style={{
          backgroundColor: isHighlighted ? `${accentColor}1d` : "rgba(16,185,129,0.12)",
          color: isHighlighted ? accentColor : "#10b981",
        }}
      >
        <Check className="size-3" strokeWidth={2.6} />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex size-5 items-center justify-center text-black/25 dark:text-white/25">
        <Minus className="size-3" strokeWidth={2} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "rounded-[5px] px-2 py-0.5 text-[10px] font-medium tabular-nums",
        isHighlighted
          ? "bg-blue-500/[0.1] text-[#2563eb] dark:bg-blue-500/[0.18] dark:text-[#93c5fd]"
          : "bg-black/[0.045] text-[#141416]/80 dark:bg-white/[0.07] dark:text-white/80"
      )}
    >
      {val}
    </span>
  );
}

export default function PricingComparisonMatrix({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: PricingComparisonMatrixProps) {
  const uid = useId();
  const promoChipRef = useRef<HTMLDivElement | null>(null);
  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [billing, setBilling] = useState<BillingCycle>("annual");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [seats, setSeats] = useState<number>(3);
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId>("pro");
  const [category, setCategory] = useState<FeatureCategoryId>("all");
  const [diffsOnly, setDiffsOnly] = useState<boolean>(false);
  const [expandedFeatureId, setExpandedFeatureId] = useState<string | null>(null);
  const [promoApplied, setPromoApplied] = useState<boolean>(true);

  const fx = CURRENCY_META[currency];

  const computePlanPrice = (planId: PlanTierId) => {
    const col = PLAN_COLUMNS.find((p) => p.id === planId)!;
    const unitBase = billing === "annual" ? col.annualMonthlyUsd : col.monthlyUsd;
    if (unitBase === 0) return 0;
    const promoFactor = promoApplied ? 0.9 : 1;
    // Per additional seat discounted smoothly beyond seat 1
    const seatMultiplier =
      col.supportsSeats ? 1 + Math.max(0, seats - 1) * 0.45 : 1;
    return Math.round(unitBase * fx.rate * seatMultiplier * promoFactor);
  };

  const visibleFeatures = useMemo(() => {
    return COMPARISON_FEATURES.filter((row) => category === "all" || row.category === category);
  }, [category]);

  const handleDismissPromo = () => {
    if (promoChipRef.current && !compact) {
      triggerPixelDispersion({
        element: promoChipRef.current,
        label: "FADE10 −10%",
        subtitle: "Promo removed",
        accent: primary,
        direction: "up-right",
        durationScale: 0.78,
        intensity: "subtle",
        maxParticles: 340,
      });
    }
    if (soundEnabled) playSound("morph");
    setPromoApplied(false);
  };

  const activeHighlight: PlanTierId = selectedPlan;

  return (
    <div
      className={cn(
        "@container relative w-full max-w-[920px] select-none rounded-[22px] bg-[#f4f4f6] p-[5px] text-[#141416] dark:bg-[#101016] dark:text-[#f2f2f5]",
        className
      )}
    >
      {/* Top Outer Bezel Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#141416] text-white dark:bg-[#1d1d28]">
            <FadeLogoMark className="size-3.5" />
          </span>
          <h3 className="text-[12.5px] font-medium tracking-[-0.015em] text-[#141416] dark:text-[#f4f4f7]">
            Fade UI Plan Comparison
          </h3>

          {/* Removable Promo Pill with Fixed Slot (Zero Header Jump) */}
          <div className="flex h-6 items-center">
            {promoApplied ? (
              <div
                ref={promoChipRef}
                className="inline-flex h-6 items-center gap-1 rounded-[6px] bg-emerald-500/[0.12] px-2 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/[0.18] dark:text-emerald-400"
              >
                <Tag className="size-2.5" />
                <span>LAUNCH10 (−10%)</span>
                <button
                  type="button"
                  title="Remove promo"
                  onClick={handleDismissPromo}
                  className="ml-0.5 grid size-3.5 cursor-pointer place-items-center rounded-full hover:bg-black/10 dark:hover:bg-white/15"
                >
                  <X className="size-2.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPromoApplied(true);
                  if (soundEnabled) playSound("copy");
                }}
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[10px] font-medium text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#1c1c28] dark:text-white/70 dark:shadow-none"
              >
                <RotateCcw className="size-2.5" />
                <span>Apply LAUNCH10</span>
              </button>
            )}
          </div>
        </div>

        {/* Billing Cycle + Team Seats Stepper + Currency */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Team Seats Stepper */}
          <div className="inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-white px-2 text-[10.5px] tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1b1b25] dark:shadow-none">
            <span className="text-black/50 dark:text-white/50">Seats</span>
            <button
              type="button"
              onClick={() => {
                setSeats((s) => Math.max(1, s - 1));
                if (soundEnabled) playSound("tick");
              }}
              className="grid size-4 cursor-pointer place-items-center rounded bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
            >
              <Minus className="size-2.5" />
            </button>
            <span className="w-4 text-center font-medium">{seats}</span>
            <button
              type="button"
              onClick={() => {
                setSeats((s) => Math.min(25, s + 1));
                if (soundEnabled) playSound("tick");
              }}
              className="grid size-4 cursor-pointer place-items-center rounded bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
            >
              <Plus className="size-2.5" />
            </button>
          </div>

          {/* Monthly / Annual Billing Segmented */}
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.05] p-[3px] dark:bg-[#1b1b25]">
            {(["monthly", "annual"] as const).map((cycle) => {
              const active = billing === cycle;
              return (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => {
                    setBilling(cycle);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5.5px] px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`pcm-bill-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1 capitalize">
                    <span>{cycle}</span>
                    {cycle === "annual" && (
                      <span className="rounded bg-emerald-500/[0.14] px-1 text-[8.5px] font-semibold text-emerald-700 dark:text-emerald-400">
                        −20%
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Currency Cycle Pill */}
          <button
            type="button"
            onClick={() => {
              const order: CurrencyCode[] = ["USD", "EUR", "INR"];
              const next = order[(order.indexOf(currency) + 1) % order.length];
              setCurrency(next);
              if (soundEnabled) playSound("tick");
            }}
            className="h-7 cursor-pointer rounded-[8px] bg-white px-2 text-[10.5px] font-medium tabular-nums text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:text-black dark:bg-[#1b1b25] dark:text-white/75 dark:shadow-none"
          >
            {fx.label} {fx.symbol}
          </button>
        </div>
      </div>

      {/* Main Inner Surface — Clean Double-Bezel Architectural SaaS */}
      <div className="overflow-hidden rounded-[17px] bg-white ring-1 ring-black/[0.055] dark:bg-[#15151e] dark:ring-0">
        {/* Plan Headers Row */}
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="min-w-[660px]">
            <div className="grid grid-cols-[minmax(210px,1.35fr)_repeat(3,minmax(135px,1fr))] border-b border-black/[0.055] dark:border-transparent">
              {/* Left Feature Filter Controls Column */}
              <div className="flex flex-col justify-between p-4">
                <div>
                  <div className="text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                    Compare Capabilities
                  </div>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-black/45 dark:text-white/45">
                    Click any row to inspect implementation notes, or toggle differences only.
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDiffsOnly((d) => !d);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[10px] font-medium transition-colors",
                      diffsOnly
                        ? "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                        : "bg-black/[0.045] text-black/65 hover:bg-black/[0.08] dark:bg-white/[0.07] dark:text-white/70"
                    )}
                  >
                    <span>{diffsOnly ? "Showing Diffs Only" : "Highlight Differences"}</span>
                  </button>
                </div>
              </div>

              {/* 3 Plan Cards */}
              {PLAN_COLUMNS.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                const isHighlight = activeHighlight === plan.id;
                const price = computePlanPrice(plan.id);
                const formatted =
                  price === 0
                    ? `${fx.symbol}0`
                    : `${fx.symbol}${price.toLocaleString("en-US")}`;

                return (
                  <div
                    key={plan.id}
                    onClick={() => {
                      setSelectedPlan(plan.id);
                      if (soundEnabled) playSound("copy");
                    }}
                    className={cn(
                      "relative flex cursor-pointer flex-col justify-between border-l border-black/[0.05] p-4 transition-colors dark:border-transparent",
                      isHighlight
                        ? "bg-[#f8f9fb] dark:bg-[#1b1b26]"
                        : "hover:bg-[#fafafa]/70 dark:hover:bg-[#181822]"
                    )}
                  >
                    <div
                      style={{
                        backgroundColor: primary,
                        opacity: isHighlight ? 1 : 0,
                      }}
                      className="absolute inset-x-0 top-0 h-[2.5px] transition-opacity duration-200"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[12.5px] font-medium tracking-[-0.015em]">
                          {plan.name}
                        </span>
                        {plan.badge && (
                          <span
                            className="rounded-[5px] px-1.5 py-0.5 text-[9px] font-medium"
                            style={{
                              backgroundColor: `${primary}16`,
                              color: primary,
                            }}
                          >
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-[24px] font-medium leading-none tracking-[-0.03em]">
                          <RollingPrice value={formatted} />
                        </span>
                        <span className="text-[10px] text-black/45 dark:text-white/45">
                          {price === 0 ? "forever" : "/mo"}
                        </span>
                      </div>

                      <p className="mt-1.5 text-[10px] leading-snug text-black/50 dark:text-white/50">
                        {plan.tagline}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlan(plan.id);
                        if (soundEnabled) playSound("copy");
                      }}
                      className={cn(
                        "mt-3.5 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[11px] font-medium tracking-[-0.01em] transition-all active:scale-[0.985]",
                        isSelected && plan.id === "pro"
                          ? "bg-[linear-gradient(135deg,#dce2ee_0%,#ffffff_28%,#c4cede_54%,#eef2f9_78%,#b5c1d6_100%)] text-[#11131a] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.95),inset_0_-1px_0.5px_rgba(15,23,42,0.16),0_2px_8px_-3px_rgba(15,23,42,0.22)] hover:brightness-[1.03]"
                          : isSelected
                            ? "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                            : "bg-black/[0.05] text-[#141416] hover:bg-black/[0.09] dark:bg-white/[0.08] dark:text-[#f2f2f5] dark:hover:bg-white/[0.14]"
                      )}
                    >
                      {isSelected && <Check className="size-3" strokeWidth={2.4} />}
                      <span>{isSelected ? plan.ctaSelectedLabel : plan.ctaLabel}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Category Sub-bar */}
            <div className="flex items-center justify-between border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 dark:border-white/[0.05] dark:bg-[#181822]">
              <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#12121a]">
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setCategory(tab.id);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                        active
                          ? "text-[#141416] dark:text-[#f4f4f7]"
                          : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`pcm-cat-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[10px] tabular-nums text-black/45 dark:text-white/45">
                {visibleFeatures.length} capabilities shown
              </span>
            </div>

            {/* Comparison Matrix Feature Rows (Consistent Fixed Height — Zero Layout Jumping) */}
            <div className="h-[348px] divide-y divide-black/[0.045] overflow-y-auto dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {visibleFeatures.map((row: ComparisonFeatureRow) => {
                const isExpanded = expandedFeatureId === row.id;
                const allEqual = row.starter === row.pro && row.pro === row.enterprise;
                const isMutedByDiff = diffsOnly && allEqual;
                return (
                  <div
                    key={row.id}
                    className={cn(
                      "group transition-opacity duration-200 hover:bg-[#fafafa] dark:hover:bg-[#191924]",
                      isMutedByDiff && "opacity-30"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedFeatureId(isExpanded ? null : row.id);
                        if (soundEnabled) playSound("tick");
                      }}
                      className="grid w-full cursor-pointer grid-cols-[minmax(210px,1.35fr)_repeat(3,minmax(135px,1fr))] items-center text-left"
                    >
                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-[11.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                          {row.label}
                        </span>
                        <Info
                          className={cn(
                            "size-3 shrink-0 transition-colors",
                            isExpanded
                              ? "text-[#2563eb]"
                              : "text-black/25 group-hover:text-black/50 dark:text-white/25 dark:group-hover:text-white/55"
                          )}
                        />
                      </div>

                      {(["starter", "pro", "enterprise"] as const).map((tierId) => {
                        const isHighlight = activeHighlight === tierId;
                        return (
                          <div
                            key={tierId}
                            className={cn(
                              "flex h-full items-center justify-center border-l border-black/[0.05] px-2 py-2.5 transition-colors dark:border-white/[0.055]",
                              isHighlight && "bg-blue-500/[0.03] dark:bg-blue-500/[0.055]"
                            )}
                          >
                            {renderCell(row[tierId], isHighlight, primary)}
                          </div>
                        );
                      })}
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18, ease: SILK_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="mx-3.5 mb-2.5 rounded-[8px] bg-[#fafafa] px-3 py-1.5 text-[10.5px] text-black/60 dark:bg-[#1c1c28] dark:text-white/65">
                            {row.hint}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Summary Footer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] bg-[#fafafa] px-3.5 py-2 text-[10px] tabular-nums text-black/55 dark:border-white/[0.055] dark:bg-[#181822] dark:text-white/55">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-500" />
            <span>
              30-day unconditional guarantee · Instant CLI unlock on{" "}
              <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                {PLAN_COLUMNS.find((p) => p.id === selectedPlan)?.name}
              </strong>{" "}
              ({seats} seat{seats === 1 ? "" : "s"})
            </span>
          </div>
          <span>
            Estimated total:{" "}
            <strong className="font-medium text-[#141416] dark:text-[#f4f4f7]">
              {fx.symbol}
              {(computePlanPrice(selectedPlan) * (billing === "annual" ? 12 : 1)).toLocaleString(
                "en-US"
              )}
              /{billing === "annual" ? "yr" : "mo"}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
