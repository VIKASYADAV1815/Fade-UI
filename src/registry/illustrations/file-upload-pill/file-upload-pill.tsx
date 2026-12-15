"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface FileUploadPillProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function FileUploadPill({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: FileUploadPillProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [done, setDone] = useState(false);
  const [hovered, setHovered] = useState(false);

  const toggleUpload = () => {
    if (!interactive) return;
    setDone((prev) => !prev);
    if (soundEnabled) playSound(done ? "tick" : "copy");
  };

  return (
    /* COMPACT HORIZONTAL UPLOAD CARD WITH SUBTLE 2-SHEET QUEUE STACK */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      onClick={toggleUpload}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          toggleUpload();
        }
      }}
      className={cn(
        "relative mx-auto flex w-full max-w-[336px] flex-col items-center pb-3 font-sans select-none focus-visible:outline-none",
        interactive ? "cursor-pointer" : "cursor-default",
        className
      )}
    >
      {/* FRONT MAIN UPLOAD SHEET */}
      <div className="relative z-20 flex w-full items-center gap-3.5 rounded-[15px] bg-white px-4 py-3.5 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.14),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* SCULPTURAL MINIATURE PDF FILE ICON */}
        <div className="relative flex h-10 w-8 shrink-0 flex-col justify-center gap-[3px] rounded-[7px] bg-[#f4f4f6] px-1.5 ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
          <span className="h-[2px] w-full rounded-full bg-foreground/[0.15]" />
          <span className="h-[2px] w-3/4 rounded-full bg-foreground/[0.1]" />
          <span className="absolute -bottom-1 -left-1.5 rounded-[4px] bg-[#e11d48] px-1 py-[0.5px] text-[7.5px] font-medium tracking-[0.03em] text-white shadow-xs">
            PDF
          </span>
        </div>

        {/* FILENAME + PROGRESS TRACK */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-medium tracking-[-0.014em] text-foreground">
              fade-design-kit.pdf
            </span>

            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.span
                  key="done"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400"
                >
                  <Check className="size-3" strokeWidth={2.2} />
                  <span>Ready</span>
                </motion.span>
              ) : (
                <motion.span
                  key="up"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="text-shimmer shrink-0 text-[10px] font-medium"
                  style={{ animationDuration: "2.4s" }}
                >
                  Uploading
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* PROGRESS BAR */}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#efeff2] dark:bg-[#101014]">
            <motion.div
              animate={{ width: done ? "100%" : "44%" }}
              transition={{ duration: 0.45, ease: SILK_EASE }}
              style={{ backgroundColor: done ? "#10b981" : primaryColor }}
              className="h-full rounded-full"
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
            <span>{done ? "120 KB / 120 KB" : "52 KB / 120 KB"}</span>
            <span className="inline-flex items-center gap-1 opacity-75">
              {done ? (
                <>
                  <RotateCcw className="size-2.5" strokeWidth={2} />
                  <span>Replay</span>
                </>
              ) : (
                <span>+2 queued</span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* SUBTLE STACKED QUEUE SHEET 1 */}
      <motion.div
        animate={hovered ? { y: 2 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="pointer-events-none relative z-10 -mt-2 h-3.5 w-[92%] rounded-b-[13px] bg-white/85 shadow-[0_6px_14px_-8px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.05] dark:bg-[#111114] dark:shadow-none dark:ring-0"
      />

      {/* SUBTLE STACKED QUEUE SHEET 2 */}
      <motion.div
        animate={hovered ? { y: 4 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="pointer-events-none relative z-0 -mt-2 h-3.5 w-[84%] rounded-b-[12px] bg-white/65 ring-1 ring-black/[0.04] dark:bg-[#0e0e11] dark:ring-0"
      />
    </div>
  );
}
