"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ROLL_H = 18;
const ROLL_SPRING = { type: "spring" as const, stiffness: 300, damping: 30, mass: 0.7 };
const ROLL_MASK: React.CSSProperties = {
  maskImage:
    "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
};

function RollingFadeDigits({
  value,
  pad = 0,
}: {
  value: number;
  pad?: number;
}) {
  const str = String(Math.max(0, Math.round(value))).padStart(pad, "0");
  return (
    <span className="inline-flex items-center tabular-nums">
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`rd-${str.length - idx}`}
            style={{ height: ROLL_H, ...ROLL_MASK }}
            className="relative inline-block w-[0.62em] overflow-hidden"
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ y: -d * ROLL_H }}
              transition={ROLL_SPRING}
              className="flex flex-col items-center"
            >
              {DIGITS.map((n) => (
                <span
                  key={n}
                  style={{ height: ROLL_H, lineHeight: `${ROLL_H}px` }}
                  className="block"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function RollingFadeStrip({
  items,
  index,
  widthClass,
}: {
  items: string[];
  index: number;
  widthClass: string;
}) {
  return (
    <span
      style={{ height: ROLL_H, ...ROLL_MASK }}
      className={cn("relative inline-block overflow-hidden", widthClass)}
    >
      <motion.span
        initial={false}
        animate={{ y: -index * ROLL_H }}
        transition={ROLL_SPRING}
        className="flex flex-col items-center"
      >
        {items.map((label) => (
          <span
            key={label}
            style={{ height: ROLL_H, lineHeight: `${ROLL_H}px` }}
            className="block whitespace-nowrap text-center"
          >
            {label}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export interface IosWheelValue {
  mode: "date" | "time";
  day: number;
  month: number;
  monthName: string;
  year: number;
  hour: number;
  minute: number;
  period: "AM" | "PM";
}

export interface IosWheelPickerProps {
  defaultMode?: "date" | "time";
  onChange?: (value: IosWheelValue) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

// Procedural Apple-grade mechanical scroll-wheel detent click
let wheelAudioCtx: AudioContext | null = null;
let wheelNoiseBuf: AudioBuffer | null = null;

function playWheelTick(intensity = 0.2) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!wheelAudioCtx) wheelAudioCtx = new AudioCtx();
    const ctx = wheelAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    if (!wheelNoiseBuf || wheelNoiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.round(ctx.sampleRate * 0.0065);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = 1 - i / len;
        ch[i] = (Math.random() * 2 - 1) * env * env;
      }
      wheelNoiseBuf = buf;
    }

    const now = ctx.currentTime;
    const gainPeak = Math.min(0.32, Math.max(0.06, intensity));

    const noise = ctx.createBufferSource();
    noise.buffer = wheelNoiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(5200, now);
    filter.Q.setValueAtTime(1.6, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(gainPeak, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.0065);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.0065);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(3400, now);
    osc.frequency.exponentialRampToValueAtTime(2100, now + 0.003);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(gainPeak * 0.26, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.003);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.003);
  } catch {
    // Ignore Web Audio blocks prior to first user gesture
  }
}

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
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const YEARS = Array.from({ length: 66 }, (_, i) => String(1970 + i));
const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);
const PERIODS = ["AM", "PM"];

function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

interface CylindricalWheelProps {
  items: string[];
  valueIndex: number;
  onSelectIndex: (idx: number) => void;
  loop?: boolean;
  align?: "left" | "center" | "right";
  widthClass?: string;
  soundEnabled?: boolean;
  compact?: boolean;
  ariaLabel: string;
}

const ITEM_ANGLE_DEG = 21;
const CYLINDER_RADIUS = 92;
const PIXELS_PER_SLOT = 28;
const VISIBLE_RADIUS = 3;

function CylindricalWheel({
  items,
  valueIndex,
  onSelectIndex,
  loop = false,
  align = "center",
  widthClass = "flex-1",
  soundEnabled = true,
  compact = false,
  ariaLabel,
}: CylindricalWheelProps) {
  const prefersReduced = useReducedMotion();
  const count = items.length;
  const containerRef = useRef<HTMLDivElement>(null);

  const posRef = useRef(valueIndex);
  const targetRef = useRef(valueIndex);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const lastPointerYRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const lastTickSlotRef = useRef(valueIndex);
  const prevCountRef = useRef(count);
  const rafRef = useRef<number | null>(null);
  const wheelSnapTimerRef = useRef<number | null>(null);

  const [renderPos, setRenderPos] = useState(valueIndex);

  const emitIndex = useCallback(
    (rawSlot: number) => {
      const normalized = loop
        ? mod(rawSlot, count)
        : Math.max(0, Math.min(count - 1, rawSlot));
      onSelectIndex(normalized);
    },
    [count, loop, onSelectIndex]
  );

  // When item count changes (e.g. Month switches 31 -> 30 -> 28 days), silently rebase
  // without spinning the Day drum or firing spurious ticks!
  useEffect(() => {
    if (prevCountRef.current !== count) {
      prevCountRef.current = count;
      const safe = Math.max(0, Math.min(count - 1, valueIndex));
      posRef.current = safe;
      targetRef.current = safe;
      velocityRef.current = 0;
      lastTickSlotRef.current = safe;
      setRenderPos(safe);
      return;
    }

    if (draggingRef.current) return;
    const currentNorm = loop
      ? mod(Math.round(posRef.current), count)
      : Math.max(0, Math.min(count - 1, Math.round(posRef.current)));
    if (currentNorm === valueIndex) return;

    if (loop) {
      let diff = valueIndex - currentNorm;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      targetRef.current = Math.round(posRef.current) + diff;
    } else {
      targetRef.current = valueIndex;
    }
    velocityRef.current = 0;
  }, [valueIndex, count, loop]);

  // Smooth inertia + damped spring detent + mechanical audio click
  useEffect(() => {
    if (compact) return;
    let running = true;

    const step = () => {
      if (!running) return;
      let pos = posRef.current;

      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.004) {
          pos += velocityRef.current;
          velocityRef.current *= 0.925;

          if (!loop) {
            if (pos < 0) {
              pos *= 0.72;
              velocityRef.current *= 0.45;
            } else if (pos > count - 1) {
              pos = count - 1 + (pos - (count - 1)) * 0.72;
              velocityRef.current *= 0.45;
            }
          }

          if (Math.abs(velocityRef.current) <= 0.014) {
            const snapped = loop
              ? Math.round(pos)
              : Math.max(0, Math.min(count - 1, Math.round(pos)));
            targetRef.current = snapped;
            velocityRef.current = 0;
            emitIndex(snapped);
          }
        } else {
          const target = loop
            ? targetRef.current
            : Math.max(0, Math.min(count - 1, targetRef.current));
          const diff = target - pos;
          if (Math.abs(diff) > 0.0012) {
            pos += diff * (prefersReduced ? 0.55 : 0.26);
          } else {
            pos = target;
          }
        }

        posRef.current = pos;
      }

      const currentSlot = Math.round(posRef.current);
      if (currentSlot !== lastTickSlotRef.current) {
        const clampedSlot = loop
          ? currentSlot
          : Math.max(0, Math.min(count - 1, currentSlot));
        if (clampedSlot !== lastTickSlotRef.current) {
          lastTickSlotRef.current = clampedSlot;
          if (soundEnabled) {
            const speedBoost = Math.min(
              0.28,
              0.13 + Math.abs(velocityRef.current) * 0.26
            );
            playWheelTick(speedBoost);
          }
          emitIndex(clampedSlot);
        }
      }

      setRenderPos((prev) =>
        Math.abs(prev - posRef.current) > 0.001 ? posRef.current : prev
      );

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [compact, count, emitIndex, loop, prefersReduced, soundEnabled]);

  // Non-passive mouse wheel listener for effortless desktop flicking
  useEffect(() => {
    const el = containerRef.current;
    if (!el || compact) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Normalize discrete mouse wheel notches vs smooth trackpad gestures
      const absY = Math.abs(e.deltaY);
      const deltaSlots =
        absY >= 40
          ? Math.sign(e.deltaY) * Math.min(3, Math.max(1, Math.round(absY / 85)))
          : e.deltaY / 34;

      let next = targetRef.current + deltaSlots;
      if (!loop) {
        next = Math.max(-0.35, Math.min(count - 0.65, next));
      }
      targetRef.current = next;
      velocityRef.current = 0;

      if (wheelSnapTimerRef.current) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
      wheelSnapTimerRef.current = window.setTimeout(() => {
        const snapped = loop
          ? Math.round(targetRef.current)
          : Math.max(0, Math.min(count - 1, Math.round(targetRef.current)));
        targetRef.current = snapped;
        emitIndex(snapped);
      }, 65);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelSnapTimerRef.current) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
    };
  }, [compact, count, emitIndex, loop]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    velocityRef.current = 0;
    dragStartYRef.current = e.clientY;
    dragStartPosRef.current = posRef.current;
    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || compact) return;
    const dy = dragStartYRef.current - e.clientY;
    let nextPos = dragStartPosRef.current + dy / PIXELS_PER_SLOT;

    if (!loop) {
      if (nextPos < 0) nextPos = nextPos * 0.35;
      else if (nextPos > count - 1)
        nextPos = count - 1 + (nextPos - (count - 1)) * 0.35;
    }

    const now = performance.now();
    const dt = Math.max(8, now - lastPointerTimeRef.current);
    const instVel =
      ((lastPointerYRef.current - e.clientY) / PIXELS_PER_SLOT) * (16.6 / dt);
    velocityRef.current = velocityRef.current * 0.55 + instVel * 0.45;
    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = now;

    posRef.current = nextPos;
    targetRef.current = nextPos;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const dragDist = Math.abs(e.clientY - dragStartYRef.current);
    if (dragDist < 4) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relY = e.clientY - (rect.top + rect.height / 2);
      const slotOffset = Math.round(relY / PIXELS_PER_SLOT);
      if (slotOffset !== 0) {
        const nextSlot = Math.round(posRef.current) + slotOffset;
        const clamped = loop
          ? nextSlot
          : Math.max(0, Math.min(count - 1, nextSlot));
        velocityRef.current = 0;
        targetRef.current = clamped;
        emitIndex(clamped);
        return;
      }
    }

    velocityRef.current = Math.max(-1.95, Math.min(1.95, velocityRef.current));
    if (Math.abs(velocityRef.current) < 0.04) {
      const snapped = loop
        ? Math.round(posRef.current)
        : Math.max(0, Math.min(count - 1, Math.round(posRef.current)));
      velocityRef.current = 0;
      targetRef.current = snapped;
      emitIndex(snapped);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (compact) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowDown" ? 1 : -1;
      const next = Math.round(targetRef.current) + delta;
      const clamped = loop ? next : Math.max(0, Math.min(count - 1, next));
      velocityRef.current = 0;
      targetRef.current = clamped;
      emitIndex(clamped);
    }
  };

  const centerSlot = Math.round(renderPos);
  const visibleSlots: number[] = [];
  for (let o = -VISIBLE_RADIUS; o <= VISIBLE_RADIUS; o++) {
    const slot = centerSlot + o;
    if (!loop && (slot < 0 || slot >= count)) continue;
    visibleSlots.push(slot);
  }

  return (
    <div
      ref={containerRef}
      role="listbox"
      tabIndex={compact ? -1 : 0}
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        "relative touch-none overflow-hidden focus:outline-none",
        compact ? "h-[206px]" : "h-[236px] cursor-grab active:cursor-grabbing",
        widthClass
      )}
      style={{
        perspective: "460px",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 14%, black 34%, black 66%, rgba(0,0,0,0.35) 86%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 14%, black 34%, black 66%, rgba(0,0,0,0.35) 86%, transparent 100%)",
      }}
    >
      <div
        className="relative size-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        {visibleSlots.map((slot) => {
          const delta = slot - renderPos;
          const angleDeg = -delta * ITEM_ANGLE_DEG;
          const angleRad = (angleDeg * Math.PI) / 180;
          const absDelta = Math.abs(delta);
          const itemIdx = loop ? mod(slot, count) : slot;
          const label = items[itemIdx];

          const depthFactor = Math.max(0, Math.cos(angleRad));
          const isCenter = absDelta < 0.45;
          const opacity = isCenter ? 1 : Math.pow(depthFactor, 1.9) * 0.72;

          return (
            <div
              key={slot}
              aria-selected={isCenter}
              className={cn(
                "pointer-events-none absolute inset-x-0 top-1/2 flex h-[36px] -translate-y-1/2 items-center whitespace-nowrap tabular-nums",
                align === "left" && "justify-start pl-4",
                align === "center" && "justify-center",
                align === "right" && "justify-end pr-4",
                isCenter
                  ? "text-[16.5px] font-medium tracking-[-0.015em] text-zinc-950 dark:text-white"
                  : "text-[15.5px] font-normal tracking-[-0.012em] text-zinc-500 dark:text-zinc-400"
              )}
              style={{
                opacity,
                transform: `rotateX(${angleDeg.toFixed(2)}deg) translateZ(${CYLINDER_RADIUS}px)`,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function IosWheelPicker({
  defaultMode = "date",
  onChange,
  soundEnabled = true,
  compact = false,
  className,
}: IosWheelPickerProps) {
  const [mode, setMode] = useState<"date" | "time">(defaultMode);

  // Default to crisp clean date (19 December 2026)
  const [dayIndex, setDayIndex] = useState(18);
  const [monthIndex, setMonthIndex] = useState(11);
  const [yearIndex, setYearIndex] = useState(56); // 2026

  // Time drums
  const [hourIndex, setHourIndex] = useState(8); // 9
  const [minuteIndex, setMinuteIndex] = useState(30); // 30
  const [periodIndex, setPeriodIndex] = useState(0); // AM

  const selectedYear = Number(YEARS[yearIndex]);
  const maxDays = useMemo(
    () => daysInMonth(selectedYear, monthIndex),
    [selectedYear, monthIndex]
  );

  const dayNumbers = useMemo(
    () => Array.from({ length: maxDays }, (_, i) => String(i + 1)),
    [maxDays]
  );

  useEffect(() => {
    if (dayIndex >= maxDays) {
      setDayIndex(maxDays - 1);
    }
  }, [dayIndex, maxDays]);

  const currentValue: IosWheelValue = useMemo(
    () => ({
      mode,
      day: Math.min(dayIndex + 1, maxDays),
      month: monthIndex + 1,
      monthName: MONTHS[monthIndex],
      year: selectedYear,
      hour: hourIndex + 1,
      minute: minuteIndex,
      period: PERIODS[periodIndex] as "AM" | "PM",
    }),
    [
      mode,
      dayIndex,
      maxDays,
      monthIndex,
      selectedYear,
      hourIndex,
      minuteIndex,
      periodIndex,
    ]
  );

  useEffect(() => {
    onChange?.(currentValue);
  }, [currentValue, onChange]);

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center bg-transparent font-sans select-none",
        compact ? "max-w-[286px]" : "max-w-[306px]",
        className
      )}
    >
      {/* Frameless Open 3D Curved Cylindrical Wheel Stage */}
      <div className="relative w-full">
        {/* Soft Capsule Selection Pill Center Lens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-[38px] -translate-y-1/2 rounded-full bg-black/[0.06] dark:bg-white/[0.08]"
        />

        {mode === "date" ? (
          <div className="relative z-10 flex items-center">
            <CylindricalWheel
              items={dayNumbers}
              valueIndex={Math.min(dayIndex, maxDays - 1)}
              onSelectIndex={setDayIndex}
              loop
              align="left"
              widthClass="flex-[0.62]"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Day"
            />
            <CylindricalWheel
              items={MONTHS}
              valueIndex={monthIndex}
              onSelectIndex={setMonthIndex}
              loop
              align="center"
              widthClass="flex-[1.46]"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Month"
            />
            <CylindricalWheel
              items={YEARS}
              valueIndex={yearIndex}
              onSelectIndex={setYearIndex}
              align="right"
              widthClass="flex-[0.8]"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Year"
            />
          </div>
        ) : (
          <div className="relative z-10 flex items-center">
            <CylindricalWheel
              items={HOURS}
              valueIndex={hourIndex}
              onSelectIndex={setHourIndex}
              loop
              align="left"
              widthClass="flex-1"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Hour"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none pb-[2px] text-[15px] font-medium text-zinc-400 dark:text-zinc-500"
            >
              :
            </span>
            <CylindricalWheel
              items={MINUTES}
              valueIndex={minuteIndex}
              onSelectIndex={setMinuteIndex}
              loop
              align="center"
              widthClass="flex-1"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Minute"
            />
            <CylindricalWheel
              items={PERIODS}
              valueIndex={periodIndex}
              onSelectIndex={setPeriodIndex}
              align="right"
              widthClass="flex-1"
              soundEnabled={soundEnabled}
              compact={compact}
              ariaLabel="Period"
            />
          </div>
        )}
      </div>

      {/* Fixed-Anchor Mode Switch + Rolling Top/Bottom Fade Readout (Zero Layout Shift) */}
      {!compact && (
        <div className="mt-5 flex w-full items-center justify-between px-1">
          <div className="inline-flex shrink-0 items-center rounded-full bg-black/[0.05] p-[3px] dark:bg-white/[0.06]">
            {(["date", "time"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "relative cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium capitalize transition-colors",
                  mode === m
                    ? "text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {mode === m && (
                  <motion.span
                    layoutId="ios-wheel-frameless-mode"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#2a2a38] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{m}</span>
              </button>
            ))}
          </div>

          <div className="flex w-[112px] shrink-0 items-center justify-end text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
            {mode === "date" ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex w-[18px] justify-end">
                  <RollingFadeDigits value={currentValue.day} />
                </span>
                <RollingFadeStrip
                  items={SHORT_MONTHS}
                  index={monthIndex}
                  widthClass="w-[26px]"
                />
                <span className="inline-flex w-[34px] justify-start">
                  <RollingFadeDigits value={currentValue.year} />
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex w-[42px] items-center justify-end">
                  <RollingFadeDigits value={currentValue.hour} />
                  <span
                    style={{ height: ROLL_H, lineHeight: `${ROLL_H}px` }}
                    className="mx-[1px] inline-block"
                  >
                    :
                  </span>
                  <RollingFadeDigits value={currentValue.minute} pad={2} />
                </span>
                <RollingFadeStrip
                  items={PERIODS}
                  index={periodIndex}
                  widthClass="w-[22px]"
                />
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default IosWheelPicker;
