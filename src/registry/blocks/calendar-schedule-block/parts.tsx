"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Video } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import { formatTimeRange, HOUR_HEIGHT, SILK_EASE, START_HOUR, TRACK_MAP } from "./constants";
import type { CalendarAttendee, CalendarEvent } from "./types";
import { TRACK_SURFACE_CLASSES } from "./schedule-canvas-constants";

export function AvatarStack({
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

export function WeekEventBlock({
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
