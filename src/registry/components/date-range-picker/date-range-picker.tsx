"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface DateRangeValue {
  start: Date;
  end: Date;
}

export interface DateRangePickerProps {
  /** Initial selected date range */
  defaultRange?: DateRangeValue;
  /** Fired whenever the user confirms or adjusts a complete range */
  onRangeChange?: (range: DateRangeValue) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const PRESETS = [
  { id: "7d", label: "7D", days: 7 },
  { id: "14d", label: "14D", days: 14 },
  { id: "30d", label: "30D", days: 30 },
  { id: "month", label: "Month", days: 0 },
] as const;

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addDays(d: Date, n: number): Date {
  return stripTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

function diffDays(a: Date, b: Date): number {
  const ms = stripTime(b).getTime() - stripTime(a).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

function formatShort(d: Date): string {
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

interface CalendarCell {
  date: Date;
  inMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month, -i), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month, day), inMonth: true });
  }
  while (cells.length < 42) {
    const nextDay = cells.length - (startOffset + daysInMonth) + 1;
    cells.push({ date: new Date(year, month + 1, nextDay), inMonth: false });
  }
  return cells;
}

const TODAY_ANCHOR = new Date(2026, 4, 14); // May 14, 2026

export function DateRangePicker({
  defaultRange,
  onRangeChange,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: DateRangePickerProps) {
  const prefersReduced = useReducedMotion();

  const initialStart = stripTime(defaultRange?.start ?? new Date(2026, 4, 8));
  const initialEnd = stripTime(defaultRange?.end ?? new Date(2026, 4, 18));

  const [viewYear, setViewYear] = useState(initialStart.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialStart.getMonth());
  const [monthDir, setMonthDir] = useState<1 | -1>(1);
  const [pickerView, setPickerView] = useState<"days" | "months">("days");

  const [startDate, setStartDate] = useState<Date | null>(initialStart);
  const [endDate, setEndDate] = useState<Date | null>(initialEnd);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  // Supports smooth click-and-drag range painting
  const dragOriginRef = useRef<Date | null>(null);
  const didDragMoveRef = useRef(false);
  const lastDragDayRef = useRef<number | null>(null);
  const readoutRef = useRef<HTMLDivElement | null>(null);

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const [rangeLow, rangeHigh] = useMemo(() => {
    if (!startDate) return [null, null] as const;
    const second = endDate ?? hoverDate;
    if (!second) return [startDate, startDate] as const;
    return startDate.getTime() <= second.getTime()
      ? ([startDate, second] as const)
      : ([second, startDate] as const);
  }, [startDate, endDate, hoverDate]);

  const spanCount = useMemo(() => {
    if (!rangeLow || !rangeHigh) return 0;
    return diffDays(rangeLow, rangeHigh);
  }, [rangeLow, rangeHigh]);

  const stepMonth = (delta: 1 | -1) => {
    if (soundEnabled) playSound("tick");
    setMonthDir(delta);
    if (pickerView === "months") {
      setViewYear((y) => y + delta);
      return;
    }
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToToday = () => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setPickerView("days");
    setViewYear(TODAY_ANCHOR.getFullYear());
    setViewMonth(TODAY_ANCHOR.getMonth());
    setStartDate(TODAY_ANCHOR);
    setEndDate(TODAY_ANCHOR);
    setHoverDate(null);
    setActivePreset(null);
    onRangeChange?.({ start: TODAY_ANCHOR, end: TODAY_ANCHOR });
  };

  const handleDayPointerDown = (date: Date) => {
    if (compact) return;
    const clean = stripTime(date);
    setActivePreset(null);
    setConfirmed(false);

    // If we already have a start and are waiting for the second click, finish range immediately
    if (startDate && !endDate) {
      const low = clean.getTime() < startDate.getTime() ? clean : startDate;
      const high = clean.getTime() < startDate.getTime() ? startDate : clean;
      setStartDate(low);
      setEndDate(high);
      setHoverDate(null);
      dragOriginRef.current = null;
      if (soundEnabled) playSound("copy");
      onRangeChange?.({ start: low, end: high });
      return;
    }

    // Begin either a drag-sweep or first click of a new range
    dragOriginRef.current = clean;
    didDragMoveRef.current = false;
    lastDragDayRef.current = clean.getTime();
    setStartDate(clean);
    setEndDate(null);
    setHoverDate(clean);
    if (soundEnabled) playSound("tick");
  };

  const handleDayPointerEnter = (date: Date) => {
    if (compact) return;
    const clean = stripTime(date);

    if (dragOriginRef.current) {
      if (clean.getTime() !== lastDragDayRef.current) {
        didDragMoveRef.current = true;
        lastDragDayRef.current = clean.getTime();
        setHoverDate(clean);
        if (soundEnabled) playSound("tick");
      }
      return;
    }

    if (startDate && !endDate) {
      setHoverDate(clean);
    }
  };

  const finishDragIfActive = () => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    dragOriginRef.current = null;

    if (didDragMoveRef.current && hoverDate) {
      const low =
        hoverDate.getTime() < origin.getTime() ? hoverDate : origin;
      const high =
        hoverDate.getTime() < origin.getTime() ? origin : hoverDate;
      setStartDate(low);
      setEndDate(high);
      setHoverDate(null);
      if (soundEnabled) playSound("copy");
      onRangeChange?.({ start: low, end: high });
    }
    didDragMoveRef.current = false;
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setActivePreset(preset.id);
    setPickerView("days");
    setConfirmed(false);

    let low: Date;
    let high: Date;
    if (preset.id === "month") {
      low = new Date(viewYear, viewMonth, 1);
      high = new Date(viewYear, viewMonth + 1, 0);
    } else {
      high = stripTime(TODAY_ANCHOR);
      low = addDays(high, -(preset.days - 1));
    }

    setStartDate(low);
    setEndDate(high);
    setHoverDate(null);
    setViewYear(low.getFullYear());
    setViewMonth(low.getMonth());
    onRangeChange?.({ start: low, end: high });
  };

  const handleClear = () => {
    if (fadeEnabled && !prefersReduced && readoutRef.current && rangeLow && rangeHigh) {
      triggerPixelDispersion({
        element: readoutRef.current,
        label: `${formatShort(rangeLow)} – ${formatShort(rangeHigh)}`,
        direction: "up",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 520,
      });
    }
    if (soundEnabled) playSound("morph");
    setStartDate(null);
    setEndDate(null);
    setHoverDate(null);
    setActivePreset(null);
    setConfirmed(false);
  };

  const handleConfirm = () => {
    if (!rangeLow || !rangeHigh) return;
    if (soundEnabled) playSound("copy");
    setStartDate(rangeLow);
    setEndDate(rangeHigh);
    setConfirmed(true);
    onRangeChange?.({ start: rangeLow, end: rangeHigh });
    window.setTimeout(() => setConfirmed(false), 1400);
  };

  const monthKey = `${viewYear}-${viewMonth}`;
  const isPickingEnd = Boolean(startDate && !endDate);

  return (
    <div
      onPointerUp={finishDragIfActive}
      onPointerLeave={finishDragIfActive}
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[324px]" : "max-w-[354px]",
        className
      )}
    >
      {/* Borderless, Shadowless iOS Frosted Glass Surface */}
      <div className="overflow-hidden rounded-[26px] bg-[rgba(226,228,234,0.74)] p-4 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[#17171f]">
        {/* Quick Presets Segmented Glass Strip */}
        <div className="mb-3 grid grid-cols-4 gap-1 rounded-[14px] bg-black/[0.05] p-1 dark:bg-[#21212b]">
          {PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  "relative h-7 cursor-pointer rounded-[10px] text-[11.5px] font-medium transition-colors",
                  isActive
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="ios-date-preset-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[10px] bg-white/92 dark:bg-[#2e2e3c]"
                  />
                )}
                <span className="relative z-10">{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Start -> End Date Pills */}
        {!compact && (
          <div
            ref={readoutRef}
            className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 rounded-[14px] bg-white/55 px-2.5 py-1.5 dark:bg-[#1f1f2a]"
          >
            <div
              className={cn(
                "rounded-[9px] px-2 py-1 transition-colors",
                !startDate && "bg-white/85 dark:bg-[#2a2a38]"
              )}
            >
              <div className="text-[9.5px] font-medium text-zinc-400 dark:text-zinc-500">
                Start
              </div>
              <div className="text-[12px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {rangeLow ? formatShort(rangeLow) : "Pick date"}
              </div>
            </div>

            <ArrowRight className="size-3 text-zinc-400 dark:text-zinc-500" />

            <div
              className={cn(
                "rounded-[9px] px-2 py-1 transition-colors",
                isPickingEnd && "bg-white/90 dark:bg-[#2a2a38]"
              )}
            >
              <div className="text-[9.5px] font-medium text-zinc-400 dark:text-zinc-500">
                End
              </div>
              <div className="text-[12px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {rangeHigh ? formatShort(rangeHigh) : "Pick date"}
              </div>
            </div>
          </div>
        )}

        {/* Clickable Month/Year Header + Nav */}
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <button
            type="button"
            onClick={() => {
              if (compact) return;
              if (soundEnabled) playSound("tick");
              setPickerView((v) => (v === "days" ? "months" : "days"));
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-[10px] px-1.5 py-1 transition-colors hover:bg-white/55 dark:hover:bg-[#23232f]",
              !compact && "cursor-pointer"
            )}
          >
            <div className="relative h-5 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pickerView === "months" ? `yr-${viewYear}` : monthKey}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: monthDir * 7, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: monthDir * -7, filter: "blur(2px)" }
                  }
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className="flex items-baseline gap-1.5 text-[14px] font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-100"
                >
                  {pickerView === "months" ? (
                    <span className="tabular-nums">{viewYear}</span>
                  ) : (
                    <>
                      <span>{MONTHS[viewMonth]}</span>
                      <span className="font-normal tabular-nums text-zinc-500 dark:text-zinc-400">
                        {viewYear}
                      </span>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            {!compact && (
              <ChevronDown
                className={cn(
                  "size-3.5 text-zinc-500 transition-transform duration-200 dark:text-zinc-400",
                  pickerView === "months" && "rotate-180"
                )}
              />
            )}
          </button>

          <div className="flex items-center gap-1">
            {!compact && (
              <button
                type="button"
                onClick={jumpToToday}
                className="mr-0.5 h-7 cursor-pointer rounded-full bg-white/60 px-2.5 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-white/95 hover:text-zinc-900 dark:bg-[#23232f] dark:text-zinc-300 dark:hover:bg-[#2c2c3a]"
              >
                Today
              </button>
            )}
            <button
              type="button"
              aria-label={pickerView === "months" ? "Previous year" : "Previous month"}
              onClick={() => stepMonth(-1)}
              className="grid size-7 cursor-pointer place-items-center rounded-full bg-white/65 text-zinc-700 transition-colors hover:bg-white/95 active:scale-95 dark:bg-[#23232f] dark:text-zinc-300 dark:hover:bg-[#2c2c3a]"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2.1} />
            </button>
            <button
              type="button"
              aria-label={pickerView === "months" ? "Next year" : "Next month"}
              onClick={() => stepMonth(1)}
              className="grid size-7 cursor-pointer place-items-center rounded-full bg-white/65 text-zinc-700 transition-colors hover:bg-white/95 active:scale-95 dark:bg-[#23232f] dark:text-zinc-300 dark:hover:bg-[#2c2c3a]"
            >
              <ChevronRight className="size-3.5" strokeWidth={2.1} />
            </button>
          </div>
        </div>

        {/* Morphing Calendar Body: Day Grid <-> 12-Month Quick Picker */}
        <AnimatePresence mode="wait" initial={false}>
          {pickerView === "months" ? (
            <motion.div
              key="month-grid"
              initial={{ opacity: 0, scale: 0.97, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.97, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="grid grid-cols-3 gap-1.5 py-2"
            >
              {MONTHS.map((m, idx) => {
                const isCurrent = idx === viewMonth;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playSound("tick");
                      setViewMonth(idx);
                      setPickerView("days");
                    }}
                    className={cn(
                      "h-10 cursor-pointer rounded-[12px] text-[12.5px] font-medium transition-colors",
                      isCurrent
                        ? "bg-[#16161c] text-white dark:bg-white dark:text-[#111114]"
                        : "bg-white/62 text-zinc-700 hover:bg-white/95 dark:bg-[#22222d] dark:text-zinc-300 dark:hover:bg-[#2b2b39]"
                    )}
                  >
                    {m.slice(0, 3)}
                  </button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="day-grid"
              initial={{ opacity: 0, scale: 0.985, filter: "blur(2px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.985, filter: "blur(2px)" }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
            >
              {/* Weekday Labels */}
              <div className="mb-1 grid grid-cols-7 text-center">
                {WEEKDAYS.map((wd) => (
                  <span
                    key={wd}
                    className="py-1 text-[10.5px] font-medium text-zinc-500/80 dark:text-zinc-500"
                  >
                    {wd}
                  </span>
                ))}
              </div>

              {/* Day Grid with Drag-to-Select & Continuous Soft Glass Ribbon */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={monthKey}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: monthDir * 8, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: monthDir * -8, filter: "blur(2px)" }
                  }
                  transition={{ duration: 0.17, ease: SILK_EASE }}
                  onMouseLeave={() => {
                    if (!dragOriginRef.current && !endDate) setHoverDate(null);
                  }}
                  className="grid grid-cols-7 gap-y-0.5 touch-none"
                >
                  {cells.map((cell) => {
                    const t = stripTime(cell.date).getTime();
                    const isStart = isSameDay(cell.date, rangeLow);
                    const isEnd = isSameDay(cell.date, rangeHigh);
                    const isEndpoint = isStart || isEnd;
                    const isSingle = isStart && isEnd;
                    const isBetween =
                      !!rangeLow &&
                      !!rangeHigh &&
                      t > stripTime(rangeLow).getTime() &&
                      t < stripTime(rangeHigh).getTime();
                    const isToday = isSameDay(cell.date, TODAY_ANCHOR);

                    return (
                      <div
                        key={cell.date.toISOString()}
                        className="relative flex h-[34px] items-center justify-center"
                      >
                        {(isBetween ||
                          (isStart && !isSingle) ||
                          (isEnd && !isSingle)) && (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none absolute inset-y-[2px] bg-white/65 dark:bg-[#282938]",
                              isBetween && "inset-x-0",
                              isStart && !isSingle && "left-1/2 right-0",
                              isEnd && !isSingle && "left-0 right-1/2"
                            )}
                          />
                        )}

                        <button
                          type="button"
                          onPointerDown={() => handleDayPointerDown(cell.date)}
                          onPointerEnter={() =>
                            handleDayPointerEnter(cell.date)
                          }
                          className={cn(
                            "relative z-10 grid size-[30px] place-items-center rounded-full text-[12px] tabular-nums transition-all duration-150",
                            !compact && "cursor-pointer",
                            isEndpoint
                              ? "scale-[1.02] bg-[#16161c] font-semibold text-white dark:bg-white dark:text-[#111114]"
                              : isBetween
                                ? "font-medium text-zinc-900 hover:bg-white/85 dark:text-zinc-100 dark:hover:bg-[#323346]"
                                : cell.inMonth
                                  ? "font-normal text-zinc-800 hover:bg-white/75 dark:text-zinc-200 dark:hover:bg-[#242430]"
                                  : "font-normal text-zinc-400/65 hover:bg-white/40 dark:text-zinc-600"
                          )}
                        >
                          <span>{cell.date.getDate()}</span>
                          {isToday && !isEndpoint && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-[3px] size-1 rounded-full bg-[#2563eb] dark:bg-blue-400"
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Frosted Footer Readout & Actions */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-[15px] bg-white/62 px-3 py-2 dark:bg-[#21212c]">
          <div className="min-w-0">
            <div className="truncate text-[11.5px] font-medium tabular-nums text-zinc-700 dark:text-zinc-200">
              {spanCount > 0
                ? `${spanCount} ${spanCount === 1 ? "day" : "days"} selected`
                : "Drag or click dates"}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!compact && rangeLow && (
              <button
                type="button"
                aria-label="Clear selection"
                onClick={handleClear}
                className="grid size-7 cursor-pointer place-items-center rounded-full bg-black/[0.05] text-zinc-600 transition-colors hover:bg-black/[0.09] hover:text-zinc-900 dark:bg-[#2c2c3a] dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <RotateCcw className="size-3" />
              </button>
            )}
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!rangeLow || !rangeHigh}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-[#16161c] px-3 text-[11.5px] font-medium text-white transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-40 dark:bg-white dark:text-[#111114]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {confirmed ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                    <span>Applied</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="apply"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    Apply
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DateRangePicker;
