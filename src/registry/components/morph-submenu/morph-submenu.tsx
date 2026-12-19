"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileImage,
  Link2,
  MoreHorizontal,
  Palette,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type SubmenuView = "root" | "export" | "appearance" | "rename";

export interface MorphSubmenuProps {
  defaultOpen?: boolean;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const EXPORT_FORMATS = [
  { id: "png", label: "PNG Image", meta: "2x · Lossless" },
  { id: "svg", label: "SVG Vector", meta: "Scalable" },
  { id: "pdf", label: "PDF Print", meta: "CMYK Ready" },
  { id: "webp", label: "WebP Asset", meta: "Optimized" },
];

const APPEARANCE_MODES = [
  { id: "system", label: "System", meta: "Auto" },
  { id: "light", label: "Light", meta: "Studio" },
  { id: "dark", label: "Dark", meta: "Matte" },
];

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const MORPH_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 34,
};

export function MorphSubmenu({
  defaultOpen = true,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: MorphSubmenuProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [view, setView] = useState<SubmenuView>("root");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const [fileName, setFileName] = useState("Autumn_Lookbook_v4.fig");
  const [draftName, setDraftName] = useState("Autumn_Lookbook_v4.fig");
  const [exportChoice, setExportChoice] = useState("png");
  const [appearance, setAppearance] = useState("system");
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (compact || !open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setView("root");
        if (soundEnabled) playSound("tick");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (view !== "root") {
          setDirection(-1);
          setView("root");
        } else {
          setOpen(false);
        }
        if (soundEnabled) playSound("tick");
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [compact, open, soundEnabled, view]);

  const flashToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(null), 1500);
  };

  const navigateTo = (next: SubmenuView, dir: 1 | -1) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setHoveredKey(null);
    setDirection(dir);
    if (next === "rename") setDraftName(fileName);
    setView(next);
  };

  const handleDelete = () => {
    if (compact) return;
    const el = cardRef.current;
    if (fadeEnabled && !prefersReduced && el) {
      triggerPixelDispersion({
        element: el,
        label: fileName,
        subtitle: "Removed",
        direction: "up",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 520,
      });
    }
    if (soundEnabled) playSound("morph");
    setOpen(false);
    setView("root");
    setDeleted(true);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex w-full flex-col items-center justify-start font-sans select-none",
        compact ? "min-h-[252px]" : "min-h-[320px] pt-2",
        className
      )}
    >
      <div className="relative w-full max-w-[330px]">
        {/* Top Minimal Apple Frosted Document Bar */}
        <AnimatePresence mode="wait">
          {!deleted ? (
            <motion.div
              key="doc-card"
              ref={cardRef}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.05 } }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="flex items-center justify-between gap-2.5 rounded-[16px] bg-[rgba(224,227,234,0.78)] p-2.5 backdrop-blur-[72px] backdrop-saturate-[1.65] dark:bg-[#17171f]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-white/86 text-zinc-700 dark:bg-[#22222e] dark:text-zinc-200">
                  <FileImage className="size-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold tracking-[-0.014em] text-zinc-950 dark:text-white">
                    {fileName}
                  </div>
                  <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">
                    {statusToast ? (
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {statusToast}
                      </span>
                    ) : (
                      <span>Studio asset · 14.2 MB</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="File options"
                aria-expanded={open}
                onClick={() => {
                  if (compact) return;
                  setOpen((v) => !v);
                  setView("root");
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] transition-colors",
                  open
                    ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                    : "bg-white/80 text-zinc-600 hover:bg-white hover:text-zinc-950 dark:bg-[#22222e] dark:text-zinc-300 dark:hover:bg-[#2b2b3b]"
                )}
              >
                <MoreHorizontal className="size-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="doc-restored"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-[16px] bg-[rgba(224,227,234,0.72)] py-7 text-center backdrop-blur-[64px] dark:bg-[#17171f]"
            >
              <p className="text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300">
                File dissolved
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeleted(false);
                  setOpen(true);
                  if (soundEnabled) playSound("tick");
                }}
                className="mt-2.5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[#16161c] px-3 text-[11.5px] font-medium text-white dark:bg-zinc-100 dark:text-[#111114]"
              >
                <RotateCcw className="size-3" />
                <span>Restore file</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Smooth In-Place Morphing Borderless Apple Glass Sub-Menu */}
        <AnimatePresence>
          {open && !deleted && (
            <motion.div
              key="morph-submenu-card"
              layout
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -5, scale: 0.97 }
              }
              transition={{
                layout: MORPH_SPRING,
                opacity: { duration: 0.16, ease: SILK_EASE },
                y: { duration: 0.2, ease: SILK_EASE },
                scale: { duration: 0.2, ease: SILK_EASE },
              }}
              onMouseLeave={() => setHoveredKey(null)}
              className="absolute right-0 top-[calc(100%+8px)] z-20 w-[238px] overflow-hidden rounded-[16px] bg-[rgba(224,227,234,0.86)] p-1.5 backdrop-blur-[72px] backdrop-saturate-[1.65] dark:bg-[#181822]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {/* VIEW 1: ROOT MENU */}
                {view === "root" && (
                  <motion.div
                    key="view-root"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction * 14, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -direction * 14, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.17, ease: SILK_EASE }}
                    className="space-y-0.5"
                  >
                    {[
                      {
                        key: "rename",
                        label: "Rename file",
                        icon: Pencil,
                        chevron: true,
                        action: () => navigateTo("rename", 1),
                      },
                      {
                        key: "export",
                        label: "Export as",
                        meta: exportChoice.toUpperCase(),
                        icon: Download,
                        chevron: true,
                        action: () => navigateTo("export", 1),
                      },
                      {
                        key: "appearance",
                        label: "Appearance",
                        meta:
                          APPEARANCE_MODES.find((a) => a.id === appearance)
                            ?.label ?? "System",
                        icon: Palette,
                        chevron: true,
                        action: () => navigateTo("appearance", 1),
                      },
                      {
                        key: "copy",
                        label: "Copy link",
                        icon: Link2,
                        chevron: false,
                        action: () => {
                          if (compact) return;
                          if (soundEnabled) playSound("copy");
                          flashToast("Link copied");
                          setOpen(false);
                        },
                      },
                    ].map((row) => {
                      const Icon = row.icon;
                      return (
                        <button
                          key={row.key}
                          type="button"
                          onMouseEnter={() => setHoveredKey(row.key)}
                          onClick={row.action}
                          className="relative flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[12.5px] font-medium text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
                        >
                          {hoveredKey === row.key && (
                            <motion.span
                              layoutId="morph-sub-hover"
                              transition={{
                                type: "spring",
                                stiffness: 460,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[10px] bg-white/85 dark:bg-[#252534]"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2.5">
                            <Icon
                              className="size-3.5 text-zinc-500 dark:text-zinc-400"
                              strokeWidth={1.85}
                            />
                            <span>{row.label}</span>
                          </span>
                          <span className="relative z-10 flex items-center gap-1 text-[10.5px] text-zinc-400 dark:text-zinc-500">
                            {row.meta && <span>{row.meta}</span>}
                            {row.chevron && (
                              <ChevronRight className="size-3.5" />
                            )}
                          </span>
                        </button>
                      );
                    })}

                    <div className="my-1 h-px bg-black/[0.06] dark:bg-[#252534]" />

                    <button
                      type="button"
                      onMouseEnter={() => setHoveredKey("delete")}
                      onClick={handleDelete}
                      className="relative flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[12.5px] font-medium text-rose-600 transition-colors dark:text-rose-400"
                    >
                      {hoveredKey === "delete" && (
                        <motion.span
                          layoutId="morph-sub-hover"
                          transition={{
                            type: "spring",
                            stiffness: 460,
                            damping: 36,
                          }}
                          className="absolute inset-0 rounded-[10px] bg-rose-500/[0.11]"
                        />
                      )}
                      <Trash2 className="relative z-10 size-3.5" strokeWidth={1.85} />
                      <span className="relative z-10">Delete file</span>
                    </button>
                  </motion.div>
                )}

                {/* VIEW 2: EXPORT SUB-PANEL */}
                {view === "export" && (
                  <motion.div
                    key="view-export"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction * 14, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -direction * 14, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.17, ease: SILK_EASE }}
                    className="space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo("root", -1)}
                      className="mb-1 flex w-full cursor-pointer items-center gap-1.5 rounded-[9px] px-2 py-1.5 text-[11.5px] font-semibold text-zinc-600 transition-colors hover:bg-white/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-[#252534] dark:hover:text-white"
                    >
                      <ChevronLeft className="size-3.5" />
                      <span>Export as</span>
                    </button>

                    {EXPORT_FORMATS.map((fmt) => {
                      const active = exportChoice === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onMouseEnter={() => setHoveredKey(fmt.id)}
                          onClick={() => {
                            setExportChoice(fmt.id);
                            if (soundEnabled) playSound("copy");
                            flashToast(`Exported ${fmt.label}`);
                            setOpen(false);
                            setView("root");
                          }}
                          className="relative flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left"
                        >
                          {hoveredKey === fmt.id && (
                            <motion.span
                              layoutId="morph-sub-hover"
                              transition={{
                                type: "spring",
                                stiffness: 460,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[10px] bg-white/85 dark:bg-[#252534]"
                            />
                          )}
                          <span className="relative z-10">
                            <span className="block text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100">
                              {fmt.label}
                            </span>
                            <span className="block text-[10px] text-zinc-500 dark:text-zinc-400">
                              {fmt.meta}
                            </span>
                          </span>
                          {active && (
                            <Check
                              className="relative z-10 size-3.5 text-zinc-900 dark:text-white"
                              strokeWidth={2.4}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {/* VIEW 3: APPEARANCE SUB-PANEL */}
                {view === "appearance" && (
                  <motion.div
                    key="view-appearance"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction * 14, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -direction * 14, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.17, ease: SILK_EASE }}
                    className="space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo("root", -1)}
                      className="mb-1 flex w-full cursor-pointer items-center gap-1.5 rounded-[9px] px-2 py-1.5 text-[11.5px] font-semibold text-zinc-600 transition-colors hover:bg-white/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-[#252534] dark:hover:text-white"
                    >
                      <ChevronLeft className="size-3.5" />
                      <span>Appearance</span>
                    </button>

                    {APPEARANCE_MODES.map((m) => {
                      const active = appearance === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onMouseEnter={() => setHoveredKey(m.id)}
                          onClick={() => {
                            setAppearance(m.id);
                            if (soundEnabled) playSound("tick");
                            flashToast(`Theme · ${m.label}`);
                            navigateTo("root", -1);
                          }}
                          className="relative flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left"
                        >
                          {hoveredKey === m.id && (
                            <motion.span
                              layoutId="morph-sub-hover"
                              transition={{
                                type: "spring",
                                stiffness: 460,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[10px] bg-white/85 dark:bg-[#252534]"
                            />
                          )}
                          <span className="relative z-10 text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100">
                            {m.label}
                          </span>
                          <span className="relative z-10 flex items-center gap-2">
                            <span className="text-[10.5px] text-zinc-400 dark:text-zinc-500">
                              {m.meta}
                            </span>
                            {active && (
                              <Check
                                className="size-3.5 text-zinc-900 dark:text-white"
                                strokeWidth={2.4}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {/* VIEW 4: INLINE RENAME SUB-PANEL */}
                {view === "rename" && (
                  <motion.div
                    key="view-rename"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction * 14, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -direction * 14, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.17, ease: SILK_EASE }}
                    className="p-1"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo("root", -1)}
                      className="mb-2 flex w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-1.5 py-1 text-[11.5px] font-semibold text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                    >
                      <ChevronLeft className="size-3.5" />
                      <span>Rename file</span>
                    </button>

                    <input
                      type="text"
                      value={draftName}
                      autoFocus
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && draftName.trim()) {
                          setFileName(draftName.trim());
                          if (soundEnabled) playSound("copy");
                          flashToast("Renamed");
                          setOpen(false);
                          setView("root");
                        }
                      }}
                      className="h-8.5 w-full rounded-[9px] bg-white/90 px-2.5 text-[12px] font-medium text-zinc-950 focus:outline-none dark:bg-[#232330] dark:text-white"
                    />

                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigateTo("root", -1)}
                        className="h-7 cursor-pointer rounded-[7px] px-2.5 text-[11px] font-medium text-zinc-600 hover:bg-white/60 dark:text-zinc-300 dark:hover:bg-[#252534]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!draftName.trim()) return;
                          setFileName(draftName.trim());
                          if (soundEnabled) playSound("copy");
                          flashToast("Renamed");
                          setOpen(false);
                          setView("root");
                        }}
                        className="h-7 cursor-pointer rounded-[7px] bg-[#16161c] px-2.5 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-[#111114]"
                      >
                        Save
                      </button>
                    </div>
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

export default MorphSubmenu;
