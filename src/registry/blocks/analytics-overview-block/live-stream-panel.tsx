"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronRight,
  CreditCard,
  Plus,
  Radio,
  RotateCcw,
  Server,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import { SILK_EASE, SPRING_SNAPPY, SPRING_SOFT } from "./constants";
import type { StreamCategory, StreamFilter, TelemetryEvent } from "./types";

interface LiveStreamPanelProps {
  events: TelemetryEvent[];
  filter: StreamFilter;
  justAddedId: string | null;
  accentColor: string;
  interactive: boolean;
  onFilterChange: (filter: StreamFilter) => void;
  onSimulateEvent: () => void;
  onDismissEvent: (event: TelemetryEvent) => void;
  onRestoreDefaults: () => void;
}

const CATEGORY_STYLE: Record<
  StreamCategory,
  {
    icon: typeof Server;
    dot: string;
    pillClass: string;
    label: string;
  }
> = {
  upgrade: {
    icon: CreditCard,
    dot: "#10b981",
    pillClass:
      "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/[0.12] dark:text-emerald-300",
    label: "Billing",
  },
  deploy: {
    icon: Server,
    dot: "#2563eb",
    pillClass:
      "bg-blue-500/[0.1] text-blue-700 dark:bg-blue-400/[0.12] dark:text-blue-300",
    label: "Deploy",
  },
  alert: {
    icon: AlertTriangle,
    dot: "#f59e0b",
    pillClass:
      "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.14] dark:text-amber-300",
    label: "Alert",
  },
};

function EventRowCard({
  event,
  isExpanded,
  isJustAdded,
  accentColor,
  interactive,
  onToggleExpand,
  onDismiss,
}: {
  event: TelemetryEvent;
  isExpanded: boolean;
  isJustAdded: boolean;
  accentColor: string;
  interactive: boolean;
  onToggleExpand: (id: string) => void;
  onDismiss: (event: TelemetryEvent) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);
  const meta = CATEGORY_STYLE[event.category];
  const Icon = meta.icon;

  // Subtle reverse Fade pixel crystallization when a fresh live ping arrives
  useEffect(() => {
    if (!isJustAdded || coalescedRef.current || !rowRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!rowRef.current) return;
      triggerPixelCoalescence({
        element: rowRef.current,
        label: event.title,
        subtitle: event.meta,
        accent: accentColor,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.88,
        maxParticles: 760,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustAdded, event.title, event.meta, accentColor]);

  const handleResolveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (rowRef.current) {
      triggerPixelDispersion({
        element: rowRef.current,
        label: event.title,
        subtitle: event.meta,
        accent: accentColor,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.0,
        maxParticles: 980,
      });
    }
    onDismiss(event);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -6, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.035 },
          height: { duration: 0.24, delay: 0.16, ease: SILK_EASE },
        },
      }}
      transition={{ layout: SPRING_SOFT, duration: 0.22, ease: SILK_EASE }}
    >
      <div
        ref={rowRef}
        onClick={() => {
          if (interactive) onToggleExpand(event.id);
        }}
        className={cn(
          "group relative cursor-pointer overflow-hidden rounded-[10px] px-2.5 py-2 transition-colors",
          isExpanded
            ? "bg-[#eef0f5] dark:bg-[#22222c]"
            : "bg-[#f6f7fa] hover:bg-[#eff1f6] dark:bg-[#1c1c24] dark:hover:bg-[#21212b]"
        )}
      >
        {/* Crisp left category accent tick (no cage border!) */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: meta.dot }}
          className="pointer-events-none absolute left-0 top-2.5 bottom-2.5 w-[2px] rounded-r-full opacity-70 transition-opacity group-hover:opacity-100"
        />
        <div className="flex items-start gap-2 pl-0.5">
          <span
            className={cn(
              "mt-0.5 grid size-6 shrink-0 place-items-center rounded-[7px]",
              meta.pillClass
            )}
          >
            <Icon className="size-3" strokeWidth={1.9} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <p className="truncate text-[11px] font-medium tracking-[-0.012em] text-foreground">
                {event.title}
              </p>

              <div className="flex shrink-0 items-center gap-1">
                <span className="text-[9px] text-muted-foreground/70 tabular-nums group-hover:hidden">
                  {event.timeAgo}
                </span>
                <button
                  type="button"
                  title="Resolve & dissolve"
                  aria-label={`Dismiss ${event.title}`}
                  onClick={handleResolveClick}
                  className="hidden h-5 cursor-pointer items-center gap-1 rounded-[5px] bg-black/[0.055] px-1.5 text-[9px] font-medium text-foreground transition-colors hover:bg-emerald-500/15 hover:text-emerald-700 group-hover:inline-flex dark:bg-white/[0.08] dark:hover:bg-emerald-400/15 dark:hover:text-emerald-300"
                >
                  <Check className="size-2.5" strokeWidth={2.4} />
                  <span>Resolve</span>
                </button>
              </div>
            </div>

            <div className="mt-0.5 flex items-center justify-between gap-2">
              <p className="truncate text-[9.5px] text-muted-foreground/80">
                {event.meta}
              </p>
              <span className="inline-flex shrink-0 items-center gap-0.5 text-[9px] font-medium text-muted-foreground/70 tabular-nums">
                <span>{event.impact}</span>
                <ChevronRight
                  className={cn(
                    "size-2.5 transition-transform duration-150",
                    isExpanded && "rotate-90 text-foreground"
                  )}
                  strokeWidth={2}
                />
              </span>
            </div>
          </div>
        </div>

        {/* Smooth Inline Diagnostic Trace Expansion */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="overflow-hidden"
            >
              <div className="mt-2 border-t border-black/[0.05] pt-2 text-[9.5px] leading-[1.45] text-muted-foreground dark:border-white/[0.06]">
                <p>{event.detail}</p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[9px] text-muted-foreground/75 tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[4px] bg-black/[0.045] px-1.5 py-[1px] dark:bg-white/[0.06]">
                      {event.region}
                    </span>
                    <span className="rounded-[4px] bg-black/[0.045] px-1.5 py-[1px] dark:bg-white/[0.06]">
                      {event.traceId}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-medium text-foreground/80">
                    <span>Trace</span>
                    <ArrowUpRight className="size-2.5" strokeWidth={2} />
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function LiveStreamPanel({
  events,
  filter,
  justAddedId,
  accentColor,
  interactive,
  onFilterChange,
  onSimulateEvent,
  onDismissEvent,
  onRestoreDefaults,
}: LiveStreamPanelProps) {
  const uid = useId();
  const [expandedId, setExpandedId] = useState<string | null>("evt-101");

  const visibleEvents =
    filter === "all" ? events : events.filter((e) => e.category === filter);

  return (
    <div className="flex h-[408px] flex-col overflow-hidden rounded-[12px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:bg-[#16161d] dark:shadow-none">
      {/* Stream Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-2 rounded-full bg-emerald-500 ring-[3px] ring-emerald-500/20"
          />
          <h4 className="text-[12px] font-medium tracking-[-0.014em] text-foreground">
            Live Stream
          </h4>
          <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[0.5px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.07]">
            {visibleEvents.length}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (interactive) onSimulateEvent();
          }}
          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6.5px] bg-[#f3f4f6] px-2 text-[10px] font-medium text-foreground transition-colors hover:bg-[#e6e8ed] dark:bg-[#23232e] dark:hover:bg-[#2c2c39]"
        >
          <Plus className="size-2.5" strokeWidth={2.3} />
          <span>Ping event</span>
        </motion.button>
      </div>

      {/* Category Filter Pills */}
      <LayoutGroup id={`${uid}-stream-filter`}>
        <div className="mt-2.5 flex shrink-0 items-center gap-1">
          {(
            [
              { id: "all" as const, label: "All" },
              { id: "upgrade" as const, label: "Billing" },
              { id: "deploy" as const, label: "Deploys" },
              { id: "alert" as const, label: "Alerts" },
            ] as const
          ).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  if (interactive) onFilterChange(f.id);
                }}
                className={cn(
                  "relative cursor-pointer rounded-[6px] px-2 py-[3px] text-[9.5px] font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-filter-pill`}
                    transition={SPRING_SNAPPY}
                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-black/[0.06] dark:bg-[#242430]"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Scrollable Event Feed with Soft Bottom Fade Mask (Zero Sharp Cut!) */}
      <div
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
        }}
        className="no-scrollbar mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pb-6"
      >
        <AnimatePresence initial={false}>
          {visibleEvents.map((evt) => (
            <EventRowCard
              key={evt.id}
              event={evt}
              isExpanded={expandedId === evt.id}
              isJustAdded={justAddedId === evt.id}
              accentColor={accentColor}
              interactive={interactive}
              onToggleExpand={(id) =>
                setExpandedId((cur) => (cur === id ? null : id))
              }
              onDismiss={onDismissEvent}
            />
          ))}
        </AnimatePresence>

        {visibleEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-[10px] bg-[#f6f7fa] px-4 py-10 text-center dark:bg-[#1b1b23]">
            <Radio className="mb-2 size-4 text-muted-foreground/50" strokeWidth={1.7} />
            <p className="text-[11px] font-medium text-foreground">
              Queue all clear
            </p>
            <p className="mt-0.5 text-[9.5px] text-muted-foreground">
              All events in this filter have been resolved.
            </p>
            <button
              type="button"
              onClick={onRestoreDefaults}
              className="mt-3 inline-flex cursor-pointer items-center gap-1 rounded-[6.5px] bg-black/[0.055] px-2.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.13]"
            >
              <RotateCcw className="size-2.5" strokeWidth={2.1} />
              <span>Restore stream</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
