"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface ShortcutCommandDockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface KeySpec {
  id: "cmd" | "k" | "enter";
  label: string;
  tooltip: string;
  command: string;
  timing: string;
  tipX: number;
}

const KEYS: KeySpec[] = [
  {
    id: "cmd",
    label: "⌘",
    tooltip: "Modifier · Hold",
    command: "Open Quick Switcher",
    timing: "8ms",
    tipX: -52,
  },
  {
    id: "k",
    label: "K",
    tooltip: "Command Palette",
    command: "Deploy to Production",
    timing: "0.4s",
    tipX: 0,
  },
  {
    id: "enter",
    label: "↵",
    tooltip: "Execute Action",
    command: "Ship Release v2.4",
    timing: "1.2s",
    tipX: 52,
  },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function ShortcutCommandDock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: ShortcutCommandDockProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(1);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);

  const focusedIdx = hoveredIdx ?? activeIdx;
  const focusedKey = KEYS[focusedIdx];
  const activeKey = KEYS[activeIdx];

  const handleClickKey = (idx: number) => {
    if (!interactive) return;
    setActiveIdx(idx);
    setPressedIdx(idx);
    if (soundEnabled) playSound("tap");

    window.setTimeout(() => {
      setPressedIdx((curr) => (curr === idx ? null : curr));
    }, 180);
  };

  return (
    /* ANCHORED OUTER CONTAINER — LOGICAL HOVER LIFT vs CLICK PRESS */
    <div
      onMouseLeave={() => interactive && setHoveredIdx(null)}
      className={cn(
        "relative mx-auto flex w-full max-w-[348px] flex-col items-center gap-4 pt-9 pb-1 font-sans select-none",
        className
      )}
    >
      {/* FLOATING TOOLTIP GLIDING DIRECTLY ABOVE THE FOCUSED KEYCAP */}
      <motion.div
        animate={{ x: focusedKey.tipX }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        className="pointer-events-none absolute top-0 z-20 rounded-[7px] bg-[#141418] px-2.5 py-1 text-[10.5px] font-medium text-white shadow-[0_10px_22px_-8px_rgba(0,0,0,0.32)] dark:bg-[#262630]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={focusedKey.id}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16, ease: SILK_EASE }}
            className="block whitespace-nowrap"
          >
            {focusedKey.tooltip}
          </motion.span>
        </AnimatePresence>
        <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 rounded-[1px] bg-[#141418] dark:bg-[#262630]" />
      </motion.div>

      {/* RECESSED DOUBLE-BEZEL KEYCAP WELL */}
      <div className="inline-flex items-center gap-2 rounded-[15px] bg-[#eceef2] p-1.5 ring-1 ring-black/[0.06] dark:bg-[#0f0f12] dark:ring-0">
        {KEYS.map((key, idx) => {
          const isSelected = idx === activeIdx;
          const isHovered = idx === hoveredIdx;
          const isPressed = idx === pressedIdx;

          return (
            <motion.button
              key={key.id}
              type="button"
              onClick={() => handleClickKey(idx)}
              onMouseEnter={() => interactive && setHoveredIdx(idx)}
              animate={
                isPressed
                  ? { y: 2.5 }
                  : isHovered
                    ? { y: -1.5 }
                    : isSelected
                      ? { y: 0.5 }
                      : { y: 0 }
              }
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={cn(
                "relative grid h-11 min-w-11 place-items-center rounded-[10px] px-3 text-[14px] font-medium transition-shadow duration-200",
                interactive ? "cursor-pointer" : "cursor-default",
                isPressed
                  ? "bg-white text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0.5px_1px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.08] dark:bg-[#262630] dark:shadow-none dark:ring-0"
                  : isHovered || isSelected
                    ? "bg-white text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_3px_0_rgba(15,23,42,0.1),0_6px_12px_-4px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.08] dark:bg-[#23232c] dark:shadow-[0_3px_0_#09090c] dark:ring-0"
                    : "bg-white/95 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_0_rgba(15,23,42,0.08),0_5px_10px_-4px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.06] dark:bg-[#1a1a21] dark:shadow-[0_3px_0_#09090c] dark:ring-0"
              )}
            >
              {key.id === "enter" ? (
                <CornerDownLeft className="size-3.5" strokeWidth={2} />
              ) : (
                <span>{key.label}</span>
              )}
              {isSelected && (
                <span
                  className="absolute bottom-1 size-1 rounded-full transition-opacity duration-200"
                  style={{ backgroundColor: primaryColor }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* GLOSSY GRADIENT HIGHLIGHTED COMMAND PREVIEW STRIP */}
      <div className="flex w-full items-center justify-between gap-2.5 rounded-[13px] bg-white px-3 py-2.5 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <div className="flex min-w-0 items-center gap-2">
          {/* Official Vercel icon in grayish box */}
          <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
            <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
              <path d="M12 3L22 20H2L12 3Z" />
            </svg>
          </span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeKey.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              style={{
                background: `linear-gradient(180deg, ${primaryColor}24 0%, ${primaryColor}0f 100%)`,
                color: primaryColor,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.65)",
              }}
              className="truncate rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium"
            >
              {activeKey.command}
            </motion.span>
          </AnimatePresence>
        </div>

        <span className="shrink-0 text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {activeKey.timing}
        </span>
      </div>
    </div>
  );
}
