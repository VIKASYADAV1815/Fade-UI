"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

type SuccessStepProps = {
  totalPaid: number;
  orderNumber: string;
  onReset: () => void;
};

export function SuccessStep({
  totalPaid,
  orderNumber,
  onReset,
}: SuccessStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center py-6 text-center"
    >
      {/* Animated Stroke-Draw Emerald Seal */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 20 }}
        className="mb-4 grid size-14 place-items-center rounded-full bg-emerald-500/12 ring-1 ring-emerald-500/25"
      >
        <div className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_6px_18px_-4px_rgba(16,185,129,0.55)]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-5"
            aria-hidden="true"
          >
            <motion.path
              d="M5 12.5L9.8 17.2L19 7.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </div>
      </motion.div>

      <h2 className="text-[15.5px] font-medium tracking-[-0.02em] text-foreground">
        Order confirmed
      </h2>
      <p className="mt-1 max-w-[230px] text-[11.5px] leading-relaxed text-muted-foreground">
        Your receipt has been dispatched. Reference{" "}
        <span className="font-medium text-foreground tabular-nums">
          #{orderNumber}
        </span>{" "}
        for{" "}
        <span className="font-medium text-foreground tabular-nums">
          ${totalPaid.toFixed(2)}
        </span>
        .
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-black/[0.08] bg-[#f8f8fa] px-3 text-[11.5px] font-medium text-foreground transition-colors hover:bg-black/[0.04] dark:border-white/[0.1] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
      >
        <RotateCcw className="size-3 text-muted-foreground" />
        <span>Start new order</span>
      </button>
    </motion.div>
  );
}
