"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Video, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatHourLabel,
  HOURS,
  SILK_EASE,
  TRACKS,
  WEEK_DAYS,
} from "./constants";
import type { CalendarTrackId } from "./types";

interface QuickEventModalProps {
  open: boolean;
  initialDayIndex: number;
  initialStartHour: number;
  accentColor: string;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    dayIndex: number;
    startHour: number;
    duration: number;
    track: CalendarTrackId;
    includeMeet: boolean;
    notes: string;
  }) => void;
}

const DURATION_OPTIONS = [
  { value: 0.5, label: "30m" },
  { value: 1, label: "1h" },
  { value: 1.5, label: "1.5h" },
  { value: 2, label: "2h" },
];

export function QuickEventModal({
  open,
  initialDayIndex,
  initialStartHour,
  accentColor,
  onClose,
  onCreate,
}: QuickEventModalProps) {
  const [title, setTitle] = useState("");
  const [dayIndex, setDayIndex] = useState(initialDayIndex);
  const [startHour, setStartHour] = useState(initialStartHour);
  const [duration, setDuration] = useState(1);
  const [track, setTrack] = useState<CalendarTrackId>("product");
  const [includeMeet, setIncludeMeet] = useState(true);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDayIndex(initialDayIndex);
    setStartHour(Math.max(9, Math.min(16, initialStartHour)));
    setDuration(1);
    setTrack("product");
    setIncludeMeet(true);
    setNotes("");
  }, [open, initialDayIndex, initialStartHour]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const clampedStart = Math.min(startHour, 17 - duration);
    onCreate({
      title: trimmed,
      dayIndex,
      startHour: Math.max(9, clampedStart),
      duration,
      track,
      includeMeet,
      notes:
        notes.trim() ||
        "Scheduled directly from Fade Calendar workspace.",
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 backdrop-blur-[2px] dark:bg-black/55"
          />

          {/* Signature Fade Double-Bezel Modal Shell */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="relative z-10 w-full max-w-[352px] rounded-[14px] bg-[#eceef2]/95 p-[4px] shadow-[0_14px_34px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.08] dark:bg-[#0d0d11] dark:shadow-[0_18px_40px_rgba(0,0,0,0.65)] dark:ring-0"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-[10.5px] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#17171e] dark:shadow-none dark:ring-0"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <CalendarPlus
                    className="size-3.5 text-muted-foreground"
                    strokeWidth={1.9}
                  />
                  <h3 className="text-[12.5px] font-medium tracking-[-0.016em] text-foreground">
                    Schedule session
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={onClose}
                  className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <X className="size-3.5" strokeWidth={2} />
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {/* Title */}
                <div>
                  <input
                    autoFocus
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Pricing Matrix Review"
                    className="h-8 w-full rounded-[8px] bg-black/[0.035] px-2.5 text-[12px] text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus:bg-black/[0.055] dark:bg-[#111116] dark:focus:bg-[#1d1d26]"
                  />
                </div>

                {/* Day Row */}
                <div>
                  <p className="mb-1 text-[9.5px] font-medium text-muted-foreground/80">
                    Day
                  </p>
                  <div className="grid grid-cols-5 gap-1">
                    {WEEK_DAYS.map((day) => {
                      const active = day.index === dayIndex;
                      return (
                        <button
                          key={day.index}
                          type="button"
                          onClick={() => setDayIndex(day.index)}
                          style={
                            active ? { backgroundColor: accentColor } : undefined
                          }
                          className={cn(
                            "cursor-pointer rounded-[6.5px] py-1 text-[10px] font-medium tabular-nums transition-colors",
                            active
                              ? "text-white"
                              : "bg-black/[0.035] text-foreground/80 hover:bg-black/[0.06] dark:bg-[#121218] dark:hover:bg-[#20202a]"
                          )}
                        >
                          {day.shortLabel} {day.dateNum}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time & Duration Row */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="mb-1 text-[9.5px] font-medium text-muted-foreground/80">
                      Start time
                    </p>
                    <select
                      value={startHour}
                      onChange={(e) => setStartHour(Number(e.target.value))}
                      className="h-7.5 w-full cursor-pointer rounded-[7px] bg-black/[0.035] px-2 text-[11px] font-medium text-foreground tabular-nums outline-none dark:bg-[#121218]"
                    >
                      {HOURS.map((h) => (
                        <option key={h} value={h}>
                          {formatHourLabel(h)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="mb-1 text-[9.5px] font-medium text-muted-foreground/80">
                      Duration
                    </p>
                    <div className="grid grid-cols-4 gap-1">
                      {DURATION_OPTIONS.map((opt) => {
                        const active = duration === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setDuration(opt.value)}
                            className={cn(
                              "h-7.5 cursor-pointer rounded-[6.5px] text-[10px] font-medium tabular-nums transition-colors",
                              active
                                ? "bg-foreground text-background"
                                : "bg-black/[0.035] text-foreground/80 hover:bg-black/[0.06] dark:bg-[#121218] dark:hover:bg-[#20202a]"
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Track Picker */}
                <div>
                  <p className="mb-1 text-[9.5px] font-medium text-muted-foreground/80">
                    Calendar
                  </p>
                  <div className="grid grid-cols-4 gap-1">
                    {TRACKS.map((t) => {
                      const active = track === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTrack(t.id)}
                          className={cn(
                            "flex cursor-pointer items-center justify-center gap-1 rounded-[6.5px] py-1.5 text-[10px] font-medium transition-all",
                            active
                              ? "bg-black/[0.075] text-foreground dark:bg-[#252530]"
                              : "bg-black/[0.025] text-muted-foreground hover:text-foreground dark:bg-[#121218]"
                          )}
                        >
                          <span
                            style={{ backgroundColor: t.color }}
                            className="size-1.5 rounded-full"
                          />
                          <span className="truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Meet Toggle + Notes */}
                <div className="flex items-center justify-between rounded-[8px] bg-black/[0.03] px-2.5 py-2 dark:bg-[#121218]">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-medium text-foreground/85">
                    <Video className="size-3 text-muted-foreground" />
                    <span>Attach Fade Meet link</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeMeet}
                    onClick={() => setIncludeMeet((prev) => !prev)}
                    style={
                      includeMeet
                        ? { backgroundColor: accentColor }
                        : undefined
                    }
                    className={cn(
                      "relative h-[18px] w-[30px] cursor-pointer rounded-full transition-colors",
                      !includeMeet && "bg-black/[0.15] dark:bg-white/[0.18]"
                    )}
                  >
                    <motion.span
                      layout
                      transition={{ type: "spring", stiffness: 520, damping: 32 }}
                      className={cn(
                        "absolute top-[2px] size-[14px] rounded-full bg-white shadow-sm",
                        includeMeet ? "left-[14px]" : "left-[2px]"
                      )}
                    />
                  </button>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-7.5 cursor-pointer rounded-[7px] px-3 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title.trim()}
                  style={{ backgroundColor: accentColor }}
                  className="h-7.5 cursor-pointer rounded-[7px] px-3.5 text-[11px] font-medium text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Schedule event
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
