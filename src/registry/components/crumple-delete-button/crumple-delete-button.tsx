"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, RotateCcw, Trash2 } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playBinLidClose,
  playBinLidOpen,
  playBinRimBounce,
  playPaperCrinkle,
  playPaperToss,
  playPaperUncrumple,
  playRestorePop,
} from "./audio";
import { DustbinBackLayer, DustbinFrontLayer } from "./dustbin-svg";
import {
  computeTexturedCrumpleMesh,
  createDropFlightState,
  renderTexturedCrumpleCanvas,
  stepDropFlightPhysics,
  type DropFlightState,
} from "./paper-physics";

export interface CrumpleDeleteButtonProps {
  className?: string;
  /** Asset image URL to crumple (defaults to Vikas portrait) */
  assetSrc?: string;
  /** Asset filename caption */
  assetName?: string;
  /** Asset file size metadata */
  assetMeta?: string;
  /** Idle delete button label */
  label?: string;
  /** Hold duration in milliseconds required to fill & crumple (default 3000ms) */
  holdDurationMs?: number;
  /** Enables procedural Web Audio paper crinkle, toss, rim bounce, and lid clack SFX */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion on settle and coalescence on restore */
  fadeEnabled?: boolean;
  /** Compact mode for catalog preview cards */
  compact?: boolean;
  /** Callback fired once the crumpled asset lands inside the closed dustbin */
  onDelete?: () => void;
  /** Callback fired when the user restores the asset */
  onRestore?: () => void;
}

type Stage = "idle" | "crumpling" | "unfolding" | "flying" | "deleted";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const CARD_SIZE = 132;
const CANVAS_SIZE = 188;
const ASSET_Y = -46;
const BIN_CENTER_Y = 66;
// Dustbin SVG is 84x82 (center y=41), mouth ellipse sits at SVG y=23.5 -> -17.5px from bin center
const BIN_MOUTH_Y = BIN_CENTER_Y - 17.5;

export function CrumpleDeleteButton({
  className,
  assetSrc = "https://www.vikass.me/images/vikas-portrait.webp",
  assetName = "vikas-portrait.webp",
  assetMeta = "2.4 MB",
  label = "Delete",
  holdDurationMs = 3000,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onDelete,
  onRestore,
}: CrumpleDeleteButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const assetWrapRef = useRef<HTMLDivElement | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [imgReady, setImgReady] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [progress, setProgress] = useState(0);
  const [tapHintPulse, setTapHintPulse] = useState(0);

  const [ballState, setBallState] = useState({
    x: 0,
    y: ASSET_Y,
    angle: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
  });

  const [binState, setBinState] = useState({
    lidAngle: 0,
    tilt: 0,
    squash: 1,
  });

  // Mutable zero-lag physics refs
  const stageRef = useRef<Stage>("idle");
  const isDarkRef = useRef(false);
  const holdingRef = useRef(false);
  const progressRef = useRef(0);
  const pressStartRef = useRef(0);
  const crinkleStepRef = useRef(0);
  const flightRef = useRef<DropFlightState | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const [displaySrc, setDisplaySrc] = useState(assetSrc);

  // Sync displaySrc if assetSrc prop changes
  useEffect(() => {
    setDisplaySrc(assetSrc);
  }, [assetSrc]);

  // Preload Vikas portrait image for 60fps canvas affine texture mapping (no CORS header required for drawImage!)
  useEffect(() => {
    let active = true;
    const loadImg = (url: string, fallback?: string) => {
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        imgRef.current = img;
        setImgReady(true);
      };
      img.onerror = () => {
        if (!active) return;
        if (fallback && url !== fallback) {
          setDisplaySrc(fallback);
          loadImg(fallback);
        } else {
          imgRef.current = null;
          setImgReady(false);
        }
      };
      img.src = url;
    };
    loadImg(assetSrc, "/images/vikas-portrait.webp");
    return () => {
      active = false;
    };
  }, [assetSrc]);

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

  const drawCrumpleFrame = useCallback((p: number, wobble: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const targetPx = Math.round(CANVAS_SIZE * dpr);
    if (canvas.width !== targetPx || canvas.height !== targetPx) {
      canvas.width = targetPx;
      canvas.height = targetPx;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mesh = computeTexturedCrumpleMesh(p, CARD_SIZE, 16, wobble);
    renderTexturedCrumpleCanvas(
      ctx,
      mesh,
      imgRef.current,
      CANVAS_SIZE,
      dpr,
      isDarkRef.current,
      p
    );
  }, []);

  // Re-draw static mesh if dark mode or image ready updates mid-crumple
  useEffect(() => {
    if (stage !== "idle" && stage !== "deleted") {
      drawCrumpleFrame(progressRef.current, 0);
    }
  }, [isDark, imgReady, stage, drawCrumpleFrame]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopRaf, [stopRaf]);

  const finishDisposal = useCallback(() => {
    stopRaf();
    stageRef.current = "deleted";
    setStage("deleted");
    onDelete?.();
  }, [stopRaf, onDelete]);

  // Master 60-120fps physics loop: 3s real-time photo crumple -> instant button-to-bin morph -> toss/bounce/slam
  const runLoop = useCallback(
    (now: number) => {
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dt = Math.min(0.032, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const curStage = stageRef.current;

      if (curStage === "crumpling") {
        const nextP = Math.min(1, progressRef.current + (dt * 1000) / holdDurationMs);
        progressRef.current = nextP;
        setProgress(nextP);

        // Organic tension wobble intensifies smoothly in final third of the 3s hold
        const tSec = now * 0.001;
        const tension = Math.max(0, (nextP - 0.25) / 0.75);
        const wobble = Math.sin(tSec * 36) * tension * 0.85;
        drawCrumpleFrame(nextP, wobble);

        // 6 staggered crisp paper crinkle bursts across the 3.0s crumple
        const stepIdx = Math.floor(nextP * 6.2);
        if (stepIdx > crinkleStepRef.current && nextP < 0.98) {
          crinkleStepRef.current = stepIdx;
          if (soundEnabled) playPaperCrinkle(0.26 + nextP * 0.7);
        }

        // Subtle physical trembling on the compacting paper ball
        setBallState({
          x: Math.sin(tSec * 46) * tension * 1.1,
          y: ASSET_Y + nextP * 14 + Math.cos(tSec * 40) * tension * 0.9,
          angle: Math.sin(tSec * 22) * tension * 5,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });

        if (nextP >= 1) {
          // 3.0s complete! Button transforms instantaneously into the open Dustbin below,
          // and the crumpled photo ball launches into the lid-bounce & drop sequence!
          stageRef.current = "flying";
          holdingRef.current = false;
          setStage("flying");
          drawCrumpleFrame(1, 0);

          if (soundEnabled) {
            playBinLidOpen();
            playPaperToss();
          }

          flightRef.current = createDropFlightState(ASSET_Y + 14, BIN_MOUTH_Y);
        }

        rafRef.current = requestAnimationFrame(runLoop);
        return;
      }

      if (curStage === "unfolding") {
        // Elastic smooth paper unfold when released before 3.0s
        const nextP = Math.max(0, progressRef.current - dt * 2.8);
        progressRef.current = nextP;
        setProgress(nextP);
        drawCrumpleFrame(nextP, 0);
        setBallState({
          x: 0,
          y: ASSET_Y + nextP * 14,
          angle: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });

        if (nextP <= 0.002) {
          progressRef.current = 0;
          setProgress(0);
          stageRef.current = "idle";
          setStage("idle");
          stopRaf();
          return;
        }
        rafRef.current = requestAnimationFrame(runLoop);
        return;
      }

      if (curStage === "flying" && flightRef.current) {
        let completed = false;
        stepDropFlightPhysics(flightRef.current, dt, BIN_MOUTH_Y, {
          onRimHit: () => {
            if (soundEnabled) playBinRimBounce();
          },
          onLidShut: () => {
            if (soundEnabled) playBinLidClose();
          },
          onComplete: () => {
            completed = true;
          },
        });

        const f = flightRef.current;
        setBallState({
          x: f.x,
          y: f.y,
          angle: f.angle,
          scaleX: f.scaleX,
          scaleY: f.scaleY,
          opacity: f.opacity,
        });
        setBinState({
          lidAngle: f.lidAngle,
          tilt: f.binTilt,
          squash: f.binSquash,
        });

        if (completed) {
          finishDisposal();
          return;
        }
        rafRef.current = requestAnimationFrame(runLoop);
      }
    },
    [holdDurationMs, soundEnabled, drawCrumpleFrame, stopRaf, finishDisposal]
  );

  const beginHold = useCallback(() => {
    if (stageRef.current === "flying" || stageRef.current === "deleted") return;

    if (prefersReducedMotion) {
      if (soundEnabled) playBinLidClose();
      stageRef.current = "deleted";
      setStage("deleted");
      onDelete?.();
      return;
    }

    holdingRef.current = true;
    pressStartRef.current = performance.now();
    crinkleStepRef.current = 0;
    stageRef.current = "crumpling";
    setStage("crumpling");

    if (soundEnabled) playPaperCrinkle(0.24);

    lastFrameRef.current = 0;
    stopRaf();
    rafRef.current = requestAnimationFrame(runLoop);
  }, [prefersReducedMotion, soundEnabled, onDelete, stopRaf, runLoop]);

  const releaseHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    if (stageRef.current !== "crumpling") return;

    if (performance.now() - pressStartRef.current < 180) {
      setTapHintPulse((n) => n + 1);
    }

    stageRef.current = "unfolding";
    setStage("unfolding");
    if (soundEnabled && progressRef.current > 0.1) {
      playPaperUncrumple();
    }
  }, [soundEnabled]);

  const handleRestore = useCallback(() => {
    stopRaf();
    flightRef.current = null;
    progressRef.current = 0;
    holdingRef.current = false;
    stageRef.current = "idle";
    setProgress(0);
    setBallState({
      x: 0,
      y: ASSET_Y,
      angle: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
    });
    setBinState({ lidAngle: 0, tilt: 0, squash: 1 });
    setStage("idle");
    if (soundEnabled) playRestorePop();
    onRestore?.();

    window.requestAnimationFrame(() => {
      if (fadeEnabled && assetWrapRef.current) {
        triggerPixelCoalescence({
          element: assetWrapRef.current,
          durationScale: 0.72,
          intensity: "subtle",
        });
      }
    });
  }, [stopRaf, soundEnabled, fadeEnabled, onRestore]);

  const remainingSec = Math.max(
    0,
    ((1 - progress) * holdDurationMs) / 1000
  ).toFixed(1);

  const showCanvas =
    stage === "crumpling" || stage === "unfolding" || stage === "flying";
  const showDustbin = stage === "flying";

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex w-full flex-col items-center justify-center select-none font-sans",
        compact ? "min-h-[246px] py-2" : "min-h-[280px] py-5",
        className
      )}
    >
      {/* Centered Vertical Physics Stage */}
      <div className="relative flex h-[242px] w-[260px] items-center justify-center">
        {/* ============================================================
            TOP ASSET: VIKAS PORTRAIT SHEET -> 20-FACET TEXTURED PAPER BALL (z-20)
           ============================================================ */}
        <AnimatePresence mode="wait">
          {stage !== "deleted" ? (
            <div
              key="asset-ball"
              ref={assetWrapRef}
              style={{
                transform: `translate3d(${ballState.x}px, ${ballState.y}px, 0) rotate(${ballState.angle}deg) scale(${ballState.scaleX}, ${ballState.scaleY})`,
                opacity: ballState.opacity,
              }}
              className="pointer-events-none absolute z-20 flex flex-col items-center will-change-transform"
            >
              {/* Clean Borderless Photo Asset (1:1 match with canvas mesh -> zero border jump on crumple!) */}
              <div
                style={{
                  width: CARD_SIZE,
                  height: CARD_SIZE,
                  opacity: showCanvas ? 0 : 1,
                }}
                className="relative overflow-hidden rounded-[14px] shadow-[0_6px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.42)]"
              >
                <img
                  src={displaySrc}
                  alt={assetName}
                  draggable={false}
                  className="size-full object-cover"
                />
              </div>

              {/* Live 60fps HiDPI Affine-Textured Crumpled Paper Canvas */}
              <canvas
                ref={canvasRef}
                style={{
                  width: CANVAS_SIZE,
                  height: CANVAS_SIZE,
                  opacity: showCanvas ? 1 : 0,
                }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              />
            </div>
          ) : (
            /* Clean Disposed + Restore Card */
            <motion.div
              key="deleted-card"
              initial={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, scale: 0.96, filter: "blur(2px)" }}
              transition={{ duration: 0.28, ease: SILK_EASE }}
              className="relative z-20 flex flex-col items-center gap-3"
            >
              <div className="flex items-center gap-2 rounded-[12px] bg-[#f4f4f6] py-2 pl-3.5 pr-2 ring-1 ring-black/[0.06] dark:bg-[#1c1c22] dark:ring-0">
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-700 dark:text-zinc-200">
                  <span className="grid size-4 place-items-center rounded-full bg-emerald-500/14 text-emerald-600 dark:bg-emerald-400/18 dark:text-emerald-400">
                    <Check className="size-2.5" strokeWidth={2.6} />
                  </span>
                  <span>Deleted</span>
                </span>

                <button
                  type="button"
                  onClick={handleRestore}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-2.5 text-[11.5px] font-medium text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-zinc-50 active:scale-[0.97] dark:bg-[#23232c] dark:text-white dark:shadow-none dark:hover:bg-[#2c2c37]"
                >
                  <RotateCcw className="size-3" strokeWidth={1.9} />
                  <span>Restore</span>
                </button>
              </div>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                {assetName} ({assetMeta}) moved to trash
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            BOTTOM SLOT: 3s HOLD-TO-FILL DELETE BUTTON -> INSTANT SMOOTH DUSTBIN TRANSFORM
           ============================================================ */}

        {/* DUSTBIN BACK LAYER (z-10, direct clean blur-fade exit — zero phantom box!) */}
        <AnimatePresence>
          {showDustbin && (
            <motion.div
              key="bin-back"
              initial={{
                opacity: 0,
                scaleX: 1.32,
                scaleY: 0.6,
                y: BIN_CENTER_Y + 6,
                filter: "blur(2px)",
              }}
              animate={{
                opacity: 1,
                scaleX: 1,
                scaleY: 1,
                y: BIN_CENTER_Y,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: BIN_CENTER_Y - 6,
                filter: "blur(6px)",
                transition: { duration: 0.32, ease: SILK_EASE },
              }}
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 25,
                mass: 0.85,
              }}
              className="pointer-events-none absolute z-10 flex items-center justify-center"
            >
              <DustbinBackLayer
                lidAngle={binState.lidAngle}
                binTilt={binState.tilt}
                binSquash={binState.squash}
                isDark={isDark}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* COMPACT DELETE BUTTON (optically aligned under the 132px photo card, morphs cleanly into Dustbin!) */}
        <AnimatePresence>
          {stage !== "flying" && stage !== "deleted" && (
            <motion.div
              key="delete-btn-wrap"
              initial={{ opacity: 0, scale: 0.94, y: BIN_CENTER_Y + 12 }}
              animate={{ opacity: 1, scale: 1, y: BIN_CENTER_Y + 8 }}
              exit={{
                opacity: 0,
                scaleX: 0.42,
                scaleY: 1.42,
                y: BIN_CENTER_Y + 2,
                filter: "blur(2.5px)",
                transition: { duration: 0.2, ease: SILK_EASE },
              }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute z-30 flex flex-col items-center"
            >
              <button
                type="button"
                aria-label={`${label} — press and hold for ${(holdDurationMs / 1000).toFixed(0)} seconds`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  beginHold();
                }}
                onPointerUp={releaseHold}
                onPointerCancel={releaseHold}
                onKeyDown={(e) => {
                  if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                    e.preventDefault();
                    beginHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    releaseHold();
                  }
                }}
                className={cn(
                  "group relative flex h-[34px] w-[142px] cursor-pointer items-center justify-between overflow-hidden rounded-[10px] bg-gradient-to-b from-[#fff6f7] to-[#ffedf0] px-2 text-[11.5px] font-medium text-rose-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_1px_2px_rgba(225,29,72,0.08),0_3px_10px_rgba(225,29,72,0.04)] ring-1 ring-rose-500/[0.22] outline-none transition-all duration-150 hover:from-[#fff0f2] hover:to-[#ffe4e8] hover:ring-rose-500/35 active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:bg-none dark:bg-[#24161a] dark:text-rose-200 dark:shadow-none dark:ring-0 dark:hover:bg-[#2d1a20]"
                )}
              >
                {/* Continuous 3.0s Smooth Crimson Fill Sweep */}
                <span
                  aria-hidden="true"
                  style={{
                    transform: `scaleX(${progress})`,
                    transformOrigin: "left center",
                  }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-rose-500/[0.16] via-rose-500/[0.24] to-rose-500/[0.3] dark:from-rose-500/[0.24] dark:to-rose-500/[0.4]"
                />

                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span className="grid size-5 place-items-center rounded-[6px] bg-rose-500/[0.12] text-rose-600 transition-colors group-hover:bg-rose-500/[0.18] dark:bg-rose-400/[0.16] dark:text-rose-300">
                    <Trash2
                      className={cn(
                        "size-3 transition-transform duration-200",
                        stage === "crumpling" ? "scale-95 -rotate-12" : "group-hover:-rotate-6"
                      )}
                      strokeWidth={1.9}
                    />
                  </span>
                  <span className="tracking-[-0.014em]">
                    {stage === "crumpling" ? "Deleting..." : label}
                  </span>
                </span>

                {/* Live Tabular Countdown Pill (3.0s -> 0.0s) */}
                <span
                  className={cn(
                    "relative z-10 rounded-[5px] px-1.5 py-[1.5px] text-[9.5px] font-medium tabular-nums transition-colors",
                    stage === "crumpling"
                      ? "bg-rose-600 text-white dark:bg-rose-500 dark:text-white"
                      : "bg-rose-500/[0.1] text-rose-600/90 dark:bg-rose-400/[0.14] dark:text-rose-300"
                  )}
                >
                  {remainingSec}s
                </span>
              </button>

              {/* Micro Hint on Quick Tap */}
              <div className="mt-1.5 h-4 text-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${stage}-${tapHintPulse}`}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="block text-[10px] text-zinc-400 dark:text-zinc-500"
                  >
                    {stage === "crumpling"
                      ? "Keep holding..."
                      : tapHintPulse > 0
                        ? "Hold for 3 seconds"
                        : "Hold 3s to crumple"}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DUSTBIN FRONT LAYER (z-30, synced 1:1 with Back Layer liquid morph & direct blur-fade!) */}
        <AnimatePresence>
          {showDustbin && (
            <motion.div
              key="bin-front"
              initial={{
                opacity: 0,
                scaleX: 1.32,
                scaleY: 0.6,
                y: BIN_CENTER_Y + 6,
                filter: "blur(2px)",
              }}
              animate={{
                opacity: 1,
                scaleX: 1,
                scaleY: 1,
                y: BIN_CENTER_Y,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: BIN_CENTER_Y - 6,
                filter: "blur(6px)",
                transition: { duration: 0.32, ease: SILK_EASE },
              }}
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 25,
                mass: 0.85,
              }}
              className="pointer-events-none absolute z-30 flex items-center justify-center"
            >
              <DustbinFrontLayer
                binTilt={binState.tilt}
                binSquash={binState.squash}
                isDark={isDark}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default CrumpleDeleteButton;
