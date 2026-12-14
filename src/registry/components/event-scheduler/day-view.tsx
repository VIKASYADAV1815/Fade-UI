"use client";

import { format } from "date-fns";
import { Check, Clock, MapPin, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EVENT_COLORS, EVENT_DOTS } from "./constants";
import type { Event } from "./types";

type DayViewProps = {
  selectedDate: Date;
  accent?: string;
  getEventsForDay: (day: Date) => Event[];
  onAddEvent: () => void;
  onEventClick: (event: Event) => void;
  onToggleComplete: (eventId: string, e: React.MouseEvent) => void;
};

export function DayView({
  selectedDate,
  accent,
  getEventsForDay,
  onAddEvent,
  onEventClick,
  onToggleComplete,
}: DayViewProps) {
  const dayEvents = [...getEventsForDay(selectedDate)].sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );

  return (
    <div className="min-h-[320px] bg-white p-4 @sm:p-5 dark:bg-[#141416]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[13.5px] font-medium tracking-[-0.02em] text-foreground">
            {format(selectedDate, "EEEE")}
          </h3>
          <span className="text-[11.5px] text-muted-foreground/70 tabular-nums">
            {format(selectedDate, "MMMM d, yyyy")}
          </span>
        </div>

        <button
          type="button"
          onClick={onAddEvent}
          style={
            accent && accent !== "#2563eb"
              ? { backgroundColor: accent, color: "#ffffff" }
              : undefined
          }
          className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] bg-foreground px-2.5 text-[11px] font-medium text-background transition-opacity hover:opacity-90"
        >
          <Plus className="size-3" strokeWidth={2.2} />
          <span>New</span>
        </button>
      </div>

      {dayEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-black/[0.08] py-14 text-muted-foreground/70 dark:border-white/[0.08]">
          <Clock className="mb-2 size-4 opacity-50" />
          <p className="text-[12px] font-medium">No events scheduled</p>
        </div>
      ) : (
        /* Minimal Architectural Timeline Rail */
        <div className="relative pl-5">
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-[6px] top-3 w-px bg-black/[0.09] dark:bg-white/[0.12]"
          />

          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {dayEvents.map((event, i) => (
                <motion.div
                  key={event.id}
                  layout="position"
                  initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, scale: 0.96, filter: "blur(4px)" }}
                  transition={{
                    delay: i * 0.03,
                    duration: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => onEventClick(event)}
                  className="group relative flex cursor-pointer items-center justify-between gap-3 rounded-[9px] border border-black/[0.065] bg-[#fafafa]/70 px-3 py-2.5 transition-[border-color,background-color,box-shadow] hover:border-black/[0.12] hover:bg-white hover:shadow-[0_2px_8px_-3px_rgba(15,23,42,0.07)] dark:border-white/[0.07] dark:bg-white/[0.025] dark:hover:border-white/[0.14] dark:hover:bg-white/[0.045]"
                >
                  {/* Interactive Completion Dot */}
                  <button
                    type="button"
                    title={event.completed ? "Mark incomplete" : "Mark complete"}
                    onClick={(e) => onToggleComplete(event.id, e)}
                    className={cn(
                      "absolute -left-[20px] grid size-3.5 cursor-pointer place-items-center rounded-full ring-[3px] ring-white transition-transform hover:scale-110 dark:ring-[#15151a]",
                      event.completed
                        ? "bg-emerald-500 text-white"
                        : EVENT_DOTS[event.type]
                    )}
                  >
                    {event.completed && (
                      <Check className="size-2" strokeWidth={3} />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "truncate text-[12.5px] font-medium text-foreground",
                          event.completed && "text-muted-foreground line-through"
                        )}
                      >
                        {event.title}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-[5px] border px-1.5 py-[1px] text-[10px] font-medium capitalize",
                          EVENT_COLORS[event.type]
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            EVENT_DOTS[event.type]
                          )}
                        />
                        {event.type}
                      </span>
                    </div>
                    {event.location && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground/75">
                        <MapPin className="size-2.5" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                    {event.duration && (
                      <span className="hidden rounded-[5px] bg-black/[0.04] px-1.5 py-0.5 text-[10px] @sm:inline dark:bg-white/[0.06]">
                        {event.duration}
                      </span>
                    )}
                    <span>{format(event.date, "h:mm a")}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
