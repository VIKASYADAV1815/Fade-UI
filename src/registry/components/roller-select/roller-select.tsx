"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Globe, Search, X } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface RollerSelectOption {
  id: string;
  label: string;
  country: string;
  meta: string;
}

export interface RollerSelectProps {
  options?: RollerSelectOption[];
  defaultValue?: string;
  defaultOpen?: boolean;
  onChange?: (id: string) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_REGIONS: RollerSelectOption[] = [
  { id: "us", label: "United States", country: "San Francisco", meta: "UTC−8" },
  { id: "ca", label: "Canada", country: "Toronto", meta: "UTC−5" },
  { id: "uk", label: "United Kingdom", country: "London", meta: "UTC+0" },
  { id: "nl", label: "Netherlands", country: "Amsterdam", meta: "UTC+1" },
  { id: "de", label: "Germany", country: "Berlin", meta: "UTC+1" },
  { id: "ch", label: "Switzerland", country: "Zurich", meta: "UTC+1" },
  { id: "se", label: "Sweden", country: "Stockholm", meta: "UTC+1" },
  { id: "ae", label: "UAE", country: "Dubai", meta: "UTC+4" },
  { id: "in", label: "India", country: "Bengaluru", meta: "UTC+5:30" },
  { id: "sg", label: "Singapore", country: "Singapore", meta: "UTC+8" },
  { id: "jp", label: "Japan", country: "Tokyo", meta: "UTC+9" },
  { id: "kr", label: "South Korea", country: "Seoul", meta: "UTC+9" },
  { id: "au", label: "Australia", country: "Sydney", meta: "UTC+11" },
];

// Procedural Apple mechanical 5kHz scroll-wheel detent tick
let rollerAudioCtx: AudioContext | null = null;
let rollerNoiseBuf: AudioBuffer | null = null;

function playRollerTick(intensity = 0.2) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!rollerAudioCtx) rollerAudioCtx = new AudioCtx();
    const ctx = rollerAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    if (!rollerNoiseBuf || rollerNoiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.round(ctx.sampleRate * 0.0065);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = 1 - i / len;
        ch[i] = (Math.random() * 2 - 1) * env * env;
      }
      rollerNoiseBuf = buf;
    }

    const now = ctx.currentTime;
    const peak = Math.min(0.28, Math.max(0.06, intensity));

    const noise = ctx.createBufferSource();
    noise.buffer = rollerNoiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(5200, now);
    filter.Q.setValueAtTime(1.6, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(peak, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.0065);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.0065);
  } catch {
    // Ignore audio blocks prior to user gesture
  }
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const ITEM_ANGLE_DEG = 16;
const CYLINDER_RADIUS = 104;
const PIXELS_PER_SLOT = 28;
const VISIBLE_RADIUS = 2;

export function RollerSelect({
  options = DEFAULT_REGIONS,
  defaultValue = "in",
  defaultOpen = true,
  onChange,
  soundEnabled = true,
  compact = false,
  className,
}: RollerSelectProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(defaultValue);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.meta.toLowerCase().includes(q)
    );
  }, [options, query]);

  const count = filtered.length;
  const shouldLoop = count >= 5;

  const initialIdx = Math.max(
    0,
    options.findIndex((o) => o.id === defaultValue)
  );

  const [renderPos, setRenderPos] = useState(initialIdx);

  const rootRef = useRef<HTMLDivElement>(null);
  const drumRef = useRef<HTMLDivElement>(null);

  const posRef = useRef(initialIdx);
  const targetRef = useRef(initialIdx);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTRef = useRef(0);
  const lastTickRef = useRef(initialIdx);
  const wheelSnapRef = useRef<number | null>(null);

  const commitSlot = useCallback(
    (rawSlot: number) => {
      if (count === 0) return;
      const idx = shouldLoop
        ? mod(rawSlot, count)
        : Math.max(0, Math.min(count - 1, rawSlot));
      const item = filtered[idx];
      if (!item) return;
      setSelectedId(item.id);
      onChange?.(item.id);
    },
    [count, filtered, onChange, shouldLoop]
  );

  // Smoothly roll to matching country as user types in search
  useEffect(() => {
    if (count === 0) return;
    const matchIdx = filtered.findIndex((o) => o.id === selectedId);
    const nextIdx = matchIdx >= 0 ? matchIdx : 0;
    velRef.current = 0;
    targetRef.current = nextIdx;
    lastTickRef.current = nextIdx;
    if (query.trim().length > 0 && filtered[nextIdx]) {
      setSelectedId(filtered[nextIdx].id);
      onChange?.(filtered[nextIdx].id);
    }
  }, [count, filtered, onChange, query, selectedId]);

  useEffect(() => {
    if (compact || !open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        if (soundEnabled) playSound("tick");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (query) {
          setQuery("");
        } else {
          setOpen(false);
        }
        if (soundEnabled) playSound("tick");
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [compact, open, query, soundEnabled]);

  // 3D drum physics loop
  useEffect(() => {
    if (compact || !open || count === 0) return;
    let running = true;
    let raf = 0;

    const step = () => {
      if (!running) return;
      let pos = posRef.current;

      if (!draggingRef.current) {
        if (Math.abs(velRef.current) > 0.004) {
          pos += velRef.current;
          velRef.current *= 0.92;
          if (!shouldLoop) {
            if (pos < 0) {
              pos *= 0.72;
              velRef.current *= 0.45;
            } else if (pos > count - 1) {
              pos = count - 1 + (pos - (count - 1)) * 0.72;
              velRef.current *= 0.45;
            }
          }
          if (Math.abs(velRef.current) <= 0.014) {
            const snapped = shouldLoop
              ? Math.round(pos)
              : Math.max(0, Math.min(count - 1, Math.round(pos)));
            targetRef.current = snapped;
            velRef.current = 0;
            commitSlot(snapped);
          }
        } else {
          const clampedTarget = shouldLoop
            ? targetRef.current
            : Math.max(0, Math.min(count - 1, targetRef.current));
          const diff = clampedTarget - pos;
          if (Math.abs(diff) > 0.0012) {
            pos += diff * (prefersReduced ? 0.55 : 0.24);
          } else {
            pos = clampedTarget;
          }
        }
        posRef.current = pos;
      }

      const rawSlot = Math.round(posRef.current);
      const slot = shouldLoop
        ? rawSlot
        : Math.max(0, Math.min(count - 1, rawSlot));
      if (slot !== lastTickRef.current) {
        lastTickRef.current = slot;
        if (soundEnabled) {
          playRollerTick(Math.min(0.26, 0.13 + Math.abs(velRef.current) * 0.24));
        }
        commitSlot(slot);
      }

      setRenderPos((prev) =>
        Math.abs(prev - posRef.current) > 0.001 ? posRef.current : prev
      );
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
    };
  }, [commitSlot, compact, count, open, prefersReduced, shouldLoop, soundEnabled]);

  // Normalized mouse-wheel & trackpad scrolling
  useEffect(() => {
    const el = drumRef.current;
    if (!el || !open || compact || count === 0) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const absY = Math.abs(e.deltaY);
      const deltaSlots =
        absY >= 40
          ? Math.sign(e.deltaY) * Math.min(3, Math.max(1, Math.round(absY / 85)))
          : e.deltaY / 34;

      let next = targetRef.current + deltaSlots;
      if (!shouldLoop) {
        next = Math.max(-0.3, Math.min(count - 0.7, next));
      }
      targetRef.current = next;
      velRef.current = 0;

      if (wheelSnapRef.current) window.clearTimeout(wheelSnapRef.current);
      wheelSnapRef.current = window.setTimeout(() => {
        const snapped = shouldLoop
          ? Math.round(targetRef.current)
          : Math.max(0, Math.min(count - 1, Math.round(targetRef.current)));
        targetRef.current = snapped;
        commitSlot(snapped);
      }, 65);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelSnapRef.current) window.clearTimeout(wheelSnapRef.current);
    };
  }, [commitSlot, compact, count, open, shouldLoop]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || count === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    velRef.current = 0;
    dragStartYRef.current = e.clientY;
    dragStartPosRef.current = posRef.current;
    lastYRef.current = e.clientY;
    lastTRef.current = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || compact) return;
    const dy = dragStartYRef.current - e.clientY;
    let nextPos = dragStartPosRef.current + dy / PIXELS_PER_SLOT;
    if (!shouldLoop) {
      if (nextPos < 0) nextPos *= 0.35;
      else if (nextPos > count - 1)
        nextPos = count - 1 + (nextPos - (count - 1)) * 0.35;
    }
    const now = performance.now();
    const dt = Math.max(8, now - lastTRef.current);
    const instVel =
      ((lastYRef.current - e.clientY) / PIXELS_PER_SLOT) * (16.6 / dt);
    velRef.current = velRef.current * 0.55 + instVel * 0.45;
    lastYRef.current = e.clientY;
    lastTRef.current = now;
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
      if (slotOffset === 0) {
        setOpen(false);
        if (soundEnabled) playSound("copy");
        return;
      }
      const rawNext = Math.round(posRef.current) + slotOffset;
      const nextSlot = shouldLoop
        ? rawNext
        : Math.max(0, Math.min(count - 1, rawNext));
      velRef.current = 0;
      targetRef.current = nextSlot;
      commitSlot(nextSlot);
      return;
    }

    velRef.current = Math.max(-1.85, Math.min(1.85, velRef.current));
    if (Math.abs(velRef.current) < 0.04) {
      const snapped = shouldLoop
        ? Math.round(posRef.current)
        : Math.max(0, Math.min(count - 1, Math.round(posRef.current)));
      velRef.current = 0;
      targetRef.current = snapped;
      commitSlot(snapped);
    }
  };

  const selected =
    options.find((o) => o.id === selectedId) ?? options[0];

  const centerSlot = Math.round(renderPos);
  const visibleSlots: number[] = [];
  if (count > 0) {
    for (let o = -VISIBLE_RADIUS; o <= VISIBLE_RADIUS; o++) {
      const slot = centerSlot + o;
      if (!shouldLoop && (slot < 0 || slot >= count)) continue;
      visibleSlots.push(slot);
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex w-full items-start justify-center font-sans select-none",
        compact ? "min-h-[214px]" : "min-h-[262px] pt-2",
        className
      )}
    >
      {/* Pure Translucent Shadowless Apple Frosted Glass Select Shell */}
      <div className="w-full max-w-[310px] overflow-hidden rounded-[18px] bg-[rgba(222,226,234,0.62)] p-1.5 backdrop-blur-[72px] backdrop-saturate-[1.65] dark:bg-[#17171f]/88">
        {/* Shadowless Translucent Single-Line Trigger */}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            if (compact) return;
            setOpen((v) => !v);
            if (soundEnabled) playSound("tick");
          }}
          className="flex h-10 w-full cursor-pointer items-center justify-between rounded-[12px] bg-white/62 px-3 text-left transition-colors hover:bg-white/78 dark:bg-white/[0.06] dark:hover:bg-white/[0.09]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Globe className="size-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
            <span className="truncate text-[13px] font-semibold tracking-[-0.014em] text-zinc-950 dark:text-white">
              {selected.label}
            </span>
            <span className="truncate text-[11.5px] text-zinc-500 dark:text-zinc-400">
              {selected.country}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2">
            <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[1px] text-[10px] font-medium tabular-nums text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300">
              {selected.meta}
            </span>
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.28, ease: SILK_EASE }}
              className="text-zinc-400"
            >
              <ChevronDown className="size-3.5" strokeWidth={2} />
            </motion.span>
          </span>
        </button>

        {/* Smooth Inline Expanding Search + 3D Curved Cylindrical Roller */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="roller-body"
              initial={
                prefersReduced
                  ? { opacity: 0, height: "auto" }
                  : { opacity: 0, height: 0 }
              }
              animate={{ opacity: 1, height: "auto" }}
              exit={
                prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }
              }
              transition={{
                height: { duration: 0.34, ease: SILK_EASE },
                opacity: { duration: 0.22, ease: SILK_EASE },
              }}
              className="overflow-hidden"
            >
              {/* Smooth Country Search Bar */}
              {!compact && (
                <div className="mt-1.5 px-1">
                  <div className="flex h-8.5 items-center gap-2 rounded-[10px] bg-black/[0.045] px-2.5 dark:bg-white/[0.05]">
                    <Search className="size-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && count > 0) {
                          setOpen(false);
                          if (soundEnabled) playSound("copy");
                        }
                      }}
                      placeholder="Search country or city…"
                      className="w-full bg-transparent text-[12px] font-normal text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    {query && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setQuery("");
                          if (soundEnabled) playSound("tick");
                        }}
                        className="grid size-4.5 cursor-pointer place-items-center rounded-full bg-black/[0.07] text-zinc-500 transition-colors hover:bg-black/[0.12] hover:text-zinc-900 dark:bg-white/[0.1] dark:text-zinc-300 dark:hover:text-white"
                      >
                        <X className="size-2.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="relative mt-1 px-2 pb-0.5">
                {/* Shadowless Translucent Selection Pill Lens */}
                {count > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-1/2 z-0 h-[34px] -translate-y-1/2 rounded-full bg-white/62 dark:bg-white/[0.08]"
                  />
                )}

                {count > 0 ? (
                  <div
                    ref={drumRef}
                    role="listbox"
                    tabIndex={compact ? -1 : 0}
                    aria-label="Select country"
                    onKeyDown={(e) => {
                      if (compact) return;
                      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                        e.preventDefault();
                        const raw =
                          Math.round(targetRef.current) +
                          (e.key === "ArrowDown" ? 1 : -1);
                        const next = shouldLoop
                          ? raw
                          : Math.max(0, Math.min(count - 1, raw));
                        velRef.current = 0;
                        targetRef.current = next;
                        commitSlot(next);
                      } else if (e.key === "Enter") {
                        setOpen(false);
                        if (soundEnabled) playSound("copy");
                      }
                    }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    className={cn(
                      "relative z-10 touch-none overflow-hidden focus:outline-none",
                      compact
                        ? "h-[134px]"
                        : "h-[144px] cursor-grab active:cursor-grabbing"
                    )}
                    style={{
                      perspective: "520px",
                      maskImage:
                        "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 14%, black 32%, black 68%, rgba(0,0,0,0.5) 86%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 14%, black 32%, black 68%, rgba(0,0,0,0.5) 86%, transparent 100%)",
                    }}
                  >
                    <div
                      className="relative size-full"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: `translateZ(-${CYLINDER_RADIUS}px)`,
                      }}
                    >
                      {visibleSlots.map((slot) => {
                        const delta = slot - renderPos;
                        const angleDeg = -delta * ITEM_ANGLE_DEG;
                        const angleRad = (angleDeg * Math.PI) / 180;
                        const absDelta = Math.abs(delta);
                        const opt = filtered[shouldLoop ? mod(slot, count) : slot];
                        if (!opt) return null;
                        const depth = Math.max(0, Math.cos(angleRad));
                        const isCenter = absDelta < 0.45;
                        const opacity = isCenter
                          ? 1
                          : Math.pow(depth, 1.85) * 0.72;

                        return (
                          <div
                            key={`${slot}-${opt.id}`}
                            aria-selected={isCenter}
                            className={cn(
                              "pointer-events-none absolute inset-x-0 top-1/2 flex h-[34px] -translate-y-1/2 items-center justify-between px-4 whitespace-nowrap",
                              isCenter
                                ? "text-[13.5px] font-semibold tracking-[-0.014em] text-zinc-950 dark:text-white"
                                : "text-[13px] font-normal tracking-[-0.01em] text-zinc-500 dark:text-zinc-400"
                            )}
                            style={{
                              opacity,
                              transform: `rotateX(${angleDeg.toFixed(2)}deg) translateZ(${CYLINDER_RADIUS}px)`,
                              backfaceVisibility: "hidden",
                              WebkitBackfaceVisibility: "hidden",
                            }}
                          >
                            <span className="truncate">{opt.label}</span>
                            <span
                              className={cn(
                                "ml-2 shrink-0 text-[11px] tabular-nums",
                                isCenter
                                  ? "font-medium text-zinc-500 dark:text-zinc-300"
                                  : "text-zinc-400 dark:text-zinc-500"
                              )}
                            >
                              {opt.meta}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-[112px] items-center justify-center text-[12px] text-zinc-500 dark:text-zinc-400">
                    No matching countries
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default RollerSelect;
