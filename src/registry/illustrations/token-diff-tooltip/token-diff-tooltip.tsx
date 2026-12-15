"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface TokenDiffTooltipProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

type HighlightId = "latency" | "fade";

const TOOLTIP_META: Record<
  HighlightId,
  { text: string; delta: string; leftClass: string }
> = {
  latency: {
    text: "14 edge POPs",
    delta: "-28ms",
    leftClass: "left-12",
  },
  fade: {
    text: "0 layout shift",
    delta: "60fps",
    leftClass: "left-[168px]",
  },
};

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function TokenDiffTooltip({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: TokenDiffTooltipProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeId, setActiveId] = useState<HighlightId>("latency");
  const latencyRef = useRef<HTMLButtonElement | null>(null);
  const fadeRef = useRef<HTMLButtonElement | null>(null);

  const handleFocus = (id: HighlightId, triggerDust = false) => {
    if (!interactive) return;
    if (id !== activeId) {
      setActiveId(id);
      if (soundEnabled) playSound("tick");
    }
    if (triggerDust && fadeEnabled) {
      const targetEl = id === "latency" ? latencyRef.current : fadeRef.current;
      if (targetEl) {
        triggerPixelCoalescence({
          element: targetEl,
          label: id === "latency" ? "p99 < 42ms" : "zero-CLS fade",
          accent: id === "latency" ? primaryColor : "#10b981",
          intensity: "subtle",
          maxParticles: 280,
        });
      }
    }
  };

  const tip = TOOLTIP_META[activeId];

  return (
    /* ANCHORED OUTER BASE — ULTRA-MINIMAL SINGLE-ROW FLOATING TOOLTIP */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[366px] pt-8 pb-1 font-sans select-none",
        className
      )}
    >
      {/* MINIMAL SINGLE-LINE FLOATING TOOLTIP */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeId}
          initial={
            fadeEnabled
              ? { opacity: 0, y: 4, filter: "blur(2px)" }
              : { opacity: 0, y: 4 }
          }
          animate={
            fadeEnabled
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : { opacity: 1, y: 0 }
          }
          exit={
            fadeEnabled
              ? { opacity: 0, y: 2, filter: "blur(2px)" }
              : { opacity: 0, y: 2 }
          }
          transition={{ duration: 0.18, ease: SILK_EASE }}
          className={cn(
            "pointer-events-none absolute top-0 z-20 inline-flex items-center gap-1.5 rounded-[7px] bg-[#141418] px-2.5 py-1 text-[10.5px] text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.34)] dark:bg-[#262630]",
            tip.leftClass
          )}
        >
          <span className="text-white/80 tabular-nums">{tip.text}</span>
          <span className="text-white/30">·</span>
          <span className="font-medium text-emerald-300 tabular-nums">
            {tip.delta}
          </span>
          <span className="absolute -bottom-[3px] left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-[#141418] dark:bg-[#262630]" />
        </motion.div>
      </AnimatePresence>

      {/* ANCHORED EDITORIAL SPEC SHEET */}
      <div className="rounded-[16px] bg-white p-4 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <div className="mb-2.5 flex items-center justify-between text-[10.5px] text-muted-foreground">
          <span className="font-medium text-foreground/85">Release Spec · v2.4</span>
          <span
            className="text-shimmer font-medium"
            style={{ animationDuration: "2.6s" }}
          >
            Verified
          </span>
        </div>

        <p className="text-[13px] leading-[1.72] tracking-[-0.012em] text-foreground/85">
          Edge responses now settle at{" "}
          <button
            ref={latencyRef}
            type="button"
            onClick={() => handleFocus("latency", true)}
            onMouseEnter={() => interactive && handleFocus("latency")}
            style={{
              background:
                activeId === "latency"
                  ? `linear-gradient(180deg, ${primaryColor}2b 0%, ${primaryColor}14 100%)`
                  : `linear-gradient(180deg, ${primaryColor}18 0%, ${primaryColor}0a 100%)`,
              color: primaryColor,
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.65), 0 1px 2px rgba(15,23,42,0.04)",
            }}
            className={cn(
              "inline-flex items-center rounded-[6px] px-1.5 py-[1px] font-medium tabular-nums transition-all duration-200",
              interactive ? "cursor-pointer" : "cursor-default"
            )}
          >
            p99 &lt; 42ms
          </button>{" "}
          while every view transition uses{" "}
          <button
            ref={fadeRef}
            type="button"
            onClick={() => handleFocus("fade", true)}
            onMouseEnter={() => interactive && handleFocus("fade")}
            style={{
              background:
                activeId === "fade"
                  ? "linear-gradient(180deg, rgba(16,185,129,0.24) 0%, rgba(16,185,129,0.11) 100%)"
                  : "linear-gradient(180deg, rgba(16,185,129,0.14) 0%, rgba(16,185,129,0.06) 100%)",
              color: "#059669",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(15,23,42,0.04)",
            }}
            className={cn(
              "inline-flex items-center rounded-[6px] px-1.5 py-[1px] font-medium transition-all duration-200 dark:!text-emerald-400",
              interactive ? "cursor-pointer" : "cursor-default"
            )}
          >
            zero-CLS fade
          </button>{" "}
          across light and dark themes.
        </p>

        {/* QUIET FOOTER WITH VIKAS AVATAR */}
        <div className="mt-3.5 flex items-center justify-between border-t border-black/[0.05] pt-2.5 text-[10.5px] text-muted-foreground dark:border-white/[0.05]">
          <div className="flex items-center gap-1.5">
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas"
              className="size-4.5 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
            <span>Approved by Vikas</span>
          </div>
          <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
            <Check className="size-3" strokeWidth={2.2} />
            <span>Passing</span>
          </span>
        </div>
      </div>
    </div>
  );
}
