"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Landmark } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface InvoiceSheetStackProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function InvoiceSheetStack({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: InvoiceSheetStackProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [step, setStep] = useState<number>(3);
  const [hovered, setHovered] = useState(false);

  const settled = step >= 5;

  const handleClick = () => {
    if (!interactive) return;
    setStep((s) => (s >= 5 ? 2 : 5));
    if (soundEnabled) playSound(settled ? "tick" : "copy");
  };

  return (
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      onClick={handleClick}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "relative mx-auto flex w-full max-w-[322px] items-center justify-center py-5 font-sans select-none focus-visible:outline-none",
        interactive ? "cursor-pointer" : "cursor-default",
        className
      )}
    >
      {/* FANNED BACK CARD LEFT */}
      <motion.div
        animate={hovered ? { rotate: -5.5, x: -10, y: 4 } : { rotate: -2.8, x: -4, y: 2 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="pointer-events-none absolute inset-x-4 top-5 bottom-5 rounded-[16px] bg-white/75 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.045] dark:bg-[#0e0e11] dark:shadow-none dark:ring-0"
      />

      {/* FANNED BACK CARD RIGHT */}
      <motion.div
        animate={hovered ? { rotate: 5, x: 10, y: 5 } : { rotate: 2.6, x: 4, y: 3 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="pointer-events-none absolute inset-x-4 top-5 bottom-5 rounded-[16px] bg-white/85 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.05] dark:bg-[#111114] dark:shadow-none dark:ring-0"
      />

      {/* FRONT PAYOUT SETTLEMENT SHEET */}
      <motion.div
        animate={hovered ? { y: -4 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 26 }}
        className="relative z-10 w-full rounded-[16px] bg-white p-4.5 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.065] dark:bg-[#141416] dark:shadow-[0_20px_40px_-18px_rgba(0,0,0,0.75)] dark:ring-0"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10.5px] font-medium text-muted-foreground tabular-nums">
              Payout Batch #084
            </span>
            <div className="mt-1.5 text-[23px] font-medium leading-none tracking-[-0.032em] text-foreground tabular-nums">
              $28,450.00
            </div>
          </div>

          <motion.div
            animate={{ scale: settled ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 450, damping: 24 }}
            className="grid size-8 shrink-0 place-items-center rounded-[10px] transition-colors duration-250"
            style={{
              backgroundColor: settled
                ? "rgba(16, 185, 129, 0.14)"
                : `${primaryColor}14`,
              color: settled ? "#059669" : primaryColor,
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {settled ? (
                <motion.span
                  key="chk"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Check className="size-4" strokeWidth={2.2} />
                </motion.span>
              ) : (
                <motion.span
                  key="bank"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Landmark className="size-4" strokeWidth={1.75} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* 5-SEGMENT LIVE SETTLEMENT METER */}
        <div className="mt-4 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((seg) => {
            const filled = seg <= step;
            return (
              <div
                key={seg}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#efeff2] dark:bg-[#121216]"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleX: filled ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: SILK_EASE }}
                  style={{
                    transformOrigin: "left",
                    backgroundColor: settled ? "#10b981" : primaryColor,
                  }}
                  className="h-full w-full rounded-full"
                />
              </div>
            );
          })}
        </div>

        {/* TRANSFER ROUTE FOOTER */}
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-foreground/85">Treasury</span>
            <ArrowRight className="size-3 opacity-55" strokeWidth={1.75} />
            <span className="tabular-nums">Mercury ·· 4821</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={settled ? "s" : "c"}
              initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className={cn(
                "text-[10.5px] font-medium",
                settled
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-shimmer"
              )}
            >
              {settled ? "Settled" : "Clearing"}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
