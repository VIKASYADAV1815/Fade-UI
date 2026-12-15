"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, GitPullRequest, MessageSquare } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface InlineMentionCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function InlineMentionCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: InlineMentionCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [resolved, setResolved] = useState(false);
  const [hovered, setHovered] = useState(false);

  const toggle = () => {
    if (!interactive) return;
    setResolved((prev) => !prev);
    if (soundEnabled) playSound(resolved ? "tick" : "copy");
  };

  return (
    /* ANCHORED OUTER DOUBLE-BEZEL TRAY — ONLY INNER SHEET LIFTS SUBTLY ON HOVER */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      className={cn(
        "relative mx-auto w-full max-w-[344px] py-2 font-sans select-none",
        className
      )}
    >
      {/* OUTER DOUBLE-BEZEL SOFT TRAY */}
      <div className="rounded-[17px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.05] dark:bg-[#0f0f12] dark:ring-0">
        {/* TOP RECESSED CONTEXT HEADER */}
        <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <GitPullRequest className="size-3 opacity-75" strokeWidth={1.75} />
            <span className="font-medium text-foreground/85">checkout.ts</span>
            <span className="tabular-nums opacity-55">L42</span>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium transition-colors duration-200",
              resolved
                ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                : "bg-black/[0.05] text-muted-foreground dark:bg-white/[0.07]"
            )}
          >
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: resolved ? "#10b981" : primaryColor }}
            />
            <span>{resolved ? "Resolved" : "Review"}</span>
          </span>
        </div>

        {/* INNER FLOATING COMMENT SHEET */}
        <motion.div
          animate={hovered ? { y: -2.5 } : { y: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="rounded-[13px] bg-white p-3.5 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0"
        >
          {/* ACCENTED DIFF SNIPPET */}
          <div
            className="mb-3 flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[11px] tabular-nums transition-colors duration-200"
            style={{
              backgroundColor: resolved
                ? "rgba(16, 185, 129, 0.08)"
                : `${primaryColor}0d`,
            }}
          >
            <span className="text-foreground/80">
              timeoutMs: <span className="font-medium" style={{ color: resolved ? "#059669" : primaryColor }}>120</span>
            </span>
            <span className="text-[10px] text-muted-foreground">-38ms</span>
          </div>

          {/* REVIEWER NOTE */}
          <div className="flex items-start gap-2.5">
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas"
              className="mt-0.5 size-6 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11.5px]">
                <span className="font-medium text-foreground">Vikas</span>
                <span className="text-[10.5px] text-muted-foreground/70">2m ago</span>
              </div>
              <p className="mt-0.5 text-[12px] leading-[1.48] text-muted-foreground">
                Edge fallback hits under 120ms now. Ready to merge.
              </p>
            </div>
          </div>

          {/* ACTION FOOTER */}
          <div className="mt-3.5 flex items-center justify-between pt-2.5 border-t border-black/[0.05] dark:border-white/[0.05]">
            <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
              <MessageSquare className="size-3 opacity-70" strokeWidth={1.75} />
              <span className="tabular-nums">2 replies</span>
            </span>

            <motion.button
              type="button"
              onClick={toggle}
              whileTap={interactive ? { scale: 0.96 } : undefined}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium text-white transition-colors",
                interactive ? "cursor-pointer" : "cursor-default"
              )}
              style={{ backgroundColor: resolved ? "#10b981" : primaryColor }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {resolved ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    className="inline-flex items-center gap-1"
                  >
                    <Check className="size-3" strokeWidth={2.2} />
                    <span>Resolved</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="open"
                    initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                  >
                    Resolve
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
