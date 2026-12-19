"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Film,
  FolderInput,
  Image as ImageIcon,
  Layers,
  Minus,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type AssetFileKind = "image" | "pdf" | "video" | "design";
export type TagTone = "blue" | "amber" | "emerald" | null;

export interface SelectableAssetItem {
  id: string;
  name: string;
  folder: string;
  size: string;
  kind: AssetFileKind;
  thumbnail?: string;
  tag?: { label: string; tone: Exclude<TagTone, null> } | null;
}

export interface FloatingActionBarProps {
  /** Initial list of selectable items */
  initialItems?: SelectableAssetItem[];
  /** Pre-selected item IDs on mount so the floating bar is visible right away */
  defaultSelectedIds?: string[];
  /** Callbacks for integrating into real app state */
  onMove?: (ids: string[], folder: string) => void;
  onTag?: (ids: string[], tagLabel: string | null) => void;
  onDelete?: (ids: string[]) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: SelectableAssetItem[] = [
  {
    id: "asset-1",
    name: "Aero_Runner_01.jpg",
    folder: "Campaign",
    size: "4.2 MB",
    kind: "image",
    thumbnail: "/images/navbar/footwear.jpg",
    tag: { label: "Approved", tone: "emerald" },
  },
  {
    id: "asset-2",
    name: "Obsidian_Pack_Studio.jpg",
    folder: "Campaign",
    size: "3.8 MB",
    kind: "image",
    thumbnail: "/images/navbar/bags.jpg",
    tag: { label: "Review", tone: "amber" },
  },
  {
    id: "asset-3",
    name: "Brand_Guidelines_v3.pdf",
    folder: "Studio",
    size: "12.4 MB",
    kind: "pdf",
    tag: { label: "Priority", tone: "blue" },
  },
  {
    id: "asset-4",
    name: "Titanium_Objects_Cut.mp4",
    folder: "Motion",
    size: "38.6 MB",
    kind: "video",
    tag: null,
  },
  {
    id: "asset-5",
    name: "System_Tokens_2026.fig",
    folder: "Studio",
    size: "6.1 MB",
    kind: "design",
    tag: null,
  },
];

const FOLDERS = ["Campaign", "Studio", "Shared", "Archive"] as const;

const TAG_OPTIONS: {
  label: string;
  tone: Exclude<TagTone, null>;
  dot: string;
}[] = [
  { label: "Priority", tone: "blue", dot: "bg-[#3b82f6]" },
  { label: "Review", tone: "amber", dot: "bg-amber-400" },
  { label: "Approved", tone: "emerald", dot: "bg-emerald-400" },
];

const TAG_PILL_STYLES: Record<Exclude<TagTone, null>, { wrap: string; dot: string }> = {
  blue: {
    wrap: "bg-blue-500/[0.09] text-blue-700 dark:bg-blue-400/14 dark:text-blue-300",
    dot: "bg-blue-500 dark:bg-blue-400",
  },
  amber: {
    wrap: "bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/14 dark:text-amber-300",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  emerald: {
    wrap: "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const BAR_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Smooth vertical rolling odometer digit with feathered top & bottom blend fade */
function RollingCount({ value }: { value: number }) {
  const str = String(Math.max(0, value));
  return (
    <span className="inline-flex items-center tabular-nums">
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`pos-${str.length - idx}`}
            className="relative inline-block h-[1.15em] w-[0.65em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 290, damping: 28 }}
              className="flex flex-col items-center leading-[1.15em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.15em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function FileGlyph({ kind }: { kind: AssetFileKind }) {
  if (kind === "pdf") {
    return <FileText className="size-3.5 text-rose-500" strokeWidth={1.9} />;
  }
  if (kind === "video") {
    return <Film className="size-3.5 text-amber-500" strokeWidth={1.9} />;
  }
  if (kind === "design") {
    return <Layers className="size-3.5 text-indigo-500" strokeWidth={1.9} />;
  }
  return <ImageIcon className="size-3.5 text-blue-500" strokeWidth={1.9} />;
}

type BarMode = "default" | "move" | "tag";

export function FloatingActionBar({
  initialItems = DEFAULT_ITEMS,
  defaultSelectedIds = ["asset-1", "asset-2"],
  onMove,
  onTag,
  onDelete,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: FloatingActionBarProps) {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<SelectableAssetItem[]>(initialItems);
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultSelectedIds);
  const [barMode, setBarMode] = useState<BarMode>("default");
  const [notice, setNotice] = useState<string | null>(null);

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const noticeTimerRef = useRef<number | null>(null);
  const lastClickedIdxRef = useRef<number | null>(null);

  const selectedSet = new Set(selectedIds);
  const selectedCount = selectedIds.length;
  const allSelected = items.length > 0 && selectedCount === items.length;

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Reset inline submenu when selection empties
  useEffect(() => {
    if (selectedCount === 0) setBarMode("default");
  }, [selectedCount]);

  // Escape backs out of inline submenu, then clears selection
  useEffect(() => {
    if (compact || selectedCount === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (barMode !== "default") {
          setBarMode("default");
          if (soundEnabled) playSound("tick");
        } else {
          setSelectedIds([]);
          if (soundEnabled) playSound("tick");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, selectedCount, barMode, soundEnabled]);

  const flashNotice = useCallback((text: string) => {
    setNotice(text);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 1800);
  }, []);

  const toggleItem = (id: string, idx: number, shiftKey: boolean) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");

    if (shiftKey && lastClickedIdxRef.current !== null) {
      const start = Math.min(lastClickedIdxRef.current, idx);
      const end = Math.max(lastClickedIdxRef.current, idx);
      const rangeIds = items.slice(start, end + 1).map((i) => i.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
    } else {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    }
    lastClickedIdxRef.current = idx;
  };

  const toggleSelectAll = () => {
    if (soundEnabled) playSound("tick");
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  const handleMoveTo = (folder: string) => {
    const ids = [...selectedIds];
    setItems((prev) =>
      prev.map((it) => (ids.includes(it.id) ? { ...it, folder } : it))
    );
    onMove?.(ids, folder);
    setBarMode("default");
    if (soundEnabled) playSound("copy");
    flashNotice(`Moved ${ids.length} to ${folder}`);
  };

  const handleApplyTag = (
    tag: { label: string; tone: Exclude<TagTone, null> } | null
  ) => {
    const ids = [...selectedIds];
    setItems((prev) =>
      prev.map((it) => (ids.includes(it.id) ? { ...it, tag } : it))
    );
    onTag?.(ids, tag?.label ?? null);
    setBarMode("default");
    if (soundEnabled) playSound("copy");
    flashNotice(tag ? `Tagged ${tag.label}` : "Cleared tags");
  };

  const handleDuplicate = () => {
    const chosen = items.filter((it) => selectedSet.has(it.id));
    if (chosen.length === 0) return;
    const stamp = Date.now();
    const clones: SelectableAssetItem[] = chosen.map((it, i) => ({
      ...it,
      id: `${it.id}-copy-${stamp}-${i}`,
      name: it.name.replace(/(\.[^.]+)$/, "_copy$1"),
    }));
    setItems((prev) => [...prev, ...clones].slice(0, 8));
    setSelectedIds(clones.map((c) => c.id));
    if (soundEnabled) playSound("copy");
    flashNotice(`Duplicated ${clones.length}`);
  };

  const handleDeleteSelected = () => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;

    if (fadeEnabled && !prefersReduced) {
      for (const id of ids) {
        const el = rowRefs.current.get(id);
        const item = items.find((i) => i.id === id);
        if (el && item) {
          triggerPixelDispersion({
            element: el,
            label: item.name,
            subtitle: item.folder,
            direction: "up-right",
            intensity: "normal",
            durationScale: 0.92,
            maxParticles: 900,
          });
        }
      }
    }

    if (soundEnabled) playSound("morph");
    setItems((prev) => prev.filter((it) => !ids.includes(it.id)));
    setSelectedIds([]);
    setBarMode("default");
    onDelete?.(ids);
    flashNotice(`Dissolved ${ids.length}`);
  };

  const handleRestore = () => {
    setItems(initialItems);
    setSelectedIds(initialItems.slice(0, 2).map((i) => i.id));
    setBarMode("default");
    if (soundEnabled) playSound("tick");
    flashNotice("Restored files");
  };

  const visibleList = compact ? items.slice(0, 3) : items;
  const someSelected = selectedCount > 0 && !allSelected;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full flex-col font-sans select-none",
        compact ? "max-w-[376px] pb-12" : "max-w-[468px] pb-14",
        className
      )}
    >
      {/* Double-Boxed Architectural SaaS Workspace Sheet */}
      <div className="rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0">
        <div className="overflow-hidden rounded-[13px] bg-white ring-1 ring-black/[0.045] dark:bg-[#16161d] dark:ring-0">
          {/* Integrated Sheet Header */}
          <div className="flex items-center justify-between border-b border-black/[0.05] px-3.5 py-2.5 dark:border-[#22222c]">
            <div className="flex items-center gap-2.5">
              {!compact && (
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  aria-label={allSelected ? "Clear selection" : "Select all"}
                  className={cn(
                    "grid size-[16px] shrink-0 cursor-pointer place-items-center rounded-[5px] transition-all duration-150",
                    allSelected || someSelected
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-zinc-100 ring-1 ring-black/[0.12] hover:bg-zinc-200/70 dark:bg-[#23232e] dark:ring-0 dark:hover:bg-[#2b2b38]"
                  )}
                >
                  {allSelected ? (
                    <Check className="size-2.5" strokeWidth={2.8} />
                  ) : someSelected ? (
                    <Minus className="size-2.5" strokeWidth={2.8} />
                  ) : null}
                </button>
              )}

              <div className="flex items-center gap-2">
                <h3 className="text-[12.5px] font-semibold tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">
                  Studio Assets
                </h3>
                <AnimatePresence mode="wait" initial={false}>
                  {notice ? (
                    <motion.span
                      key={notice}
                      initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                      transition={{ duration: 0.16 }}
                      className="rounded-[6px] bg-emerald-500/10 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400"
                    >
                      {notice}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="count"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-[5px] bg-zinc-100 px-1.5 py-[1px] text-[10.5px] font-medium tabular-nums text-zinc-500 dark:bg-[#22222c] dark:text-zinc-400"
                    >
                      {items.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {!compact && (
              <div className="flex items-center gap-2">
                {items.length < initialItems.length ? (
                  <button
                    type="button"
                    onClick={handleRestore}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-200/80 dark:bg-[#22222c] dark:text-zinc-300 dark:hover:bg-[#2b2b38]"
                  >
                    <RotateCcw className="size-3" />
                    <span>Restore</span>
                  </button>
                ) : (
                  <span className="text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500">
                    Shift + click range
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Hairline-Divided Table Rows */}
          <div className="divide-y divide-black/[0.045] dark:divide-[#20202a]">
            <AnimatePresence initial={false}>
              {visibleList.map((item, idx) => {
                const isSelected = selectedSet.has(item.id);
                return (
                  <motion.div
                    key={item.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(item.id, el);
                      else rowRefs.current.delete(item.id);
                    }}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      overflow: "hidden",
                      transition: {
                        opacity: { duration: 0.04 },
                        height: {
                          duration: 0.26,
                          delay: 0.16,
                          ease: SILK_EASE,
                        },
                      },
                    }}
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    onClick={(e) => toggleItem(item.id, idx, e.shiftKey)}
                    className={cn(
                      "group relative flex items-center gap-3 px-3.5 py-2.5 transition-colors",
                      !compact && "cursor-pointer",
                      isSelected
                        ? "bg-[#f4f6fa] dark:bg-[#1c1f2b]"
                        : "bg-transparent hover:bg-zinc-50/90 dark:hover:bg-[#1b1b24]"
                    )}
                  >
                    {/* Crisp Left Active Rail */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-y-1.5 left-0 w-[2.5px] rounded-r-full transition-opacity duration-150",
                        isSelected
                          ? "bg-zinc-900 opacity-100 dark:bg-zinc-100"
                          : "opacity-0"
                      )}
                    />

                    {/* Geometric Square Checkbox */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-[16px] shrink-0 place-items-center rounded-[5px] transition-all duration-150",
                        isSelected
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "bg-zinc-100/90 text-transparent ring-1 ring-black/[0.11] group-hover:ring-black/[0.2] dark:bg-[#23232e] dark:ring-0"
                      )}
                    >
                      <Check className="size-2.5" strokeWidth={2.8} />
                    </span>

                    {/* Compact Square Thumbnail or Recessed Icon */}
                    <div className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-zinc-100 dark:bg-[#22222c]">
                      {item.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbnail}
                          alt=""
                          draggable={false}
                          className="size-full object-cover"
                        />
                      ) : (
                        <FileGlyph kind={item.kind} />
                      )}
                    </div>

                    {/* File Name & Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium tracking-[-0.013em] text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
                        <span>{item.folder}</span>
                        <span className="opacity-45">·</span>
                        <span className="tabular-nums">{item.size}</span>
                      </div>
                    </div>

                    {/* Geometric Status Badge */}
                    {item.tag && (
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-[3px] text-[10.5px] font-medium",
                          TAG_PILL_STYLES[item.tag.tone].wrap
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            TAG_PILL_STYLES[item.tag.tone].dot
                          )}
                        />
                        <span>{item.tag.label}</span>
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {items.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-10 text-center"
              >
                <p className="text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300">
                  All assets dissolved
                </p>
                <button
                  type="button"
                  onClick={handleRestore}
                  className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-zinc-900 px-3 text-[11.5px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  <RotateCcw className="size-3" />
                  <span>Restore 5 assets</span>
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* === FLOATING ARCHITECTURAL MORPHING ACTION DOCK (NON-CAPSULE) === */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center">
        <AnimatePresence>
          {selectedCount > 0 && (
            <motion.div
              key="floating-action-dock"
              layout
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.96, filter: "blur(3px)" }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.96, filter: "blur(3px)" }
              }
              transition={BAR_SPRING}
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.08), 0 14px 32px -10px rgba(10,10,16,0.34), 0 2px 6px rgba(0,0,0,0.12)",
              }}
              className="pointer-events-auto inline-flex max-w-full items-center overflow-hidden rounded-[13px] bg-[#16161b] p-[4px] text-white dark:bg-[#22222c]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {barMode === "default" && (
                  <motion.div
                    key="bar-default"
                    initial={{ opacity: 0, x: -6, filter: "blur(2px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: -6, filter: "blur(2px)" }}
                    transition={{ duration: 0.15, ease: SILK_EASE }}
                    className="flex items-center gap-0.5"
                  >
                    {/* Rolling Fade Count Badge */}
                    <div className="flex items-center gap-1.5 pl-1.5 pr-2 text-[11.5px] font-medium text-white/85">
                      <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[7px] bg-white/[0.12] px-1.5 text-[11px] font-semibold text-white">
                        <RollingCount value={selectedCount} />
                      </span>
                      <span className="hidden text-white/60 sm:inline">
                        selected
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mx-0.5 h-4 w-px bg-white/[0.1]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setBarMode("move");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11.5px] font-medium text-white/86 transition-all hover:bg-white/[0.1] hover:text-white active:scale-[0.97]"
                    >
                      <FolderInput className="size-3.5" strokeWidth={1.8} />
                      <span>Move</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBarMode("tag");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11.5px] font-medium text-white/86 transition-all hover:bg-white/[0.1] hover:text-white active:scale-[0.97]"
                    >
                      <Tag className="size-3.5" strokeWidth={1.8} />
                      <span>Tag</span>
                    </button>

                    {!compact && (
                      <button
                        type="button"
                        onClick={handleDuplicate}
                        className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11.5px] font-medium text-white/86 transition-all hover:bg-white/[0.1] hover:text-white active:scale-[0.97]"
                      >
                        <Copy className="size-3.5" strokeWidth={1.8} />
                        <span className="hidden sm:inline">Copy</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      aria-label="Delete selected"
                      className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11.5px] font-medium text-rose-400 transition-all hover:bg-rose-500/18 hover:text-rose-300 active:scale-[0.97]"
                    >
                      <Trash2 className="size-3.5" strokeWidth={1.85} />
                      <span className="hidden sm:inline">Delete</span>
                    </button>

                    <span
                      aria-hidden="true"
                      className="mx-0.5 h-4 w-px bg-white/[0.1]"
                    />

                    <button
                      type="button"
                      aria-label="Clear selection"
                      onClick={() => {
                        setSelectedIds([]);
                        if (soundEnabled) playSound("tick");
                      }}
                      className="grid size-[30px] cursor-pointer place-items-center rounded-[9px] text-white/55 transition-all hover:bg-white/[0.1] hover:text-white active:scale-[0.96]"
                    >
                      <X className="size-3.5" strokeWidth={2} />
                    </button>
                  </motion.div>
                )}

                {barMode === "move" && (
                  <motion.div
                    key="bar-move"
                    initial={{ opacity: 0, x: 8, filter: "blur(2px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: 8, filter: "blur(2px)" }}
                    transition={{ duration: 0.15, ease: SILK_EASE }}
                    className="flex items-center gap-0.5"
                  >
                    <button
                      type="button"
                      aria-label="Back"
                      onClick={() => {
                        setBarMode("default");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="grid size-[30px] cursor-pointer place-items-center rounded-[9px] text-white/70 transition-colors hover:bg-white/[0.1] hover:text-white"
                    >
                      <ArrowLeft className="size-3.5" strokeWidth={2} />
                    </button>
                    <span className="pr-1.5 text-[11px] font-medium text-white/45">
                      Move to
                    </span>
                    {FOLDERS.map((folder) => (
                      <button
                        key={folder}
                        type="button"
                        onClick={() => handleMoveTo(folder)}
                        className="h-[30px] cursor-pointer rounded-[9px] px-2.5 text-[11.5px] font-medium text-white/88 transition-all hover:bg-white/[0.12] hover:text-white active:scale-[0.97]"
                      >
                        {folder}
                      </button>
                    ))}
                  </motion.div>
                )}

                {barMode === "tag" && (
                  <motion.div
                    key="bar-tag"
                    initial={{ opacity: 0, x: 8, filter: "blur(2px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: 8, filter: "blur(2px)" }}
                    transition={{ duration: 0.15, ease: SILK_EASE }}
                    className="flex items-center gap-0.5"
                  >
                    <button
                      type="button"
                      aria-label="Back"
                      onClick={() => {
                        setBarMode("default");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="grid size-[30px] cursor-pointer place-items-center rounded-[9px] text-white/70 transition-colors hover:bg-white/[0.1] hover:text-white"
                    >
                      <ArrowLeft className="size-3.5" strokeWidth={2} />
                    </button>
                    {TAG_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          handleApplyTag({ label: opt.label, tone: opt.tone })
                        }
                        className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11.5px] font-medium text-white/90 transition-all hover:bg-white/[0.12] hover:text-white active:scale-[0.97]"
                      >
                        <span className={cn("size-2 rounded-full", opt.dot)} />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleApplyTag(null)}
                      className="h-[30px] cursor-pointer rounded-[9px] px-2 text-[11px] font-medium text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white"
                    >
                      Clear
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default FloatingActionBar;
