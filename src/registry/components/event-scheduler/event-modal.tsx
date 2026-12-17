"use client";

import { useRef } from "react";
import { format } from "date-fns";
import {
  Calendar,
  Check,
  Clock,
  CopyPlus,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  COVER_PRESETS,
  DURATION_OPTIONS,
  EVENT_CATEGORIES,
  EVENT_DOTS,
  PROFILE_PRESETS,
} from "./constants";
import type { Event, EventFormData, ModalMode } from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type EventModalProps = {
  isOpen: boolean;
  modalMode: ModalMode;
  selectedDate: Date;
  selectedEvent: Event | null;
  dayEvents: Event[];
  formData: EventFormData;
  onClose: () => void;
  onFormChange: <K extends keyof EventFormData>(
    field: K,
    value: EventFormData[K]
  ) => void;
  onSave: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onToggleComplete: (eventId: string) => void;
  onDuplicate: (event: Event) => void;
  onEventSelect: (event: Event) => void;
  onCreateNew: () => void;
};

export function EventModal({
  isOpen,
  modalMode,
  selectedDate,
  selectedEvent,
  dayEvents,
  formData,
  onClose,
  onFormChange,
  onSave,
  onDelete,
  onEdit,
  onToggleComplete,
  onDuplicate,
  onEventSelect,
  onCreateNew,
}: EventModalProps) {
  const detailsRef = useRef<HTMLDivElement | null>(null);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-3">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/22 backdrop-blur-[3px]"
          />

          {/* Compact Concentric Tactile Modal (p-[3px] bezel, never clips vertically) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.95, y: -4, filter: "blur(4px)" }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            className="relative flex max-h-[calc(100%-8px)] w-full max-w-[348px] flex-col rounded-[14px] border border-black/[0.085] bg-[#f2f2f4] p-[3px] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.25),0_2px_8px_rgba(15,23,42,0.06)] dark:border-white/[0.1] dark:bg-[#0e0e12] dark:shadow-[0_28px_64px_-16px_rgba(0,0,0,0.82)]"
          >
            {/* Top Header Strip */}
            <div className="flex shrink-0 items-center justify-between px-2.5 py-1.5">
              <div className="flex items-baseline gap-2">
                <h3 className="text-[12px] font-medium tracking-[-0.015em] text-foreground">
                  {modalMode === "create" && "New event"}
                  {modalMode === "edit" && "Edit event"}
                  {modalMode === "details" && "Event details"}
                  {modalMode === "day-list" && format(selectedDate, "EEEE")}
                </h3>
                <span className="text-[10.5px] text-muted-foreground/75 tabular-nums">
                  {format(selectedDate, "MMM d, yyyy")}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="grid size-5.5 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Elevated Pure-White Inner Sheet (concentric R=11px, scrollable if small viewport) */}
            <div className="overflow-y-auto rounded-[11px] border border-black/[0.07] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.045),0_6px_16px_-6px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#16161c] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              {/* Day List Mode */}
              {modalMode === "day-list" && (
                <div className="space-y-1.5">
                  {dayEvents.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onEventSelect(event)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-black/[0.06] bg-[#f8f8fa] px-2.5 py-2 text-left transition-colors hover:border-black/[0.12] hover:bg-white dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "h-3 w-[2.5px] shrink-0 rounded-full",
                            event.completed
                              ? "bg-emerald-500"
                              : EVENT_DOTS[event.type]
                          )}
                        />
                        <span
                          className={cn(
                            "truncate text-[12px] font-medium text-foreground",
                            event.completed && "text-muted-foreground line-through"
                          )}
                        >
                          {event.title}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
                        {format(event.date, "h:mm a")}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="mt-1 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-black/[0.11] py-2 text-[11px] font-medium text-foreground/80 transition-colors hover:border-black/[0.2] hover:bg-black/[0.02] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
                  >
                    <Plus className="size-3" />
                    <span>Add event</span>
                  </button>
                </div>
              )}

              {/* Event Details Mode */}
              {modalMode === "details" && selectedEvent && (
                <div ref={detailsRef} className="space-y-2.5">
                  {selectedEvent.coverImage && (
                    <div className="relative h-20 overflow-hidden rounded-[8px]">
                      <img
                        src={selectedEvent.coverImage}
                        alt=""
                        className="size-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                    </div>
                  )}
                  {selectedEvent.avatar && (
                    <div className="flex items-center gap-2">
                      <img
                        src={selectedEvent.avatar}
                        alt=""
                        className="size-6 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14]"
                      />
                      <span className="text-[11px] font-medium text-foreground">
                        {selectedEvent.hostName || "Host"}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-black/[0.07] bg-[#f7f7f9] px-2 py-0.5 text-[10.5px] font-medium capitalize text-foreground/85 dark:border-white/[0.08] dark:bg-white/[0.05]">
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          EVENT_DOTS[selectedEvent.type]
                        )}
                      />
                      {selectedEvent.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleComplete(selectedEvent.id)}
                      className={cn(
                        "inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] border px-2 text-[10.5px] font-medium transition-colors",
                        selectedEvent.completed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "border-black/[0.08] bg-white text-muted-foreground hover:text-foreground dark:border-white/[0.1] dark:bg-white/[0.04]"
                      )}
                    >
                      <Check className="size-3" strokeWidth={2.2} />
                      <span>{selectedEvent.completed ? "Done" : "Mark done"}</span>
                    </button>
                  </div>

                  <h4
                    className={cn(
                      "text-[13.5px] font-medium tracking-[-0.015em] text-foreground",
                      selectedEvent.completed && "text-muted-foreground line-through"
                    )}
                  >
                    {selectedEvent.title}
                  </h4>

                  <div className="space-y-1 text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-3 opacity-65" />
                      <span>{format(selectedEvent.date, "EEEE, MMMM d, yyyy")}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Clock className="size-3 opacity-65" />
                      <span>
                        {format(selectedEvent.date, "h:mm a")}
                        {selectedEvent.duration ? ` · ${selectedEvent.duration}` : ""}
                      </span>
                    </div>
                    {selectedEvent.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="size-3 opacity-65" />
                        <span>{selectedEvent.location}</span>
                      </div>
                    )}
                  </div>

                  {selectedEvent.description && (
                    <p className="border-t border-black/[0.055] pt-2 text-[11px] leading-relaxed text-muted-foreground dark:border-white/[0.06]">
                      {selectedEvent.description}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={onEdit}
                      className="flex h-7.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-black/[0.08] bg-[#f8f8fa] text-[11px] font-medium text-foreground transition-colors hover:bg-black/[0.04] dark:border-white/[0.1] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
                    >
                      <Pencil className="size-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      title="Duplicate to next day"
                      onClick={() => onDuplicate(selectedEvent)}
                      className="flex h-7.5 cursor-pointer items-center justify-center gap-1 rounded-[7px] border border-black/[0.08] bg-[#f8f8fa] px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:border-white/[0.1] dark:bg-white/[0.05]"
                    >
                      <CopyPlus className="size-3" />
                      <span>+1d</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (detailsRef.current && selectedEvent) {
                          triggerPixelDispersion({
                            element: detailsRef.current,
                            label: selectedEvent.title,
                            subtitle: selectedEvent.location || selectedEvent.type,
                            direction: "up-right",
                            durationScale: 0.95,
                            maxParticles: 920,
                          });
                        }
                        onDelete();
                      }}
                      aria-label="Delete event"
                      className="grid size-7.5 cursor-pointer place-items-center rounded-[7px] bg-rose-500/10 text-rose-600 transition-colors hover:bg-rose-500/15 dark:text-rose-400"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Create / Edit Compact Form */}
              {(modalMode === "create" || modalMode === "edit") && (
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                      Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => onFormChange("title", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && formData.title.trim()) onSave();
                      }}
                      className="h-8 w-full rounded-[7px] border border-black/[0.08] bg-[#fafafa] px-2.5 text-[11.5px] text-foreground outline-none transition-colors focus:border-black/[0.22] focus:bg-white dark:border-white/[0.1] dark:bg-[#111116] dark:focus:border-white/[0.22]"
                      placeholder="Design crit, sprint sync..."
                    />
                  </div>

                  {/* Monochrome-Pip Category Selector */}
                  <div>
                    <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                      Category
                    </label>
                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                      {EVENT_CATEGORIES.map((cat) => {
                        const active = formData.type === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => onFormChange("type", cat.id)}
                            className={cn(
                              "flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border text-[10.5px] font-medium transition-all",
                              active
                                ? "border-foreground/25 bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:border-white/25 dark:bg-[#22222b]"
                                : "border-black/[0.065] bg-[#f8f8fa] text-muted-foreground hover:text-foreground dark:border-white/[0.07] dark:bg-[#111116]"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                EVENT_DOTS[cat.id]
                              )}
                            />
                            <span>{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time & Duration */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Time
                      </label>
                      <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => onFormChange("time", e.target.value)}
                        className="h-8 w-full rounded-[7px] border border-black/[0.08] bg-[#fafafa] px-2 text-[11.5px] text-foreground outline-none tabular-nums transition-colors focus:border-black/[0.22] focus:bg-white dark:border-white/[0.1] dark:bg-[#111116]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Duration
                      </label>
                      <div className="grid h-8 grid-cols-4 gap-0.5 rounded-[7px] border border-black/[0.07] bg-[#f5f5f7] p-0.5 dark:border-white/[0.08] dark:bg-[#111116]">
                        {DURATION_OPTIONS.map((dur) => {
                          const active = formData.duration === dur;
                          return (
                            <button
                              key={dur}
                              type="button"
                              onClick={() => onFormChange("duration", dur)}
                              className={cn(
                                "cursor-pointer rounded-[5px] text-[10px] font-medium tabular-nums transition-all",
                                active
                                  ? "bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#25252e]"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {dur}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Compact Location + Notes Side-by-Side */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Location
                      </label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => onFormChange("location", e.target.value)}
                        className="h-8 w-full rounded-[7px] border border-black/[0.08] bg-[#fafafa] px-2.5 text-[11.5px] text-foreground outline-none transition-colors focus:border-black/[0.22] focus:bg-white dark:border-white/[0.1] dark:bg-[#111116]"
                        placeholder="Studio · Meet"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Notes
                      </label>
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) =>
                          onFormChange("description", e.target.value)
                        }
                        className="h-8 w-full rounded-[7px] border border-black/[0.08] bg-[#fafafa] px-2.5 text-[11.5px] text-foreground outline-none transition-colors focus:border-black/[0.22] focus:bg-white dark:border-white/[0.1] dark:bg-[#111116]"
                        placeholder="Optional agenda"
                      />
                    </div>
                  </div>

                  {/* Cover + Host pickers */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Cover
                      </label>
                      <div className="flex gap-1">
                        {COVER_PRESETS.map((c) => {
                          const active = formData.coverImage === c.src;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              title={c.label}
                              onClick={() => onFormChange("coverImage", c.src)}
                              className={cn(
                                "relative h-8 flex-1 cursor-pointer overflow-hidden rounded-[6px] border transition-all",
                                active
                                  ? "border-[#2563eb] ring-1 ring-[#2563eb]/40"
                                  : "border-black/[0.08] dark:border-white/[0.1]"
                              )}
                            >
                              {c.src ? (
                                <img src={c.src} alt="" className="size-full object-cover" />
                              ) : (
                                <span className="grid size-full place-items-center bg-[#f5f5f7] text-[9px] text-muted-foreground dark:bg-[#111116]">
                                  None
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                        Host
                      </label>
                      <div className="flex gap-1">
                        {PROFILE_PRESETS.map((p) => {
                          const active = formData.avatar === p.src;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              title={p.name}
                              onClick={() => {
                                onFormChange("avatar", p.src);
                                onFormChange("hostName", p.src ? p.name : "");
                              }}
                              className={cn(
                                "flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border px-1.5 text-[10px] font-medium transition-all",
                                active
                                  ? "border-[#2563eb] bg-white text-foreground ring-1 ring-[#2563eb]/40 dark:bg-[#22222b]"
                                  : "border-black/[0.08] bg-[#f8f8fa] text-muted-foreground dark:border-white/[0.1] dark:bg-[#111116]"
                              )}
                            >
                              {p.src ? (
                                <img src={p.src} alt="" className="size-5 rounded-full object-cover" />
                              ) : (
                                <span>None</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSave}
                    disabled={!formData.title.trim()}
                    className="tactile-btn tactile-btn-primary h-8 w-full text-[11.5px] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {modalMode === "edit" ? "Save changes" : "Create event"}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
