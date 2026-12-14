"use client";

import React, { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Plus, RotateCcw } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  MINI_CALENDAR_DAYS,
  OWNER_AVATAR,
  OWNER_EMAIL,
  OWNER_NAME,
  SILK_EASE,
  SPRING_SNAPPY,
  TRACK_MAP,
  TRACKS,
} from "./constants";
import type { CalendarEvent, CalendarTrackId, UnscheduledTask } from "./types";

interface CalendarRailProps {
  focusedDayIndex: number;
  visibleTracks: Record<CalendarTrackId, boolean>;
  events: CalendarEvent[];
  unscheduledTasks: UnscheduledTask[];
  accentColor: string;
  interactive: boolean;
  onSelectDay: (dayIndex: number) => void;
  onToggleTrack: (track: CalendarTrackId) => void;
  onScheduleTask: (task: UnscheduledTask) => void;
  onDismissTask: (task: UnscheduledTask) => void;
  onResetTasks: () => void;
  onOpenCreate: () => void;
}

function UnscheduledTaskRow({
  task,
  interactive,
  onSchedule,
  onDismiss,
}: {
  task: UnscheduledTask;
  interactive: boolean;
  onSchedule: (task: UnscheduledTask) => void;
  onDismiss: (task: UnscheduledTask) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const track = TRACK_MAP[task.track];

  const runFadeAction = (cb: () => void) => {
    if (!interactive) return;
    if (rowRef.current) {
      triggerPixelDispersion({
        element: rowRef.current,
        label: task.title,
        subtitle: task.durationLabel,
        accent: track.color,
        direction: "up-right",
        intensity: "normal",
        durationScale: 0.92,
        maxParticles: 680,
      });
    }
    cb();
  };

  return (
    <motion.div
      ref={rowRef}
      layout
      initial={{ opacity: 0, filter: "blur(3px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.03 },
          height: { duration: 0.24, delay: 0.16, ease: SILK_EASE },
        },
      }}
      transition={{ duration: 0.22, ease: SILK_EASE }}
      className="group flex items-center justify-between gap-1.5 rounded-[7.5px] px-1.5 py-1 text-foreground/80 transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.05]"
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          title="Complete & dissolve"
          aria-label={`Complete ${task.title}`}
          onClick={() => runFadeAction(() => onDismiss(task))}
          className="grid size-3.5 shrink-0 cursor-pointer place-items-center rounded-[4px] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.1] text-transparent transition-colors hover:text-emerald-600 dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-400"
        >
          <Check className="size-2.5" strokeWidth={2.5} />
        </button>
        <div className="min-w-0 leading-[1.22]">
          <p className="truncate text-[10.5px] font-medium tracking-[-0.012em]">
            {task.title}
          </p>
          <div className="mt-0.5 flex items-center gap-1 text-[9px] text-muted-foreground/70 tabular-nums">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: track.color }}
            />
            <span>{task.durationLabel}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        title="Place on schedule"
        onClick={() => runFadeAction(() => onSchedule(task))}
        className="inline-flex h-5 shrink-0 cursor-pointer items-center gap-0.5 rounded-[5px] bg-white px-1.5 text-[9px] font-medium text-foreground/85 opacity-0 shadow-[0_1px_1.5px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] transition-all group-hover:opacity-100 hover:text-foreground dark:bg-[#1e1e26] dark:shadow-none dark:ring-0"
      >
        <span>Slot</span>
        <ArrowRight className="size-2.5" strokeWidth={2} />
      </button>
    </motion.div>
  );
}

export function CalendarRail({
  focusedDayIndex,
  visibleTracks,
  events,
  unscheduledTasks,
  accentColor,
  interactive,
  onSelectDay,
  onToggleTrack,
  onScheduleTask,
  onDismissTask,
  onResetTasks,
  onOpenCreate,
}: CalendarRailProps) {
  const bookedHours = events
    .filter((ev) => visibleTracks[ev.track])
    .reduce((acc, ev) => acc + ev.duration, 0);

  const weeklyCapacity = 40;
  const bookedPct = Math.min(100, Math.round((bookedHours / weeklyCapacity) * 100));
  const focusPct = Math.max(0, 100 - bookedPct);
  const filledSegments = Math.max(
    2,
    Math.min(16, Math.round((focusPct / 100) * 16))
  );

  const weekdayLetters = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    /* EXACT AI WORKSPACE RECESSED SIDEBAR RAIL — ZERO OUTER CARD WRAPPER! */
    <aside className="hidden h-full flex-col justify-between overflow-hidden px-2.5 py-2.5 @min-[700px]:flex">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top Brand + Subtle New Event Button */}
        <div className="flex shrink-0 items-center justify-between px-1.5 py-1">
          <span className="flex items-center gap-1.5 text-[12px] font-medium tracking-[-0.024em] text-foreground">
            <BrandMark size="sm" className="size-[15px]" />
            <span>fade calendar</span>
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenCreate}
            title="Schedule new event (C)"
            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[10px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] transition-colors hover:text-foreground dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-[#22222c]"
          >
            <Plus className="size-2.5" strokeWidth={2.2} />
            <span>Event</span>
          </motion.button>
        </div>

        {/* Compact Recessed Mini Month Navigator */}
        <div className="mt-2 shrink-0 rounded-[9px] bg-black/[0.03] px-2 py-2 dark:bg-[#141419]">
          <div className="mb-1.5 flex items-center justify-between px-0.5">
            <span className="text-[10px] font-medium tracking-[-0.01em] text-foreground/90">
              December 2026
            </span>
            <span className="text-[9px] text-muted-foreground/70 tabular-nums">
              W51
            </span>
          </div>

          <div className="grid grid-cols-7 gap-y-0.5 text-center">
            {weekdayLetters.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                className="text-[8.5px] font-medium text-muted-foreground/60"
              >
                {letter}
              </span>
            ))}

            {MINI_CALENDAR_DAYS.map((cell) => {
              const isFocused =
                cell.dayIndex !== null && cell.dayIndex === focusedDayIndex;
              const isInteractiveCell = cell.dayIndex !== null;

              return (
                <button
                  key={cell.dateNum}
                  type="button"
                  disabled={!isInteractiveCell}
                  onClick={() => {
                    if (interactive && cell.dayIndex !== null) {
                      onSelectDay(cell.dayIndex);
                    }
                  }}
                  className={cn(
                    "relative mx-auto flex size-[22px] flex-col items-center justify-center rounded-[5.5px] text-[9.5px] tabular-nums transition-colors",
                    isInteractiveCell
                      ? "cursor-pointer"
                      : "cursor-default opacity-35",
                    isFocused
                      ? "font-medium text-white"
                      : cell.inActiveWeek
                        ? "font-medium text-foreground/85 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                        : "text-muted-foreground/70"
                  )}
                >
                  {isFocused && (
                    <motion.span
                      layoutId="fade-cal-mini-day"
                      transition={SPRING_SNAPPY}
                      style={{ backgroundColor: accentColor }}
                      className="absolute inset-0 rounded-[5.5px] shadow-[0_1px_2px_rgba(37,99,235,0.28)]"
                    />
                  )}
                  <span className="relative z-10 leading-none">
                    {cell.dateNum}
                  </span>
                  {cell.hasDots && !isFocused && (
                    <span
                      style={
                        cell.isToday
                          ? { backgroundColor: accentColor }
                          : undefined
                      }
                      className={cn(
                        "relative z-10 mt-[1.5px] size-[2.5px] rounded-full",
                        !cell.isToday && "bg-foreground/30 dark:bg-white/30"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unscheduled Queue (1-Click Slot onto Grid + Fade Dissolve) */}
        <div className="mt-3 flex min-h-0 flex-1 flex-col">
          <div className="mb-1 flex shrink-0 items-center justify-between px-1.5 text-[9.5px] font-medium text-muted-foreground/70">
            <span>
              Unscheduled{" "}
              <span className="tabular-nums opacity-75">
                {unscheduledTasks.length}
              </span>
            </span>
            {unscheduledTasks.length === 0 && (
              <button
                type="button"
                onClick={onResetTasks}
                className="inline-flex cursor-pointer items-center gap-0.5 text-[9px] text-foreground/70 hover:text-foreground"
              >
                <RotateCcw className="size-2.5" />
                <span>Refill</span>
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <AnimatePresence initial={false}>
              {unscheduledTasks.length > 0 ? (
                unscheduledTasks.map((task) => (
                  <UnscheduledTaskRow
                    key={task.id}
                    task={task}
                    interactive={interactive}
                    onSchedule={onScheduleTask}
                    onDismiss={onDismissTask}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="px-2 py-3 text-[10px] text-muted-foreground/65"
                >
                  All queued tasks slotted into the week.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Calendar Tracks Filter */}
        <div className="mt-2 shrink-0 pt-1">
          <p className="mb-1 px-1.5 text-[9.5px] font-medium text-muted-foreground/70">
            Calendars
          </p>
          <div className="grid grid-cols-2 gap-1">
            {TRACKS.map((track) => {
              const isOn = visibleTracks[track.id];
              const count = events.filter((e) => e.track === track.id).length;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    if (interactive) onToggleTrack(track.id);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-[6.5px] px-1.5 py-1 text-[10px] transition-all",
                    isOn
                      ? "bg-white/90 font-medium text-foreground shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#191921] dark:shadow-none dark:ring-0"
                      : "text-muted-foreground/60 opacity-65 hover:opacity-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.04]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      style={{
                        backgroundColor: track.color,
                        opacity: isOn ? 1 : 0.35,
                      }}
                      className="size-1.5 shrink-0 rounded-full"
                    />
                    <span className="truncate">{track.label}</span>
                  </span>
                  <span className="text-[9px] text-muted-foreground/65 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER: EXACT AI WORKSPACE DOUBLE-BOXED 16-SEGMENT FOCUS LOAD + VIKAS PRO PROFILE */}
      <div className="shrink-0 pt-2">
        <div className="flex flex-col rounded-[12.5px] bg-[#e6e7ec]/80 p-[3px] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.055] dark:bg-[#08080a] dark:shadow-none dark:ring-0">
          {/* Top Recessed 16-Segment Focus Balance Hardware Micro-Gauge */}
          <div className="px-2 pt-1.5 pb-2">
            <div className="flex items-center justify-between text-[9.5px] tabular-nums">
              <span className="font-medium text-foreground/80">
                Focus balance
              </span>
              <span className="font-medium text-foreground/85">
                {focusPct}%
                <span className="text-muted-foreground/55"> free</span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-1.5 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px] rounded-[4px] bg-black/[0.045] p-[2px] dark:bg-white/[0.04]"
            >
              {Array.from({ length: 16 }).map((_, segIdx) => {
                const isFilled = segIdx < filledSegments;
                return (
                  <motion.span
                    key={segIdx}
                    initial={false}
                    animate={{
                      opacity: isFilled
                        ? 0.62 + (segIdx / 16) * 0.38
                        : 0.16,
                    }}
                    transition={{ duration: 0.25, ease: SILK_EASE }}
                    style={
                      isFilled
                        ? {
                            backgroundColor:
                              focusPct >= 65 ? "#10b981" : accentColor,
                          }
                        : undefined
                    }
                    className={cn(
                      "h-[4.5px] rounded-[1.5px]",
                      !isFilled && "bg-foreground/45 dark:bg-white/35"
                    )}
                  />
                );
              })}
            </div>

            <div className="mt-1 flex items-center justify-between text-[8.5px] text-muted-foreground/65 tabular-nums">
              <span>{bookedHours.toFixed(1)}h booked</span>
              <span>W/D/A views</span>
            </div>
          </div>

          {/* Bottom Inner Crisp Floating White/Matte Profile Sheet with Gold Pro Badge */}
          <div className="flex items-center justify-between gap-2 rounded-[9.5px] bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#15151a] dark:shadow-none dark:ring-0">
            <div className="flex min-w-0 items-center gap-2">
              <div className="relative shrink-0">
                <img
                  src={OWNER_AVATAR}
                  alt={OWNER_NAME}
                  className="size-6.5 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-[1.5px] ring-white dark:ring-[#15151a]" />
              </div>
              <div className="min-w-0 leading-[1.2]">
                <span className="block truncate text-[11px] font-medium tracking-[-0.014em] text-foreground">
                  {OWNER_NAME}
                </span>
                <span className="block truncate text-[9px] text-muted-foreground/75">
                  {OWNER_EMAIL}
                </span>
              </div>
            </div>
            <span className="badge-pro shrink-0 !rounded-[5px] !px-1.5 !py-[1px] !text-[8.5px] !leading-[1.35]">
              Pro
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
