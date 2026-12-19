"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

export interface PrecisionAccordionProps {
  /** Accordion entries */
  items?: AccordionEntry[];
  /** Allow one item open at a time or multiple */
  defaultBehavior?: "single" | "multiple";
  /** Initially expanded item IDs */
  defaultOpenIds?: string[];
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: AccordionEntry[] = [
  {
    id: "customize",
    question: "Can I tailor the spacing, colors, and typography?",
    answer:
      "Every component ships as clean Tailwind and React source directly in your codebase—adjust tokens, radii, or motion curves in seconds without fighting overrides.",
  },
  {
    id: "motion",
    question: "How do the fade and spring animations behave?",
    answer:
      "Panels glide open on a smooth grid curve while copy coalesces in calm phrases, and closing rows softly dissolve with Fade micro-particles.",
  },
  {
    id: "dark-mode",
    question: "Does it support light and dark themes cleanly?",
    answer:
      "Yes. Light mode uses crisp layered architectural surfaces, while dark mode shifts to calibrated borderless matte tones with zero harsh white outlines.",
  },
  {
    id: "accessibility",
    question: "Is full keyboard navigation supported out of the box?",
    answer:
      "Each disclosure header is a native accessible button with proper aria-expanded state, focus styling, and predictable tab order across single and multi-open modes.",
  },
];

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function splitIntoPhrases(text: string): string[] {
  const words = text.split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 3) {
    chunks.push(words.slice(i, i + 3).join(" "));
  }
  return chunks;
}

export function PrecisionAccordion({
  items = DEFAULT_ITEMS,
  defaultBehavior = "single",
  defaultOpenIds = ["customize"],
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: PrecisionAccordionProps) {
  const prefersReduced = useReducedMotion();
  const [behavior, setBehavior] = useState<"single" | "multiple">(
    defaultBehavior
  );
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);
  const answerRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const visibleItems = compact ? items.slice(0, 3) : items;

  const phraseMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const item of items) {
      map.set(item.id, splitIntoPhrases(item.answer));
    }
    return map;
  }, [items]);

  const dissolveClosingAnswer = (id: string) => {
    if (!fadeEnabled || prefersReduced || compact) return;
    const el = answerRefs.current.get(id);
    const entry = items.find((i) => i.id === id);
    if (!el || !entry) return;
    triggerPixelDispersion({
      element: el,
      label: entry.answer.slice(0, 48),
      direction: "up",
      intensity: "subtle",
      durationScale: 0.72,
      maxParticles: 380,
    });
  };

  const toggleItem = (id: string) => {
    if (compact) return;

    const currentlyOpen = openIds.includes(id);

    if (currentlyOpen) {
      // Only fire subtle Fade dispersion when user explicitly collapses THIS row
      dissolveClosingAnswer(id);
      if (soundEnabled) playSound("morph");
      setOpenIds((prev) => prev.filter((x) => x !== id));
      return;
    }

    if (behavior === "single" && openIds.length > 0) {
      // Switching to a different row: clean calm cross-slide with zero misplaced bottom puff
      if (soundEnabled) playSound("tick");
      setOpenIds([id]);
    } else {
      if (soundEnabled) playSound("tick");
      setOpenIds((prev) => [...prev, id]);
    }
  };

  const switchBehavior = (next: "single" | "multiple") => {
    if (behavior === next) return;
    setBehavior(next);
    if (next === "single" && openIds.length > 1) {
      for (const extraId of openIds.slice(1)) {
        dissolveClosingAnswer(extraId);
      }
      setOpenIds([openIds[0]]);
    }
    if (soundEnabled) playSound("tick");
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[366px]" : "max-w-[476px]",
        className
      )}
    >
      {/* Subtle Mode Switcher Header */}
      {!compact && (
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
            Frequently Asked
          </span>
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-[#f4f4f6] p-[2px] dark:bg-[#14141b]">
            {(["single", "multiple"] as const).map((mode) => {
              const active = behavior === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => switchBehavior(mode)}
                  className={cn(
                    "relative h-6 cursor-pointer rounded-[6px] px-2 text-[10.5px] font-medium capitalize transition-colors",
                    active
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="accordion-mode-pill"
                      transition={{
                        type: "spring",
                        stiffness: 460,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242431]"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean Minimal Shadcn Double-Bezel Tray — Zero Layout Jerk */}
      <div className="rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0">
        <div className="flex flex-col gap-[4px]">
          {visibleItems.map((item, idx) => {
            const isOpen = openIds.includes(item.id);
            const phrases = phraseMap.get(item.id) ?? [item.answer];
            const indexNum = String(idx + 1).padStart(2, "0");

            return (
              <div
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-[12px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen
                    ? "bg-white shadow-[0_4px_16px_-8px_rgba(15,15,20,0.1),0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] dark:bg-[#1a1a24] dark:shadow-none dark:ring-0"
                    : "bg-white/65 hover:bg-white dark:bg-[#14141c] dark:hover:bg-[#181822]"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    "group flex w-full items-center gap-3 px-3.5 py-3 text-left",
                    !compact && "cursor-pointer"
                  )}
                >
                  <span
                    className={cn(
                      "w-4 shrink-0 text-[10.5px] font-medium tabular-nums transition-colors duration-200",
                      isOpen
                        ? "text-zinc-900 dark:text-zinc-100"
                        : "text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                    )}
                  >
                    {indexNum}
                  </span>

                  <span
                    className={cn(
                      "flex-1 text-[13px] font-medium tracking-[-0.013em] transition-colors duration-200",
                      isOpen
                        ? "text-zinc-950 dark:text-white"
                        : "text-zinc-700 group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-white"
                    )}
                  >
                    {item.question}
                  </span>

                  {/* Clean Rotating + / - Micro Icon */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative grid size-6 shrink-0 place-items-center rounded-[7px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isOpen
                        ? "rotate-90 bg-zinc-100 text-zinc-900 dark:bg-[#252534] dark:text-white"
                        : "rotate-0 text-zinc-400 group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-200"
                    )}
                  >
                    <span
                      className={cn(
                        "h-[1.5px] w-2.5 rounded-full bg-current transition-all duration-200",
                        isOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                      )}
                    />
                    <span className="absolute h-2.5 w-[1.5px] rounded-full bg-current" />
                  </span>
                </button>

                {/* Butter-Smooth Zero-Jerk CSS Grid-Row Interpolation + Phrase Blur-Fade */}
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <div
                      ref={(el) => {
                        if (el) answerRefs.current.set(item.id, el);
                        else answerRefs.current.delete(item.id);
                      }}
                      className="pl-[42px] pr-5 pb-4 pt-0.5 text-[12.5px] leading-[1.62] font-normal text-zinc-500 dark:text-zinc-400"
                    >
                      <div className="flex flex-wrap gap-x-[4px]">
                        {phrases.map((chunk, pIdx) => (
                          <motion.span
                            key={`${item.id}-${pIdx}`}
                            initial={false}
                            animate={
                              isOpen
                                ? { opacity: 1, y: 0, filter: "blur(0px)" }
                                : {
                                    opacity: 0,
                                    y: prefersReduced ? 0 : 4,
                                    filter: prefersReduced
                                      ? "blur(0px)"
                                      : "blur(3px)",
                                  }
                            }
                            transition={{
                              duration: prefersReduced ? 0.1 : 0.28,
                              delay:
                                isOpen && !prefersReduced
                                  ? 0.04 + pIdx * 0.02
                                  : 0,
                              ease: SILK_EASE,
                            }}
                            className="inline-block"
                          >
                            {chunk}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default PrecisionAccordion;
