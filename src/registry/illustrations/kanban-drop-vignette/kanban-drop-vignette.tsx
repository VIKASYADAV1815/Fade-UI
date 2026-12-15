"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageSquare } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface KanbanDropVignetteProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SPRING_LERP = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
  mass: 0.85,
};

export default function KanbanDropVignette({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: KanbanDropVignetteProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [dropped, setDropped] = useState(false);
  const [hovered, setHovered] = useState(false);

  const toggleDrop = () => {
    if (!interactive) return;
    setDropped((prev) => !prev);
    if (soundEnabled) playSound("tap");
  };

  return (
    /* ANCHORED DOUBLE-BEZEL OUTER BOX WITH FEATHERED BOTTOM FADE */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      onClick={toggleDrop}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          toggleDrop();
        }
      }}
      className={cn(
        "relative mx-auto w-full max-w-[388px] rounded-[18px] bg-[#f4f4f6] p-[5px] font-sans ring-1 ring-black/[0.055] select-none focus-visible:outline-none dark:bg-[#0f0f12] dark:ring-0",
        interactive ? "cursor-pointer" : "cursor-default",
        className
      )}
      style={{
        maskImage: "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
      }}
    >
      {/* INNER CRISP DOUBLE-BORDERED BOARD SHEET */}
      <div className="relative grid w-full grid-cols-2 gap-2.5 rounded-[13px] bg-white/85 p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.05] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* LEFT COLUMN: IN PROGRESS */}
        <div className="flex flex-col gap-2 rounded-[11px] bg-black/[0.025] p-2 dark:bg-[#101014]">
        <div className="flex items-center justify-between px-0.5 text-[10.5px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-amber-500/80" />
            <span>In Progress</span>
          </span>
          <span className="tabular-nums opacity-65">{dropped ? 1 : 2}</span>
        </div>

        {/* RECESSED PLACEHOLDER SLOT */}
        <div className="h-[82px] rounded-[11px] border border-dashed border-black/[0.08] bg-black/[0.015] dark:border-white/[0.07] dark:bg-[#0f0f12]" />

        {/* SECOND RESTING CARD FADING OUT AT BOTTOM */}
        <div className="rounded-[11px] bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.05] dark:bg-[#1c1c22] dark:shadow-none dark:ring-0">
          <div className="mb-1 inline-flex rounded-[4px] bg-[#f4f4f6] px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground dark:bg-[#23232c]">
            Infra
          </div>
          <div className="text-[11.5px] font-medium leading-snug tracking-[-0.012em] text-foreground/85">
            Optimize edge cache
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <img
                src="https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg"
                alt="Rohan"
                className="size-4 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
              />
              <span className="text-[10px] text-muted-foreground">Rohan</span>
            </div>
            <span className="inline-flex items-center gap-0.5 text-[9.5px] text-muted-foreground/65 tabular-nums">
              <MessageSquare className="size-2.5" strokeWidth={1.75} />
              <span>2</span>
            </span>
          </div>
        </div>
      </div>

        {/* RIGHT COLUMN: READY FOR REVIEW */}
        <div className="flex flex-col gap-2 rounded-[11px] bg-black/[0.025] p-2 dark:bg-[#101014]">
        <div className="flex items-center justify-between px-0.5 text-[10.5px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500/80" />
            <span>Ready for Review</span>
          </span>
          <span className="tabular-nums opacity-65">{dropped ? 1 : 0}</span>
        </div>

        {/* DOTTED DROP TARGET */}
        <div
          className="flex h-[82px] items-center justify-center rounded-[11px] border border-dashed transition-colors duration-250"
          style={{
            borderColor: dropped ? "transparent" : `${primaryColor}55`,
            backgroundColor: dropped ? "transparent" : `${primaryColor}08`,
          }}
        >
          {!dropped && (
            <span
              className="text-[11px] font-medium tracking-[-0.01em]"
              style={{ color: primaryColor }}
            >
              Drop here
            </span>
          )}
        </div>

        <div className="rounded-[11px] bg-white/70 p-2.5 ring-1 ring-black/[0.04] dark:bg-[#191920] dark:ring-0">
          <div className="mb-1 inline-flex rounded-[4px] bg-[#f4f4f6] px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground/80 dark:bg-[#23232c]">
            Design
          </div>
          <div className="text-[11px] font-medium leading-snug tracking-[-0.012em] text-foreground/65">
            Polish empty states
          </div>
          <div className="mt-1.5 text-[9.5px] text-muted-foreground/55">
            Updated 12m ago
          </div>
        </div>
      </div>

        {/* INNER FLOATING CARD — ONLY THIS LERPS & TILTS SMOOTHLY */}
        <motion.div
          initial={false}
          animate={
            dropped
              ? { x: 180, y: 0, rotate: 0, scale: 1 }
              : hovered
                ? { x: 11, y: -5, rotate: -3.6, scale: 1.025 }
                : { x: 2, y: -2, rotate: -2.4, scale: 1.015 }
          }
          transition={SPRING_LERP}
          className="pointer-events-none absolute top-[38px] left-[18px] z-20 w-[160px] rounded-[11px] bg-white p-2.5 shadow-[0_16px_30px_-10px_rgba(15,23,42,0.18),0_2px_6px_-2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.07] dark:bg-[#23232c] dark:shadow-[0_20px_36px_-12px_rgba(0,0,0,0.75)] dark:ring-0"
        >
        <div className="mb-1 flex items-center justify-between">
          <span
            className="inline-flex rounded-[4px] px-1.5 py-[1px] text-[9px] font-medium"
            style={{
              backgroundColor: dropped ? "rgba(16, 185, 129, 0.12)" : `${primaryColor}14`,
              color: dropped ? "#059669" : primaryColor,
            }}
          >
            Auth
          </span>
          <span className="inline-flex items-center gap-0.5 text-[9.5px] text-muted-foreground tabular-nums">
            <CheckCircle2 className="size-2.5 opacity-70" strokeWidth={1.8} />
            <span>{dropped ? "3/3" : "2/3"}</span>
          </span>
        </div>

        <div className="text-[11.5px] font-medium leading-[1.35] tracking-[-0.014em] text-foreground">
          Implement passkey login flow
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas"
              className="size-4 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
            <span className="text-[10px] text-muted-foreground">Vikas</span>
          </div>
            <span
              className="size-1.5 rounded-full transition-colors duration-200"
              style={{ backgroundColor: dropped ? "#10b981" : primaryColor }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
