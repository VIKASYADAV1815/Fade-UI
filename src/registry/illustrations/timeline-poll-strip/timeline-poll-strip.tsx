"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface TimelinePollStripProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  showAvatars?: boolean;
  badge?: string;
}

const EVENTS: TimelineEvent[] = [
  {
    id: "created",
    time: "09:00 AM",
    title: "Release poll opened",
  },
  {
    id: "votes",
    time: "11:30 AM",
    title: "+54 team votes",
    showAvatars: true,
    badge: "Live",
  },
  {
    id: "window",
    time: "02:30 PM",
    title: "Shipping window",
  },
];

export default function TimelinePollStrip({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: TimelinePollStripProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(1);

  const handleSelect = (idx: number) => {
    if (!interactive || idx === activeIdx) return;
    setActiveIdx(idx);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* FRAMELESS OPEN VERTICAL TIMELINE — ZERO OUTER CARD BOX */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[292px] py-3 pl-4 font-sans select-none",
        className
      )}
    >
      {/* VERTICAL HAIRLINE RAIL DEAD-CENTER THROUGH NODE DOTS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-[31.5px] w-px bg-foreground/[0.14] dark:bg-white/[0.12]"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)",
        }}
      />

      <div className="relative flex flex-col gap-3">
        {EVENTS.map((ev, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => handleSelect(idx)}
              onMouseEnter={() => interactive && handleSelect(idx)}
              className={cn(
                "relative flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors",
                interactive ? "cursor-pointer" : "cursor-default"
              )}
            >
              {/* GLIDING ELEVATED PILL SURFACE */}
              {isActive && (
                <motion.span
                  layoutId={`${uid}-timeline-pill`}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="pointer-events-none absolute inset-0 rounded-[12px] bg-white shadow-[0_8px_22px_-10px_rgba(15,23,42,0.14),0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-[0_12px_26px_-10px_rgba(0,0,0,0.65)] dark:ring-0"
                />
              )}

              {/* NODE DOT CENTERED EXACTLY ON RAIL */}
              <span
                className={cn(
                  "relative z-10 grid size-3 shrink-0 place-items-center rounded-full bg-white transition-all duration-200 dark:bg-[#141416]",
                  !isActive && "ring-1 ring-black/[0.18] dark:ring-white/[0.2]"
                )}
                style={{
                  boxShadow: isActive ? `0 0 0 1.5px ${primaryColor}` : undefined,
                }}
              >
                <span
                  className="size-1.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: isActive
                      ? primaryColor
                      : "rgba(115,115,115,0.45)",
                  }}
                />
              </span>

              {/* CONTENT */}
              <div className="relative z-10 flex min-w-0 flex-1 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {ev.showAvatars && (
                    <span className="flex shrink-0 -space-x-1.5">
                      <img
                        src="/testimonials/vikas.webp"
                        alt="Vikas"
                        className="size-5 rounded-full object-cover ring-2 ring-white dark:ring-[#141416]"
                      />
                      <img
                        src="https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg"
                        alt="Aarav"
                        className="size-5 rounded-full object-cover ring-2 ring-white dark:ring-[#141416]"
                      />
                    </span>
                  )}

                  <div className="min-w-0">
                    <div className="text-[9.5px] text-muted-foreground/75 tabular-nums">
                      {ev.time}
                    </div>
                    <div
                      className={cn(
                        "truncate text-[12px] tracking-[-0.014em] transition-colors",
                        isActive
                          ? "font-medium text-foreground"
                          : "font-normal text-muted-foreground"
                      )}
                    >
                      {ev.title}
                    </div>
                  </div>
                </div>

                {ev.badge && (
                  <span
                    className="text-shimmer shrink-0 text-[10px] font-medium"
                    style={{ animationDuration: "2.6s" }}
                  >
                    {ev.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
