"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Link2, Video } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CalendarInviteCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type RsvpOption = "going" | "maybe" | "decline";

const RSVP_OPTIONS: { id: RsvpOption; label: string }[] = [
  { id: "going", label: "Going" },
  { id: "maybe", label: "Maybe" },
  { id: "decline", label: "Decline" },
];

export default function CalendarInviteCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: CalendarInviteCardProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [rsvp, setRsvp] = useState<RsvpOption>("going");
  const [hovered, setHovered] = useState(false);

  const handleSelect = (next: RsvpOption) => {
    if (!interactive) return;
    if (next !== rsvp) {
      setRsvp(next);
      if (soundEnabled) playSound(next === "going" ? "copy" : "tick");
    }
  };

  return (
    /* ANCHORED OUTER SHEET — ONLY INNER RSVP PILL & MICRO-CHIPS ANIMATE */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      className={cn(
        "relative mx-auto w-full max-w-[344px] rounded-[16px] bg-white p-4 font-sans shadow-[0_12px_30px_-14px_rgba(15,23,42,0.14),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] select-none dark:bg-[#141416] dark:shadow-none dark:ring-0",
        className
      )}
    >
      {/* TOP HEADER WITH GRAYISH VIDEO ICON BOX */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10.5px] font-medium text-muted-foreground">
            Meeting Invitation
          </span>
          <h3 className="mt-0.5 text-[14px] font-medium tracking-[-0.02em] text-foreground">
            Design Systems Review
          </h3>
        </div>

        <motion.span
          animate={hovered ? { y: -1.5 } : { y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 26 }}
          className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#f4f4f6] text-foreground/80 ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0"
        >
          <Video className="size-3.5" style={{ color: primaryColor }} strokeWidth={1.8} />
        </motion.span>
      </div>

      {/* SCHEDULE & LINK METADATA */}
      <div className="mt-3.5 space-y-2 text-[11.5px] text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 tabular-nums">
            <Clock className="size-3.5 opacity-65" strokeWidth={1.75} />
            <span>Thu, Dec 18 · 3:00 – 3:30 PM</span>
          </span>
          <span className="text-shimmer text-[10px] font-medium">In 10m</span>
        </div>

        <div className="flex items-center gap-2">
          <Link2 className="size-3.5 opacity-65" strokeWidth={1.75} />
          <span className="truncate text-foreground/80 underline decoration-foreground/20 underline-offset-2">
            meet.fadeui.com/ds-review
          </span>
        </div>
      </div>

      {/* ATTENDEE ROW WITH VIKAS TWITTER AVATAR */}
      <div className="mt-3.5 flex items-center justify-between border-t border-black/[0.05] pt-3 dark:border-white/[0.05]">
        <div className="flex items-center">
          <div className="flex -space-x-1.5">
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas"
              className="size-6 rounded-full object-cover ring-2 ring-white dark:ring-[#141416]"
            />
            <img
              src="https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg"
              alt="Rohan"
              className="size-6 rounded-full object-cover ring-2 ring-white dark:ring-[#141416]"
            />
            <span className="grid size-6 place-items-center rounded-full bg-[#f4f4f6] text-[9.5px] font-medium text-muted-foreground ring-2 ring-white tabular-nums dark:bg-[#202028] dark:ring-[#141416]">
              +3
            </span>
          </div>
        </div>

        {/* GLIDING SEGMENTED RSVP DETENT */}
        <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-[#f4f4f6] p-0.5 dark:bg-[#111115]">
          {RSVP_OPTIONS.map((opt) => {
            const active = rsvp === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt.id)}
                className={cn(
                  "relative rounded-[6px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-rsvp-thumb`}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#23232c] dark:shadow-none"
                  />
                )}
                <span
                  className="relative z-10"
                  style={{
                    color: active && opt.id === "going" ? primaryColor : undefined,
                  }}
                >
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
