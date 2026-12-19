"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Package, Truck } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface RadioChoiceOption {
  id: string;
  title: string;
  description: string;
  eta: string;
  fee: number;
  icon: "standard" | "express" | "courier";
}

export interface RadioChoiceCardsProps {
  options?: RadioChoiceOption[];
  defaultValue?: string;
  baseSubtotal?: number;
  onChange?: (optionId: string) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_OPTIONS: RadioChoiceOption[] = [
  {
    id: "standard",
    title: "Standard Delivery",
    description: "Carbon-neutral ground parcel",
    eta: "4–6 days",
    fee: 0,
    icon: "standard",
  },
  {
    id: "express",
    title: "Express Air",
    description: "Tracked priority dispatch",
    eta: "2 days",
    fee: 12,
    icon: "express",
  },
  {
    id: "courier",
    title: "Same-Day Courier",
    description: "Direct hand delivery by 6 PM",
    eta: "Today",
    fee: 24,
    icon: "courier",
  },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingAmount({ value }: { value: number }) {
  const str = String(Math.max(0, Math.round(value)));
  return (
    <span className="inline-flex items-baseline tabular-nums">
      <span>$</span>
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`amt-${str.length - idx}`}
            className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.15em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.15em]">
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

function ChoiceIcon({ kind }: { kind: RadioChoiceOption["icon"] }) {
  if (kind === "express") return <Truck className="size-3.5" strokeWidth={1.85} />;
  if (kind === "courier") return <Clock className="size-3.5" strokeWidth={1.85} />;
  return <Package className="size-3.5" strokeWidth={1.85} />;
}

const OPTION_TONES: Record<
  RadioChoiceOption["icon"],
  { iconActive: string; iconIdle: string; eta: string }
> = {
  standard: {
    iconActive: "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-400/16 dark:text-emerald-300",
    iconIdle: "bg-emerald-500/[0.08] text-emerald-600/80 dark:bg-emerald-400/10 dark:text-emerald-400/80",
    eta: "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-300",
  },
  express: {
    iconActive: "bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300",
    iconIdle: "bg-sky-500/[0.08] text-sky-600/80 dark:bg-sky-400/10 dark:text-sky-400/80",
    eta: "bg-sky-500/[0.1] text-sky-700 dark:bg-sky-400/14 dark:text-sky-300",
  },
  courier: {
    iconActive: "bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300",
    iconIdle: "bg-amber-500/[0.08] text-amber-600/80 dark:bg-amber-400/10 dark:text-amber-400/80",
    eta: "bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/14 dark:text-amber-300",
  },
};

export function RadioChoiceCards({
  options = DEFAULT_OPTIONS,
  defaultValue = "express",
  baseSubtotal = 185,
  onChange,
  soundEnabled = true,
  compact = false,
  className,
}: RadioChoiceCardsProps) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(defaultValue);

  const selectedOpt =
    options.find((o) => o.id === selectedId) ?? options[0];
  const total = baseSubtotal + (selectedOpt?.fee ?? 0);

  const select = (id: string) => {
    if (compact || id === selectedId) return;
    setSelectedId(id);
    if (soundEnabled) playSound("tick");
    onChange?.(id);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Delivery speed"
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[356px]" : "max-w-[424px]",
        className
      )}
    >
      {/* Borderless, Shadowless Apple iOS Frosted Glass Radio Group */}
      <div className="rounded-[24px] bg-[rgba(226,228,234,0.74)] p-2 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[#17171f]">
        <div className="flex flex-col gap-1.5">
          {options.map((opt) => {
            const isSelected = opt.id === selectedId;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => select(opt.id)}
                className={cn(
                  "relative flex w-full items-center gap-3 rounded-[16px] px-3.5 py-3 text-left transition-colors",
                  !compact && "cursor-pointer",
                  !isSelected &&
                    "bg-white/46 hover:bg-white/70 dark:bg-[#1e1e29] dark:hover:bg-[#232330]"
                )}
              >
                {/* Borderless Frosted Active Surface */}
                {isSelected && (
                  <motion.span
                    layoutId="radio-choice-active-surface"
                    transition={{
                      type: "spring",
                      stiffness: prefersReduced ? 800 : 400,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-[16px] bg-white/95 dark:bg-[#272736]"
                  />
                )}

                {/* Tactile Spring Radio Ring */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 grid size-[18px] shrink-0 place-items-center rounded-full transition-colors",
                    isSelected
                      ? "bg-[#16161c] dark:bg-white"
                      : "bg-black/[0.08] dark:bg-[#2e2e3d]"
                  )}
                >
                  <motion.span
                    initial={false}
                    animate={{
                      scale: isSelected ? 1 : 0,
                      opacity: isSelected ? 1 : 0,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 520,
                      damping: 28,
                    }}
                    className="size-[6px] rounded-full bg-white dark:bg-[#111114]"
                  />
                </span>

                {/* Soft Borderless Tinted Icon */}
                <span
                  className={cn(
                    "relative z-10 grid size-8 shrink-0 place-items-center rounded-[10px] transition-colors",
                    isSelected
                      ? OPTION_TONES[opt.icon].iconActive
                      : OPTION_TONES[opt.icon].iconIdle
                  )}
                >
                  <ChoiceIcon kind={opt.icon} />
                </span>

                {/* Label & Description */}
                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "text-[13px] font-medium tracking-[-0.013em] transition-colors",
                        isSelected
                          ? "text-zinc-950 dark:text-white"
                          : "text-zinc-700 dark:text-zinc-300"
                      )}
                    >
                      {opt.title}
                    </span>
                    <span
                      className={cn(
                        "rounded-[6px] px-1.5 py-[1px] text-[10px] font-medium",
                        OPTION_TONES[opt.icon].eta
                      )}
                    >
                      {opt.eta}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] font-normal text-zinc-500 dark:text-zinc-400">
                    {opt.description}
                  </div>
                </div>

                {/* Borderless Soft Green Pill for Free / Crisp Tabular Fee */}
                {opt.fee === 0 ? (
                  <span className="relative z-10 shrink-0 rounded-[7px] bg-emerald-500/[0.13] px-2 py-0.5 text-[11.5px] font-semibold text-emerald-700 dark:bg-emerald-400/16 dark:text-emerald-300">
                    Free
                  </span>
                ) : (
                  <span
                    className={cn(
                      "relative z-10 shrink-0 text-[12.5px] font-semibold tabular-nums",
                      isSelected
                        ? "text-zinc-950 dark:text-white"
                        : "text-zinc-500 dark:text-zinc-400"
                    )}
                  >
                    +${opt.fee}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet Borderless Frosted Footer Summary */}
        {!compact && (
          <div className="mt-2 flex items-center justify-between rounded-[14px] bg-white/56 px-3.5 py-2 text-[11.5px] dark:bg-[#20202b]">
            <span className="text-zinc-500 dark:text-zinc-400">
              Order total ({selectedOpt?.eta})
            </span>
            <span className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              <RollingAmount value={total} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default RadioChoiceCards;
