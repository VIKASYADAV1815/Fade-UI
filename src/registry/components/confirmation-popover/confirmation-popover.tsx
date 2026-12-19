"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Archive, Folder, RotateCcw, Trash2, Undo2 } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CollectionItem {
  id: string;
  title: string;
  meta: string;
  tag: "Shared" | "Private" | "Editing" | "Pinned";
}

export interface ConfirmationPopoverProps {
  initialItems?: CollectionItem[];
  /** Optional item ID whose confirm popover starts open for immediate inspection */
  defaultOpenId?: string | null;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_COLLECTIONS: CollectionItem[] = [
  {
    id: "col-1",
    title: "Autumn Lookbook",
    meta: "14 photos · Updated 2h ago",
    tag: "Shared",
  },
  {
    id: "col-2",
    title: "Desk Setup Notes",
    meta: "8 items · Updated yesterday",
    tag: "Private",
  },
  {
    id: "col-3",
    title: "Kyoto Trip Draft",
    meta: "22 places · Updated 3d ago",
    tag: "Editing",
  },
  {
    id: "col-4",
    title: "Type Specimens",
    meta: "31 files · Updated last week",
    tag: "Pinned",
  },
];

const TAG_STYLE: Record<CollectionItem["tag"], string> = {
  Shared:
    "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/[0.15] dark:text-emerald-300",
  Private:
    "bg-zinc-500/[0.1] text-zinc-600 dark:bg-zinc-400/[0.14] dark:text-zinc-300",
  Editing:
    "bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/[0.15] dark:text-sky-300",
  Pinned:
    "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.15] dark:text-amber-300",
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type ConfirmAction = {
  id: string;
  intent: "delete" | "archive";
};

type LastRemoved = {
  item: CollectionItem;
  index: number;
  intent: "delete" | "archive";
};

export function ConfirmationPopover({
  initialItems = DEFAULT_COLLECTIONS,
  defaultOpenId = "col-2",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: ConfirmationPopoverProps) {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<CollectionItem[]>(initialItems);
  const [confirming, setConfirming] = useState<ConfirmAction | null>(
    defaultOpenId ? { id: defaultOpenId, intent: "delete" } : null
  );
  const [lastRemoved, setLastRemoved] = useState<LastRemoved | null>(null);

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (compact || !confirming) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setConfirming(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirming(null);
        if (soundEnabled) playSound("tick");
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [compact, confirming, soundEnabled]);

  const openConfirm = (id: string, intent: "delete" | "archive") => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setConfirming((prev) =>
      prev && prev.id === id && prev.intent === intent ? null : { id, intent }
    );
  };

  const executeConfirm = (id: string, intent: "delete" | "archive") => {
    if (compact) return;
    const idx = items.findIndex((i) => i.id === id);
    const item = items[idx];
    if (!item) return;

    const el = rowRefs.current.get(id);
    setConfirming(null);

    if (fadeEnabled && !prefersReduced && el) {
      triggerPixelDispersion({
        element: el,
        label: item.title,
        subtitle: item.meta,
        direction: intent === "delete" ? "right" : "up",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 520,
      });
    }

    if (soundEnabled) playSound("morph");
    setLastRemoved({ item, index: idx, intent });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUndo = () => {
    if (!lastRemoved) return;
    if (soundEnabled) playSound("tick");
    setItems((prev) => {
      if (prev.some((i) => i.id === lastRemoved.item.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(lastRemoved.index, next.length), 0, lastRemoved.item);
      return next;
    });
    setLastRemoved(null);
  };

  const handleRestoreAll = () => {
    if (soundEnabled) playSound("tick");
    setItems(initialItems);
    setLastRemoved(null);
    setConfirming(null);
  };

  const visibleItems = compact ? items.slice(0, 3) : items;

  return (
    <div
      className={cn(
        "w-full font-sans select-none",
        compact ? "max-w-[350px]" : "max-w-[490px]",
        className
      )}
    >
      {/* Double-Boxed Architectural SaaS Outer Bezel */}
      <div className="rounded-[15px] bg-[#f1f2f5] p-[5px] ring-1 ring-black/[0.065] dark:bg-[#0e0e13] dark:ring-0">
        <div className="rounded-[11px] bg-white ring-1 ring-black/[0.05] dark:bg-[#17171f] dark:ring-0">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-black/[0.055] px-4 py-3 dark:border-[#242430]">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">
                Collections
              </span>
              <span className="rounded-[5px] bg-[#f2f3f6] px-1.5 py-[1px] text-[10.5px] font-medium tabular-nums text-zinc-600 dark:bg-[#232331] dark:text-zinc-300">
                {items.length}
              </span>
            </div>
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
              Anchored confirm
            </span>
          </div>

          {/* Collection Rows */}
          <div className="divide-y divide-black/[0.045] p-1.5 dark:divide-[#23232f]">
            <AnimatePresence initial={false}>
              {visibleItems.map((item) => {
                const isConfirming = confirming?.id === item.id;
                const intent = confirming?.intent ?? "delete";

                return (
                  <motion.div
                    key={item.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(item.id, el);
                      else rowRefs.current.delete(item.id);
                    }}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      paddingTop: 0,
                      paddingBottom: 0,
                      overflow: "hidden",
                      transition: {
                        opacity: { duration: 0.04 },
                        height: { duration: 0.22, delay: 0.1, ease: SILK_EASE },
                      },
                    }}
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className={cn(
                      "relative flex items-center justify-between gap-3 rounded-[8px] px-2.5 py-2.5 transition-colors",
                      isConfirming
                        ? "bg-[#f6f6f9] dark:bg-[#1e1e29]"
                        : "hover:bg-[#f8f8fa] dark:hover:bg-[#1c1c26]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-[#f2f3f6] text-zinc-500 dark:bg-[#232330] dark:text-zinc-400">
                        <Folder className="size-3.5" strokeWidth={1.8} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100">
                            {item.title}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium",
                              TAG_STYLE[item.tag]
                            )}
                          >
                            {item.tag}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                          {item.meta}
                        </div>
                      </div>
                    </div>

                    {/* Row Actions + Anchored Popover */}
                    <div className="relative flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Archive ${item.title}`}
                        onClick={() => openConfirm(item.id, "archive")}
                        className={cn(
                          "grid size-7 cursor-pointer place-items-center rounded-[6px] transition-colors",
                          isConfirming && intent === "archive"
                            ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                            : "text-zinc-400 hover:bg-[#eceef2] hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-[#272736] dark:hover:text-zinc-200"
                        )}
                      >
                        <Archive className="size-3.5" strokeWidth={1.75} />
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => openConfirm(item.id, "delete")}
                        className={cn(
                          "grid size-7 cursor-pointer place-items-center rounded-[6px] transition-colors",
                          isConfirming && intent === "delete"
                            ? "bg-rose-600 text-white"
                            : "text-zinc-400 hover:bg-rose-500/10 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400"
                        )}
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.75} />
                      </button>

                      {/* Anchored Inline Confirm Popover */}
                      <AnimatePresence>
                        {isConfirming && (
                          <motion.div
                            ref={popoverRef}
                            key={`confirm-${item.id}-${intent}`}
                            initial={
                              prefersReduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 5, scale: 0.96 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={
                              prefersReduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 4, scale: 0.97 }
                            }
                            transition={{ duration: 0.16, ease: SILK_EASE }}
                            style={{ willChange: "transform, opacity" }}
                            className="absolute bottom-[calc(100%+10px)] right-0 z-30 w-[236px] rounded-[11px] bg-white p-3 shadow-[0_14px_34px_-10px_rgba(12,12,20,0.22),0_0_0_1px_rgba(0,0,0,0.075)] dark:bg-[#1c1c26] dark:shadow-[0_16px_42px_-10px_rgba(0,0,0,0.82)]"
                          >
                            <div>
                              <div className="text-[12px] font-semibold tracking-[-0.012em] text-zinc-900 dark:text-zinc-100">
                                {intent === "delete"
                                  ? `Delete "${item.title}"?`
                                  : `Archive "${item.title}"?`}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-[1.45] text-zinc-500 dark:text-zinc-400">
                                {intent === "delete"
                                  ? "Removes this collection from your workspace. Undo remains available."
                                  : "Moves this collection out of active view without losing files."}
                              </p>

                              <div className="mt-2.5 flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (compact) return;
                                    setConfirming(null);
                                    if (soundEnabled) playSound("tick");
                                  }}
                                  className="h-7 cursor-pointer rounded-[6px] bg-[#f2f3f6] px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-[#e7e8ed] hover:text-zinc-950 dark:bg-[#252534] dark:text-zinc-300 dark:hover:bg-[#303044]"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    executeConfirm(item.id, intent)
                                  }
                                  className={cn(
                                    "h-7 cursor-pointer rounded-[6px] px-2.5 text-[11px] font-medium text-white transition-all active:scale-[0.97]",
                                    intent === "delete"
                                      ? "bg-rose-600 hover:bg-rose-700"
                                      : "bg-[#16161c] hover:bg-[#252530] dark:bg-zinc-100 dark:text-[#111114] dark:hover:bg-white"
                                  )}
                                >
                                  {intent === "delete" ? "Delete" : "Archive"}
                                </button>
                              </div>
                            </div>

                            {/* Precision Seamless SVG Pointer Arrow */}
                            <svg
                              width="16"
                              height="8"
                              viewBox="0 0 16 8"
                              aria-hidden="true"
                              className={cn(
                                "pointer-events-none absolute -bottom-[7px]",
                                intent === "delete" ? "right-[6px]" : "right-[38px]"
                              )}
                            >
                              <path
                                d="M1 0L7.1 6.2C7.6 6.7 8.4 6.7 8.9 6.2L15 0H1Z"
                                className="fill-white dark:fill-[#1c1c26]"
                              />
                              <path
                                d="M1 0L7.1 6.2C7.6 6.7 8.4 6.7 8.9 6.2L15 0"
                                fill="none"
                                strokeWidth="1"
                                className="stroke-black/[0.08] dark:stroke-transparent"
                              />
                            </svg>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {items.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300">
                  All collections cleared
                </p>
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="mt-2.5 inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#16161c] px-3 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-[#111114]"
                >
                  <RotateCcw className="size-3" />
                  <span>Restore collections</span>
                </button>
              </div>
            )}
          </div>

          {/* Inline Undo Tray */}
          <AnimatePresence>
            {lastRemoved && !compact && (
              <motion.div
                key="undo-tray"
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0 }
                }
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="overflow-hidden border-t border-black/[0.055] bg-[#fafafb] dark:border-[#242430] dark:bg-[#13131b]"
              >
                <div className="flex items-center justify-between px-4 py-2.5">
                  <span className="truncate text-[11.5px] text-zinc-600 dark:text-zinc-300">
                    {lastRemoved.intent === "delete" ? "Deleted" : "Archived"}{" "}
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {lastRemoved.item.title}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="inline-flex h-6.5 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-[#16161c] px-2.5 text-[11px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-[#111114]"
                  >
                    <Undo2 className="size-3" />
                    <span>Undo</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationPopover;
