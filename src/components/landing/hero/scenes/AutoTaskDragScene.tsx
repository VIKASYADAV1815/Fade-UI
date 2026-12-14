"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import {
  AARAV_PORTRAIT,
  ELENA_PORTRAIT,
  HeroDirectorCursor,
  safeHeroDisperse,
  SILK_EASE,
  useSceneInView,
  VIKAS_PORTRAIT,
} from "./HeroDirectorCursor";

type DragPhase = "idle" | "grab" | "drag" | "drop" | "dissolve" | "settled";

/**
 * Native 1:1 Autopilot Task Manager Drag-and-Drop + Exact Fade Canvas Dissolve Scene:
 * - Cursor grabs "Bayer 4x4 Dither Aura" from To Do -> smooth GPU glide across into In Progress
 *   with crisp blue insertion hairline -> drops with straight Z-axis bounce (`scale: 1.07 -> 1`)
 * - Cursor clicks `×` on "Dark surface cleanup" -> exact `triggerPixelDispersion` evaporates the card
 */
export function AutoTaskDragScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const doneCardRef = useRef<HTMLDivElement | null>(null);
  const inView = useSceneInView(rootRef);

  const [phase, setPhase] = useState<DragPhase>("idle");

  useEffect(() => {
    if (!inView) return;

    let disposed = false;
    const timers: number[] = [];

    const runCycle = () => {
      if (disposed) return;
      setPhase("idle");

      timers.push(
        window.setTimeout(() => !disposed && setPhase("grab"), 600)
      );
      timers.push(
        window.setTimeout(() => !disposed && setPhase("drag"), 1120)
      );
      timers.push(
        window.setTimeout(() => !disposed && setPhase("drop"), 2150)
      );
      timers.push(
        window.setTimeout(() => {
          if (disposed) return;
          if (doneCardRef.current) {
            safeHeroDisperse({
              element: doneCardRef.current,
              label: "Dark surface cleanup",
              subtitle: "Shipped · FD-109",
              accent: "#10b981",
              maxParticles: 640,
            });
          }
          setPhase("dissolve");
        }, 3750)
      );
      timers.push(
        window.setTimeout(() => !disposed && setPhase("settled"), 4450)
      );
      timers.push(
        window.setTimeout(() => !disposed && runCycle(), 6800)
      );
    };

    runCycle();
    return () => {
      disposed = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [inView]);

  const isMoved = phase === "drop" || phase === "dissolve" || phase === "settled";
  const isDragging = phase === "grab" || phase === "drag";
  const doneCardRemoved = phase === "dissolve" || phase === "settled";

  const cursor =
    phase === "idle"
      ? { x: 18, y: 27, clicking: false, visible: true }
      : phase === "grab"
        ? { x: 19, y: 26, clicking: true, visible: true }
        : phase === "drag"
          ? { x: 52, y: 24, clicking: true, visible: true }
          : phase === "drop"
            ? { x: 52, y: 25, clicking: false, visible: true }
            : phase === "dissolve"
              ? { x: 92, y: 24, clicking: true, visible: true }
              : { x: 90, y: 29, clicking: false, visible: false };

  return (
    <div
      ref={rootRef}
      className="relative flex h-[360px] w-full sm:h-[392px] flex-col justify-between overflow-hidden bg-[#f2f3f5] p-3 font-sans text-foreground antialiased dark:bg-[#0d0d10]"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <span className="text-[11.5px] font-medium tracking-[-0.016em]">
            Sprint Board
          </span>
          <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
            W51
          </span>
        </div>

        <AnimatePresence mode="wait">
          {phase === "drop" ? (
            <motion.span
              key="moved-pill"
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-2.5" strokeWidth={2.5} />
              <span>Moved to In Progress</span>
            </motion.span>
          ) : (
            <motion.span
              key="status-meta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-muted-foreground tabular-nums"
            >
              {doneCardRemoved ? "4 active tasks" : "5 active tasks"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* 3-Column Board */}
      <div className="relative mt-2 grid min-h-0 flex-1 grid-cols-3 gap-2">
        {/* Column 1: To Do */}
        <div className="flex flex-col rounded-[10px] bg-black/[0.025] p-2 dark:bg-[#131318]">
          <div className="mb-1.5 flex items-center justify-between px-0.5 text-[10px] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-amber-500" />
              <span>To Do</span>
            </span>
            <span className="text-muted-foreground tabular-nums">
              {isMoved ? 1 : 2}
            </span>
          </div>

          <div className="space-y-1.5">
            {!isMoved ? (
              <div
                className={`rounded-[8px] p-2 transition-opacity duration-150 ${
                  isDragging
                    ? "border border-dashed border-black/[0.12] bg-transparent opacity-40 dark:border-white/[0.12]"
                    : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
                }`}
              >
                <span className="inline-block rounded-[4px] bg-blue-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-blue-600 dark:text-blue-400">
                  Motion
                </span>
                <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                  Bayer 4x4 Dither Aura
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground tabular-nums">
                    FD-118
                  </span>
                  <img
                    src={VIKAS_PORTRAIT}
                    alt="Vikas"
                    className="size-4 rounded-full object-cover"
                  />
                </div>
              </div>
            ) : null}

            <motion.div
              layout
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="rounded-[8px] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
            >
              <span className="inline-block rounded-[4px] bg-violet-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-violet-600 dark:text-violet-400">
                Design
              </span>
              <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                Pricing seat estimator
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground tabular-nums">
                  FD-121
                </span>
                <img
                  src={ELENA_PORTRAIT}
                  alt="Elena"
                  className="size-4 rounded-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Column 2: In Progress */}
        <div className="flex flex-col rounded-[10px] bg-black/[0.025] p-2 dark:bg-[#131318]">
          <div className="mb-1.5 flex items-center justify-between px-0.5 text-[10px] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[#2563eb]" />
              <span>In Progress</span>
            </span>
            <span className="text-muted-foreground tabular-nums">
              {isMoved ? 2 : 1}
            </span>
          </div>

          <div className="space-y-1.5">
            {/* Crisp Blue Insertion Hairline */}
            <AnimatePresence>
              {phase === "drag" && (
                <motion.div
                  initial={{ opacity: 0, scaleX: 0.45 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="h-[2.5px] w-full rounded-full bg-[#2563eb]"
                />
              )}
            </AnimatePresence>

            {/* Straight Z-Axis Bounce Settle (exact Task Manager drop physics) */}
            {isMoved && (
              <motion.div
                initial={{ scale: 1.075, opacity: 0.94 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 430,
                  damping: 20,
                  mass: 0.78,
                }}
                className="rounded-[8px] bg-white p-2 shadow-[0_2px_8px_-3px_rgba(37,99,235,0.18)] ring-1 ring-[#2563eb]/25 dark:bg-[#1c2233] dark:shadow-none dark:ring-0"
              >
                <span className="inline-block rounded-[4px] bg-blue-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-blue-600 dark:text-blue-400">
                  Motion
                </span>
                <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                  Bayer 4x4 Dither Aura
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground tabular-nums">
                    FD-118
                  </span>
                  <img
                    src={VIKAS_PORTRAIT}
                    alt="Vikas"
                    className="size-4 rounded-full object-cover"
                  />
                </div>
              </motion.div>
            )}

            <motion.div
              layout
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="rounded-[8px] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
            >
              <span className="inline-block rounded-[4px] bg-emerald-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-emerald-600 dark:text-emerald-400">
                Infra
              </span>
              <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                Edge KV cache warm
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground tabular-nums">
                  FD-114
                </span>
                <img
                  src={AARAV_PORTRAIT}
                  alt="Aarav"
                  className="size-4 rounded-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Column 3: Done */}
        <div className="flex flex-col rounded-[10px] bg-black/[0.025] p-2 dark:bg-[#131318]">
          <div className="mb-1.5 flex items-center justify-between px-0.5 text-[10px] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>Done</span>
            </span>
            <span className="text-muted-foreground tabular-nums">
              {doneCardRemoved ? 1 : 2}
            </span>
          </div>

          <div className="relative space-y-1.5">
            <AnimatePresence initial={false}>
              {!doneCardRemoved && (
                <motion.div
                  ref={doneCardRef}
                  key="done-dissolve-card"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.03 } }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="rounded-[8px] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-[4px] bg-emerald-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-emerald-600 dark:text-emerald-400">
                      Shipped
                    </span>
                    <X className="size-2.5 text-muted-foreground/60" />
                  </div>
                  <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                    Dark surface cleanup
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[9px] text-muted-foreground tabular-nums">
                      FD-109
                    </span>
                    <img
                      src={ELENA_PORTRAIT}
                      alt="Elena"
                      className="size-4 rounded-full object-cover"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              layout
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="rounded-[8px] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
            >
              <span className="inline-block rounded-[4px] bg-emerald-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-emerald-600 dark:text-emerald-400">
                Shipped
              </span>
              <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                Calendar v2 portraits
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground tabular-nums">
                  FD-112
                </span>
                <img
                  src={VIKAS_PORTRAIT}
                  alt="Vikas"
                  className="size-4 rounded-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Smooth GPU Floating Card During Drag */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ left: "2%", top: "9.8%", scale: 1, opacity: 0.96 }}
              animate={
                phase === "drag"
                  ? { left: "35.5%", top: "8%", scale: 1.045, opacity: 1 }
                  : { left: "2%", top: "8.6%", scale: 1.035, opacity: 1 }
              }
              exit={{ opacity: 0, transition: { duration: 0.06 } }}
              transition={{ duration: 0.92, ease: SILK_EASE }}
              className="pointer-events-none absolute z-20 w-[30.5%] rounded-[8px] bg-white p-2 shadow-[0_14px_28px_-10px_rgba(15,23,42,0.22),0_2px_6px_rgba(37,99,235,0.12)] ring-1 ring-[#2563eb]/35 will-change-transform dark:bg-[#22283a] dark:shadow-[0_16px_30px_rgba(0,0,0,0.65)] dark:ring-0"
            >
              <span className="inline-block rounded-[4px] bg-blue-500/12 px-1.5 py-[1px] text-[8.5px] font-medium text-blue-600 dark:text-blue-400">
                Motion
              </span>
              <p className="mt-1 truncate text-[10.5px] font-medium leading-tight">
                Bayer 4x4 Dither Aura
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground tabular-nums">
                  FD-118
                </span>
                <img
                  src={VIKAS_PORTRAIT}
                  alt="Vikas"
                  className="size-4 rounded-full object-cover"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
