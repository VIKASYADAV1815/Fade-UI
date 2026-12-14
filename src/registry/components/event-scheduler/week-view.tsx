"use client";

import { useState } from "react";
import { addDays, format, isSameDay, isToday, startOfWeek } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { EVENT_COLORS, EVENT_DOTS } from "./constants";
import type { Event } from "./types";

type WeekViewProps = {
  currentDate: Date;
  selectedDate: Date;
  accent?: string;
  getEventsForDay: (day: Date) => Event[];
  onDateClick: (day: Date) => void;
  onEventClick: (event: Event, e?: React.MouseEvent) => void;
  onMoveEvent: (eventId: string, targetDate: Date) => void;
};

export function WeekView({
  currentDate,
  selectedDate,
  accent = "#2563eb",
  getEventsForDay,
  onDateClick,
  onEventClick,
  onMoveEvent,
}: WeekViewProps) {
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const start = startOfWeek(currentDate);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <div className="overflow-x-auto bg-white dark:bg-[#141416]">
      <div className="grid min-h-[320px] min-w-[540px] grid-cols-7 divide-x divide-black/[0.045] dark:divide-white/[0.05]">
        {days.map((d) => {
          const dayKey = d.toISOString();
          const isSelected = isSameDay(d, selectedDate);
          const today = isToday(d);
          const dayEvents = getEventsForDay(d);
          const isDropTarget = dragOverKey === dayKey;

          return (
            <div
              key={dayKey}
              onClick={() => onDateClick(d)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverKey !== dayKey) setDragOverKey(dayKey);
              }}
              onDragLeave={() => {
                if (dragOverKey === dayKey) setDragOverKey(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const eventId = e.dataTransfer.getData("text/plain");
                setDragOverKey(null);
                if (eventId) onMoveEvent(eventId, d);
              }}
              className={cn(
                "group flex cursor-pointer flex-col gap-2 p-2 transition-colors duration-150 hover:bg-[#fafafa] dark:hover:bg-white/[0.025]",
                isSelected && "bg-[#f8f9fc] dark:bg-[#191c25]",
                isDropTarget &&
                  "bg-foreground/[0.04] ring-1 ring-inset ring-foreground/25 dark:bg-white/[0.06]"
              )}
            >
              <div className="border-b border-black/[0.045] pb-2 pt-0.5 text-center dark:border-white/[0.05]">
                <div className="mb-1 text-[10px] font-medium text-muted-foreground/65">
                  {format(d, "EEE")}
                </div>
                <div
                  style={
                    today
                      ? {
                          backgroundColor: accent,
                          color: "#ffffff",
                        }
                      : undefined
                  }
                  className={cn(
                    "mx-auto inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-[5px] px-1.5 text-[11px] font-medium tabular-nums",
                    !today && "text-foreground/85"
                  )}
                >
                  {format(d, "d")}
                </div>
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto">
                <AnimatePresence initial={false}>
                  {dayEvents.map((event) => (
                    <motion.div
                      key={event.id}
                      layout="position"
                      initial={{ opacity: 0, y: 4, scale: 0.95, filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -5, scale: 0.92, filter: "blur(4px)" }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          e.dataTransfer.setData("text/plain", event.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={(e) => onEventClick(event, e)}
                        className={cn(
                          "relative cursor-grab overflow-hidden rounded-[6px] border py-1.5 pl-2.5 pr-1.5 text-[10px] transition-colors active:cursor-grabbing",
                          EVENT_COLORS[event.type] || EVENT_COLORS.meeting,
                          event.completed && "line-through opacity-55"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute bottom-1.5 left-1 top-1.5 w-[2px] rounded-full",
                            event.completed
                              ? "bg-emerald-500"
                              : EVENT_DOTS[event.type]
                          )}
                        />
                        <div className="flex items-center gap-1 truncate font-medium leading-tight">
                          {event.completed && (
                            <Check className="size-2.5 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                          )}
                          <span className="truncate">{event.title}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[9px] text-muted-foreground tabular-nums">
                          <Clock className="size-2.5" />
                          <span>{format(event.date, "h:mm a")}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {dayEvents.length === 0 && (
                  <div className="flex h-full items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <Plus className="size-3.5 text-muted-foreground/40" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
