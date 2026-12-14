"use client";

import { useState } from "react";
import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EVENT_COLORS,
  EVENT_DOTS,
  EVENT_HEX,
  PROFILE_DAY,
  USER_IMAGE,
} from "./constants";
import type { Event } from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const VAPOR_SEEDS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: 6 + (i / 13) * 88,
  dx: ((i * 7) % 15) - 7,
  dy: -(12 + ((i * 5) % 14)),
  delay: (i % 5) * 0.025,
  size: 1.4 + (i % 3) * 0.45,
}));

function EvaporatingMonthPill({
  event,
  isDragging,
  onDragStart,
  onDragEnd,
  onClick,
}: {
  event: Event;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onClick: (e: React.MouseEvent) => void;
}) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 3, scale: 0.94, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -5, scale: 0.92, filter: "blur(4px)" }}
      transition={{ duration: 0.32, ease: SILK_EASE }}
      className="relative"
    >
      {/* Microscopic Vapor Burst on Delete / Filter Exit */}
      {!isPresent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          {VAPOR_SEEDS.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0.8, x: 0, y: 0, scale: 1 }}
              animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 0.2 }}
              transition={{ duration: 0.48, delay: p.delay, ease: "easeOut" }}
              style={{
                left: `${p.left}%`,
                top: "50%",
                width: p.size,
                height: p.size,
                backgroundColor: EVENT_HEX[event.type],
              }}
              className="absolute rounded-full"
            />
          ))}
        </span>
      )}

      {/* Full monochrome-pip pill on >= @sm, clean minimal accent bar on mobile */}
      <div
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onClick={onClick}
        title={`${event.title} · Drag to reschedule`}
        className={cn(
          "relative flex cursor-grab items-center gap-1.5 overflow-hidden rounded-[5px] border py-[2px] pl-1.5 pr-1 text-[10px] font-medium leading-tight transition-colors active:cursor-grabbing",
          EVENT_COLORS[event.type] || EVENT_COLORS.meeting,
          isDragging && "opacity-35",
          event.completed && "line-through opacity-55"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "h-2.5 w-[2px] shrink-0 rounded-full",
            event.completed ? "bg-emerald-500" : EVENT_DOTS[event.type]
          )}
        />
        {event.completed && (
          <Check className="hidden size-2.5 shrink-0 text-emerald-600 @sm:inline dark:text-emerald-400" strokeWidth={2.5} />
        )}
        <span className="hidden truncate @sm:inline">{event.title}</span>
        <span className="truncate text-[8.5px] opacity-80 @sm:hidden">
          {event.title.split(" ")[0]}
        </span>
      </div>
    </motion.div>
  );
}

type MonthViewProps = {
  currentDate: Date;
  selectedDate: Date;
  accent?: string;
  getEventsForDay: (day: Date) => Event[];
  onDateClick: (day: Date) => void;
  onEventClick: (event: Event, e?: React.MouseEvent) => void;
  onMoveEvent: (eventId: string, targetDate: Date) => void;
};

export function MonthView({
  currentDate,
  selectedDate,
  accent = "#2563eb",
  getEventsForDay,
  onDateClick,
  onEventClick,
  onMoveEvent,
}: MonthViewProps) {
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const start = startOfWeek(startOfMonth(currentDate));
  const end = endOfWeek(endOfMonth(currentDate));
  const days: Date[] = [];
  let day = start;
  while (day <= end) {
    days.push(day);
    day = addDays(day, 1);
  }

  return (
    <div className="bg-white dark:bg-[#141416]">
      {/* Subtle Weekday Strip */}
      <div className="grid grid-cols-7 border-b border-black/[0.045] px-0.5 dark:border-white/[0.05]">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
          <div
            key={label}
            className="py-1.5 text-center text-[10px] font-medium text-muted-foreground/65"
          >
            <span className="hidden @sm:inline">{label}</span>
            <span className="@sm:hidden">{label.slice(0, 1)}</span>
          </div>
        ))}
      </div>

      {/* Hairline Calendar Grid with Drag & Drop + Evaporating Event Pills */}
      <div className="grid grid-cols-7 divide-x divide-y divide-black/[0.045] dark:divide-white/[0.05]">
        {days.map((d) => {
          const dayKey = d.toISOString();
          const isSelected = isSameDay(d, selectedDate);
          const isCurrentMonth = isSameMonth(d, currentDate);
          const today = isToday(d);
          const dayEvents = getEventsForDay(d);
          const isProfileDay =
            d.getDate() === PROFILE_DAY && isSameMonth(d, currentDate);
          const isDropTarget = dragOverKey === dayKey;

          return (
            <div
              key={dayKey}
              onClick={() => onDateClick(d)}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (dragOverKey !== dayKey) setDragOverKey(dayKey);
              }}
              onDragLeave={() => {
                if (dragOverKey === dayKey) setDragOverKey(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const eventId = e.dataTransfer.getData("text/plain");
                setDragOverKey(null);
                setDraggingId(null);
                if (eventId) onMoveEvent(eventId, d);
              }}
              className={cn(
                "group relative flex min-h-[54px] cursor-pointer flex-col justify-between p-1.5 transition-colors duration-150 hover:bg-[#fafafa] @sm:min-h-[68px] @sm:p-2 dark:hover:bg-white/[0.025]",
                !isCurrentMonth && "opacity-35",
                isSelected && "bg-[#f8f9fc] dark:bg-[#191c25]",
                isDropTarget &&
                  "bg-foreground/[0.04] ring-1 ring-inset ring-foreground/25 dark:bg-white/[0.06] dark:ring-white/25"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  style={
                    today
                      ? {
                          backgroundColor: accent,
                          color: "#ffffff",
                        }
                      : undefined
                  }
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 text-[10.5px] font-medium leading-none tabular-nums",
                    !today && "text-foreground/85"
                  )}
                >
                  {format(d, "d")}
                </span>

                {isProfileDay ? (
                  <div className="size-4.5 shrink-0 overflow-hidden rounded-full ring-1 ring-black/[0.08] @sm:size-5 dark:ring-white/[0.14]">
                    <img
                      src={USER_IMAGE}
                      alt="Vikas Yadav"
                      className="size-full object-cover"
                    />
                  </div>
                ) : (
                  <span className="hidden opacity-0 transition-opacity duration-150 group-hover:opacity-100 @sm:inline">
                    <Plus className="size-3 text-muted-foreground/55" />
                  </span>
                )}
              </div>

              {isProfileDay ? (
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#2563eb]/[0.16] bg-[#2563eb]/[0.06] px-1.5 py-[1.5px] text-[9.5px] font-medium text-[#1d4ed8] dark:border-[#3b82f6]/[0.24] dark:bg-[#3b82f6]/[0.14] dark:text-[#93c5fd]">
                    <span className="size-1.5 rounded-full bg-[#2563eb]" />
                    <span className="hidden @sm:inline">Milestone</span>
                  </span>
                </div>
              ) : (
                <div className="mt-1 space-y-1">
                  <AnimatePresence initial={false}>
                    {dayEvents.slice(0, 2).map((event) => (
                      <EvaporatingMonthPill
                        key={event.id}
                        event={event}
                        isDragging={draggingId === event.id}
                        onDragStart={(e) => {
                          e.stopPropagation();
                          e.dataTransfer.setData("text/plain", event.id);
                          e.dataTransfer.effectAllowed = "move";
                          setDraggingId(event.id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverKey(null);
                        }}
                        onClick={(e) => onEventClick(event, e)}
                      />
                    ))}
                  </AnimatePresence>
                  {dayEvents.length > 2 && (
                    <div className="pl-1 text-[9px] text-muted-foreground/75 tabular-nums">
                      +{dayEvents.length - 2}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
