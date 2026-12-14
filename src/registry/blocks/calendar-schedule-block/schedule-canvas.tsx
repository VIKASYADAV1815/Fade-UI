"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  PanelRight,
  Plus,
  Video,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  CURRENT_DAY_INDEX,
  CURRENT_TIME_HOUR,
  formatHourLabel,
  formatTimeRange,
  HOUR_HEIGHT,
  HOURS,
  SILK_EASE,
  SPRING_SNAPPY,
  START_HOUR,
  TRACK_MAP,
  WEEK_DAYS,
} from "./constants";
import type {
  CalendarAttendee,
  CalendarEvent,
  CalendarTrackId,
  CalendarViewMode,
} from "./types";

interface ScheduleCanvasProps {
  view: CalendarViewMode;
  focusedDayIndex: number;
  events: CalendarEvent[];
  selectedEventId: string | null;
  inspectorOpen: boolean;
  justCreatedId: string | null;
  auraStamp: number;
  auraColor: string;
  accentColor: string;
  interactive: boolean;
  onViewChange: (view: CalendarViewMode) => void;
  onFocusDay: (dayIndex: number) => void;
  onJumpToday: () => void;
  onStepDay: (delta: -1 | 1) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  onSlotClick: (dayIndex: number, hour: number) => void;
  onToggleInspector: () => void;
  onOpenCreate: () => void;
  onJoinCall: (event: CalendarEvent) => void;
  inspectorNode: React.ReactNode;
}

const TRACK_SURFACE_CLASSES: Record<
  CalendarTrackId,
  {
    card: string;
    selected: string;
    time: string;
    meta: string;
    pill: string;
    ring: string;
  }
> = {
  product: {
    card: "bg-gradient-to-b from-[#f4f8ff] to-[#ebf2ff]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#2563eb]/[0.13] hover:from-[#edf4ff] hover:to-[#e3ecff] hover:shadow-[0_3px_10px_-4px_rgba(37,99,235,0.18)] dark:bg-none dark:bg-[#182033] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#1e2840]",
    selected:
      "bg-gradient-to-b from-[#edf4ff] to-[#e2ecff] shadow-[0_4px_14px_-6px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#2563eb]/35 dark:bg-none dark:bg-[#212d47] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(147,197,253,0.12)] dark:ring-0",
    time: "text-[#1d4ed8]/85 dark:text-[#93c5fd]/90",
    meta: "text-[#1e40af]/65 dark:text-[#93c5fd]/65",
    pill: "bg-[#2563eb] text-white shadow-[0_1px_2px_rgba(37,99,235,0.3)]",
    ring: "ring-[#ebf2ff] dark:ring-[#182033]",
  },
  engineering: {
    card: "bg-gradient-to-b from-[#f1fdf7] to-[#e5f9ef]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#10b981]/[0.15] hover:from-[#e8fbf1] hover:to-[#dbf6e8] hover:shadow-[0_3px_10px_-4px_rgba(16,185,129,0.18)] dark:bg-none dark:bg-[#14251f] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#182e27]",
    selected:
      "bg-gradient-to-b from-[#e7fbf0] to-[#daf6e7] shadow-[0_4px_14px_-6px_rgba(16,185,129,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#10b981]/38 dark:bg-none dark:bg-[#1a342c] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(110,231,183,0.12)] dark:ring-0",
    time: "text-[#047857]/85 dark:text-[#6ee7b7]/90",
    meta: "text-[#065f46]/65 dark:text-[#6ee7b7]/65",
    pill: "bg-[#10b981] text-white shadow-[0_1px_2px_rgba(16,185,129,0.3)]",
    ring: "ring-[#e8f9f0] dark:ring-[#14251f]",
  },
  design: {
    card: "bg-gradient-to-b from-[#f8f5ff] to-[#f0eaff]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#7c3aed]/[0.13] hover:from-[#f3edff] hover:to-[#e9e0ff] hover:shadow-[0_3px_10px_-4px_rgba(124,58,237,0.18)] dark:bg-none dark:bg-[#201933] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#271f3e]",
    selected:
      "bg-gradient-to-b from-[#f1eaff] to-[#e7dcff] shadow-[0_4px_14px_-6px_rgba(124,58,237,0.26),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#7c3aed]/35 dark:bg-none dark:bg-[#2d2248] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(196,181,253,0.12)] dark:ring-0",
    time: "text-[#6d28d9]/85 dark:text-[#c4b5fd]/90",
    meta: "text-[#5b21b6]/65 dark:text-[#c4b5fd]/65",
    pill: "bg-[#7c3aed] text-white shadow-[0_1px_2px_rgba(124,58,237,0.3)]",
    ring: "ring-[#f0eaff] dark:ring-[#201933]",
  },
  personal: {
    card: "bg-gradient-to-b from-[#fffaf0] to-[#fef2dc]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#d97706]/[0.15] hover:from-[#fff5e2] hover:to-[#fdebd0] hover:shadow-[0_3px_10px_-4px_rgba(217,119,6,0.18)] dark:bg-none dark:bg-[#272015] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#302719]",
    selected:
      "bg-gradient-to-b from-[#fff4de] to-[#fce7c1] shadow-[0_4px_14px_-6px_rgba(217,119,6,0.26),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#d97706]/38 dark:bg-none dark:bg-[#372c1c] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(252,211,77,0.12)] dark:ring-0",
    time: "text-[#b45309]/85 dark:text-[#fcd34d]/90",
    meta: "text-[#92400e]/65 dark:text-[#fcd34d]/65",
    pill: "bg-[#d97706] text-white shadow-[0_1px_2px_rgba(217,119,6,0.3)]",
    ring: "ring-[#fef2dc] dark:ring-[#272015]",
  },
};

function AvatarStack({
  attendees,
  max = 3,
  ringClass = "ring-white dark:ring-[#16161b]",
}: {
  attendees: CalendarAttendee[];
  max?: number;
  ringClass?: string;
}) {
  const shown = attendees.slice(0, max);
  const extra = Math.max(0, attendees.length - max);

  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((person) =>
        person.avatar ? (
          <img
            key={person.id}
            src={person.avatar}
            alt={person.name}
            title={person.name}
            loading="lazy"
            className={cn(
              "size-[18px] rounded-full object-cover ring-[1.5px]",
              ringClass
            )}
          />
        ) : (
          <span
            key={person.id}
            title={person.name}
            style={{ backgroundColor: person.tint }}
            className={cn(
              "grid size-[18px] place-items-center rounded-full text-[7.5px] font-medium text-white ring-[1.5px]",
              ringClass
            )}
          >
            {person.initials}
          </span>
        )
      )}
      {extra > 0 && (
        <span
          className={cn(
            "grid size-[18px] place-items-center rounded-full bg-black/[0.08] text-[7.5px] font-medium text-foreground/80 ring-[1.5px] dark:bg-white/[0.14] dark:text-white/85",
            ringClass
          )}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}

function WeekEventBlock({
  event,
  isSelected,
  isJustCreated,
  interactive,
  onSelect,
  onJoinCall,
}: {
  event: CalendarEvent;
  isSelected: boolean;
  isJustCreated: boolean;
  interactive: boolean;
  onSelect: (ev: CalendarEvent) => void;
  onJoinCall: (ev: CalendarEvent) => void;
}) {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);
  const track = TRACK_MAP[event.track];
  const surface = TRACK_SURFACE_CLASSES[event.track];

  useEffect(() => {
    if (!isJustCreated || coalescedRef.current || !blockRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!blockRef.current) return;
      triggerPixelCoalescence({
        element: blockRef.current,
        label: event.title,
        subtitle: formatTimeRange(event.startHour, event.duration),
        accent: track.color,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.9,
        maxParticles: 760,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustCreated, event.title, event.startHour, event.duration, track.color]);

  const topPx = (event.startHour - START_HOUR) * HOUR_HEIGHT + 2;
  const heightPx = Math.max(36, event.duration * HOUR_HEIGHT - 4);
  const isTight = heightPx < 62;
  const showFooter = heightPx >= 64;

  return (
    <motion.div
      ref={blockRef}
      data-cal-event={event.id}
      layout="position"
      initial={{ opacity: 0, scale: 0.97, filter: "blur(3px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        scale: 0.96,
        transition: { duration: 0.04 },
      }}
      transition={{ duration: 0.24, ease: SILK_EASE }}
      style={{ top: `${topPx}px`, height: `${heightPx}px` }}
      onClick={(e) => {
        e.stopPropagation();
        if (interactive) onSelect(event);
      }}
      className={cn(
        "group absolute inset-x-[3.5px] z-10 flex cursor-pointer flex-col justify-between overflow-hidden rounded-[8.5px] py-1.5 pr-2 pl-2.5 text-left transition-all duration-150",
        isSelected ? surface.selected : surface.card
      )}
    >
      {/* Crisp 2.5px Left Track Spine */}
      <span
        style={{ backgroundColor: track.color }}
        className="pointer-events-none absolute inset-y-[5px] left-[3.5px] w-[2.5px] rounded-full opacity-90"
      />

      <div className="min-w-0">
        <div className="flex items-start justify-between gap-1">
          <p
            className={cn(
              "text-[10.5px] leading-[1.22] font-medium tracking-[-0.014em] text-foreground",
              isTight ? "truncate" : "line-clamp-2"
            )}
          >
            {event.title}
          </p>
          {event.isLive ? (
            <span
              style={{ backgroundColor: track.color }}
              className="mt-0.5 size-1.5 shrink-0 rounded-full"
              title="Live now"
            />
          ) : (
            event.meetingUrl &&
            isTight && (
              <Video
                className={cn("mt-0.5 size-2.5 shrink-0 opacity-65", surface.time)}
                strokeWidth={2}
              />
            )
          )}
        </div>

        {/* Always show crisp time range — even on 1h blocks */}
        <p
          className={cn(
            "mt-0.5 truncate text-[9px] font-medium tabular-nums",
            surface.time
          )}
        >
          {formatTimeRange(event.startHour, event.duration)}
        </p>
      </div>

      {showFooter && (
        <div className="mt-1 flex items-center justify-between gap-1">
          <AvatarStack
            attendees={event.attendees}
            max={3}
            ringClass={surface.ring}
          />
          {event.isLive && event.meetingUrl ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (interactive) onJoinCall(event);
              }}
              className={cn(
                "inline-flex h-[18px] shrink-0 cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 text-[8.5px] font-medium transition-opacity hover:opacity-90",
                surface.pill
              )}
            >
              <Video className="size-2.5" strokeWidth={2.2} />
              <span>Join</span>
            </button>
          ) : (
            <span
              className={cn(
                "truncate text-[8.5px] font-medium",
                surface.meta
              )}
            >
              {event.meetingUrl ? "Meet" : "Focus"}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function ScheduleCanvas({
  view,
  focusedDayIndex,
  events,
  selectedEventId,
  inspectorOpen,
  justCreatedId,
  auraStamp,
  auraColor,
  accentColor,
  interactive,
  onViewChange,
  onFocusDay,
  onJumpToday,
  onStepDay,
  onSelectEvent,
  onSlotClick,
  onToggleInspector,
  onOpenCreate,
  onJoinCall,
  inspectorNode,
}: ScheduleCanvasProps) {
  const activeDay = WEEK_DAYS[focusedDayIndex] ?? WEEK_DAYS[1];
  const dayEvents = events
    .filter((e) => e.dayIndex === focusedDayIndex)
    .sort((a, b) => a.startHour - b.startHour);

  const nowTopPx = (CURRENT_TIME_HOUR - START_HOUR) * HOUR_HEIGHT;
  const totalGridHeight = HOURS.length * HOUR_HEIGHT;

  return (
    /* EXACT AI WORKSPACE FLOATING PURE-WHITE / MATTE RIGHT SHEET */
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-white @min-[700px]:my-1.5 @min-[700px]:mr-1.5 @min-[700px]:h-[calc(100%-12px)] @min-[700px]:rounded-[10px] @min-[700px]:shadow-[0_1px_2px_rgba(15,23,42,0.035)] @min-[700px]:ring-1 @min-[700px]:ring-black/[0.045] dark:bg-[#16161b] dark:shadow-none dark:ring-0">
      {/* Bayer 4x4 Silky Wave Aura — ZERO beam on load, ripples gently on interactions */}
      <DitherTopAura
        stamp={auraStamp}
        accentColor={auraColor}
        roundedClassName="@min-[700px]:rounded-[10px]"
      />

      {/* Minimal Top Toolbar */}
      <header className="relative z-10 flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-black/[0.05] px-3.5 dark:border-white/[0.055]">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-[12.5px] font-medium tracking-[-0.02em] text-foreground">
              December 2026
            </h2>
            <span className="hidden rounded-[5px] bg-black/[0.045] px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground/85 tabular-nums @min-[640px]:inline-block dark:bg-white/[0.06]">
              IST · +5:30
            </span>
          </div>

          <div className="flex items-center gap-0.5 pl-1">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => interactive && onStepDay(-1)}
              className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
            >
              <ChevronLeft className="size-3.5" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => interactive && onJumpToday()}
              className="h-6 cursor-pointer rounded-[6px] px-2 text-[10.5px] font-medium text-foreground/80 transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
            >
              Today
            </button>
            <button
              type="button"
              aria-label="Next day"
              onClick={() => interactive && onStepDay(1)}
              className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
            >
              <ChevronRight className="size-3.5" strokeWidth={1.9} />
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Gliding View Switcher */}
          <div className="flex items-center rounded-[7.5px] bg-black/[0.04] p-[2px] dark:bg-[#101014]">
            {(
              [
                { id: "week", label: "Week" },
                { id: "day", label: "Day" },
                { id: "agenda", label: "Agenda" },
              ] as const
            ).map((tab) => {
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => interactive && onViewChange(tab.id)}
                  className={cn(
                    "relative h-[22px] cursor-pointer rounded-[5.5px] px-2 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground/85"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="fade-cal-view-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045] dark:bg-[#23232c] dark:shadow-none dark:ring-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => interactive && onToggleInspector()}
            title={inspectorOpen ? "Close inspector" : "Open event inspector"}
            className={cn(
              "grid size-6.5 cursor-pointer place-items-center rounded-[6.5px] transition-colors",
              inspectorOpen
                ? "bg-black/[0.06] text-foreground dark:bg-white/[0.1]"
                : "text-muted-foreground hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
            )}
          >
            <PanelRight className="size-3.5" strokeWidth={1.85} />
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => interactive && onOpenCreate()}
            style={{ backgroundColor: accentColor }}
            className="hidden h-6.5 cursor-pointer items-center gap-1 rounded-[6.5px] px-2.5 text-[10.5px] font-medium text-white shadow-[0_1px_2px_rgba(37,99,235,0.24)] transition-opacity hover:opacity-92 @min-[640px]:inline-flex"
          >
            <Plus className="size-3" strokeWidth={2.2} />
            <span>New</span>
          </motion.button>
        </div>
      </header>

      {/* Main Split Workspace: Schedule View + Spring Event Inspector */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {/* ================= WEEK VIEW ================= */}
            {view === "week" && (
              <motion.div
                key="week-view"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                {/* Scroll Container (Horizontal + Vertical) */}
                <div className="min-h-0 flex-1 overflow-auto [scrollbar-width:thin]">
                  <div className="min-w-[500px]">
                    {/* Sticky Weekday Headers */}
                    <div className="sticky top-0 z-20 grid grid-cols-[48px_repeat(5,minmax(0,1fr))] border-b border-black/[0.05] bg-white/95 backdrop-blur-sm dark:border-white/[0.055] dark:bg-[#16161b]/95">
                      <div className="flex items-center justify-center text-[9px] font-medium text-muted-foreground/55 tabular-nums">
                        IST
                      </div>
                      {WEEK_DAYS.map((day) => {
                        const isFocused = day.index === focusedDayIndex;
                        const dayCount = events.filter(
                          (ev) => ev.dayIndex === day.index
                        ).length;

                        return (
                          <button
                            key={day.index}
                            type="button"
                            onClick={() => interactive && onFocusDay(day.index)}
                            onDoubleClick={() => {
                              if (!interactive) return;
                              onFocusDay(day.index);
                              onViewChange("day");
                            }}
                            title="Click to focus · Double-click for Day view"
                            className={cn(
                              "relative flex cursor-pointer items-center justify-between border-l border-black/[0.045] px-2.5 py-2 text-left transition-colors dark:border-white/[0.045]",
                              isFocused
                                ? "bg-black/[0.02] dark:bg-white/[0.025]"
                                : "hover:bg-black/[0.015] dark:hover:bg-white/[0.018]"
                            )}
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "text-[10px] font-medium",
                                  day.isToday
                                    ? "text-foreground"
                                    : "text-muted-foreground/80"
                                )}
                              >
                                {day.shortLabel}
                              </span>
                              <span
                                style={
                                  day.isToday
                                    ? { backgroundColor: accentColor }
                                    : undefined
                                }
                                className={cn(
                                  "inline-flex size-5 items-center justify-center rounded-full text-[10.5px] font-medium tabular-nums",
                                  day.isToday
                                    ? "text-white"
                                    : isFocused
                                      ? "bg-black/[0.07] text-foreground dark:bg-white/[0.1]"
                                      : "text-foreground/85"
                                )}
                              >
                                {day.dateNum}
                              </span>
                            </div>

                            <span className="text-[9px] text-muted-foreground/55 tabular-nums">
                              {dayCount}
                            </span>

                            {isFocused && (
                              <motion.span
                                layoutId="fade-cal-day-underline"
                                transition={SPRING_SNAPPY}
                                style={{ backgroundColor: accentColor }}
                                className="absolute inset-x-0 bottom-0 h-[1.5px]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hourly Grid Body */}
                    <div
                      className="relative grid grid-cols-[48px_repeat(5,minmax(0,1fr))]"
                      style={{ height: `${totalGridHeight}px` }}
                    >
                      {/* Left Time Gutter */}
                      <div className="relative select-none">
                        {HOURS.map((hour, idx) => (
                          <div
                            key={hour}
                            style={{
                              top: `${idx * HOUR_HEIGHT}px`,
                              height: `${HOUR_HEIGHT}px`,
                            }}
                            className="absolute inset-x-0 pr-2 text-right"
                          >
                            <span
                              className={cn(
                                "inline-block text-[9px] font-medium text-muted-foreground/60 tabular-nums",
                                idx === 0 ? "translate-y-1" : "-translate-y-1.5"
                              )}
                            >
                              {formatHourLabel(hour)}
                            </span>
                          </div>
                        ))}

                        {/* Current Time Pill in Gutter */}
                        <div
                          style={{ top: `${nowTopPx}px` }}
                          className="pointer-events-none absolute right-1.5 z-20 -translate-y-1/2 rounded-[4px] bg-rose-500 px-1 py-[1px] text-[8px] font-medium text-white tabular-nums"
                        >
                          11:20
                        </div>
                      </div>

                      {/* 5 Weekday Columns */}
                      {WEEK_DAYS.map((day) => {
                        const colEvents = events.filter(
                          (e) => e.dayIndex === day.index
                        );
                        const isFocused = day.index === focusedDayIndex;

                        return (
                          <div
                            key={day.index}
                            className={cn(
                              "relative border-l border-black/[0.045] dark:border-white/[0.045]",
                              isFocused && "bg-black/[0.012] dark:bg-white/[0.012]"
                            )}
                          >
                            {/* Clickable Hourly Slots */}
                            {HOURS.map((hour, idx) => (
                              <button
                                key={hour}
                                type="button"
                                onClick={() =>
                                  interactive && onSlotClick(day.index, hour)
                                }
                                style={{
                                  top: `${idx * HOUR_HEIGHT}px`,
                                  height: `${HOUR_HEIGHT}px`,
                                }}
                                className="group/slot absolute inset-x-0 cursor-pointer border-b border-black/[0.04] text-left transition-colors hover:bg-black/[0.022] dark:border-white/[0.04] dark:hover:bg-white/[0.025]"
                              >
                                <span className="pointer-events-none ml-1.5 mt-1 inline-flex items-center gap-0.5 rounded-[4px] bg-white/90 px-1 py-[1px] text-[8.5px] font-medium text-muted-foreground/75 opacity-0 shadow-[0_1px_1.5px_rgba(0,0,0,0.04)] transition-opacity group-hover/slot:opacity-100 dark:bg-[#1e1e26]">
                                  <Plus className="size-2" />
                                  <span className="tabular-nums">
                                    {formatHourLabel(hour)}
                                  </span>
                                </span>
                              </button>
                            ))}

                            {/* Live Current-Time Needle on Today Column */}
                            {day.index === CURRENT_DAY_INDEX && (
                              <div
                                style={{ top: `${nowTopPx}px` }}
                                className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                              >
                                <span className="-ml-[3.5px] size-[7px] rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#16161b]" />
                                <span className="h-[1.5px] flex-1 bg-rose-500/85" />
                              </div>
                            )}

                            {/* Scheduled Events */}
                            <AnimatePresence initial={false}>
                              {colEvents.map((ev) => (
                                <WeekEventBlock
                                  key={ev.id}
                                  event={ev}
                                  isSelected={ev.id === selectedEventId}
                                  isJustCreated={ev.id === justCreatedId}
                                  interactive={interactive}
                                  onSelect={onSelectEvent}
                                  onJoinCall={onJoinCall}
                                />
                              ))}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================= DAY VIEW ================= */}
            {view === "day" && (
              <motion.div
                key={`day-view-${focusedDayIndex}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                {/* Day Strip Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-black/[0.045] px-4 py-2.5 dark:border-white/[0.05]">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{
                        backgroundColor: activeDay.isToday
                          ? accentColor
                          : undefined,
                      }}
                      className={cn(
                        "grid size-8 place-items-center rounded-[8px] text-[13px] font-medium tabular-nums",
                        activeDay.isToday
                          ? "text-white"
                          : "bg-black/[0.05] text-foreground dark:bg-white/[0.08]"
                      )}
                    >
                      {activeDay.dateNum}
                    </span>
                    <div className="leading-[1.2]">
                      <h3 className="text-[13px] font-medium tracking-[-0.016em] text-foreground">
                        {activeDay.fullLabel}, December {activeDay.dateNum}
                      </h3>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums">
                        {dayEvents.length}{" "}
                        {dayEvents.length === 1 ? "session" : "sessions"} ·{" "}
                        {dayEvents
                          .reduce((acc, e) => acc + e.duration, 0)
                          .toFixed(1)}
                        h scheduled
                      </p>
                    </div>
                  </div>

                  {/* Quick Weekday Pills */}
                  <div className="hidden items-center gap-1 @min-[640px]:flex">
                    {WEEK_DAYS.map((d) => (
                      <button
                        key={d.index}
                        type="button"
                        onClick={() => interactive && onFocusDay(d.index)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2 py-1 text-[10px] font-medium tabular-nums transition-colors",
                          d.index === focusedDayIndex
                            ? "bg-black/[0.07] text-foreground dark:bg-white/[0.11]"
                            : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.05]"
                        )}
                      >
                        {d.shortLabel} {d.dateNum}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spacious Day Focus Timeline */}
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3.5 [scrollbar-width:thin]">
                  {dayEvents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-[10px] bg-black/[0.025] py-14 text-center dark:bg-[#111116]">
                      <CalendarDays
                        className="size-6 text-muted-foreground/50"
                        strokeWidth={1.6}
                      />
                      <p className="mt-2 text-[12px] font-medium text-foreground/85">
                        Clear focus day
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        No meetings booked on {activeDay.fullLabel}.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          interactive && onSlotClick(focusedDayIndex, 10)
                        }
                        className="mt-3 inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-foreground px-3 text-[11px] font-medium text-background transition-opacity hover:opacity-90"
                      >
                        <Plus className="size-3" />
                        <span>Schedule block</span>
                      </button>
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {dayEvents.map((ev) => {
                        const track = TRACK_MAP[ev.track];
                        const surface = TRACK_SURFACE_CLASSES[ev.track];
                        const isSelected = ev.id === selectedEventId;

                        return (
                          <motion.div
                            key={ev.id}
                            data-cal-event={ev.id}
                            layout
                            initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, transition: { duration: 0.04 } }}
                            transition={{ duration: 0.22, ease: SILK_EASE }}
                            onClick={() => interactive && onSelectEvent(ev)}
                            className={cn(
                              "relative flex cursor-pointer items-start justify-between gap-3 rounded-[10px] py-3 pr-3.5 pl-4 transition-colors",
                              isSelected ? surface.selected : surface.card
                            )}
                          >
                            <span
                              style={{ backgroundColor: track.color }}
                              className="absolute inset-y-2.5 left-1.5 w-[3px] rounded-full"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    "text-[10.5px] font-medium tabular-nums",
                                    surface.time
                                  )}
                                >
                                  {formatTimeRange(ev.startHour, ev.duration)}
                                </span>
                                <span className="text-[10px] text-muted-foreground/75">
                                  · {ev.location}
                                </span>
                                {ev.isLive && (
                                  <span className="rounded-full bg-rose-500/15 px-1.5 py-[1px] text-[9px] font-medium text-rose-600 dark:text-rose-400">
                                    Live now
                                  </span>
                                )}
                              </div>
                              <h4 className="mt-1 text-[12.5px] font-medium tracking-[-0.014em] text-foreground">
                                {ev.title}
                              </h4>
                              <p className="mt-1 line-clamp-2 text-[11px] leading-[1.45] text-muted-foreground">
                                {ev.notes}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-col items-end justify-between gap-2.5 self-stretch">
                              <AvatarStack attendees={ev.attendees} max={4} />
                              {ev.meetingUrl && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (interactive) onJoinCall(ev);
                                  }}
                                  className={cn(
                                    "inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10px] font-medium transition-opacity hover:opacity-90",
                                    surface.pill
                                  )}
                                >
                                  <Video className="size-2.5" strokeWidth={2.2} />
                                  <span>Join</span>
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  )}

                  {/* Quick Add Open Slot Trigger */}
                  {dayEvents.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        interactive && onSlotClick(focusedDayIndex, 16)
                      }
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[9px] bg-black/[0.025] py-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:bg-[#111116] dark:hover:bg-[#1a1a22]"
                    >
                      <Plus className="size-3.5" />
                      <span>Add block to {activeDay.fullLabel}</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* ================= AGENDA VIEW ================= */}
            {view === "agenda" && (
              <motion.div
                key="agenda-view"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5 [scrollbar-width:thin]"
                style={{
                  maskImage:
                    "linear-gradient(to bottom, black 0%, black 92%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 0%, black 92%, transparent 100%)",
                }}
              >
                <div className="space-y-4 pb-6">
                  {WEEK_DAYS.map((day) => {
                    const list = events
                      .filter((e) => e.dayIndex === day.index)
                      .sort((a, b) => a.startHour - b.startHour);
                    if (list.length === 0) return null;

                    return (
                      <section key={day.index}>
                        <div className="mb-1.5 flex items-center justify-between px-1">
                          <div className="flex items-center gap-2">
                            <span
                              style={
                                day.isToday
                                  ? { backgroundColor: accentColor }
                                  : undefined
                              }
                              className={cn(
                                "inline-flex h-5 items-center rounded-[5px] px-1.5 text-[10px] font-medium tabular-nums",
                                day.isToday
                                  ? "text-white"
                                  : "bg-black/[0.05] text-foreground/85 dark:bg-white/[0.08]"
                              )}
                            >
                              {day.shortLabel} {day.dateNum}
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {day.isToday ? "Today" : day.fullLabel}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground/65 tabular-nums">
                            {list.length} events
                          </span>
                        </div>

                        <div className="space-y-1">
                          {list.map((ev) => {
                            const track = TRACK_MAP[ev.track];
                            const isSelected = ev.id === selectedEventId;
                            return (
                              <motion.div
                                key={ev.id}
                                data-cal-event={ev.id}
                                layout
                                onClick={() => interactive && onSelectEvent(ev)}
                                className={cn(
                                  "flex cursor-pointer items-center justify-between gap-3 rounded-[8.5px] px-2.5 py-2 transition-colors",
                                  isSelected
                                    ? "bg-black/[0.055] dark:bg-[#22222c]"
                                    : "hover:bg-black/[0.03] dark:hover:bg-[#1c1c23]"
                                )}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    style={{ backgroundColor: track.color }}
                                    className="h-6 w-[2.5px] shrink-0 rounded-full"
                                  />
                                  <div className="w-[106px] shrink-0 text-[10.5px] font-medium text-muted-foreground tabular-nums">
                                    {formatTimeRange(ev.startHour, ev.duration)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="truncate text-[11.5px] font-medium tracking-[-0.012em] text-foreground">
                                      {ev.title}
                                    </p>
                                    <p className="truncate text-[10px] text-muted-foreground/75">
                                      {ev.location}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5">
                                  <AvatarStack attendees={ev.attendees} max={3} />
                                  <span className="hidden items-center gap-1 rounded-[5px] bg-black/[0.04] px-1.5 py-0.5 text-[9.5px] text-muted-foreground tabular-nums @min-[640px]:inline-flex dark:bg-white/[0.06]">
                                    <Clock className="size-2.5" />
                                    {Math.round(ev.duration * 60)}m
                                  </span>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Spring-Morphing Split Event Inspector Pane */}
        <AnimatePresence initial={false}>{inspectorNode}</AnimatePresence>
      </div>
    </div>
  );
}
