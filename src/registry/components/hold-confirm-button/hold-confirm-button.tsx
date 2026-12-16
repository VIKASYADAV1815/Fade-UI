"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  playRatchetTick,
  playRestoreChime,
  playSpringRecoil,
  playVaporDetonate,
} from "./audio";
import { createVaporShader, type VaporShaderHandle } from "./vapor-shader";

function GlassPdfIcon() {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="relative grid size-[42px] shrink-0 place-items-center overflow-hidden rounded-[11px] bg-gradient-to-br from-rose-500/[0.14] via-rose-500/[0.06] to-transparent shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.55)] dark:from-rose-400/[0.16] dark:via-rose-500/[0.06] dark:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.14)]">
      <svg viewBox="0 0 24 26" fill="none" aria-hidden="true" className="h-[22px] w-[20px]">
        <defs>
          <linearGradient id={`${uid}-pdf`} x1="4" y1="2" x2="20" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#e11d48" stopOpacity="0.62" />
          </linearGradient>
        </defs>
        <path
          d="M4 3.5C4 2.4 4.9 1.5 6 1.5H14.5L20 7V22.5C20 23.6 19.1 24.5 18 24.5H6C4.9 24.5 4 23.6 4 22.5V3.5Z"
          fill={`url(#${uid}-pdf)`}
          fillOpacity="0.16"
          stroke={`url(#${uid}-pdf)`}
          strokeWidth="1.2"
        />
        <path
          d="M14.5 1.5V6C14.5 6.55 14.95 7 15.5 7H20"
          stroke="#f43f5e"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line x1="7.5" y1="13" x2="16.5" y2="13" stroke="#f43f5e" strokeOpacity="0.85" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="7.5" y1="17" x2="13.5" y2="17" stroke="#f43f5e" strokeOpacity="0.55" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function GlassDbIcon() {
  return (
    <div className="relative grid size-[42px] shrink-0 place-items-center overflow-hidden rounded-[11px] bg-gradient-to-br from-emerald-500/[0.15] via-emerald-500/[0.06] to-transparent shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.55)] dark:from-emerald-400/[0.16] dark:via-emerald-500/[0.06] dark:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.14)]">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[21px]">
        <ellipse
          cx="12"
          cy="6.5"
          rx="7.5"
          ry="2.8"
          fill="#10b981"
          fillOpacity="0.2"
          stroke="#10b981"
          strokeOpacity="0.85"
          strokeWidth="1.25"
        />
        <path
          d="M4.5 6.5V12C4.5 13.55 7.86 14.8 12 14.8C16.14 14.8 19.5 13.55 19.5 12V6.5"
          stroke="#10b981"
          strokeOpacity="0.72"
          strokeWidth="1.25"
        />
        <path
          d="M4.5 12V17.5C4.5 19.05 7.86 20.3 12 20.3C16.14 20.3 19.5 19.05 19.5 17.5V12"
          stroke="#10b981"
          strokeOpacity="0.52"
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
}

export interface HoldConfirmButtonProps {
  className?: string;
  /** Duration in milliseconds required to complete destructive action */
  holdDurationMs?: number;
  /** Button idle label */
  label?: string;
  /** Enables Web Audio ratchet, recoil, and vapor detonation SFX */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion on delete and coalescence on restore */
  fadeEnabled?: boolean;
  /** Compact mode for tight catalog tiles */
  compact?: boolean;
  /** Callback fired once hold reaches 100% */
  onConfirm?: (assetId: string) => void;
  /** Callback fired when user restores deleted assets */
  onRestore?: () => void;
}

type AssetId = "pdf" | "image" | "db";

interface StackAsset {
  id: AssetId;
  title: string;
  detail: string;
  meta: string;
}

const INITIAL_STACK: StackAsset[] = [
  {
    id: "image",
    title: "avatar.webp",
    detail: "Profile artwork · 4K WebP",
    meta: "2.4 MB",
  },
  {
    id: "pdf",
    title: "Fade-Spec.pdf",
    detail: "Fade UI design system · v2.4",
    meta: "14.8 MB",
  },
  {
    id: "db",
    title: "prod-db",
    detail: "Primary Postgres 16 · us-east-1",
    meta: "48.2 GB",
  },
];

const SEGMENTS = 16;

export default function HoldConfirmButton({
  className,
  holdDurationMs = 1250,
  label = "Hold to Delete",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onConfirm,
  onRestore,
}: HoldConfirmButtonProps) {
  const [stack, setStack] = useState<StackAsset[]>(INITIAL_STACK);
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const frontCardRef = useRef<HTMLDivElement | null>(null);
  const shaderRef = useRef<VaporShaderHandle | null>(null);

  const holdingRef = useRef(false);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const shockRef = useRef(0);
  const lastFrameRef = useRef(0);
  const lastTickSegRef = useRef(-1);
  const rafRef = useRef<number | null>(null);
  const soundRef = useRef(soundEnabled);
  const fadeRef = useRef(fadeEnabled);
  const stackRef = useRef<StackAsset[]>(stack);
  const justDetonatedRef = useRef(false);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    fadeRef.current = fadeEnabled;
  }, [fadeEnabled]);

  useEffect(() => {
    stackRef.current = stack;
  }, [stack]);

  const frontItem = stack[0] ?? null;
  const allCleared = stack.length === 0;

  // Mount persistent live GPU WebGL GLSL shader on the Hold button
  useEffect(() => {
    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (!canvas || !btn) return;

    const handle = createVaporShader(canvas, "#e11d48");
    shaderRef.current = handle;

    const syncSize = () => {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        handle.resize(rect.width, rect.height);
      }
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(btn);

    return () => {
      ro.disconnect();
      handle.destroy();
      shaderRef.current = null;
    };
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerDetonation = useCallback(() => {
    holdingRef.current = false;
    justDetonatedRef.current = true;
    setHolding(false);
    progressRef.current = 1;
    shockRef.current = 1;
    setProgress(1);

    const target = stackRef.current[0];
    if (!target) return;

    if (soundRef.current) playVaporDetonate();

    if (fadeRef.current && frontCardRef.current) {
      triggerPixelDispersion({
        element: frontCardRef.current,
        label: target.title,
        direction: "up-right",
        durationScale: 0.9,
        intensity: "normal",
        maxParticles: 1100,
      });
    }

    setStack((prev) => prev.filter((item) => item.id !== target.id));
    onConfirm?.(target.id);
  }, [onConfirm]);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const isDark =
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");

      if (holdingRef.current) {
        const rate = (1000 / holdDurationMs) * (0.85 + progressRef.current * 0.32);
        progressRef.current = Math.min(1, progressRef.current + dt * rate);

        const seg = Math.floor(progressRef.current * SEGMENTS);
        if (seg > lastTickSegRef.current && seg < SEGMENTS) {
          lastTickSegRef.current = seg;
          if (soundRef.current) playRatchetTick(progressRef.current);
        }

        if (progressRef.current >= 1) {
          triggerDetonation();
        }
      } else if (progressRef.current > 0 || shockRef.current > 0) {
        if (shockRef.current > 0) {
          shockRef.current = Math.max(0, shockRef.current - dt * 2.4);
          progressRef.current = Math.max(0, progressRef.current - dt * 2.8);
        } else {
          const k = 42;
          const damping = 9.5;
          const acc = -k * progressRef.current - damping * velocityRef.current;
          velocityRef.current += acc * dt;
          progressRef.current = Math.max(0, progressRef.current + velocityRef.current * dt);
          if (progressRef.current < 0.003 && Math.abs(velocityRef.current) < 0.05) {
            progressRef.current = 0;
            velocityRef.current = 0;
          }
        }
      }

      setProgress(progressRef.current);
      shaderRef.current?.render(progressRef.current, shockRef.current, isDark);

      if (holdingRef.current || progressRef.current > 0 || shockRef.current > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [holdDurationMs, triggerDetonation]);

  useEffect(() => stopLoop, [stopLoop]);

  const beginHold = () => {
    if (allCleared) return;
    justDetonatedRef.current = false;
    holdingRef.current = true;
    velocityRef.current = 0;
    lastTickSegRef.current = Math.floor(progressRef.current * SEGMENTS);
    setHolding(true);
    if (soundRef.current) playRatchetTick(0.05);
    startLoop();
  };

  const cancelHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    if (progressRef.current < 1) {
      if (soundRef.current) playSpringRecoil(progressRef.current);
      velocityRef.current = -1.6;
      startLoop();
    }
  };

  const promoteCard = (id: AssetId) => {
    if (stack[0]?.id === id) return;
    setStack((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((item) => item.id !== id)];
    });
    if (soundRef.current) playSound("tick");
  };

  const handleRestoreAll = () => {
    setStack(INITIAL_STACK);
    if (soundRef.current) playRestoreChime();
    onRestore?.();

    window.requestAnimationFrame(() => {
      if (fadeRef.current && frontCardRef.current) {
        triggerPixelCoalescence({
          element: frontCardRef.current,
          label: INITIAL_STACK[0].title,
          durationScale: 0.82,
          intensity: "subtle",
          maxParticles: 600,
        });
      }
    });
  };

  const tremor = holding && progress > 0.2 ? Math.pow(progress, 2.2) * 1.5 : 0;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[344px] flex-col items-center gap-3.5 font-sans select-none",
        className
      )}
    >
      {/* BORDERLESS APPLE GLASS NOTIFICATION STACK (ZERO SHADOW, ZERO HOVER JUMP, ZERO BLEED-THROUGH) */}
      <div className="relative h-[90px] w-full">
        <AnimatePresence initial={false} mode="popLayout">
          {!allCleared ? (
            stack.map((item, depth) => {
              const isFront = depth === 0;
              const isArming = isFront && holding;

              const yOffset = depth === 0 ? 20 : depth === 1 ? 10 : 1;
              const scaleVal = depth === 0 ? 1 : depth === 1 ? 0.94 : 0.88;
              const opacityVal = isArming ? 1 - progress * 0.16 : 1;

              return (
                <motion.div
                  key={item.id}
                  ref={isFront ? frontCardRef : undefined}
                  onClick={() => promoteCard(item.id)}
                  initial={{ opacity: 0, y: 28, scale: 0.96, filter: "blur(4px)" }}
                  animate={{
                    y: yOffset,
                    scale: scaleVal,
                    opacity: opacityVal,
                    filter:
                      isArming && progress > 0.76
                        ? `blur(${(progress - 0.76) * 2.8}px)`
                        : "blur(0px)",
                    x: isArming && tremor > 0 ? [0, -tremor, tremor, -tremor * 0.5, 0] : 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -6,
                    filter: fadeEnabled ? "blur(0px)" : "blur(6px)",
                    transition: { duration: fadeEnabled ? 0.03 : 0.2 },
                  }}
                  transition={
                    isArming && tremor > 0
                      ? { x: { duration: 0.14, repeat: Infinity, ease: "linear" } }
                      : { type: "spring", stiffness: 390, damping: 34 }
                  }
                  style={{
                    zIndex: 30 - depth * 10,
                    transformOrigin: "50% 0%",
                  }}
                  className={cn(
                    "absolute inset-x-0 top-0 flex h-[68px] items-center gap-3 overflow-hidden rounded-[16px] px-3 py-2.5 backdrop-blur-2xl transition-colors",
                    // Crisp borderless Apple frosted glass layers with ZERO drop shadow & zero ghost bleed-through
                    depth === 0 &&
                      "bg-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:bg-[#1a1a21]/96 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]",
                    depth === 1 &&
                      "cursor-pointer bg-[#f2f2f5]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:bg-[#14141a]/96 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
                    depth >= 2 &&
                      "cursor-pointer bg-[#e8e8ed]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:bg-[#101015]/96 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  )}
                >
                  {/* Inner row cleanly hidden on tucked background cards so nothing bleeds through */}
                  <div
                    className={cn(
                      "flex w-full items-center gap-3 transition-opacity duration-200",
                      isFront ? "opacity-100" : "pointer-events-none opacity-0"
                    )}
                  >
                    {/* LEFT VISUAL: PORTRAIT IMAGE / PDF GLYPH / DB GLYPH */}
                    {item.id === "image" && (
                      <div className="relative size-[42px] shrink-0 overflow-hidden rounded-[11px] bg-black/5 dark:bg-white/5">
                        <img
                          src="/images/vikas-portrait.webp"
                          alt="Profile artwork"
                          draggable={false}
                          className="size-full object-cover"
                        />
                      </div>
                    )}
                    {item.id === "pdf" && <GlassPdfIcon />}
                    {item.id === "db" && <GlassDbIcon />}

                    {/* RIGHT THIN APPLE-STYLE DETAILS */}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[13px] font-medium tracking-[-0.016em] text-foreground">
                          {item.title}
                        </span>
                        <span className="shrink-0 text-[10.5px] font-normal text-muted-foreground/70 tabular-nums">
                          {item.meta}
                        </span>
                      </div>
                      <p className="truncate text-[11.5px] font-normal leading-snug text-muted-foreground/85">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <motion.button
              key="empty-glass"
              type="button"
              onClick={handleRestoreAll}
              initial={{ opacity: 0, y: 18, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 20, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: [0.25, 0.8, 0.25, 1] }}
              className="absolute inset-x-0 top-0 flex h-[68px] w-full cursor-pointer items-center justify-center gap-2 rounded-[16px] bg-white/85 text-[12px] font-normal text-muted-foreground backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors hover:text-foreground dark:bg-[#17171d]/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
            >
              <RotateCcw className="size-3.5 opacity-75" strokeWidth={1.85} />
              <span>Stack cleared — Restore 3 items</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* PERSISTENT FIERY GLSL VAPOR HOLD-TO-DELETE BUTTON */}
      <motion.button
        ref={btnRef}
        type="button"
        onPointerDown={(e) => {
          if (allCleared) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          beginHold();
        }}
        onPointerUp={cancelHold}
        onPointerCancel={cancelHold}
        onClick={() => {
          if (justDetonatedRef.current) {
            justDetonatedRef.current = false;
            return;
          }
          if (allCleared) handleRestoreAll();
        }}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            if (allCleared) handleRestoreAll();
            else beginHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            cancelHold();
          }
        }}
        animate={{
          scale: holding ? 0.985 : 1,
          y: holding ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className="relative flex h-[42px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[12px] bg-white/95 text-[12.5px] font-medium tracking-[-0.014em] text-foreground backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:bg-[#1a1a21]/96 dark:text-foreground dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.09)] dark:hover:bg-[#22222b]"
      >
        {/* LIVE GPU WEBGL GLSL TURBULENT IONIZATION WAVEFRONT SHADER */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        <span
          className={cn(
            "relative z-10 inline-flex items-center gap-2 transition-colors duration-150",
            progress > 0.34 && !allCleared && "text-white"
          )}
        >
          {allCleared ? (
            <>
              <RotateCcw className="size-3.5" strokeWidth={1.9} />
              <span>Restore Stack</span>
            </>
          ) : (
            <>
              <Trash2
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  progress > 0.34 ? "scale-110 text-white" : "text-rose-500"
                )}
                strokeWidth={1.9}
              />
              <span>
                {holding
                  ? progress > 0.72
                    ? "Dissolving..."
                    : "Keep holding..."
                  : `${label} ${frontItem?.title ?? ""}`}
              </span>
              {holding && (
                <span className="rounded-[4px] bg-black/20 px-1.5 py-[1px] text-[10px] text-white tabular-nums">
                  {Math.round(progress * 100)}%
                </span>
              )}
            </>
          )}
        </span>
      </motion.button>

      {!compact && (
        <span className="text-[10.5px] text-muted-foreground/75">
          {allCleared
            ? "Click Restore to coalesce the glass stack"
            : `${stack.length} in stack · Click behind to switch, hold button to dissolve`}
        </span>
      )}
    </div>
  );
}
