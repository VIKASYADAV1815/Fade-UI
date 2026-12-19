"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Download,
  Folder,
  Link2,
  Mail,
  MoreHorizontal,
  Pencil,
  Pin,
  RotateCcw,
  Share2,
  Star,
  Trash2,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface ActionPopoverMenuProps {
  /** Keep menu expanded initially for instant inspection */
  defaultOpen?: boolean;
  onAction?: (actionId: string) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

type MenuView = "root" | "move" | "share";

const FOLDERS = [
  { id: "favorites", label: "Favorites", icon: Star },
  { id: "personal", label: "Personal", icon: Folder },
  { id: "shared", label: "Shared", icon: Share2 },
];

const SHARE_ITEMS = [
  { id: "copy-link", label: "Copy share link", shortcut: "⌘L", icon: Link2 },
  { id: "invite-email", label: "Send via email", icon: Mail },
  { id: "export-pdf", label: "Export as PDF", shortcut: "⌘E", icon: Download },
];

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function ActionPopoverMenu({
  defaultOpen = true,
  onAction,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: ActionPopoverMenuProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [view, setView] = useState<MenuView>("root");
  const [hoveredId, setHoveredId] = useState<string>("edit");
  const [pinned, setPinned] = useState(false);
  const [folder, setFolder] = useState("favorites");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (compact) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setView("root");
        setConfirmDelete(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    return () => window.removeEventListener("mousedown", onOutside);
  }, [compact]);

  const flashNote = (msg: string) => {
    setStatusNote(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatusNote(null), 1900);
  };

  const triggerAction = (id: string, note: string) => {
    if (compact) return;
    if (soundEnabled) playSound("copy");
    onAction?.(id);
    flashNote(note);
    setView("root");
    setConfirmDelete(false);
  };

  const handleConfirmDelete = () => {
    if (compact) return;
    if (fadeEnabled && !prefersReduced && menuPanelRef.current) {
      triggerPixelDispersion({
        element: menuPanelRef.current,
        label: "Item deleted",
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.84,
        maxParticles: 850,
      });
    }
    if (soundEnabled) playSound("morph");
    setDeleted(true);
    setOpen(false);
    setConfirmDelete(false);
    setView("root");
    onAction?.("delete");
    flashNote("Moved to trash");
  };

  const handleRestore = () => {
    setDeleted(false);
    setOpen(true);
    if (soundEnabled) playSound("tick");
    flashNote("Restored");
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative mx-auto flex w-full flex-col items-center font-sans select-none",
        compact ? "max-w-[260px]" : "min-h-[296px] max-w-[300px]",
        className
      )}
    >
      {/* Clean Minimal Shadcn Trigger Row */}
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (compact) return;
              if (deleted) {
                handleRestore();
                return;
              }
              setOpen((v) => !v);
              setView("root");
              setConfirmDelete(false);
              if (soundEnabled) playSound("tick");
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-white px-3 text-[12.5px] font-medium text-zinc-800 ring-1 ring-black/[0.08] transition-colors hover:bg-zinc-50 dark:bg-[#16161d] dark:text-zinc-200 dark:ring-0 dark:hover:bg-[#1d1d27]"
          >
            <MoreHorizontal className="size-4 text-zinc-500" />
            <span>{deleted ? "Restore item" : "Actions"}</span>
          </button>

          {deleted && !compact && (
            <button
              type="button"
              onClick={handleRestore}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[9px] bg-[#f4f4f6] px-2.5 text-[11.5px] font-medium text-zinc-700 hover:bg-zinc-200/70 dark:bg-[#20202b] dark:text-zinc-300"
            >
              <RotateCcw className="size-3" />
              <span>Undo</span>
            </button>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {statusNote && (
            <motion.span
              key={statusNote}
              initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
              transition={{ duration: 0.15 }}
              className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
            >
              {statusNote}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Shadcn Double-Bezel Morphing Dropdown */}
      <AnimatePresence initial={false}>
        {open && !deleted && (
          <motion.div
            key="action-menu-panel"
            ref={menuPanelRef}
            layout
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.97, filter: "blur(3px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.1 } }}
            transition={{ duration: 0.17, ease: SILK_EASE }}
            className="mt-2 w-full rounded-[15px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.06] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.12)] dark:bg-[#0e0e12] dark:ring-0 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]"
          >
            <div className="overflow-hidden rounded-[11px] bg-white p-1 dark:bg-[#16161d]">
              <AnimatePresence mode="wait" initial={false}>
                {view === "root" && (
                  <motion.div
                    key="view-root"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -8, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -8, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="space-y-[1px]"
                  >
                    {[
                      {
                        id: "edit",
                        label: "Rename",
                        shortcut: "R",
                        icon: Pencil,
                        onClick: () => triggerAction("edit", "Renaming…"),
                      },
                      {
                        id: "duplicate",
                        label: "Duplicate",
                        shortcut: "⌘D",
                        icon: Copy,
                        onClick: () => triggerAction("duplicate", "Duplicated"),
                      },
                      {
                        id: "pin",
                        label: pinned ? "Unpin from top" : "Pin to top",
                        shortcut: "P",
                        icon: Pin,
                        onClick: () => {
                          setPinned((p) => !p);
                          triggerAction("pin", pinned ? "Unpinned" : "Pinned");
                        },
                      },
                      {
                        id: "move",
                        label: "Move to",
                        submenu: true,
                        icon: Folder,
                        onClick: () => {
                          if (compact) return;
                          setView("move");
                          setHoveredId("favorites");
                          if (soundEnabled) playSound("tick");
                        },
                      },
                      {
                        id: "share",
                        label: "Share",
                        submenu: true,
                        icon: Share2,
                        onClick: () => {
                          if (compact) return;
                          setView("share");
                          setHoveredId("copy-link");
                          if (soundEnabled) playSound("tick");
                        },
                      },
                    ].map((row) => {
                      const Icon = row.icon;
                      const isHover = hoveredId === row.id;
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onMouseEnter={() => !compact && setHoveredId(row.id)}
                          onClick={row.onClick}
                          className={cn(
                            "relative flex h-[34px] w-full items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[12.5px]",
                            !compact && "cursor-pointer"
                          )}
                        >
                          {isHover && (
                            <motion.span
                              layoutId="popover-menu-hover"
                              transition={{
                                type: "spring",
                                stiffness: 520,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[7px] bg-zinc-100/95 dark:bg-[#22222d]"
                            />
                          )}
                          <Icon
                            className={cn(
                              "relative z-10 size-[14px] shrink-0 transition-colors",
                              isHover
                                ? "text-zinc-900 dark:text-zinc-100"
                                : "text-zinc-400 dark:text-zinc-500"
                            )}
                            strokeWidth={1.85}
                          />
                          <span className="relative z-10 flex-1 font-medium text-zinc-800 dark:text-zinc-200">
                            {row.label}
                          </span>
                          {row.shortcut && (
                            <span className="relative z-10 text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500">
                              {row.shortcut}
                            </span>
                          )}
                          {row.submenu && (
                            <ChevronRight className="relative z-10 size-3.5 text-zinc-400" />
                          )}
                        </button>
                      );
                    })}

                    <div className="my-1 h-px bg-black/[0.05] dark:bg-[#22222c]" />

                    {/* Inline Morphing Destructive Delete Row (Zero Modal!) */}
                    <AnimatePresence mode="wait" initial={false}>
                      {!confirmDelete ? (
                        <motion.button
                          key="del-trigger"
                          type="button"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.12 }}
                          onMouseEnter={() => !compact && setHoveredId("delete")}
                          onClick={() => {
                            if (compact) return;
                            setConfirmDelete(true);
                            if (soundEnabled) playSound("tick");
                          }}
                          className={cn(
                            "relative flex h-[34px] w-full items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[12.5px] text-rose-600 dark:text-rose-400",
                            !compact && "cursor-pointer"
                          )}
                        >
                          {hoveredId === "delete" && (
                            <motion.span
                              layoutId="popover-menu-hover"
                              transition={{
                                type: "spring",
                                stiffness: 520,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[7px] bg-rose-500/[0.08] dark:bg-rose-500/14"
                            />
                          )}
                          <Trash2
                            className="relative z-10 size-[14px]"
                            strokeWidth={1.9}
                          />
                          <span className="relative z-10 flex-1 font-medium">
                            Delete
                          </span>
                          <span className="relative z-10 text-[10.5px] opacity-65">
                            ⌘⌫
                          </span>
                        </motion.button>
                      ) : (
                        <motion.div
                          key="del-confirm"
                          initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -2 }}
                          transition={{ duration: 0.14 }}
                          className="flex h-[34px] items-center justify-between gap-1.5 rounded-[7px] bg-rose-500/[0.09] px-2.5 dark:bg-rose-500/15"
                        >
                          <span className="text-[11.5px] font-medium text-rose-600 dark:text-rose-300">
                            Delete item?
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDelete(false);
                                if (soundEnabled) playSound("tick");
                              }}
                              className="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-zinc-600 hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-[#2a2a38]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleConfirmDelete}
                              className="h-6 cursor-pointer rounded-[6px] bg-rose-600 px-2.5 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                            >
                              Delete
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {view === "move" && (
                  <motion.div
                    key="view-move"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: 10, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: 10, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="space-y-[1px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setView("root");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="mb-1 flex h-[30px] w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 text-[11.5px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#22222d] dark:hover:text-white"
                    >
                      <ArrowLeft className="size-3" />
                      <span>Move to folder</span>
                    </button>

                    {FOLDERS.map((f) => {
                      const Icon = f.icon;
                      const isCurrent = folder === f.id;
                      const isHover = hoveredId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onMouseEnter={() => setHoveredId(f.id)}
                          onClick={() => {
                            setFolder(f.id);
                            triggerAction(`move:${f.id}`, `Moved to ${f.label}`);
                          }}
                          className="relative flex h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[12.5px]"
                        >
                          {isHover && (
                            <motion.span
                              layoutId="popover-sub-hover"
                              transition={{
                                type: "spring",
                                stiffness: 520,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[7px] bg-zinc-100/95 dark:bg-[#22222d]"
                            />
                          )}
                          <Icon
                            className="relative z-10 size-[14px] text-zinc-400"
                            strokeWidth={1.85}
                          />
                          <span className="relative z-10 flex-1 font-medium text-zinc-800 dark:text-zinc-200">
                            {f.label}
                          </span>
                          {isCurrent && (
                            <Check
                              className="relative z-10 size-3.5 text-zinc-900 dark:text-white"
                              strokeWidth={2.3}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {view === "share" && (
                  <motion.div
                    key="view-share"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: 10, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: 10, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="space-y-[1px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setView("root");
                        if (soundEnabled) playSound("tick");
                      }}
                      className="mb-1 flex h-[30px] w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 text-[11.5px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#22222d] dark:hover:text-white"
                    >
                      <ArrowLeft className="size-3" />
                      <span>Share</span>
                    </button>

                    {SHARE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isHover = hoveredId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setHoveredId(item.id)}
                          onClick={() => triggerAction(item.id, item.label)}
                          className="relative flex h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[12.5px]"
                        >
                          {isHover && (
                            <motion.span
                              layoutId="popover-sub-hover"
                              transition={{
                                type: "spring",
                                stiffness: 520,
                                damping: 36,
                              }}
                              className="absolute inset-0 rounded-[7px] bg-zinc-100/95 dark:bg-[#22222d]"
                            />
                          )}
                          <Icon
                            className="relative z-10 size-[14px] text-zinc-400"
                            strokeWidth={1.85}
                          />
                          <span className="relative z-10 flex-1 font-medium text-zinc-800 dark:text-zinc-200">
                            {item.label}
                          </span>
                          {item.shortcut && (
                            <span className="relative z-10 text-[10.5px] text-zinc-400 dark:text-zinc-500">
                              {item.shortcut}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ActionPopoverMenu;
