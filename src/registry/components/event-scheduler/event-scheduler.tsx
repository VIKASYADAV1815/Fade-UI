"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  setHours,
  setMinutes,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { EVENT_DOTS, PROFILE_DAY, STATIC_MOCK_EVENTS } from "./constants";
import { SchedulerHeader } from "./scheduler-header";
import { MonthView } from "./month-view";
import { WeekView } from "./week-view";
import { DayView } from "./day-view";
import { EventModal } from "./event-modal";
import { ProfileCard } from "./profile-card";
import type {
  Event,
  EventFormData,
  ModalMode,
  ProSchedulerProps,
  SchedulerView,
} from "./types";

export type { Event } from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const DEFAULT_FORM: EventFormData = {
  title: "",
  type: "meeting",
  time: "10:00",
  duration: "45m",
  description: "",
  location: "",
  coverImage: "",
  avatar: "",
  hostName: "",
};

export const ProScheduler = ({
  className,
  events: initialEvents = [],
  onAddEvent,
  accent = "#2563eb",
  soundEnabled = true,
}: ProSchedulerProps) => {
  const filterId = useId();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState<SchedulerView>("month");
  const [activeFilter, setActiveFilter] = useState<Event["type"] | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [events, setEvents] = useState<Event[]>([
    ...initialEvents,
    ...STATIC_MOCK_EVENTS(),
  ]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showProfileCard, setShowProfileCard] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const [formData, setFormData] = useState<EventFormData>(DEFAULT_FORM);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
    }, 2400);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleEvents = events.filter((e) => {
    const matchesCat = activeFilter === "all" || e.type === activeFilter;
    const matchesQuery =
      !normalizedQuery ||
      e.title.toLowerCase().includes(normalizedQuery) ||
      (e.location?.toLowerCase().includes(normalizedQuery) ?? false) ||
      e.type.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesQuery;
  });

  const getEventsForDay = (day: Date) =>
    visibleEvents.filter((e) => isSameDay(e.date, day));

  const resetForm = () => setFormData(DEFAULT_FORM);

  const closeModal = () => {
    setShowEventModal(false);
    setSelectedEvent(null);
    resetForm();
  };

  const openCreateModal = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setModalMode("create");
    resetForm();
    setShowEventModal(true);
  };

  const openDayListModal = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setModalMode("day-list");
    setShowEventModal(true);
  };

  const openEventDetails = (event: Event, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (soundEnabled) playSound("tick");
    setSelectedEvent(event);
    setSelectedDate(event.date);
    setModalMode("details");
    setShowEventModal(true);
  };

  const openEditModal = () => {
    if (!selectedEvent) return;
    setFormData({
      title: selectedEvent.title,
      type: selectedEvent.type,
      time: format(selectedEvent.date, "HH:mm"),
      duration: selectedEvent.duration || "45m",
      description: selectedEvent.description || "",
      location: selectedEvent.location || "",
      coverImage: selectedEvent.coverImage || "",
      avatar: selectedEvent.avatar || "",
      hostName: selectedEvent.hostName || "",
    });
    setModalMode("edit");
  };

  const onDateClick = (day: Date) => {
    if (soundEnabled) playSound("tick");
    setSelectedDate(day);
    setCurrentDate(day);

    if (day.getDate() === PROFILE_DAY && isSameMonth(day, currentDate)) {
      setShowProfileCard(true);
      return;
    }

    const dayEvents = getEventsForDay(day);
    if (dayEvents.length > 0) {
      openDayListModal(day);
    } else {
      openCreateModal(day);
    }
  };

  const handleSave = () => {
    if (!formData.title.trim()) return;
    if (soundEnabled) playSound("copy");

    const [hh, mm] = formData.time.split(":").map((n) => parseInt(n, 10));
    const eventDate = setMinutes(
      setHours(selectedDate, Number.isFinite(hh) ? hh : 10),
      Number.isFinite(mm) ? mm : 0
    );

    if (modalMode === "edit" && selectedEvent) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === selectedEvent.id
            ? {
                ...e,
                title: formData.title.trim(),
                type: formData.type,
                duration: formData.duration,
                description: formData.description.trim(),
                location: formData.location.trim(),
                coverImage: formData.coverImage || undefined,
                avatar: formData.avatar || undefined,
                hostName: formData.hostName || undefined,
                date: eventDate,
              }
            : e
        )
      );
      flashNotice(`Updated "${formData.title.trim()}"`);
    } else {
      const newEvent: Event = {
        id: Math.random().toString(36).slice(2, 11),
        title: formData.title.trim(),
        date: eventDate,
        type: formData.type,
        duration: formData.duration,
        completed: false,
        description: formData.description.trim(),
        location: formData.location.trim(),
        coverImage: formData.coverImage || undefined,
        avatar: formData.avatar || undefined,
        hostName: formData.hostName || undefined,
      };
      setEvents((prev) => [...prev, newEvent]);
      onAddEvent?.(selectedDate);
      flashNotice(`Scheduled for ${format(eventDate, "MMM d · h:mm a")}`);
    }
    closeModal();
  };

  const handleDelete = () => {
    if (!selectedEvent) return;
    if (soundEnabled) playSound("morph");
    const removedTitle = selectedEvent.title;
    setEvents((prev) => prev.filter((e) => e.id !== selectedEvent.id));
    flashNotice(`Dissolved "${removedTitle}"`);
    closeModal();
  };

  const handleMoveEvent = (eventId: string, targetDate: Date) => {
    const target = events.find((e) => e.id === eventId);
    if (!target || isSameDay(target.date, targetDate)) return;

    if (soundEnabled) playSound("copy");
    const movedDate = setMinutes(
      setHours(targetDate, target.date.getHours()),
      target.date.getMinutes()
    );
    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, date: movedDate } : e))
    );
    flashNotice(`Moved "${target.title}" to ${format(movedDate, "MMM d")}`);
  };

  const handleToggleComplete = (eventId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (soundEnabled) playSound("tick");
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, completed: !ev.completed } : ev
      )
    );
    setSelectedEvent((prev) =>
      prev && prev.id === eventId ? { ...prev, completed: !prev.completed } : prev
    );
  };

  const handleDuplicate = (event: Event) => {
    if (soundEnabled) playSound("copy");
    const nextDate = addDays(event.date, 1);
    const cloned: Event = {
      ...event,
      id: Math.random().toString(36).slice(2, 11),
      date: nextDate,
      completed: false,
    };
    setEvents((prev) => [...prev, cloned]);
    flashNotice(`Duplicated to ${format(nextDate, "MMM d")}`);
    closeModal();
  };

  const navigateDate = (direction: "prev" | "next") => {
    if (soundEnabled) playSound("tick");
    if (view === "month") {
      setCurrentDate(
        direction === "prev"
          ? subMonths(currentDate, 1)
          : addMonths(currentDate, 1)
      );
    } else if (view === "week") {
      setCurrentDate(
        direction === "prev"
          ? subWeeks(currentDate, 1)
          : addWeeks(currentDate, 1)
      );
    } else {
      const next = addDays(selectedDate, direction === "prev" ? -1 : 1);
      setSelectedDate(next);
      setCurrentDate(next);
    }
  };

  const headerLabel = () => {
    if (view === "day") return format(selectedDate, "MMMM d, yyyy");
    if (view === "week") {
      const start = startOfWeek(currentDate);
      const end = endOfWeek(currentDate);
      return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
    }
    return format(currentDate, "MMMM yyyy");
  };

  const switchView = (next: SchedulerView) => {
    if (soundEnabled) playSound("tick");
    setView(next);
    if (next === "day") setCurrentDate(selectedDate);
  };

  const downloadCSV = () => {
    if (soundEnabled) playSound("copy");
    const headers = [
      "ID",
      "Title",
      "Date",
      "Duration",
      "Type",
      "Status",
      "Location",
      "Description",
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(",")]
        .concat(
          events.map((e) =>
            [
              e.id,
              `"${e.title}"`,
              format(e.date, "yyyy-MM-dd HH:mm"),
              e.duration || "45m",
              e.type,
              e.completed ? "done" : "scheduled",
              `"${e.location || ""}"`,
              `"${e.description || ""}"`,
            ].join(",")
          )
        )
        .join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "fade-schedule.csv";
    link.click();
    flashNotice("Exported CSV schedule");
  };

  const handleFormChange = <K extends keyof EventFormData>(
    field: K,
    value: EventFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const categoryCounts: Record<Event["type"], number> = {
    meeting: events.filter((e) => e.type === "meeting").length,
    personal: events.filter((e) => e.type === "personal").length,
    work: events.filter((e) => e.type === "work").length,
    urgent: events.filter((e) => e.type === "urgent").length,
  };

  return (
    /* Precision Tactile Container (@container responsive + tight p-[3px] bezel) */
    <div
      className={cn(
        "@container relative w-full rounded-[14px] border border-black/[0.08] bg-[#f2f2f4] p-[3px] font-sans shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-16px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-[#0e0e10] dark:shadow-none",
        className
      )}
    >
      {/* Top Header Strip */}
      <SchedulerHeader
        headerLabel={headerLabel()}
        eventCount={visibleEvents.length}
        view={view}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={navigateDate}
        onToday={() => {
          if (soundEnabled) playSound("tick");
          const now = new Date();
          setCurrentDate(now);
          setSelectedDate(now);
        }}
        onSwitchView={switchView}
        onCreateNew={() => {
          if (soundEnabled) playSound("tick");
          openCreateModal(selectedDate);
        }}
        onDownload={downloadCSV}
      />

      {/* Elevated Pure-White Inner Calendar Sheet (concentric R=11px) */}
      <div className="overflow-hidden rounded-[11px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.045),0_5px_16px_-6px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-[#141416] dark:shadow-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="overflow-auto"
          >
            {view === "month" && (
              <MonthView
                currentDate={currentDate}
                selectedDate={selectedDate}
                accent={accent}
                getEventsForDay={getEventsForDay}
                onDateClick={onDateClick}
                onEventClick={openEventDetails}
                onMoveEvent={handleMoveEvent}
              />
            )}
            {view === "week" && (
              <WeekView
                currentDate={currentDate}
                selectedDate={selectedDate}
                accent={accent}
                getEventsForDay={getEventsForDay}
                onDateClick={onDateClick}
                onEventClick={openEventDetails}
                onMoveEvent={handleMoveEvent}
              />
            )}
            {view === "day" && (
              <DayView
                selectedDate={selectedDate}
                accent={accent}
                getEventsForDay={getEventsForDay}
                onAddEvent={() => openCreateModal(selectedDate)}
                onEventClick={(event) => openEventDetails(event)}
                onToggleComplete={handleToggleComplete}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Gliding Category Filter & Live Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1.5 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-0.5">
          {(["all", "meeting", "personal", "work", "urgent"] as const).map(
            (cat) => {
              const selected = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveFilter(cat);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2 py-0.5 font-medium capitalize transition-colors",
                    selected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`${filterId}-cat`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.07] dark:bg-[#1e1e26] dark:ring-white/[0.1]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {cat !== "all" && (
                      <span
                        className={cn("size-1.5 rounded-full", EVENT_DOTS[cat])}
                      />
                    )}
                    <span>{cat}</span>
                    {cat !== "all" && (
                      <span className="opacity-50 tabular-nums">
                        {categoryCounts[cat]}
                      </span>
                    )}
                  </span>
                </button>
              );
            }
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {statusNotice ? (
            <motion.span
              key={statusNotice}
              initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
              transition={{ duration: 0.2 }}
              className="text-[10.5px] font-medium text-foreground/80"
            >
              {statusNotice}
            </motion.span>
          ) : (
            <motion.span
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden text-[10.5px] text-muted-foreground/65 @md:inline"
            >
              Drag events to reschedule
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <EventModal
        isOpen={showEventModal}
        modalMode={modalMode}
        selectedDate={selectedDate}
        selectedEvent={selectedEvent}
        dayEvents={getEventsForDay(selectedDate)}
        formData={formData}
        onClose={closeModal}
        onFormChange={handleFormChange}
        onSave={handleSave}
        onDelete={handleDelete}
        onEdit={openEditModal}
        onToggleComplete={(id) => handleToggleComplete(id)}
        onDuplicate={handleDuplicate}
        onEventSelect={openEventDetails}
        onCreateNew={() => openCreateModal(selectedDate)}
      />

      <ProfileCard
        isOpen={showProfileCard}
        onClose={() => setShowProfileCard(false)}
        onScheduleDay={() => {
          setShowProfileCard(false);
          openCreateModal(selectedDate);
        }}
      />
    </div>
  );
};
