"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Info, Loader2, RotateCcw, X } from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "info" | "warning" | "loading";

interface ToastItem {
  id: string;
  title: string;
  description: string;
  type: ToastType;
  shimmerText?: boolean;
  canUndo?: boolean;
  sheenKey: number;
}

export interface GravityToastStackProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const TOAST_META: Record<
  ToastType,
  {
    label: string;
    dot: string;
    iconTone: string;
    iconBg: string;
    sheen: string;
  }
> = {
  success: {
    label: "Saved",
    dot: "bg-emerald-500",
    iconTone: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/12",
    sheen: "via-emerald-400/20",
  },
  loading: {
    label: "Deploy",
    dot: "bg-violet-500",
    iconTone: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-500/12",
    sheen: "via-violet-400/20",
  },
  info: {
    label: "Update",
    dot: "bg-[#2563eb]",
    iconTone: "text-[#2563eb] dark:text-[#60a5fa]",
    iconBg: "bg-[#2563eb]/12",
    sheen: "via-sky-400/18",
  },
  warning: {
    label: "Quota",
    dot: "bg-amber-500",
    iconTone: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-500/12",
    sheen: "via-amber-400/18",
  },
  error: {
    label: "Error",
    dot: "bg-rose-500",
    iconTone: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-500/12",
    sheen: "via-rose-400/18",
  },
};

const TOAST_COPY: Record<
  ToastType,
  { title: string; description: string; canUndo?: boolean }
> = {
  success: {
    title: "Changes archived",
    description: "Synced across 3 devices.",
    canUndo: true,
  },
  loading: {
    title: "Deploying bundle...",
    description: "Verifying edge routes.",
  },
  info: {
    title: "Release v2.4 ready",
    description: "Faster spring layouts installed.",
  },
  warning: {
    title: "Storage at 92%",
    description: "Prune stale preview builds.",
  },
  error: {
    title: "Sync interrupted",
    description: "Retrying edge handshake.",
    canUndo: true,
  },
};

const SEED_TOASTS: ToastItem[] = [
  {
    id: "seed-1",
    type: "success",
    title: "Changes archived",
    description: "Synced across 3 devices.",
    canUndo: true,
    sheenKey: 1,
  },
  {
    id: "seed-2",
    type: "info",
    title: "Release v2.4 ready",
    description: "Faster spring layouts installed.",
    sheenKey: 1,
  },
];

function AnimatedToastIcon({ type }: { type: ToastType }) {
  if (type === "success") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="size-3" aria-hidden="true">
        <motion.path
          d="M5 12.5L9.8 17.2L19 7.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, ease: SILK_EASE }}
        />
      </svg>
    );
  }
  if (type === "loading") {
    return <Loader2 className="size-3 animate-spin" strokeWidth={2.2} />;
  }
  if (type === "error" || type === "warning") {
    return <AlertCircle className="size-3" strokeWidth={2.2} />;
  }
  return <Info className="size-3" strokeWidth={2.2} />;
}

export default function GravityToastStack({
  className,
  soundEnabled = true,
}: GravityToastStackProps) {
  const dockId = useId();
  const [toasts, setToasts] = useState<ToastItem[]>(SEED_TOASTS);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredDock, setHoveredDock] = useState<ToastType | null>(null);
  const timersRef = useRef<number[]>([]);
  const toastNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const freshToastIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const removeToast = (id: string, withDispersion = true) => {
    if (withDispersion) {
      const target = toasts.find((t) => t.id === id);
      const node = toastNodesRef.current.get(id);
      if (node && target) {
        triggerPixelDispersion({
          element: node,
          label: target.title,
          subtitle: target.description,
          direction: "up-right",
          durationScale: 0.92,
          maxParticles: 900,
        });
      }
    }
    if (soundEnabled) playSound(withDispersion ? "morph" : "tick");
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUndo = (id: string) => {
    if (soundEnabled) playSound("morph");
    setToasts((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              type: "warning",
              title: "Action reverted",
              description: "Restored previous snapshot.",
              canUndo: false,
              sheenKey: t.sheenKey + 1,
            }
          : t
      )
    );
    const t = window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2200);
    timersRef.current.push(t);
  };

  const addToast = (type: ToastType) => {
    if (soundEnabled) playSound(type === "error" ? "morph" : "tap");
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const copy = TOAST_COPY[type];

    const next: ToastItem = {
      id,
      type,
      title: copy.title,
      description: copy.description,
      shimmerText: type === "loading",
      canUndo: copy.canUndo,
      sheenKey: 1,
    };

    freshToastIdRef.current = id;
    setToasts((prev) => [next, ...prev].slice(0, 5));

    if (type === "loading") {
      const t1 = window.setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  title: "Warming edge cache...",
                  description: "Signing manifest checksum.",
                }
              : t
          )
        );
      }, 1150);

      const t2 = window.setTimeout(() => {
        if (soundEnabled) playSound("copy");
        setToasts((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  type: "success",
                  title: "Deployment live",
                  description: "Published globally in 2.1s.",
                  shimmerText: false,
                  canUndo: false,
                  sheenKey: t.sheenKey + 1,
                }
              : t
          )
        );
      }, 2300);

      const t3 = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6400);

      timersRef.current.push(t1, t2, t3);
      return;
    }

    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5300);
    timersRef.current.push(timer);
  };

  useEffect(() => {
    const freshId = freshToastIdRef.current;
    if (!freshId) return;
    freshToastIdRef.current = null;
    const raf = window.requestAnimationFrame(() => {
      const node = toastNodesRef.current.get(freshId);
      const target = toasts.find((t) => t.id === freshId);
      if (node && target) {
        triggerPixelCoalescence({
          element: node,
          label: target.title,
          subtitle: target.description,
          intensity: "subtle",
          maxParticles: 460,
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [toasts]);

  const visibleToasts = toasts.slice(0, 4);

  return (
    <div
      className={cn(
        "relative mx-auto flex min-h-[260px] w-full max-w-[380px] flex-col items-center justify-end px-2 pb-1 pt-6 font-sans",
        className
      )}
    >
      {/* Clean Gravity Toast Stack (Zero Bottom Moving Bar, Borderless #141416 Dark) */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative mb-5 flex min-h-[146px] w-full max-w-[330px] flex-col items-center justify-end"
      >
        <AnimatePresence initial={false}>
          {visibleToasts.map((toast, index) => {
            const meta = TOAST_META[toast.type];
            const scale = isHovered ? 1 : 1 - index * 0.045;
            const y = isHovered ? -index * 58 : -index * 11;
            const opacity = isHovered ? 1 : Math.max(0.32, 1 - index * 0.24);

            return (
              <motion.div
                key={toast.id}
                ref={(el) => {
                  if (el) toastNodesRef.current.set(toast.id, el);
                  else toastNodesRef.current.delete(toast.id);
                }}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.94, filter: "blur(5px)" }}
                animate={{
                  opacity,
                  y,
                  scale,
                  x: toast.type === "error" && index === 0 ? [0, -5, 5, -3, 3, 0] : 0,
                  filter: "blur(0px)",
                  zIndex: 50 - index,
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.04 },
                }}
                transition={{
                  type: "spring",
                  stiffness: 360,
                  damping: 30,
                  mass: 0.85,
                  x: { duration: 0.34, ease: "easeOut" },
                }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 76) removeToast(toast.id);
                }}
                style={{ position: "absolute", bottom: 0 }}
                className="flex w-full cursor-grab items-center gap-2.5 overflow-hidden rounded-[11px] border border-black/[0.08] bg-white px-2.5 py-2 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] active:cursor-grabbing dark:border-transparent dark:bg-[#141416] dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)]"
              >
                {/* Specular Sweep */}
                <motion.div
                  key={`sheen-${toast.sheenKey}`}
                  aria-hidden="true"
                  initial={{ x: "-130%", opacity: 0.85 }}
                  animate={{ x: "230%", opacity: 0 }}
                  transition={{ duration: 0.95, ease: SILK_EASE }}
                  className={cn(
                    "pointer-events-none absolute inset-y-0 z-10 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent to-transparent",
                    meta.sheen
                  )}
                />

                <motion.div
                  key={toast.type}
                  initial={{ scale: 0.78, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 440, damping: 24 }}
                  className={cn(
                    "relative z-10 grid size-6 shrink-0 place-items-center rounded-[7px]",
                    meta.iconBg,
                    meta.iconTone
                  )}
                >
                  <AnimatedToastIcon type={toast.type} />
                </motion.div>

                <div className="relative z-10 min-w-0 flex-1">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={toast.title}
                      initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                      transition={{ duration: 0.2, ease: SILK_EASE }}
                    >
                      {toast.shimmerText ? (
                        <motion.h4
                          animate={{ backgroundPosition: ["130% 0%", "-130% 0%"] }}
                          transition={{
                            duration: 1.7,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          style={{
                            backgroundImage:
                              "linear-gradient(110deg, currentColor 30%, rgba(139,92,246,0.95) 50%, currentColor 70%)",
                            backgroundSize: "240% 100%",
                          }}
                          className="truncate bg-clip-text text-[12px] font-medium leading-tight tracking-[-0.015em] text-foreground/85"
                        >
                          {toast.title}
                        </motion.h4>
                      ) : (
                        <h4 className="truncate text-[12px] font-medium leading-tight tracking-[-0.015em] text-foreground">
                          {toast.title}
                        </h4>
                      )}
                      <p className="mt-[1px] truncate text-[10.5px] leading-tight text-muted-foreground">
                        {toast.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {toast.canUndo && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUndo(toast.id);
                    }}
                    className="relative z-10 inline-flex h-5.5 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-black/[0.05] px-2 text-[10px] font-medium text-foreground transition-colors hover:bg-black/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
                  >
                    <RotateCcw className="size-2.5" />
                    <span>Undo</span>
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => removeToast(toast.id)}
                  className="relative z-10 grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/65 transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <X className="size-3" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {visibleToasts.length === 0 && (
          <span className="pb-5 text-[11px] text-muted-foreground/60">
            Click Deploy to watch live state morphing
          </span>
        )}
      </div>

      {/* Crisp Architectural Squared Trigger Bar (Zero Capsule Shape) */}
      <div
        onMouseLeave={() => setHoveredDock(null)}
        className="relative z-40 inline-flex items-center rounded-[9px] border border-black/[0.08] bg-black/[0.035] p-[3px] dark:border-transparent dark:bg-[#141416]"
      >
        {(["success", "loading", "info", "warning", "error"] as const).map(
          (type) => {
            const meta = TOAST_META[type];
            const isHot = hoveredDock === type;
            return (
              <button
                key={type}
                type="button"
                onMouseEnter={() => setHoveredDock(type)}
                onClick={() => addToast(type)}
                className="relative inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-[0.97]"
              >
                {isHot && (
                  <motion.span
                    layoutId={`${dockId}-hover`}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#222228]"
                  />
                )}
                <span
                  className={cn("relative z-10 size-1.5 rounded-full", meta.dot)}
                />
                <span className="relative z-10">{meta.label}</span>
              </button>
            );
          }
        )}
      </div>
    </div>
  );
}
