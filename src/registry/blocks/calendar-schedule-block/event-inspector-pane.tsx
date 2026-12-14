"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  Copy,
  MapPin,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatTimeRange,
  SILK_EASE,
  TRACK_MAP,
  TRACKS,
  WEEK_DAYS,
} from "./constants";
import type { CalendarEvent, CalendarTrackId } from "./types";

interface EventInspectorPaneProps {
  event: CalendarEvent;
  interactive: boolean;
  onClose: () => void;
  onChangeTrack: (eventId: string, track: CalendarTrackId) => void;
  onShiftHour: (eventId: string, deltaHours: number) => void;
  onMoveNextDay: (eventId: string) => void;
  onCancelEvent: (event: CalendarEvent) => void;
  onJoinCall: (event: CalendarEvent) => void;
}

export function EventInspectorPane({
  event,
  interactive,
  onClose,
  onChangeTrack,
  onShiftHour,
  onMoveNextDay,
  onCancelEvent,
  onJoinCall,
}: EventInspectorPaneProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const track = TRACK_MAP[event.track];
  const day = WEEK_DAYS[event.dayIndex] ?? WEEK_DAYS[0];

  const handleCopyUrl = () => {
    if (!interactive || !event.meetingUrl) return;
    navigator.clipboard?.writeText(`https://${event.meetingUrl}`).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1600);
  };

  return (
    <motion.aside
      key="event-inspector"
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 236, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.24, ease: SILK_EASE }}
      className="hidden h-full shrink-0 overflow-hidden border-l border-black/[0.05] bg-[#fafafb] @min-[740px]:block dark:border-white/[0.055] dark:bg-[#121217]"
    >
      <div className="flex h-full w-[236px] flex-col justify-between overflow-hidden p-3">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-[5.5px] bg-black/[0.045] px-2 py-0.5 text-[9.5px] font-medium text-foreground/85 dark:bg-white/[0.07]">
              <span
                style={{ backgroundColor: track.color }}
                className="size-1.5 rounded-full"
              />
              <span>{track.label}</span>
            </span>

            <button
              type="button"
              aria-label="Close event inspector"
              onClick={onClose}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]"
            >
              <X className="size-3" strokeWidth={2} />
            </button>
          </div>

          {/* Event Title & Schedule Metadata */}
          <div>
            <div className="flex items-center gap-1.5">
              {event.isLive && (
                <span className="rounded-full bg-rose-500/15 px-1.5 py-[1px] text-[8.5px] font-medium text-rose-600 dark:text-rose-400">
                  Live now
                </span>
              )}
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {day.shortLabel}, Dec {day.dateNum}
              </span>
            </div>
            <h3 className="mt-1 text-[13px] leading-[1.3] font-medium tracking-[-0.018em] text-foreground">
              {event.title}
            </h3>
            <div className="mt-2 space-y-1 text-[10.5px] text-muted-foreground">
              <div className="flex items-center gap-1.5 tabular-nums">
                <Clock className="size-3 shrink-0 opacity-70" strokeWidth={1.8} />
                <span>{formatTimeRange(event.startHour, event.duration)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3 shrink-0 opacity-70" strokeWidth={1.8} />
                <span className="truncate">{event.location}</span>
              </div>
            </div>
          </div>

          {/* Meeting Link Card */}
          {event.meetingUrl && (
            <div className="rounded-[9px] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#191920] dark:shadow-none dark:ring-0">
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-[10px] font-medium text-foreground/80">
                  {event.meetingUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  title="Copy meeting link"
                  className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  {copiedLink ? (
                    <Check className="size-2.5 text-emerald-500" strokeWidth={2.4} />
                  ) : (
                    <Copy className="size-2.5" strokeWidth={1.9} />
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => interactive && onJoinCall(event)}
                style={{ backgroundColor: track.color }}
                className="mt-2 flex h-6.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[6.5px] text-[10.5px] font-medium text-white transition-opacity hover:opacity-92"
              >
                <Video className="size-3" strokeWidth={2} />
                <span>Join Fade Meet</span>
              </button>
            </div>
          )}

          {/* Track Swatch Switcher */}
          <div>
            <p className="mb-1.5 text-[9.5px] font-medium text-muted-foreground/75">
              Calendar track
            </p>
            <div className="grid grid-cols-4 gap-1">
              {TRACKS.map((t) => {
                const active = t.id === event.track;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => interactive && onChangeTrack(event.id, t.id)}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-1 rounded-[7px] py-1.5 text-[9px] font-medium transition-all",
                      active
                        ? "bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.06] dark:bg-[#22222c] dark:shadow-none dark:ring-0"
                        : "text-muted-foreground/75 hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                    )}
                  >
                    <span
                      style={{ backgroundColor: t.color }}
                      className="size-2 rounded-full"
                    />
                    <span className="truncate">{t.label.slice(0, 4)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Reschedule Strip */}
          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[9.5px] font-medium text-muted-foreground/75">
              <CalendarClock className="size-3 opacity-70" />
              <span>Quick reschedule</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => interactive && onShiftHour(event.id, -0.5)}
                className="h-6.5 cursor-pointer rounded-[6.5px] bg-white text-[10px] font-medium text-foreground/85 tabular-nums shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] transition-colors hover:bg-black/[0.02] dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-[#22222c]"
              >
                -30m
              </button>
              <button
                type="button"
                onClick={() => interactive && onShiftHour(event.id, 0.5)}
                className="h-6.5 cursor-pointer rounded-[6.5px] bg-white text-[10px] font-medium text-foreground/85 tabular-nums shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] transition-colors hover:bg-black/[0.02] dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-[#22222c]"
              >
                +30m
              </button>
              <button
                type="button"
                onClick={() => interactive && onMoveNextDay(event.id)}
                className="inline-flex h-6.5 cursor-pointer items-center justify-center gap-0.5 rounded-[6.5px] bg-white text-[10px] font-medium text-foreground/85 shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] transition-colors hover:bg-black/[0.02] dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-[#22222c]"
              >
                <span>Day</span>
                <ArrowRight className="size-2.5" />
              </button>
            </div>
          </div>

          {/* Attendees */}
          <div>
            <p className="mb-1.5 text-[9.5px] font-medium text-muted-foreground/75">
              Guests{" "}
              <span className="tabular-nums opacity-70">
                {event.attendees.length}
              </span>
            </p>
            <div className="space-y-1.5">
              {event.attendees.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="size-5 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        style={{ backgroundColor: person.tint }}
                        className="grid size-5 shrink-0 place-items-center rounded-full text-[8.5px] font-medium text-white"
                      >
                        {person.initials}
                      </span>
                    )}
                    <div className="min-w-0 leading-[1.2]">
                      <p className="truncate text-[10.5px] font-medium text-foreground/90">
                        {person.name}
                      </p>
                      <p className="truncate text-[9px] text-muted-foreground/70">
                        {person.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-medium",
                      person.accepted
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {person.accepted ? "Going" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Agenda Notes */}
          <div>
            <p className="mb-1 text-[9.5px] font-medium text-muted-foreground/75">
              Agenda notes
            </p>
            <p className="rounded-[8px] bg-black/[0.03] p-2 text-[10.5px] leading-[1.45] text-foreground/80 dark:bg-[#191920]">
              {event.notes}
            </p>
          </div>
        </div>

        {/* Bottom Destructive Action: Dissolve Event */}
        <div className="shrink-0 pt-2.5">
          <button
            type="button"
            onClick={() => interactive && onCancelEvent(event)}
            className="flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[7.5px] bg-rose-500/10 text-[10.5px] font-medium text-rose-600 transition-colors hover:bg-rose-500/16 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-500/22"
          >
            <Trash2 className="size-3" strokeWidth={1.9} />
            <span>Cancel & dissolve</span>
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
