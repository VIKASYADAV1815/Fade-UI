"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Database,
  KeyRound,
  Layers,
  RotateCcw,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playClothSnapBack,
  playDeployLiveChime,
  playDetentClick,
  playFabricGrab,
  playLatchRelease,
} from "./audio";
import {
  createVerletRibbon,
  renderVerletRibbon,
  stepVerletRibbon,
  type VerletRibbon,
} from "./verlet-cloth";

export interface ClothDeploySwitchProps {
  className?: string;
  /** Card heading */
  title?: string;
  /** Semantic accent hex */
  accent?: string;
  /** Enables procedural Web Audio fabric, detent, and latch SFX */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion on purge and coalescence on restore */
  fadeEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  /** Callback fired once all items are purged */
  onPurge?: () => void;
  /** Callback fired when restored */
  onRestore?: () => void;
}

interface PurgeArtifact {
  id: string;
  label: string;
  size: string;
  sizeMb: number;
  threshold: number;
  detent: 1 | 2 | 3;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const ARTIFACTS: PurgeArtifact[] = [
  {
    id: "edge-cache",
    label: "edge-cache",
    size: "412 MB",
    sizeMb: 412,
    threshold: 0.32,
    detent: 1,
    icon: Database,
  },
  {
    id: "temp-builds",
    label: "temp-builds",
    size: "184 MB",
    sizeMb: 184,
    threshold: 0.66,
    detent: 2,
    icon: Layers,
  },
  {
    id: "stale-keys",
    label: "stale-keys",
    size: "24 MB",
    sizeMb: 24,
    threshold: 0.95,
    detent: 3,
    icon: KeyRound,
  },
];

const TOTAL_MB = ARTIFACTS.reduce((acc, a) => acc + a.sizeMb, 0);
const VERNIER_TICKS = Array.from({ length: 21 }, (_, i) => i / 20);
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const CANVAS_W = 250;
const CANVAS_H = 174;
const ANCHOR_X = CANVAS_W * 0.5;
const ANCHOR_Y = 2;
const REST_LEN = 52;
const MAX_PULL_EXTRA = 86;

function FadeBadgeMark({ className = "size-4" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn(className, "shrink-0")} aria-hidden="true">
      <defs>
        <linearGradient id={`cd-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`cd-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.64" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#cd-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#cd-f-${uid})`}
      />
    </svg>
  );
}

export function ClothDeploySwitch({
  className,
  title = "Workspace Cache",
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onPurge,
  onRestore,
}: ClothDeploySwitchProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ribbonRef = useRef<VerletRibbon | null>(null);
  const chipRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const clearedRowRef = useRef<HTMLDivElement | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [purgedIds, setPurgedIds] = useState<string[]>([]);
  const [isCleared, setIsCleared] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [handlePos, setHandlePos] = useState({
    x: ANCHOR_X,
    y: ANCHOR_Y + REST_LEN,
    angle: 0,
    visible: true,
  });

  // Mutable simulation refs for 60-120fps Verlet loop
  const isDarkRef = useRef(false);
  const clearedRef = useRef(false);
  const purgedSetRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const dragTargetRef = useRef({ x: ANCHOR_X, y: ANCHOR_Y + REST_LEN });
  const dragStartPointerRef = useRef({
    px: 0,
    py: 0,
    startX: ANCHOR_X,
    startY: ANCHOR_Y + REST_LEN,
  });
  const progressRef = useRef(0);
  const chimeTimerRef = useRef<number | null>(null);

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

  useEffect(() => {
    return () => {
      if (chimeTimerRef.current) window.clearTimeout(chimeTimerRef.current);
    };
  }, []);

  const dissolveArtifact = useCallback(
    (art: PurgeArtifact) => {
      if (purgedSetRef.current.has(art.id)) return;
      purgedSetRef.current.add(art.id);

      const el = chipRefs.current[art.id];
      if (fadeEnabled && el) {
        triggerPixelDispersion({
          element: el,
          label: art.label,
          subtitle: art.size,
          direction: "up-right",
          durationScale: 0.78,
          intensity: "normal",
        });
      }
      if (soundEnabled) playDetentClick(art.detent);
      setPurgedIds(Array.from(purgedSetRef.current));
    },
    [fadeEnabled, soundEnabled]
  );

  const completePurge = useCallback(() => {
    if (clearedRef.current) return;
    // Dissolve any remaining artifact cleanly
    ARTIFACTS.forEach((a) => dissolveArtifact(a));

    clearedRef.current = true;
    draggingRef.current = false;
    setIsDragging(false);
    setIsCleared(true);
    setPullProgress(1);

    if (soundEnabled) playLatchRelease();

    chimeTimerRef.current = window.setTimeout(() => {
      if (soundEnabled) playDeployLiveChime();
      if (fadeEnabled && clearedRowRef.current) {
        triggerPixelCoalescence({
          element: clearedRowRef.current,
          label: `Cleared · ${TOTAL_MB} MB freed`,
          durationScale: 0.7,
          intensity: "subtle",
        });
      }
      onPurge?.();
    }, 260);
  }, [dissolveArtifact, soundEnabled, fadeEnabled, onPurge]);

  // Master 60-120fps Verlet Cloth Loop
  useEffect(() => {
    if (!ribbonRef.current) {
      ribbonRef.current = createVerletRibbon(ANCHOR_X, ANCHOR_Y, 24, REST_LEN);
    }

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.028, (now - lastNow) / 1000);
      lastNow = now;
      const ribbon = ribbonRef.current;
      const canvas = canvasRef.current;

      if (ribbon && canvas) {
        const retracting = clearedRef.current;

        const out = stepVerletRibbon(ribbon, {
          dt,
          timeSec: now * 0.001,
          dragging: draggingRef.current,
          dragX: dragTargetRef.current.x,
          dragY: dragTargetRef.current.y,
          retracting,
        });

        const rawDelta = out.tipY - (ANCHOR_Y + REST_LEN);
        const liveProgress = retracting
          ? 1
          : !draggingRef.current && rawDelta < 4
            ? 0
            : Math.max(0, Math.min(1, rawDelta / MAX_PULL_EXTRA));
        progressRef.current = liveProgress;
        setPullProgress(liveProgress);

        // Progressive 1-by-1 Fade Pixel Dispersion as user crosses each Vernier detent!
        if (draggingRef.current && !clearedRef.current) {
          for (const art of ARTIFACTS) {
            if (liveProgress >= art.threshold && !purgedSetRef.current.has(art.id)) {
              if (art.detent === 3) {
                completePurge();
              } else {
                dissolveArtifact(art);
              }
            }
          }
        }

        const dpr = Math.min(2.5, window.devicePixelRatio || 1);
        const targetW = Math.round(CANVAS_W * dpr);
        const targetH = Math.round(CANVAS_H * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderVerletRibbon(
            ctx,
            ribbon,
            CANVAS_W,
            CANVAS_H,
            dpr,
            isDarkRef.current,
            liveProgress
          );
        }

        setHandlePos({
          x: out.tipX,
          y: out.tipY,
          angle: out.tipAngleDeg,
          visible: ribbon.reelScale > 0.16,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [dissolveArtifact, completePurge]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (clearedRef.current) return;
    if (prefersReducedMotion) {
      completePurge();
      return;
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);

    dragStartPointerRef.current = {
      px: e.clientX,
      py: e.clientY,
      startX: handlePos.x,
      startY: handlePos.y,
    };
    dragTargetRef.current = { x: handlePos.x, y: handlePos.y };

    if (soundEnabled) playFabricGrab();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current || clearedRef.current) return;
    // Weighted 0.72x resistance makes pulling deliberate & mechanical
    const dx = (e.clientX - dragStartPointerRef.current.px) * 0.75;
    const dy = (e.clientY - dragStartPointerRef.current.py) * 0.72;

    const clampedX = Math.max(
      ANCHOR_X - 56,
      Math.min(ANCHOR_X + 56, dragStartPointerRef.current.startX + dx)
    );
    const clampedY = Math.max(
      ANCHOR_Y + 38,
      Math.min(
        ANCHOR_Y + REST_LEN + MAX_PULL_EXTRA + 10,
        dragStartPointerRef.current.startY + dy
      )
    );

    dragTargetRef.current = { x: clampedX, y: clampedY };
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    if (!clearedRef.current) {
      if (progressRef.current >= 0.92) {
        completePurge();
      } else {
        // Released early -> snap cloth back AND crystallize back any partially dissolved chips!
        const toRestore = Array.from(purgedSetRef.current);
        if (soundEnabled && progressRef.current > 0.1) {
          playClothSnapBack();
        }
        if (toRestore.length > 0) {
          purgedSetRef.current.clear();
          setPurgedIds([]);
          window.requestAnimationFrame(() => {
            if (!fadeEnabled) return;
            toRestore.forEach((id, idx) => {
              const el = chipRefs.current[id];
              const art = ARTIFACTS.find((a) => a.id === id);
              if (el && art) {
                triggerPixelCoalescence({
                  element: el,
                  label: art.label,
                  subtitle: art.size,
                  staggerMs: idx * 70,
                  durationScale: 0.7,
                  intensity: "subtle",
                });
              }
            });
          });
        }
      }
    }
  };

  const handleRestoreAll = () => {
    if (chimeTimerRef.current) window.clearTimeout(chimeTimerRef.current);
    clearedRef.current = false;
    draggingRef.current = false;
    purgedSetRef.current.clear();
    progressRef.current = 0;
    setIsDragging(false);
    setIsCleared(false);
    setPurgedIds([]);
    setPullProgress(0);
    onRestore?.();

    window.requestAnimationFrame(() => {
      if (!fadeEnabled) return;
      ARTIFACTS.forEach((art, idx) => {
        const el = chipRefs.current[art.id];
        if (el) {
          triggerPixelCoalescence({
            element: el,
            label: art.label,
            subtitle: art.size,
            staggerMs: idx * 80,
            durationScale: 0.72,
            intensity: "subtle",
          });
        }
      });
    });
  };

  const remainingArtifacts = ARTIFACTS.filter((a) => !purgedIds.includes(a.id));
  const remainingMb = remainingArtifacts.reduce((s, a) => s + a.sizeMb, 0);
  const cardPullNodY = !isCleared ? pullProgress * 4.2 : 0;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex w-full flex-col items-center justify-start select-none font-sans",
        compact ? "min-h-[296px] pt-2" : "min-h-[330px] pt-4",
        className
      )}
    >
      {/* =================================================================
          DOUBLE-BEZEL ARCHITECTURAL CACHE CARD
         ================================================================= */}
      <div
        style={{
          transform: `translate3d(0, ${cardPullNodY.toFixed(2)}px, 0)`,
          transition: isDragging
            ? "none"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative z-20 w-[292px] rounded-[16px] bg-[#f2f2f5] p-[4px] ring-1 ring-black/[0.06] shadow-[0_2px_6px_rgba(0,0,0,0.03),0_10px_24px_rgba(0,0,0,0.045)] dark:bg-[#0f0f12] dark:ring-0 dark:shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
      >
        <div className="relative overflow-hidden rounded-[12px] bg-white px-3.5 pb-3 pt-3 shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#1c1c22] dark:shadow-none">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#f4f4f6] text-[#111114] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:text-white dark:ring-0">
                <FadeBadgeMark className="size-4" />
              </span>

              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold tracking-[-0.02em] text-[#111114] dark:text-white">
                  {title}
                </div>
                <div className="mt-0.5 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  {isCleared
                    ? `${TOTAL_MB} MB freed`
                    : `${remainingArtifacts.length} items · ${remainingMb} MB`}
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {isCleared ? (
                <motion.button
                  key="restore-btn"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  type="button"
                  onClick={handleRestoreAll}
                  className="inline-flex h-6.5 shrink-0 cursor-pointer items-center gap-1 rounded-[7px] bg-[#f4f4f6] px-2 text-[10.5px] font-medium text-zinc-700 transition-colors hover:bg-[#eaeaef] dark:bg-[#23232c] dark:text-zinc-200 dark:hover:bg-[#2d2d38]"
                >
                  <RotateCcw className="size-3" strokeWidth={1.9} />
                  <span>Restore</span>
                </motion.button>
              ) : (
                <motion.span
                  key={isDragging ? "pct" : "ready"}
                  initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-[3px] text-[10px] font-medium tabular-nums",
                    isDragging
                      ? "bg-[#18181b] text-white dark:bg-[#f4f4f5] dark:text-[#141416]"
                      : "bg-[#f4f4f6] text-zinc-600 dark:bg-[#23232c] dark:text-zinc-300"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isDragging ? "bg-rose-400" : "bg-amber-500"
                    )}
                  />
                  <span>
                    {isDragging ? `${Math.round(pullProgress * 100)}%` : `${remainingMb} MB`}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* 3 Vapor-Dissolving Artifact Chips (evaporate 1-by-1 at 32%, 66%, 95% pull!) */}
          <div className="mt-3 min-h-[104px] space-y-1.5">
            {isCleared ? (
              <div
                ref={clearedRowRef}
                className="flex h-[104px] flex-col items-center justify-center rounded-[9px] bg-[#f7f7f9] px-3 text-center dark:bg-[#141416]"
              >
                <span className="grid size-6 place-items-center rounded-full bg-emerald-500/14 text-emerald-600 dark:bg-emerald-400/18 dark:text-emerald-400">
                  <Check className="size-3.5" strokeWidth={2.5} />
                </span>
                <span className="mt-1.5 text-[12px] font-medium text-[#111114] dark:text-white">
                  Workspace purged
                </span>
                <span className="mt-0.5 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  {TOTAL_MB} MB dissolved cleanly
                </span>
              </div>
            ) : (
              ARTIFACTS.map((art) => {
                const Icon = art.icon;
                const gone = purgedIds.includes(art.id);
                const approaching =
                  isDragging &&
                  !gone &&
                  pullProgress >= art.threshold - 0.16;

                return (
                  <div
                    key={art.id}
                    className="h-[30px]"
                  >
                    {!gone && (
                      <div
                        ref={(el) => {
                          chipRefs.current[art.id] = el;
                        }}
                        className={cn(
                          "flex h-full items-center justify-between rounded-[8px] px-2.5 text-[11.5px] transition-colors duration-150",
                          approaching
                            ? "bg-rose-500/[0.08] text-rose-700 dark:bg-rose-500/[0.14] dark:text-rose-200"
                            : "bg-[#f6f6f8] text-zinc-700 dark:bg-[#141416] dark:text-zinc-200"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Icon
                            className={cn(
                              "size-3.5 shrink-0",
                              approaching
                                ? "text-rose-500 dark:text-rose-300"
                                : "text-zinc-400 dark:text-zinc-500"
                            )}
                            strokeWidth={1.85}
                          />
                          <span className="font-medium tracking-[-0.012em]">
                            {art.label}
                          </span>
                        </span>
                        <span className="text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                          {art.size}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Machined 21-Tick Vernier Tension Gauge */}
          <div className="relative mt-2.5 h-[16px] w-full overflow-hidden rounded-[6px] bg-[#f5f5f8] px-2 dark:bg-[#141416]">
            <div className="flex h-full w-full items-center justify-between">
              {VERNIER_TICKS.map((t, idx) => {
                const major = idx % 5 === 0;
                const activeTick = isCleared || pullProgress >= t;
                return (
                  <span
                    key={idx}
                    style={{
                      backgroundColor: activeTick
                        ? isCleared
                          ? "#10b981"
                          : pullProgress >= 0.92
                            ? "#e11d48"
                            : isDark
                              ? "#f4f4f5"
                              : "#18181b"
                        : undefined,
                    }}
                    className={cn(
                      "w-[1.5px] rounded-full transition-colors duration-150",
                      major ? "h-[8px]" : "h-[4.5px]",
                      !activeTick && "bg-black/[0.11] dark:bg-white/[0.11]"
                    )}
                  />
                );
              })}
            </div>

            {!isCleared && pullProgress > 0.01 && (
              <div
                style={{
                  left: `calc(${Math.min(98, pullProgress * 100)}% - 1px)`,
                  backgroundColor:
                    pullProgress >= 0.92
                      ? "#e11d48"
                      : accent || (isDark ? "#ffffff" : "#18181b"),
                }}
                className="pointer-events-none absolute top-[2px] bottom-[2px] w-[2px] rounded-full"
              />
            )}
          </div>
        </div>

        {/* Flush Bottom Metal Aperture Slot */}
        <div className="flex justify-center pt-[3px]">
          <div className="h-[4px] w-[36px] rounded-full bg-[#d4d4dc] shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.22)] dark:bg-[#23232c] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" />
        </div>
      </div>

      {/* =================================================================
          UNTANGLEABLE VERLET WOVEN CLOTH CANVAS + SCULPTED PULL-TAB
         ================================================================= */}
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          marginTop: -2 + cardPullNodY,
          transition: isDragging
            ? "none"
            : "margin-top 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative z-10 flex items-start justify-center"
      >
        <canvas
          ref={canvasRef}
          style={{ width: CANVAS_W, height: CANVAS_H }}
          className="pointer-events-none block"
        />

        {handlePos.visible && (
          <button
            type="button"
            aria-label="Pull cloth cord down to dissolve workspace cache"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isCleared) {
                e.preventDefault();
                completePurge();
              }
            }}
            style={{
              left: handlePos.x,
              top: handlePos.y,
              transform: `translate(-50%, -3px) rotate(${handlePos.angle.toFixed(2)}deg)`,
            }}
            className={cn(
              "group absolute z-20 flex h-[26px] w-[48px] flex-col items-center justify-center gap-[1.5px] rounded-[8px] bg-gradient-to-b from-[#2b2c35] to-[#17181d] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_10px_rgba(0,0,0,0.14)] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:from-[#363744] dark:to-[#22232c] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_4px_12px_rgba(0,0,0,0.45)]",
              isDragging ? "cursor-grabbing scale-[0.98]" : "cursor-grab hover:brightness-110"
            )}
          >
            <span className="h-[1px] w-4 rounded-full bg-white/35" />
            <ChevronDown
              className="size-2.5 text-white/60 transition-transform duration-150 group-hover:translate-y-[1px]"
              strokeWidth={2.4}
            />
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-1 flex justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isCleared ? "cleared" : isDragging ? "pulling" : "idle"}
              initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500"
            >
              {isCleared
                ? "All cache layers evaporated"
                : isDragging
                  ? "Pull to dissolve each layer..."
                  : "Pull cord down to purge"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default ClothDeploySwitch;
