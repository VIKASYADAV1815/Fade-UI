"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Plus, RotateCcw } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { CalendarRail } from "./calendar-rail";
import {
  CURRENT_DAY_INDEX,
  END_HOUR,
  formatHourLabel,
  INITIAL_EVENTS,
  INITIAL_UNSCHEDULED_TASKS,
  SILK_EASE,
  START_HOUR,
  TEAM_ATTENDEES,
  TRACK_MAP,
  WEEK_DAYS,
} from "./constants";
import { EventInspectorPane } from "./event-inspector-pane";
import { QuickEventModal } from "./quick-event-modal";
import { ScheduleCanvas } from "./schedule-canvas";
import type {
  CalendarEvent,
  CalendarScheduleBlockProps,
  CalendarTrackId,
  CalendarViewMode,
  UnscheduledTask,
} from "./types";

interface CalendarToastState {
  message: string;
  undoEvent?: CalendarEvent;
}

/**
 * Fade UI — Calendar Schedule Workspace Block (AI Workspace Architectural Edition):
 * - Recessed left sidebar rail (`#f2f3f5` / `dark:#0d0d10`) with compact mini month grid,
 *   1-click unscheduled task queue, track visibility filters, and double-boxed 16-segment
 *   Focus Balance hardware gauge + Vikas Pro profile unit.
 * - Floating pure-white / matte `#16161b` right sheet (`6px` margin, `10px` radius, hairline
 *   contact shadow, zero dark borders) housing Week, Day, and Agenda views + live time needle.
 * - Spring-morphing Split Event Inspector with quick track switching, copyable Fade Meet URL,
 *   live `-30m / +30m / Next day` rescheduling, and HiDPI Fade pixel dispersion on Cancel + Undo.
 * - Calm initial state (`stamp === 0`); Bayer 4x4 silky `DitherTopAura` ripples gently on actions.
 */
export default function CalendarScheduleBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: CalendarScheduleBlockProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [view, setView] = useState<CalendarViewMode>("week");
  const [mobileNav, setMobileNav] = useState(false);
  const [focusedDayIndex, setFocusedDayIndex] = useState<number>(CURRENT_DAY_INDEX);
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [unscheduledTasks, setUnscheduledTasks] = useState<UnscheduledTask[]>(
    INITIAL_UNSCHEDULED_TASKS
  );
  const [visibleTracks, setVisibleTracks] = useState<
    Record<CalendarTrackId, boolean>
  >({
    product: true,
    engineering: true,
    design: true,
    personal: true,
  });

  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    "ev-design-crit"
  );
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(false);
  const [justCreatedId, setJustCreatedId] = useState<string | null>(null);
  const [auraStamp, setAuraStamp] = useState<number>(0);
  const [auraColor, setAuraColor] = useState<string>(primaryColor);
  const [toast, setToast] = useState<CalendarToastState | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    dayIndex: number;
    startHour: number;
  }>({ open: false, dayIndex: CURRENT_DAY_INDEX, startHour: 12 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const createdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (createdTimerRef.current) window.clearTimeout(createdTimerRef.current);
    };
  }, []);

  const triggerAura = (color = primaryColor) => {
    setAuraColor(color);
    setAuraStamp((n) => n + 1);
  };

  const showToast = (next: CalendarToastState, durationMs = 3400) => {
    setToast(next);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), durationMs);
  };

  const markCreated = (id: string) => {
    setJustCreatedId(id);
    if (createdTimerRef.current) window.clearTimeout(createdTimerRef.current);
    createdTimerRef.current = window.setTimeout(() => setJustCreatedId(null), 900);
  };

  const visibleEvents = useMemo(
    () => events.filter((ev) => visibleTracks[ev.track]),
    [events, visibleTracks]
  );

  const selectedEvent = useMemo(
    () =>
      visibleEvents.find((ev) => ev.id === selectedEventId) ??
      visibleEvents[0] ??
      null,
    [visibleEvents, selectedEventId]
  );

  const handleViewChange = (nextView: CalendarViewMode) => {
    if (nextView === view) return;
    if (soundEnabled) playSound("tick");
    setView(nextView);
    triggerAura(primaryColor);
  };

  const handleFocusDay = (dayIdx: number) => {
    const clamped = Math.max(0, Math.min(WEEK_DAYS.length - 1, dayIdx));
    if (soundEnabled) playSound("tick");
    setFocusedDayIndex(clamped);
    triggerAura(primaryColor);
  };

  const handleStepDay = (delta: -1 | 1) => {
    handleFocusDay((focusedDayIndex + delta + WEEK_DAYS.length) % WEEK_DAYS.length);
  };

  const handleJumpToday = () => {
    if (soundEnabled) playSound("tick");
    setFocusedDayIndex(CURRENT_DAY_INDEX);
    triggerAura(primaryColor);
  };

  const handleToggleTrack = (track: CalendarTrackId) => {
    if (soundEnabled) playSound("tick");
    setVisibleTracks((prev) => ({ ...prev, [track]: !prev[track] }));
    triggerAura(TRACK_MAP[track].color);
  };

  const handleSelectEvent = (ev: CalendarEvent) => {
    if (soundEnabled) playSound("tick");
    setSelectedEventId(ev.id);
    setFocusedDayIndex(ev.dayIndex);
    setInspectorOpen(true);
  };

  const handleSlotClick = (dayIndex: number, hour: number) => {
    if (soundEnabled) playSound("tick");
    setFocusedDayIndex(dayIndex);
    setModalState({ open: true, dayIndex, startHour: hour });
  };

  const handleOpenCreate = () => {
    if (soundEnabled) playSound("tick");
    setModalState({ open: true, dayIndex: focusedDayIndex, startHour: 12 });
  };

  const handleCreateEvent = (payload: {
    title: string;
    dayIndex: number;
    startHour: number;
    duration: number;
    track: CalendarTrackId;
    includeMeet: boolean;
    notes: string;
  }) => {
    const slug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 18);

    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: payload.title,
      dayIndex: payload.dayIndex,
      startHour: payload.startHour,
      duration: payload.duration,
      track: payload.track,
      location: payload.includeMeet ? "Fade Meet · Room B" : "Focus Space",
      meetingUrl: payload.includeMeet
        ? `meet.fadeui.com/${slug || "session"}`
        : undefined,
      notes: payload.notes,
      attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.elena],
    };

    if (soundEnabled) playSound("toggleOn");
    setEvents((prev) => [...prev, newEvent]);
    setVisibleTracks((prev) => ({ ...prev, [payload.track]: true }));
    setFocusedDayIndex(payload.dayIndex);
    setSelectedEventId(newEvent.id);
    setInspectorOpen(true);
    setModalState((s) => ({ ...s, open: false }));
    markCreated(newEvent.id);
    triggerAura(TRACK_MAP[payload.track].color);
    showToast({
      message: `Scheduled ${WEEK_DAYS[payload.dayIndex].shortLabel} · ${formatHourLabel(payload.startHour)}`,
    });
  };

  // Find earliest non-overlapping open slot on focused day (or any weekday) for 1-click task scheduling
  const findOpenSlot = (
    duration: number,
    preferredDay: number
  ): { dayIndex: number; startHour: number } => {
    const dayOrder = [
      preferredDay,
      ...WEEK_DAYS.map((d) => d.index).filter((i) => i !== preferredDay),
    ];
    const candidates = [9, 9.5, 10, 10.5, 11, 12, 12.5, 13, 13.5, 14, 15, 15.5];

    for (const dayIdx of dayOrder) {
      const dayItems = events.filter((e) => e.dayIndex === dayIdx);
      for (const hour of candidates) {
        if (hour + duration > END_HOUR) continue;
        const collides = dayItems.some(
          (e) => hour < e.startHour + e.duration && hour + duration > e.startHour
        );
        if (!collides) return { dayIndex: dayIdx, startHour: hour };
      }
    }
    return { dayIndex: preferredDay, startHour: 15.5 };
  };

  const handleScheduleTask = (task: UnscheduledTask) => {
    const slot = findOpenSlot(task.duration, focusedDayIndex);
    const created: CalendarEvent = {
      id: `ev-task-${Date.now()}`,
      title: task.title,
      dayIndex: slot.dayIndex,
      startHour: slot.startHour,
      duration: task.duration,
      track: task.track,
      location: "Focused Block",
      notes: task.notes,
      attendees: [TEAM_ATTENDEES.vikas],
    };

    if (soundEnabled) playSound("toggleOn");
    setUnscheduledTasks((prev) => prev.filter((t) => t.id !== task.id));
    setEvents((prev) => [...prev, created]);
    setVisibleTracks((prev) => ({ ...prev, [task.track]: true }));
    setFocusedDayIndex(slot.dayIndex);
    setSelectedEventId(created.id);
    markCreated(created.id);
    triggerAura(TRACK_MAP[task.track].color);
    showToast({
      message: `Slotted on ${WEEK_DAYS[slot.dayIndex].shortLabel} at ${formatHourLabel(slot.startHour)}`,
    });
  };

  const handleDismissTask = (task: UnscheduledTask) => {
    if (soundEnabled) playSound("toggleOff");
    setUnscheduledTasks((prev) => prev.filter((t) => t.id !== task.id));
    showToast({ message: `Completed "${task.title}"` });
  };

  const handleResetTasks = () => {
    if (soundEnabled) playSound("tick");
    setUnscheduledTasks(INITIAL_UNSCHEDULED_TASKS);
    triggerAura(primaryColor);
  };

  const handleChangeTrack = (eventId: string, nextTrack: CalendarTrackId) => {
    if (soundEnabled) playSound("tick");
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, track: nextTrack } : ev))
    );
    setVisibleTracks((prev) => ({ ...prev, [nextTrack]: true }));
    triggerAura(TRACK_MAP[nextTrack].color);
  };

  const handleShiftHour = (eventId: string, deltaHours: number) => {
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    const nextStart = Math.max(
      START_HOUR,
      Math.min(END_HOUR - target.duration, target.startHour + deltaHours)
    );
    if (nextStart === target.startHour) return;
    if (soundEnabled) playSound("tick");
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, startHour: nextStart } : ev
      )
    );
    triggerAura(TRACK_MAP[target.track].color);
  };

  const handleMoveNextDay = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    const nextDay = (target.dayIndex + 1) % WEEK_DAYS.length;
    if (soundEnabled) playSound("tick");
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, dayIndex: nextDay } : ev))
    );
    setFocusedDayIndex(nextDay);
    triggerAura(TRACK_MAP[target.track].color);
  };

  const handleCancelEvent = (target: CalendarEvent) => {
    if (soundEnabled) playSound("toggleOff");
    const domNode = rootRef.current?.querySelector<HTMLElement>(
      `[data-cal-event="${target.id}"]`
    );
    if (domNode) {
      triggerPixelDispersion({
        element: domNode,
        label: target.title,
        subtitle: target.location,
        accent: TRACK_MAP[target.track].color,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.0,
        maxParticles: 920,
      });
    }

    setEvents((prev) => prev.filter((e) => e.id !== target.id));
    setInspectorOpen(false);
    triggerAura(TRACK_MAP[target.track].color);
    showToast({
      message: `Cancelled "${target.title}"`,
      undoEvent: target,
    });
  };

  const handleUndoCancel = () => {
    if (!toast?.undoEvent) return;
    const restored = toast.undoEvent;
    if (soundEnabled) playSound("toggleOn");
    setEvents((prev) =>
      prev.some((e) => e.id === restored.id) ? prev : [...prev, restored]
    );
    setSelectedEventId(restored.id);
    setFocusedDayIndex(restored.dayIndex);
    markCreated(restored.id);
    triggerAura(TRACK_MAP[restored.track].color);
    setToast(null);
  };

  const handleJoinCall = (ev: CalendarEvent) => {
    if (soundEnabled) playSound("copy");
    if (ev.meetingUrl) {
      navigator.clipboard?.writeText(`https://${ev.meetingUrl}`).catch(() => {});
    }
    triggerAura(TRACK_MAP[ev.track].color);
    showToast({ message: `Ready to join · ${ev.meetingUrl ?? ev.location}` });
  };

  // Ref-backed keyboard handler (zero listener churn, ignores active inputs)
  const keyHandlersRef = useRef({
    setView: handleViewChange,
    jumpToday: handleJumpToday,
    openCreate: handleOpenCreate,
    closeOverlay: () => {
      if (modalState.open) setModalState((s) => ({ ...s, open: false }));
      else if (inspectorOpen) setInspectorOpen(false);
    },
  });
  keyHandlersRef.current = {
    setView: handleViewChange,
    jumpToday: handleJumpToday,
    openCreate: handleOpenCreate,
    closeOverlay: () => {
      if (modalState.open) setModalState((s) => ({ ...s, open: false }));
      else if (inspectorOpen) setInspectorOpen(false);
    },
  };

  useEffect(() => {
    if (!interactive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "w") keyHandlersRef.current.setView("week");
      else if (k === "d") keyHandlersRef.current.setView("day");
      else if (k === "a") keyHandlersRef.current.setView("agenda");
      else if (k === "t") keyHandlersRef.current.jumpToday();
      else if (k === "c") {
        e.preventDefault();
        keyHandlersRef.current.openCreate();
      } else if (e.key === "Escape") {
        keyHandlersRef.current.closeOverlay();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [interactive]);

  return (
    <div className="@container w-full">
      <div
        ref={rootRef}
        className={cn(
          "relative flex h-[580px] w-full flex-col overflow-hidden bg-[#f2f3f5] font-sans text-foreground antialiased selection:bg-blue-500/20 dark:bg-[#0d0d10]",
          className
        )}
      >
        {/* Compact Mobile Day & Create Bar (< md) */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/[0.05] px-2.5 py-2 @min-[700px]:hidden dark:border-white/[0.06]">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileNav(true)}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground @min-[700px]:hidden dark:hover:bg-white/[0.07]"
          >
            <Menu className="size-3.5" strokeWidth={1.8} />
          </button>
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
            {WEEK_DAYS.map((d) => {
              const active = d.index === focusedDayIndex;
              return (
                <button
                  key={d.index}
                  type="button"
                  onClick={() => interactive && handleFocusDay(d.index)}
                  style={active ? { backgroundColor: primaryColor } : undefined}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-[6px] px-2 py-1 text-[10px] font-medium tabular-nums transition-colors",
                    active
                      ? "text-white"
                      : "bg-white/80 text-foreground/80 dark:bg-[#191920]"
                  )}
                >
                  {d.shortLabel} {d.dateNum}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => interactive && handleOpenCreate()}
            style={{ backgroundColor: primaryColor }}
            className="inline-flex h-6.5 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10px] font-medium text-white"
          >
            <Plus className="size-3" />
            <span>New</span>
          </button>
        </div>

        {/* Main 2-Pane AI Workspace Layout */}
        <div className="grid min-h-0 w-full flex-1 grid-cols-1 @min-[700px]:grid-cols-[228px_1fr]">
          {mobileNav && (
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileNav(false)}
              className="absolute inset-0 z-40 bg-black/30 @min-[700px]:hidden"
            />
          )}
          <div
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) setMobileNav(false);
            }}
            className={mobileNav ? "absolute inset-y-0 left-0 z-50 flex w-[240px] flex-col bg-[#f2f3f5] shadow-[12px_0_32px_-12px_rgba(0,0,0,0.3)] dark:bg-[#0d0d10] [&>aside]:flex [&>aside]:min-h-0 [&>aside]:flex-1 @min-[700px]:contents" : "contents"}
          >
          <CalendarRail
            focusedDayIndex={focusedDayIndex}
            visibleTracks={visibleTracks}
            events={events}
            unscheduledTasks={unscheduledTasks}
            accentColor={primaryColor}
            interactive={interactive}
            onSelectDay={handleFocusDay}
            onToggleTrack={handleToggleTrack}
            onScheduleTask={handleScheduleTask}
            onDismissTask={handleDismissTask}
            onResetTasks={handleResetTasks}
            onOpenCreate={handleOpenCreate}
          />
          </div>

          <ScheduleCanvas
            view={view}
            focusedDayIndex={focusedDayIndex}
            events={visibleEvents}
            selectedEventId={selectedEvent?.id ?? null}
            inspectorOpen={inspectorOpen}
            justCreatedId={justCreatedId}
            auraStamp={auraStamp}
            auraColor={auraColor}
            accentColor={primaryColor}
            interactive={interactive}
            onViewChange={handleViewChange}
            onFocusDay={handleFocusDay}
            onJumpToday={handleJumpToday}
            onStepDay={handleStepDay}
            onSelectEvent={handleSelectEvent}
            onSlotClick={handleSlotClick}
            onToggleInspector={() => {
              if (soundEnabled) playSound("tick");
              setInspectorOpen((prev) => !prev);
            }}
            onOpenCreate={handleOpenCreate}
            onJoinCall={handleJoinCall}
            inspectorNode={
              inspectorOpen && selectedEvent ? (
                <EventInspectorPane
                  event={selectedEvent}
                  interactive={interactive}
                  onClose={() => setInspectorOpen(false)}
                  onChangeTrack={handleChangeTrack}
                  onShiftHour={handleShiftHour}
                  onMoveNextDay={handleMoveNextDay}
                  onCancelEvent={handleCancelEvent}
                  onJoinCall={handleJoinCall}
                />
              ) : null
            }
          />
        </div>

        {/* Quick-Create Double-Bezel Modal */}
        <QuickEventModal
          open={modalState.open}
          initialDayIndex={modalState.dayIndex}
          initialStartHour={modalState.startHour}
          accentColor={primaryColor}
          onClose={() => setModalState((s) => ({ ...s, open: false }))}
          onCreate={handleCreateEvent}
        />

        {/* Quiet Floating Feedback & Undo Pill */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-foreground px-3.5 py-1.5 text-[11px] font-medium text-background shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
            >
              <span className="max-w-[260px] truncate">{toast.message}</span>
              {toast.undoEvent && (
                <button
                  type="button"
                  onClick={handleUndoCancel}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-background/15 px-2 py-0.5 text-[10px] font-medium text-background transition-colors hover:bg-background/25"
                >
                  <RotateCcw className="size-2.5" />
                  <span>Undo</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
