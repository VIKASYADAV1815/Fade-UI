"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FolderPlus, Globe, Lock, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface FadeDialogProps {
  /** Start expanded so the dialog is immediately inspectable */
  defaultOpen?: boolean;
  onSave?: (payload: {
    name: string;
    color: string;
    visibility: "private" | "shared";
  }) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const SWATCHES = [
  { id: "slate", hex: "#18181b", label: "Graphite" },
  { id: "blue", hex: "#2563eb", label: "Cobalt" },
  { id: "emerald", hex: "#10b981", label: "Emerald" },
  { id: "amber", hex: "#f59e0b", label: "Amber" },
  { id: "rose", hex: "#f43f5e", label: "Coral" },
] as const;

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function FadeDialog({
  defaultOpen = true,
  onSave,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: FadeDialogProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [name, setName] = useState("Summer Lookbook");
  const [color, setColor] = useState<string>(SWATCHES[1].hex);
  const [visibility, setVisibility] = useState<"private" | "shared">("shared");
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const dismissWithFade = (label = "Dialog closed") => {
    if (compact) return;
    if (fadeEnabled && !prefersReduced && dialogRef.current) {
      triggerPixelDispersion({
        element: dialogRef.current,
        label,
        direction: "up",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 900,
      });
    }
    if (soundEnabled) playSound("morph");
    setOpen(false);
  };

  useEffect(() => {
    if (compact || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissWithFade();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (compact || !name.trim()) return;
    onSave?.({ name: name.trim(), color, visibility });
    if (soundEnabled) playSound("copy");
    setSavedToast(`Saved “${name.trim()}”`);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSavedToast(null), 2200);
    dismissWithFade(name.trim());
  };

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full flex-col items-center justify-center font-sans select-none",
        compact ? "min-h-[250px] max-w-[360px]" : "min-h-[330px] max-w-[420px]",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.div
            key="dialog-trigger-wrap"
            initial={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(3px)" }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                if (soundEnabled) playSound("tick");
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[11px] bg-zinc-900 px-4 text-[13px] font-medium text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.3)] transition-all hover:opacity-92 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900"
            >
              <FolderPlus className="size-4" strokeWidth={1.85} />
              <span>New collection</span>
            </button>

            <AnimatePresence>
              {savedToast && (
                <motion.span
                  initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-emerald-500/10 px-2.5 py-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                  <Check className="size-3" strokeWidth={2.5} />
                  <span>{savedToast}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="dialog-surface"
            ref={dialogRef}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.06 } }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="w-full rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] shadow-[0_22px_50px_-20px_rgba(0,0,0,0.16)] dark:bg-[#0e0e12] dark:ring-0 dark:shadow-[0_24px_56px_-18px_rgba(0,0,0,0.7)]"
          >
            <form
              onSubmit={handleSave}
              className="overflow-hidden rounded-[13px] bg-white ring-1 ring-black/[0.045] dark:bg-[#16161d] dark:ring-0"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white transition-colors duration-200"
                    style={{ backgroundColor: color }}
                  >
                    <FolderPlus className="size-4" strokeWidth={1.85} />
                  </span>
                  <div>
                    <h3 className="text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">
                      New Collection
                    </h3>
                    <p className="text-[11.5px] font-normal text-zinc-400 dark:text-zinc-500">
                      Organize saved references in one quiet space.
                    </p>
                  </div>
                </div>

                {!compact && (
                  <button
                    type="button"
                    aria-label="Close dialog"
                    onClick={() => dismissWithFade()}
                    className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-[#23232f] dark:hover:text-zinc-100"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Form Body */}
              <div className="space-y-3.5 px-4 pb-4">
                <div>
                  <label
                    htmlFor="fade-dialog-name"
                    className="mb-1.5 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
                  >
                    Name
                  </label>
                  <input
                    id="fade-dialog-name"
                    type="text"
                    value={name}
                    disabled={compact}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Editorial References"
                    className="h-9 w-full rounded-[9px] bg-[#f7f7f9] px-3 text-[13px] text-zinc-900 ring-1 ring-black/[0.06] transition-all placeholder:text-zinc-400 focus:bg-white focus:ring-black/[0.16] focus:outline-none dark:bg-[#1e1e27] dark:text-zinc-100 dark:ring-0 dark:focus:bg-[#23232f]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Cover tone
                    </div>
                    <div className="flex items-center gap-1.5">
                      {SWATCHES.map((s) => {
                        const active = color === s.hex;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            aria-label={s.label}
                            onClick={() => {
                              if (compact) return;
                              setColor(s.hex);
                              if (soundEnabled) playSound("tick");
                            }}
                            className={cn(
                              "relative grid size-6 cursor-pointer place-items-center rounded-full transition-transform active:scale-95",
                              active && "scale-105"
                            )}
                            style={{ backgroundColor: s.hex }}
                          >
                            {active && (
                              <Check
                                className="size-3 text-white"
                                strokeWidth={2.8}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Visibility
                    </div>
                    <div className="inline-flex rounded-[9px] bg-[#f4f4f6] p-[2px] dark:bg-[#101016]">
                      {(
                        [
                          { id: "private", label: "Private", icon: Lock },
                          { id: "shared", label: "Shared", icon: Globe },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = visibility === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (compact) return;
                              setVisibility(opt.id);
                              if (soundEnabled) playSound("tick");
                            }}
                            className={cn(
                              "relative inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                              active
                                ? "text-zinc-900 dark:text-white"
                                : "text-zinc-500 dark:text-zinc-400"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="fade-dialog-vis-pill"
                                transition={{
                                  type: "spring",
                                  stiffness: 460,
                                  damping: 34,
                                }}
                                className="absolute inset-0 rounded-[7px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#23232f]"
                              />
                            )}
                            <Icon className="relative z-10 size-3" />
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 border-t border-black/[0.05] bg-[#fafafb] px-4 py-2.5 dark:border-[#22222c] dark:bg-[#131319]">
                <button
                  type="button"
                  onClick={() => dismissWithFade()}
                  className="h-8 cursor-pointer rounded-[8px] px-3 text-[12px] font-medium text-zinc-500 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#22222c] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="h-8 cursor-pointer rounded-[8px] bg-zinc-900 px-3.5 text-[12px] font-medium text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Create collection
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FadeDialog;
