"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Video } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import {
  AARAV_PORTRAIT,
  ELENA_PORTRAIT,
  HeroDirectorCursor,
  safeHeroCoalesce,
  safeHeroDisperse,
  SILK_EASE,
  useSceneInView,
  VIKAS_PORTRAIT,
} from "./HeroDirectorCursor";

/**
 * Native 1:1 Autopilot Calendar Schedule Scene:
 * - Cursor clicks `Slot ->` -> authentic `triggerPixelDispersion` dissolves the task row
 * - Simultaneously crystallizes (`triggerPixelCoalescence`) onto Tuesday 1:00 PM
 * - Fires real Bayer 4x4 `DitherTopAura` wave + updates 12-segment Focus Balance gauge
 */
export function AutoCalendarSlotScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const taskRowRef = useRef<HTMLDivElement | null>(null);
  const slottedEventRef = useRef<HTMLDivElement | null>(null);
  const inView = useSceneInView(rootRef);

  const [slotted, setSlotted] = useState(false);
  const [auraStamp, setAuraStamp] = useState(0);
  const [cursor, setCursor] = useState({
    x: 16,
    y: 28,
    clicking: false,
    visible: true,
  });

  useEffect(() => {
    if (!inView) return;

    let disposed = false;
    const timers: number[] = [];

    const runCycle = () => {
      if (disposed) return;
      setSlotted(false);
      setCursor({ x: 14, y: 30, clicking: false, visible: true });

      // Glide cursor cleanly onto "Slot ->" button
      timers.push(
        window.setTimeout(() => {
          if (!disposed)
            setCursor({ x: 21.5, y: 19.5, clicking: false, visible: true });
        }, 620)
      );

      // Click Slot -> Exact Fade pixel dispersion on task row + pixel coalescence on calendar block + Bayer Dither wave!
      timers.push(
        window.setTimeout(() => {
          if (disposed) return;
          setCursor({ x: 21.5, y: 19.5, clicking: true, visible: true });
          if (taskRowRef.current) {
            safeHeroDisperse({
              element: taskRowRef.current,
              label: "Contrast audit",
              subtitle: "45m · Design",
              accent: "#7c3aed",
              maxParticles: 520,
            });
          }
          setSlotted(true);
          setAuraStamp((n) => n + 1);
          window.requestAnimationFrame(() => {
            if (slottedEventRef.current) {
              safeHeroCoalesce({
                element: slottedEventRef.current,
                label: "Contrast audit",
                subtitle: "1:00 – 1:45 PM",
                accent: "#7c3aed",
                maxParticles: 540,
              });
            }
          });
        }, 1450)
      );

      // Drift cursor cleanly over placed event
      timers.push(
        window.setTimeout(() => {
          if (!disposed)
            setCursor({ x: 64, y: 44, clicking: false, visible: true });
        }, 2050)
      );

      timers.push(
        window.setTimeout(() => {
          if (!disposed)
            setCursor({ x: 64, y: 44, clicking: false, visible: false });
        }, 3350)
      );

      timers.push(
        window.setTimeout(() => {
          if (!disposed) runCycle();
        }, 6500)
      );
    };

    runCycle();
    return () => {
      disposed = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [inView]);

  return (
    <div
      ref={rootRef}
      className="relative grid h-[380px] w-full sm:h-[410px] grid-cols-1 overflow-hidden bg-[#f2f3f5] font-sans text-foreground antialiased sm:grid-cols-[164px_1fr] dark:bg-[#0d0d10]"
    >
      {/* Left Recessed Rail */}
      <div className="hidden flex-col justify-between px-2 py-2.5 sm:flex">
        <div>
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5 text-[11px] font-medium tracking-[-0.02em]">
              <BrandMark size="sm" className="size-[13px]" />
              <span>fade calendar</span>
            </span>
          </div>

          <div className="mt-2.5 px-1 text-[9px] font-medium text-muted-foreground/75">
            Unscheduled <span className="tabular-nums">{slotted ? 1 : 2}</span>
          </div>

          <div className="relative mt-1 space-y-1">
            <AnimatePresence initial={false}>
              {!slotted && (
                <motion.div
                  ref={taskRowRef}
                  key="task-slot"
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    overflow: "hidden",
                    transition: {
                      opacity: { duration: 0.03 },
                      height: { duration: 0.24, delay: 0.14, ease: SILK_EASE },
                    },
                  }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="flex items-center justify-between gap-1 rounded-[7px] bg-white px-1.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#191921] dark:shadow-none dark:ring-0"
                >
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-[10px] font-medium">
                      Contrast audit
                    </p>
                    <span className="text-[8.5px] text-violet-600 tabular-nums dark:text-violet-400">
                      45m · Design
                    </span>
                  </div>
                  <span className="inline-flex h-4.5 shrink-0 items-center gap-0.5 rounded-[4.5px] bg-[#7c3aed]/12 px-1.5 text-[8.5px] font-medium text-[#7c3aed] dark:text-[#c4b5fd]">
                    <span>Slot</span>
                    <ArrowRight className="size-2" />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              layout
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="flex items-center justify-between gap-1 rounded-[7px] px-1.5 py-1 text-muted-foreground/85"
            >
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[10px] font-medium text-foreground/80">
                  Edge dry-run
                </p>
                <span className="text-[8.5px] text-emerald-600 tabular-nums dark:text-emerald-400">
                  1h · Infra
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Double-Boxed Focus Balance + Vikas Pro Footer */}
        <div className="rounded-[11px] bg-[#e6e7ec]/85 p-[2.5px] ring-1 ring-black/[0.05] dark:bg-[#08080a] dark:ring-0">
          <div className="px-2 pb-1.5 pt-1">
            <div className="flex items-center justify-between text-[8.5px] text-muted-foreground tabular-nums">
              <span>Focus balance</span>
              <span className="font-medium text-foreground/80">
                {slotted ? "68%" : "72%"}
              </span>
            </div>
            <div className="mt-1 grid grid-cols-[repeat(12,minmax(0,1fr))] gap-[2px] rounded-[3.5px] bg-black/[0.045] p-[1.5px] dark:bg-white/[0.04]">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-[3.5px] rounded-[1px] transition-colors duration-300 ${
                    i < (slotted ? 8 : 9)
                      ? "bg-emerald-500"
                      : "bg-foreground/20 dark:bg-white/15"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-1.5 rounded-[8.5px] bg-white px-1.5 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#15151a] dark:shadow-none dark:ring-0">
            <div className="flex min-w-0 items-center gap-1.5">
              <img
                src={VIKAS_PORTRAIT}
                alt="Vikas Yadav"
                className="size-5 shrink-0 rounded-full object-cover"
              />
              <span className="truncate text-[10px] font-medium">Vikas</span>
            </div>
            <span className="badge-pro !px-1 !py-0 !text-[8px]">Pro</span>
          </div>
        </div>
      </div>

      {/* Right Floating Schedule Sheet + Real Bayer 4x4 Top Wave */}
      <div className="relative flex min-w-0 flex-col overflow-hidden bg-white sm:my-1.5 sm:mr-1.5 sm:rounded-[10px] sm:shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:ring-1 sm:ring-black/[0.045] dark:bg-[#16161b] dark:shadow-none dark:ring-0">
        <DitherTopAura
          stamp={auraStamp}
          accentColor="#7c3aed"
          roundedClassName="sm:rounded-[10px]"
        />

        {/* Mini Week Strip Header */}
        <div className="relative z-10 grid grid-cols-3 border-b border-black/[0.05] text-[10px] dark:border-white/[0.055]">
          {[
            { d: "Mon", n: 14, today: false },
            { d: "Tue", n: 15, today: true },
            { d: "Wed", n: 16, today: false },
          ].map((col, idx) => (
            <div
              key={col.d}
              className={`flex items-center justify-between px-2.5 py-2 ${
                idx > 0 ? "border-l border-black/[0.045] dark:border-white/[0.045]" : ""
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">{col.d}</span>
                <span
                  className={`inline-flex size-4.5 items-center justify-center rounded-full text-[10px] font-medium tabular-nums ${
                    col.today
                      ? "bg-[#2563eb] text-white"
                      : "text-foreground/85"
                  }`}
                >
                  {col.n}
                </span>
              </div>
              {col.today && (
                <span className="text-[8.5px] font-medium text-rose-500 tabular-nums">
                  11:20
                </span>
              )}
            </div>
          ))}
        </div>

        {/* 3-Column Schedule Body */}
        <div className="relative grid flex-1 grid-cols-3">
          {/* Mon 14 */}
          <div className="relative p-1.5">
            <div className="relative rounded-[8px] bg-gradient-to-b from-[#f4f8ff] to-[#ebf2ff] p-2 pl-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-[#2563eb]/[0.13] dark:bg-none dark:bg-[#182033] dark:shadow-none dark:ring-0">
              <span className="absolute inset-y-1.5 left-1 w-[2.5px] rounded-full bg-[#2563eb]" />
              <p className="truncate text-[10px] font-medium">Sprint Plan</p>
              <p className="mt-0.5 text-[8.5px] font-medium text-[#1d4ed8]/85 tabular-nums dark:text-[#93c5fd]">
                9:30 – 10:45 AM
              </p>
              <div className="mt-2 flex -space-x-1">
                <img src={VIKAS_PORTRAIT} alt="" className="size-4 rounded-full object-cover ring-1 ring-[#ebf2ff] dark:ring-[#182033]" />
                <img src={ELENA_PORTRAIT} alt="" className="size-4 rounded-full object-cover ring-1 ring-[#ebf2ff] dark:ring-[#182033]" />
              </div>
            </div>
          </div>

          {/* Tue 15 */}
          <div className="relative border-l border-black/[0.045] bg-black/[0.012] p-1.5 dark:border-white/[0.045] dark:bg-white/[0.012]">
            <div className="pointer-events-none absolute inset-x-0 top-[47%] z-20 flex items-center">
              <span className="-ml-[3px] size-1.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#16161b]" />
              <span className="h-[1.5px] flex-1 bg-rose-500/85" />
            </div>

            <div className="relative rounded-[8px] bg-gradient-to-b from-[#f1fdf7] to-[#e5f9ef] p-2 pl-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-[#10b981]/[0.15] dark:bg-none dark:bg-[#14251f] dark:shadow-none dark:ring-0">
              <span className="absolute inset-y-1.5 left-1 w-[2.5px] rounded-full bg-[#10b981]" />
              <div className="flex items-center justify-between gap-1">
                <p className="truncate text-[10px] font-medium">Design Crit</p>
                <span className="inline-flex h-4 items-center gap-0.5 rounded-[4px] bg-[#10b981] px-1 text-[7.5px] font-medium text-white">
                  <Video className="size-2" />
                  Join
                </span>
              </div>
              <p className="mt-0.5 text-[8.5px] font-medium text-[#047857]/85 tabular-nums dark:text-[#6ee7b7]">
                11:00 – 12:15 PM
              </p>
            </div>

            {/* Newly Slotted Event Crystallizing at 1:00 PM */}
            <div className="mt-3">
              <AnimatePresence>
                {slotted && (
                  <motion.div
                    ref={slottedEventRef}
                    initial={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, ease: SILK_EASE }}
                    className="relative rounded-[8px] bg-gradient-to-b from-[#f8f5ff] to-[#f0eaff] p-2 pl-2.5 shadow-[0_3px_12px_-4px_rgba(124,58,237,0.22)] ring-1 ring-[#7c3aed]/30 dark:bg-none dark:bg-[#241c3b] dark:shadow-none dark:ring-0"
                  >
                    <span className="absolute inset-y-1.5 left-1 w-[2.5px] rounded-full bg-[#7c3aed]" />
                    <p className="truncate text-[10px] font-medium">
                      Contrast audit
                    </p>
                    <p className="mt-0.5 text-[8.5px] font-medium text-[#6d28d9]/85 tabular-nums dark:text-[#c4b5fd]">
                      1:00 – 1:45 PM
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <img
                        src={VIKAS_PORTRAIT}
                        alt=""
                        className="size-4 rounded-full object-cover ring-1 ring-[#f0eaff] dark:ring-[#241c3b]"
                      />
                      <span className="text-[8px] font-medium text-[#7c3aed] dark:text-[#c4b5fd]">
                        Slotted
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Wed 16 */}
          <div className="relative border-l border-black/[0.045] p-1.5 pt-8 dark:border-white/[0.045]">
            <div className="relative rounded-[8px] bg-gradient-to-b from-[#fffaf0] to-[#fef2dc] p-2 pl-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-[#d97706]/[0.15] dark:bg-none dark:bg-[#272015] dark:shadow-none dark:ring-0">
              <span className="absolute inset-y-1.5 left-1 w-[2.5px] rounded-full bg-[#d97706]" />
              <p className="truncate text-[10px] font-medium">120fps Perf Pass</p>
              <p className="mt-0.5 text-[8.5px] font-medium text-[#b45309]/85 tabular-nums dark:text-[#fcd34d]">
                1:00 – 2:30 PM
              </p>
              <div className="mt-2 flex -space-x-1">
                <img src={VIKAS_PORTRAIT} alt="" className="size-4 rounded-full object-cover ring-1 ring-[#fef2dc] dark:ring-[#272015]" />
                <img src={AARAV_PORTRAIT} alt="" className="size-4 rounded-full object-cover ring-1 ring-[#fef2dc] dark:ring-[#272015]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <HeroDirectorCursor
        xPct={cursor.x}
        yPct={cursor.y}
        clicking={cursor.clicking}
        visible={cursor.visible}
      />
    </div>
  );
}
