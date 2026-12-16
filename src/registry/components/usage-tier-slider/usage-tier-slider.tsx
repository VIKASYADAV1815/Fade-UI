"use client";

import { useCallback, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  playBillingToggle,
  playDetentSnap,
  playMicroTick,
  unlockSliderAudio,
} from "./audio";

export interface UsageTier {
  id: string;
  name: string;
  usersLabel: string;
  usersK: number;
  monthlyPrice: number;
}

export interface UsageTierSliderProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  /** Initial selected tier index (0..5) */
  defaultTierIndex?: number;
  /** Compact mode for catalog previews */
  compact?: boolean;
  onTierChange?: (tier: UsageTier, annual: boolean) => void;
}

const TIERS: UsageTier[] = [
  { id: "starter", name: "Starter", usersLabel: "10K", usersK: 10, monthlyPrice: 19 },
  { id: "growth", name: "Growth", usersLabel: "50K", usersK: 50, monthlyPrice: 49 },
  { id: "pro", name: "Pro", usersLabel: "100K", usersK: 100, monthlyPrice: 99 },
  { id: "scale", name: "Scale", usersLabel: "250K", usersK: 250, monthlyPrice: 199 },
  { id: "business", name: "Business", usersLabel: "500K", usersK: 500, monthlyPrice: 349 },
  { id: "enterprise", name: "Enterprise", usersLabel: "1M", usersK: 1000, monthlyPrice: 599 },
];

const CAPABILITIES: { label: string; minTier: number }[] = [
  { label: "Custom Domain", minTier: 0 },
  { label: "Team Analytics", minTier: 1 },
  { label: "Priority Support", minTier: 2 },
  { label: "SSO & Audit Logs", minTier: 4 },
];

const TOTAL_TICKS = 36;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Mechanical spring odometer digit with silky top & bottom feather fade mask */
function OdometerDigit({ digit }: { digit: number }) {
  return (
    <span
      className="relative inline-block h-[1.3em] w-[0.62em] overflow-hidden align-middle"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
      }}
    >
      <motion.span
        animate={{ y: `${-digit * 10}%` }}
        transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.8 }}
        className="flex flex-col"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.3em] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Applies subtle magnetic gravity pull near each discrete tier detent */
function applyMagneticPull(rawNorm: number, count: number): number {
  const step = 1 / (count - 1);
  const nearest = Math.round(rawNorm / step) * step;
  const dist = rawNorm - nearest;
  const pullRadius = step * 0.28;
  if (Math.abs(dist) < pullRadius) {
    const t = dist / pullRadius;
    return nearest + t * t * t * pullRadius;
  }
  return rawNorm;
}

export default function UsageTierSlider({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  defaultTierIndex = 2,
  compact = false,
  onTierChange,
}: UsageTierSliderProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const clampedDefault = Math.max(0, Math.min(TIERS.length - 1, defaultTierIndex));

  const [tierIndex, setTierIndex] = useState(clampedDefault);
  const [visualPos, setVisualPos] = useState(clampedDefault / (TIERS.length - 1));
  const [dragging, setDragging] = useState(false);
  const [annual, setAnnual] = useState(true);
  const [auraFlash, setAuraFlash] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const lastTickRef = useRef(Math.round((clampedDefault / (TIERS.length - 1)) * (TOTAL_TICKS - 1)));
  const lastTierRef = useRef(clampedDefault);

  const activeTier = TIERS[tierIndex];
  const displayPrice = annual
    ? Math.round(activeTier.monthlyPrice * 0.8)
    : activeTier.monthlyPrice;
  const perThousand = (displayPrice / activeTier.usersK).toFixed(2);
  const priceDigits = String(displayPrice).split("").map(Number);

  const commitTier = useCallback(
    (nextIdx: number, playAudio = true) => {
      if (soundEnabled) unlockSliderAudio();
      const clamped = Math.max(0, Math.min(TIERS.length - 1, nextIdx));
      setTierIndex(clamped);
      setVisualPos(clamped / (TIERS.length - 1));
      if (clamped !== lastTierRef.current) {
        lastTierRef.current = clamped;
        lastTickRef.current = Math.round((clamped / (TIERS.length - 1)) * (TOTAL_TICKS - 1));
        if (playAudio && soundEnabled) playDetentSnap(clamped, TIERS.length);
        onTierChange?.(TIERS[clamped], annual);
      }
    },
    [annual, onTierChange, soundEnabled]
  );

  const updateFromPointer = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const raw = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const pulled = applyMagneticPull(raw, TIERS.length);
      setVisualPos(pulled);

      const nearestTick = Math.round(pulled * (TOTAL_TICKS - 1));
      const nearestTier = Math.round(raw * (TIERS.length - 1));

      if (nearestTier !== lastTierRef.current) {
        lastTierRef.current = nearestTier;
        lastTickRef.current = nearestTick;
        setTierIndex(nearestTier);
        if (soundEnabled) playDetentSnap(nearestTier, TIERS.length);
        onTierChange?.(TIERS[nearestTier], annual);
      } else if (nearestTick !== lastTickRef.current) {
        lastTickRef.current = nearestTick;
        if (soundEnabled) playMicroTick(pulled);
      }
    },
    [annual, onTierChange, soundEnabled]
  );

  const toggleBilling = (nextAnnual: boolean) => {
    if (nextAnnual === annual) return;
    if (soundEnabled) {
      unlockSliderAudio();
      playBillingToggle(nextAnnual);
    }
    setAnnual(nextAnnual);
    onTierChange?.(activeTier, nextAnnual);

    if (nextAnnual) {
      setAuraFlash(true);
      window.setTimeout(() => setAuraFlash(false), 1600);
    }
  };

  return (
    /* DOUBLE-BEZEL MAGNETIC DETENT PRICING FADER WITH FAMILIAR SAAS TIERS & ROTARY SFX */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[412px] rounded-[18px] bg-[#f4f4f6] p-[5px] font-sans ring-1 ring-black/[0.06] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      {/* Transient brushed-metallic top rim shimmer when switching to Annual savings */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-8 top-[4px] h-[1.5px] rounded-full transition-opacity duration-700",
          auraFlash ? "opacity-100" : "opacity-0"
        )}
        style={{
          background: `linear-gradient(90deg, transparent, ${primaryColor}, rgba(255,255,255,0.85), ${primaryColor}, transparent)`,
        }}
      />

      <div className="rounded-[14px] bg-white p-4.5 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.13),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* TOP ROW: PLAN TIER + MONTHLY / ANNUAL SWITCHER */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="size-2 rounded-[3px] transition-colors"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-[13px] font-medium tracking-[-0.016em] text-foreground">
              {activeTier.name}
            </span>
            <span className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-[#23232c]">
              {activeTier.usersLabel} users
            </span>
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
            {(
              [
                { id: false, label: "Monthly" },
                { id: true, label: "Annual -20%" },
              ] as const
            ).map((opt) => {
              const isSelected = annual === opt.id;
              return (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => toggleBilling(opt.id)}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`${uid}-billing-pill`}
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#23232c] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ROLLING FEATHERED ODOMETER PRICE + UNIT ECONOMICS */}
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-0.5 text-[34px] font-medium leading-none tracking-[-0.036em] text-foreground tabular-nums">
            <span className="-mt-1 mr-0.5 text-[20px] font-normal text-muted-foreground">$</span>
            <span className="inline-flex items-center">
              {priceDigits.map((d, idx) => (
                <OdometerDigit key={`${priceDigits.length}-${idx}`} digit={d} />
              ))}
            </span>
            <span className="mt-2 ml-1 text-[12px] font-normal tracking-normal text-muted-foreground">
              / mo
            </span>
          </div>

          <div className="text-right">
            <div
              className="text-[11px] font-medium tabular-nums"
              style={{ color: primaryColor }}
            >
              ${perThousand} / 1K users
            </div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">
              {annual ? "Billed annually" : "Billed monthly"}
            </div>
          </div>
        </div>

        {/* 36-TICK OPTICAL GAUSSIAN WAVE TRACK + MAGNETIC THUMB FADER */}
        <div className="mt-4">
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Monthly active users tier"
            aria-valuemin={0}
            aria-valuemax={TIERS.length - 1}
            aria-valuenow={tierIndex}
            aria-valuetext={`${activeTier.usersLabel} active users — $${displayPrice} per month`}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                commitTier(tierIndex + 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                commitTier(tierIndex - 1);
              }
            }}
            onPointerDown={(e) => {
              if (soundEnabled) unlockSliderAudio();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              setDragging(true);
              updateFromPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateFromPointer(e.clientX);
            }}
            onPointerUp={() => {
              if (!dragging) return;
              setDragging(false);
              setVisualPos(tierIndex / (TIERS.length - 1));
            }}
            onPointerCancel={() => {
              setDragging(false);
              setVisualPos(tierIndex / (TIERS.length - 1));
            }}
            className="relative flex h-12 w-full cursor-ew-resize touch-none items-center focus-visible:outline-none"
          >
            {/* 36 Precision Micrometer Ticks with Live Gaussian Optical Wave */}
            <div className="pointer-events-none flex h-8 w-full items-center justify-between">
              {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
                const tickNorm = i / (TOTAL_TICKS - 1);
                const dist = Math.abs(tickNorm - visualPos);
                const wave = Math.exp(-(dist * dist) / 0.0085);
                const isMajor = i % 7 === 0;
                const heightPx = (isMajor ? 14 : 9) + wave * 13;
                const isBehind = tickNorm <= visualPos + 0.01;

                return (
                  <span
                    key={i}
                    className="w-[1.5px] rounded-full transition-colors duration-75"
                    style={{
                      height: `${heightPx.toFixed(1)}px`,
                      backgroundColor: isBehind ? primaryColor : undefined,
                      opacity: isBehind
                        ? 0.35 + wave * 0.65
                        : 0.16 + wave * 0.32,
                    }}
                  >
                    {!isBehind && (
                      <span className="block size-full rounded-full bg-foreground" />
                    )}
                  </span>
                );
              })}
            </div>

            {/* Sculpted Machined Hardware Fader Thumb */}
            <motion.div
              animate={{
                left: `${visualPos * 100}%`,
                scale: dragging ? 1.06 : 1,
              }}
              transition={
                dragging
                  ? { type: "tween", duration: 0.03 }
                  : { type: "spring", stiffness: 460, damping: 30 }
              }
              className="pointer-events-none absolute top-1/2 flex h-9 w-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[2.5px] rounded-[8px] bg-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.28),0_1px_3px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.1] dark:bg-[#23232c] dark:shadow-[0_10px_22px_-6px_rgba(0,0,0,0.85)] dark:ring-0"
            >
              <span className="h-3.5 w-[1.5px] rounded-full bg-black/[0.18] dark:bg-white/[0.22]" />
              <span
                className="h-4.5 w-[1.5px] rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
              <span className="h-3.5 w-[1.5px] rounded-full bg-black/[0.18] dark:bg-white/[0.22]" />
            </motion.div>
          </div>

          {/* CLICKABLE TIER DETENT LABELS */}
          <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums">
            {TIERS.map((tier, idx) => {
              const isSelected = idx === tierIndex;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => commitTier(idx)}
                  className={cn(
                    "cursor-pointer rounded-[4px] px-1 py-0.5 transition-colors",
                    isSelected
                      ? "font-medium text-foreground"
                      : "text-muted-foreground/70 hover:text-foreground"
                  )}
                >
                  {tier.usersLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* FAMILIAR PROGRESSIVE SAAS CAPABILITIES */}
        {!compact && (
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-black/[0.055] pt-3.5 dark:border-white/[0.06]">
            {CAPABILITIES.map((cap) => {
              const unlocked = tierIndex >= cap.minTier;
              return (
                <motion.div
                  key={cap.label}
                  animate={{ opacity: unlocked ? 1 : 0.45 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 text-[11px]"
                >
                  <span
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded-full transition-all duration-200",
                      unlocked
                        ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
                        : "border border-dashed border-black/[0.18] dark:border-white/[0.18]"
                    )}
                  >
                    {unlocked && (
                      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" aria-hidden="true">
                        <motion.path
                          d="M2.5 6.2L4.9 8.6L9.5 3.6"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </svg>
                    )}
                  </span>
                  <span
                    className={cn(
                      "truncate transition-colors duration-200",
                      unlocked ? "font-medium text-foreground" : "font-normal text-muted-foreground"
                    )}
                  >
                    {cap.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
