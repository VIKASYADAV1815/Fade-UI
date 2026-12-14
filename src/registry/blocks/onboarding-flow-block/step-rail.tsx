"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ONBOARDING_STEPS, SILK_EASE } from "./constants";
import type { OnboardingStepId } from "./types";

interface StepRailProps {
  currentStepId: OnboardingStepId;
  maxReachedIndex: number;
  accentColor: string;
  interactive: boolean;
  onJumpStep: (id: OnboardingStepId) => void;
}

const RAIL_SEGMENTS = 32;

export function StepRail({
  currentStepId,
  maxReachedIndex,
  accentColor,
  interactive,
  onJumpStep,
}: StepRailProps) {
  const currentIdx =
    ONBOARDING_STEPS.find((s) => s.id === currentStepId)?.index ?? 0;
  const filledSegments = Math.max(
    4,
    Math.round(((currentIdx + 1) / ONBOARDING_STEPS.length) * RAIL_SEGMENTS)
  );

  return (
    <div className="relative px-0.5 pt-0.5 pb-1.5">
      {/* Segmented Precision Progress Beam (32 micro-LED ticks instead of generic flat bar) */}
      <div className="mb-2 grid h-[6px] grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px] rounded-[4px] bg-[#eceef3] p-[1.5px] dark:bg-[#101016]">
        {Array.from({ length: RAIL_SEGMENTS }).map((_, i) => {
          const active = i < filledSegments;
          const isFrontier = i === filledSegments - 1;
          const ratio = filledSegments > 1 ? i / (filledSegments - 1) : 1;

          return (
            <motion.span
              key={i}
              initial={false}
              animate={{
                opacity: active ? 0.4 + ratio * 0.6 : 1,
                scaleY: active ? 1 : 0.72,
              }}
              transition={{
                duration: 0.22,
                delay: active ? i * 0.005 : 0,
                ease: SILK_EASE,
              }}
              style={
                active
                  ? {
                      backgroundColor: isFrontier
                        ? `color-mix(in srgb, ${accentColor} 88%, #071333)`
                        : accentColor,
                      boxShadow: isFrontier
                        ? `0 0 6px color-mix(in srgb, ${accentColor} 60%, transparent)`
                        : undefined,
                    }
                  : undefined
              }
              className={cn(
                "h-full w-full rounded-[1px]",
                !active && "bg-black/[0.055] dark:bg-white/[0.06]"
              )}
            />
          );
        })}
      </div>

      {/* 4 Step Nodes */}
      <div className="grid grid-cols-4 gap-1">
        {ONBOARDING_STEPS.map((step) => {
          const isCurrent = step.index === currentIdx;
          const isDone = step.index < currentIdx;
          const canClick =
            interactive &&
            (step.index <= maxReachedIndex || step.index <= currentIdx + 1);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!canClick}
              onClick={() => {
                if (canClick) onJumpStep(step.id);
              }}
              className={cn(
                "group flex items-center gap-1.5 rounded-[7px] px-1.5 py-1 text-left transition-colors",
                canClick ? "cursor-pointer" : "cursor-default opacity-60",
                isCurrent
                  ? "bg-[#f1f3f8] dark:bg-[#20202b]"
                  : canClick
                    ? "hover:bg-[#f5f6fa] dark:hover:bg-[#1c1c25]"
                    : ""
              )}
            >
              <span
                style={
                  isCurrent || isDone
                    ? { backgroundColor: accentColor }
                    : undefined
                }
                className={cn(
                  "grid size-4.5 shrink-0 place-items-center rounded-full text-[9px] font-medium tabular-nums transition-colors",
                  isCurrent || isDone
                    ? "text-white"
                    : "bg-[#e9ebf0] text-muted-foreground dark:bg-[#22222d]"
                )}
              >
                {isDone ? (
                  <Check className="size-2.5" strokeWidth={2.6} />
                ) : (
                  step.index + 1
                )}
              </span>

              <span
                className={cn(
                  "truncate text-[10.5px] font-medium tracking-[-0.01em] transition-colors",
                  isCurrent
                    ? "text-foreground"
                    : isDone
                      ? "text-foreground/80"
                      : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
