"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playKeyRestore,
  playShredComplete,
  playShredSliceGrain,
  playShredStart,
} from "./audio";
import {
  buildPrintedDocumentBitmap,
  createShredderWorld,
  renderShredderWorld,
  stepShredderWorld,
  type ShredderWorld,
} from "./shredder-physics";

export interface PaperShredderCardProps {
  className?: string;
  /** Printed document heading */
  docTitle?: string;
  /** Archival reference line */
  docRef?: string;
  /** Document amount / figure */
  docAmount?: string;
  /** Enables procedural Web Audio motor & paper-slice SFX */
  soundEnabled?: boolean;
  /** Enables Fade UI reverse crystallization when restoring a fresh document */
  fadeEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  /** Callback fired once document finishes shredding & evaporating */
  onShred?: () => void;
  /** Callback fired when fresh document is restored */
  onRestore?: () => void;
}

type Stage = "ready" | "shredding" | "shredded";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const DOC_W = 228;
const DOC_H = 122;
const CANVAS_W = 316;
const CANVAS_H = 160;
const ORIGIN_X = (CANVAS_W - DOC_W) * 0.5;
const DRAG_CATCH_PX = 22;

export function PaperShredderCard({
  className,
  docTitle = "Studio Lease Terms",
  docRef = "No. 2048 · Private",
  docAmount = "$4,200.00",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onShred,
  onRestore,
}: PaperShredderCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const docRefEl = useRef<HTMLDivElement | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [stage, setStage] = useState<Stage>("ready");
  const [feedPx, setFeedPx] = useState(0);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDraggingDoc, setIsDraggingDoc] = useState(false);
  const [vibe, setVibe] = useState({ x: 0, y: 0 });

  const isDarkRef = useRef(false);
  const stageRef = useRef<Stage>("ready");
  const worldRef = useRef<ShredderWorld | null>(null);
  const bitmapRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastNowRef = useRef<number>(0);
  const dragStartYRef = useRef<number>(0);
  const pointerWindRef = useRef({ x: 0, y: 0, active: false });

  // Sync nearest .dark ancestor
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      const dark =
        Boolean(el.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      isDarkRef.current = dark;
      setIsDark(dark);
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopRaf, [stopRaf]);

  const runLoop = useCallback(
    (now: number) => {
      if (!lastNowRef.current) lastNowRef.current = now;
      const dt = Math.min(0.026, (now - lastNowRef.current) / 1000);
      lastNowRef.current = now;

      const world = worldRef.current;
      const canvas = canvasRef.current;
      if (!world || !canvas) {
        stopRaf();
        return;
      }

      stepShredderWorld(
        world,
        dt,
        isDarkRef.current,
        pointerWindRef.current,
        (prog) => {
          if (soundEnabled) playShredSliceGrain(prog);
        }
      );

      setFeedPx(world.feedPx);

      if (world.phase === "feeding") {
        setVibe({
          x: Math.sin(now * 0.1) * 0.45,
          y: Math.cos(now * 0.14) * 0.3,
        });
      } else {
        setVibe({ x: 0, y: 0 });
      }

      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const tw = Math.round(CANVAS_W * dpr);
      const th = Math.round(CANVAS_H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      const ctx = canvas.getContext("2d");
      if (ctx) {
        renderShredderWorld(
          ctx,
          world,
          bitmapRef.current,
          CANVAS_W,
          CANVAS_H,
          dpr,
          isDarkRef.current
        );
      }

      if (world.phase === "done") {
        stopRaf();
        stageRef.current = "shredded";
        setStage("shredded");
        setVibe({ x: 0, y: 0 });
        if (soundEnabled) playShredComplete();
        onShred?.();
        return;
      }

      rafRef.current = requestAnimationFrame(runLoop);
    },
    [soundEnabled, stopRaf, onShred]
  );

  const startShred = useCallback(
    (initialFeed = 0) => {
      if (stageRef.current !== "ready") return;
      setIsDraggingDoc(false);
      setDragOffsetY(0);

      if (prefersReducedMotion) {
        stageRef.current = "shredded";
        setStage("shredded");
        if (soundEnabled) playShredComplete();
        onShred?.();
        return;
      }

      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      bitmapRef.current = buildPrintedDocumentBitmap(
        DOC_W,
        DOC_H,
        dpr,
        isDarkRef.current,
        docTitle,
        docRef,
        docAmount
      );
      const world = createShredderWorld(DOC_W, DOC_H, ORIGIN_X);
      world.feedPx = initialFeed;
      worldRef.current = world;

      stageRef.current = "shredding";
      setStage("shredding");
      setFeedPx(initialFeed);
      lastNowRef.current = 0;

      if (soundEnabled) playShredStart();

      stopRaf();
      rafRef.current = requestAnimationFrame(runLoop);
    },
    [prefersReducedMotion, soundEnabled, docTitle, docRef, docAmount, onShred, stopRaf, runLoop]
  );

  const handleRestore = useCallback(() => {
    stopRaf();
    worldRef.current = null;
    stageRef.current = "ready";
    setStage("ready");
    setFeedPx(0);
    setDragOffsetY(0);
    setVibe({ x: 0, y: 0 });

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    if (soundEnabled) playKeyRestore();
    onRestore?.();

    window.requestAnimationFrame(() => {
      if (fadeEnabled && docRefEl.current) {
        triggerPixelCoalescence({
          element: docRefEl.current,
          label: docTitle,
          subtitle: docAmount,
          durationScale: 0.72,
          intensity: "subtle",
        });
      }
    });
  }, [stopRaf, soundEnabled, fadeEnabled, docTitle, docAmount, onRestore]);

  // Direct manipulation: grab the printed paper sheet and feed it into the rollers!
  const handleDocPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageRef.current !== "ready") return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDraggingDoc(true);
    dragStartYRef.current = e.clientY;
  };

  const handleDocPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingDoc || stageRef.current !== "ready") return;
    const dy = Math.max(-6, Math.min(DRAG_CATCH_PX + 6, e.clientY - dragStartYRef.current));
    setDragOffsetY(dy);
    if (dy >= DRAG_CATCH_PX) {
      startShred(10);
    }
  };

  const handleDocPointerUp = () => {
    if (!isDraggingDoc) return;
    setIsDraggingDoc(false);
    setDragOffsetY(0);
  };

  const paperTranslateY = stage === "shredding" ? feedPx : dragOffsetY;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex w-full flex-col items-center justify-start select-none font-sans",
        compact ? "min-h-[304px] pt-2" : "min-h-[336px] pt-4",
        className
      )}
    >
      {/* =================================================================
          TOP DOCUMENT INTAKE VIEWPORT (Clips cleanly right inside the V-throat!)
         ================================================================= */}
      <div
        style={{ width: DOC_W + 18, height: DOC_H + 8 }}
        className="relative z-10 flex items-end justify-center overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {stage !== "shredded" ? (
            <div
              key="printed-doc"
              ref={docRefEl}
              onPointerDown={handleDocPointerDown}
              onPointerMove={handleDocPointerMove}
              onPointerUp={handleDocPointerUp}
              onPointerCancel={handleDocPointerUp}
              style={{
                width: DOC_W,
                height: DOC_H,
                transform: `translate3d(0, ${paperTranslateY.toFixed(2)}px, 0)`,
                transition:
                  stage === "shredding" || isDraggingDoc
                    ? "none"
                    : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={cn(
                "relative rounded-t-[10px] rounded-b-[2px] bg-[#fcfbf8] px-4 pb-3 pt-3 shadow-[0_2px_6px_rgba(24,22,18,0.05),0_10px_22px_rgba(24,22,18,0.06)] ring-1 ring-[#181612]/[0.085] will-change-transform dark:bg-[#23232b] dark:shadow-[0_12px_26px_rgba(0,0,0,0.45)] dark:ring-0",
                stage === "ready" &&
                  (isDraggingDoc ? "cursor-grabbing" : "cursor-grab hover:translate-y-[2px]")
              )}
            >
              {/* Top Archival Reference + Subtle Stamp */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[8.5px] font-medium tracking-[0.06em] text-[#9c988f] uppercase dark:text-zinc-500">
                  {docRef}
                </span>
                <span className="rounded-[3px] border border-rose-600/35 px-1.5 py-[1px] text-[7.5px] font-semibold tracking-[0.05em] text-rose-700/80 uppercase dark:border-rose-400/40 dark:text-rose-300/85">
                  Archive copy
                </span>
              </div>

              {/* Editorial Title */}
              <div className="mt-1.5 text-[13px] font-semibold leading-tight tracking-[-0.02em] text-[#181715] dark:text-zinc-100">
                {docTitle}
              </div>

              <div className="my-2 h-px w-full bg-[#181612]/[0.075] dark:bg-white/[0.07]" />

              {/* Clean Printed Receipt Rows */}
              <div className="space-y-1 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#6c6860] dark:text-zinc-400">
                    Studio Retainer · Q4
                  </span>
                  <span className="font-medium tabular-nums text-[#24221e] dark:text-zinc-200">
                    {docAmount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6c6860] dark:text-zinc-400">
                    Settled · Dec 19, 2026
                  </span>
                  <span className="font-medium text-[#24221e] dark:text-zinc-200">
                    Paid
                  </span>
                </div>
              </div>

              {/* Bottom Printed Bars + Handwritten Signature Flourish */}
              <div className="mt-2.5 flex items-end justify-between">
                <div className="space-y-1">
                  <div className="h-[3.5px] w-[86px] rounded-full bg-[#181612]/[0.08] dark:bg-white/[0.08]" />
                  <div className="h-[3.5px] w-[62px] rounded-full bg-[#181612]/[0.08] dark:bg-white/[0.08]" />
                </div>

                <svg
                  viewBox="0 0 60 18"
                  fill="none"
                  className="h-[16px] w-[54px] text-[#181820]/55 dark:text-zinc-200/55"
                  aria-hidden="true"
                >
                  <path
                    d="M4 14 C12 2, 18 17, 27 8 C32 3, 38 14, 54 9"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          ) : (
            <motion.div
              key="shredded-done"
              initial={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, scale: 0.96, filter: "blur(2px)" }}
              transition={{ duration: 0.28, ease: SILK_EASE }}
              className="mb-4 flex flex-col items-center gap-1.5 text-center"
            >
              <span className="grid size-7 place-items-center rounded-full bg-emerald-500/14 text-emerald-600 dark:bg-emerald-400/18 dark:text-emerald-400">
                <Check className="size-3.5" strokeWidth={2.5} />
              </span>
              <span className="text-[12.5px] font-semibold tracking-[-0.016em] text-[#111114] dark:text-white">
                Document shredded
              </span>
              <span className="text-[10.5px] text-zinc-400 dark:text-zinc-500">
                12 strips dissolved cleanly
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================
          SCULPTED ANODIZED ALUMINUM / MATTE DIETER RAMS SHREDDER HEAD (z-20)
         ================================================================= */}
      <div
        style={{
          transform: `translate3d(${vibe.x.toFixed(2)}px, ${vibe.y.toFixed(2)}px, 0)`,
        }}
        className="relative z-20 flex w-[284px] flex-col items-center"
      >
        {/* Sculpted Recessed 3D Paper Intake Funnel (NO harsh black bar!) */}
        <div className="relative flex h-[11px] w-[256px] items-center justify-center rounded-t-[8px] bg-gradient-to-b from-[#e4e5ec] via-[#ececf2] to-[#f4f4f8] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-black/[0.06] dark:from-[#23232c] dark:via-[#1e1e26] dark:to-[#1a1a22] dark:shadow-none dark:ring-0">
          {/* Beveled Inner Paper-Guide Well */}
          <div className="flex h-[5px] w-[232px] items-center justify-center rounded-full bg-gradient-to-b from-[#c9cbd4] via-[#d7d8e0] to-[#ececf2] shadow-[inset_0_1.5px_2px_rgba(24,24,32,0.18)] dark:from-[#0c0c10] dark:via-[#121218] dark:to-[#1b1b24] dark:shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.8)]">
            {/* Hairline Steel Intake Slit */}
            <div className="h-[1.5px] w-[224px] rounded-full bg-[#6c6f7b]/65 dark:bg-black/80" />
          </div>
        </div>

        {/* Light Matte Anodized Aluminum Faceplate (Borderless 3-Tone Matte in Dark Mode) */}
        <div className="relative flex h-[44px] w-full items-center justify-between rounded-[11px] bg-gradient-to-b from-[#f8f8fa] via-[#f1f1f5] to-[#e7e7ee] px-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(20,20,28,0.065)] ring-1 ring-black/[0.08] dark:from-[#22222b] dark:via-[#1c1c22] dark:to-[#18181e] dark:shadow-[0_12px_26px_rgba(0,0,0,0.5)] dark:ring-0">
          {/* Left: Machined Vent Slits + Micro Status LED */}
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "size-[6.5px] rounded-full transition-all duration-300",
                stage === "shredding"
                  ? "bg-rose-500 shadow-[0_0_7px_rgba(244,63,94,0.6)]"
                  : stage === "shredded"
                    ? "bg-emerald-500"
                    : "bg-zinc-300 dark:bg-zinc-600"
              )}
            />
            <div className="flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-[13px] w-[1.8px] rounded-full bg-black/[0.14] shadow-[0.6px_0_0_rgba(255,255,255,0.7)] dark:bg-black/55 dark:shadow-[0.6px_0_0_rgba(255,255,255,0.08)]"
                />
              ))}
            </div>
          </div>

          {/* Center Subtle Readout */}
          <span className="text-[10.5px] font-medium tracking-[-0.01em] text-zinc-500 tabular-nums dark:text-zinc-400">
            {stage === "shredding"
              ? `${Math.min(100, Math.round((feedPx / DOC_H) * 100))}%`
              : stage === "shredded"
                ? "Cleared"
                : "Drag or shred"}
          </span>

          {/* Right: Crisp Tactile Keycap Trigger */}
          <AnimatePresence mode="wait" initial={false}>
            {stage === "ready" && (
              <motion.button
                key="btn-shred"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.15, ease: SILK_EASE }}
                type="button"
                onClick={() => startShred(0)}
                className="inline-flex h-[27px] cursor-pointer items-center rounded-[7.5px] bg-gradient-to-b from-[#fff5f6] to-[#ffe8ec] px-3 text-[11px] font-medium text-rose-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(225,29,72,0.08)] ring-1 ring-rose-500/[0.22] transition-all hover:from-[#ffedf0] hover:to-[#ffdfe5] hover:ring-rose-500/35 active:translate-y-[1px] dark:bg-none dark:bg-[#2c171d] dark:text-rose-200 dark:shadow-none dark:ring-0 dark:hover:bg-[#381c24]"
              >
                Shred
              </motion.button>
            )}

            {stage === "shredding" && (
              <motion.span
                key="btn-busy"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.15, ease: SILK_EASE }}
                className="inline-flex h-[27px] items-center rounded-[7.5px] bg-black/[0.05] px-2.5 text-[10.5px] font-medium text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300"
              >
                Slicing...
              </motion.span>
            )}

            {stage === "shredded" && (
              <motion.button
                key="btn-restore"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.15, ease: SILK_EASE }}
                type="button"
                onClick={handleRestore}
                className="inline-flex h-[27px] cursor-pointer items-center gap-1 rounded-[7.5px] bg-white px-2.5 text-[11px] font-medium text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.07] transition-colors hover:bg-zinc-50 active:translate-y-[1px] dark:bg-[#2a2a35] dark:text-white dark:shadow-none dark:ring-0 dark:hover:bg-[#333340]"
              >
                <RotateCcw className="size-3" strokeWidth={1.95} />
                <span>Restore</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Subtle Bottom Discharge Lip */}
        <div className="h-[3.5px] w-[240px] rounded-b-[4px] bg-gradient-to-b from-[#d8d9e2] to-[#e6e7ee] dark:from-[#121218] dark:to-[#181820]" />
      </div>

      {/* =================================================================
          INTERACTIVE 12-STRIP PAPER CHUTE & FEATHERED BOTTOM FADE CANVAS (z-10)
         ================================================================= */}
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          marginTop: -2,
          maskImage:
            "linear-gradient(to bottom, black 0%, black 46%, rgba(0,0,0,0.55) 74%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 46%, rgba(0,0,0,0.55) 74%, transparent 100%)",
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerWindRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true,
          };
        }}
        onPointerLeave={() => {
          pointerWindRef.current.active = false;
        }}
        className="relative z-10 flex items-start justify-center"
      >
        <canvas
          ref={canvasRef}
          style={{ width: CANVAS_W, height: CANVAS_H }}
          className="block"
        />
      </div>
    </div>
  );
}

export default PaperShredderCard;
