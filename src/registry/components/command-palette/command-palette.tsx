"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileText,
  FolderKanban,
  KeyRound,
  Layers,
  Moon,
  Palette,
  RotateCcw,
  Search,
  Sun,
  Terminal,
  Users,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type CommandPageId = "root" | "theme" | "workspace";

export interface CommandPaletteProps {
  onSelectCommand?: (commandId: string, label: string) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

interface CommandEntry {
  id: string;
  label: string;
  group: "Recent" | "Commands" | "Settings" | "Options";
  shortcut?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  submenu?: Exclude<CommandPageId, "root">;
  valueKey?: string;
}

const INITIAL_RECENTS: CommandEntry[] = [
  {
    id: "recent-tokens",
    label: "Design Tokens Spec",
    group: "Recent",
    icon: FileText,
  },
  {
    id: "recent-logs",
    label: "Production Edge Logs",
    group: "Recent",
    icon: Terminal,
  },
];

const ROOT_COMMANDS: CommandEntry[] = [
  {
    id: "cmd-theme",
    label: "Change Theme",
    group: "Commands",
    icon: Palette,
    submenu: "theme",
  },
  {
    id: "cmd-workspace",
    label: "Switch Workspace",
    group: "Commands",
    icon: FolderKanban,
    submenu: "workspace",
  },
  {
    id: "cmd-invite",
    label: "Copy Invite Link",
    group: "Commands",
    shortcut: "⌘I",
    icon: Users,
  },
  {
    id: "cmd-export",
    label: "Export JSON Schema",
    group: "Settings",
    shortcut: "⌘E",
    icon: Download,
  },
  {
    id: "cmd-keys",
    label: "API Keys & Tokens",
    group: "Settings",
    shortcut: "G K",
    icon: KeyRound,
  },
];

const SUBPAGES: Record<
  Exclude<CommandPageId, "root">,
  { title: string; items: CommandEntry[] }
> = {
  theme: {
    title: "Theme",
    items: [
      { id: "theme-light", label: "Light", group: "Options", icon: Sun, valueKey: "Light" },
      { id: "theme-dark", label: "Dark", group: "Options", icon: Moon, valueKey: "Dark" },
      { id: "theme-system", label: "System", group: "Options", icon: Layers, valueKey: "System" },
    ],
  },
  workspace: {
    title: "Workspace",
    items: [
      { id: "ws-studio", label: "Fade Studio", group: "Options", icon: FolderKanban, valueKey: "Fade Studio" },
      { id: "ws-core", label: "Design Systems", group: "Options", icon: Layers, valueKey: "Design Systems" },
      { id: "ws-sandbox", label: "Personal Sandbox", group: "Options", icon: Copy, valueKey: "Personal Sandbox" },
    ],
  },
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function CommandPalette({
  onSelectCommand,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: CommandPaletteProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState<CommandPageId>("root");
  const [recents, setRecents] = useState<CommandEntry[]>(INITIAL_RECENTS);
  const [activeId, setActiveId] = useState<string>(INITIAL_RECENTS[0].id);
  const [selectedTheme, setSelectedTheme] = useState("System");
  const [selectedWorkspace, setSelectedWorkspace] = useState("Fade Studio");
  const [toast, setToast] = useState<string | null>(null);

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  const rawItems = useMemo(() => {
    if (page === "root") return [...recents, ...ROOT_COMMANDS];
    return SUBPAGES[page].items;
  }, [page, recents]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rawItems.filter((item) => item.label.toLowerCase().includes(q))
      : rawItems;
    return compact ? list.slice(0, 5) : list;
  }, [rawItems, query, compact]);

  const effectiveActiveId = useMemo(() => {
    if (filteredItems.some((i) => i.id === activeId)) return activeId;
    return filteredItems[0]?.id ?? "";
  }, [filteredItems, activeId]);

  const groupedSections = useMemo(() => {
    const map = new Map<CommandEntry["group"], CommandEntry[]>();
    for (const item of filteredItems) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const dissolveRow = useCallback(
    (id: string, label: string) => {
      if (!fadeEnabled || prefersReduced) return;
      const el = rowRefs.current.get(id);
      if (!el) return;
      triggerPixelDispersion({
        element: el,
        label,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.82,
        maxParticles: 650,
      });
    },
    [fadeEnabled, prefersReduced]
  );

  const handleClose = useCallback(() => {
    if (compact) return;
    if (fadeEnabled && !prefersReduced && dialogRef.current) {
      triggerPixelDispersion({
        element: dialogRef.current,
        label: "Command Menu",
        direction: "up",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 950,
      });
    }
    if (soundEnabled) playSound("morph");
    setOpen(false);
    setQuery("");
    setPage("root");
  }, [compact, fadeEnabled, prefersReduced, soundEnabled]);

  const handleOpen = useCallback(() => {
    if (soundEnabled) playSound("tick");
    setOpen(true);
  }, [soundEnabled]);

  const navigateBack = useCallback(() => {
    if (page !== "root") {
      setPage("root");
      setQuery("");
      if (soundEnabled) playSound("tick");
    } else if (query) {
      setQuery("");
      if (soundEnabled) playSound("tick");
    } else {
      handleClose();
    }
  }, [handleClose, page, query, soundEnabled]);

  const handleDismissRecent = (
    e: React.MouseEvent,
    entry: CommandEntry
  ) => {
    e.stopPropagation();
    dissolveRow(entry.id, entry.label);
    if (soundEnabled) playSound("morph");
    setRecents((prev) => prev.filter((r) => r.id !== entry.id));
  };

  const handleClearRecents = () => {
    for (const r of recents) dissolveRow(r.id, r.label);
    if (soundEnabled) playSound("morph");
    setRecents([]);
    flashToast("Cleared recents");
  };

  const executeEntry = useCallback(
    (item: CommandEntry) => {
      if (compact) return;
      if (item.submenu) {
        setPage(item.submenu);
        setQuery("");
        setActiveId(SUBPAGES[item.submenu].items[0].id);
        if (soundEnabled) playSound("tick");
        return;
      }

      // Subtle Fade dispersion pulse on executed row
      dissolveRow(item.id, item.label);

      if (page === "theme" && item.valueKey) {
        setSelectedTheme(item.valueKey);
        flashToast(`Theme → ${item.valueKey}`);
      } else if (page === "workspace" && item.valueKey) {
        setSelectedWorkspace(item.valueKey);
        flashToast(`Workspace → ${item.valueKey}`);
      } else {
        flashToast(item.label);
      }

      if (soundEnabled) playSound("copy");
      onSelectCommand?.(item.id, item.label);

      if (page !== "root") {
        setPage("root");
        setQuery("");
      }
    },
    [compact, dissolveRow, flashToast, onSelectCommand, page, soundEnabled]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const idx = filteredItems.findIndex((i) => i.id === effectiveActiveId);
      setActiveId(filteredItems[(idx + 1) % filteredItems.length].id);
      if (soundEnabled) playSound("tick");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const idx = filteredItems.findIndex((i) => i.id === effectiveActiveId);
      setActiveId(
        filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]
          .id
      );
      if (soundEnabled) playSound("tick");
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredItems.find((i) => i.id === effectiveActiveId);
      if (target) executeEntry(target);
    } else if (e.key === "Escape") {
      e.preventDefault();
      navigateBack();
    } else if (e.key === "Backspace" && !query && page !== "root") {
      e.preventDefault();
      navigateBack();
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className={cn(
        "relative mx-auto flex w-full flex-col items-center justify-center font-sans select-none",
        compact ? "max-w-[376px]" : "min-h-[340px] max-w-[436px]",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          /* Minimal Shadcn ⌘K Trigger Pill when dismissed with Fade */
          <motion.button
            key="cmd-trigger"
            type="button"
            initial={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(3px)" }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            onClick={handleOpen}
            className="inline-flex h-10 w-[260px] cursor-pointer items-center justify-between rounded-[11px] bg-white px-3 text-[13px] text-zinc-500 shadow-[0_2px_10px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.08] transition-colors hover:bg-zinc-50 dark:bg-[#16161d] dark:text-zinc-400 dark:ring-0 dark:hover:bg-[#1c1c25]"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="size-3.5 text-zinc-400" strokeWidth={1.8} />
              <span>Search commands…</span>
            </span>
            <kbd className="rounded-[5px] bg-zinc-100 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-500 dark:bg-[#23232e] dark:text-zinc-400">
              ⌘K
            </kbd>
          </motion.button>
        ) : (
          /* Minimal Shadcn Double-Bezel Command Dialog */
          <motion.div
            key="cmd-dialog"
            ref={dialogRef}
            layout
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.985, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.06 } }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="w-full rounded-[16px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0"
          >
            <div className="overflow-hidden rounded-[12px] bg-white ring-1 ring-black/[0.05] dark:bg-[#16161d] dark:ring-0">
              {/* Crisp Shadcn Search Input */}
              <div className="flex h-11 items-center gap-2 border-b border-black/[0.06] px-3 dark:border-[#22222c]">
                {page !== "root" ? (
                  <button
                    type="button"
                    onClick={navigateBack}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-100 px-2 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-200/80 dark:bg-[#22222c] dark:text-zinc-300"
                  >
                    <ArrowLeft className="size-3" strokeWidth={2} />
                    <span>{SUBPAGES[page].title}</span>
                  </button>
                ) : (
                  <Search
                    className="size-[15px] shrink-0 text-zinc-400 dark:text-zinc-500"
                    strokeWidth={1.8}
                  />
                )}

                <input
                  type="text"
                  value={query}
                  disabled={compact}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    page === "root"
                      ? "Type a command or search…"
                      : `Select ${SUBPAGES[page].title.toLowerCase()}…`
                  }
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />

                {!compact && (
                  <button
                    type="button"
                    onClick={query ? () => setQuery("") : handleClose}
                    title={query ? "Clear search" : "Fade close (Esc)"}
                    className="inline-flex h-5 cursor-pointer items-center rounded-[5px] bg-zinc-100 px-1.5 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-zinc-200/80 hover:text-zinc-900 dark:bg-[#22222c] dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    {query ? "Clear" : "ESC"}
                  </button>
                )}
              </div>

              {/* Clean Minimal Shadcn List with Blur-Fade Morph */}
              <motion.div
                layout="size"
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="p-1.5"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={page}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, filter: "blur(3px)", y: 3 }
                    }
                    animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, filter: "blur(3px)", y: -3 }
                    }
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="space-y-1.5"
                  >
                    {groupedSections.map(([groupName, entries]) => (
                      <div key={groupName}>
                        <div className="flex items-center justify-between px-2 py-1">
                          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                            {groupName}
                          </span>
                          {groupName === "Recent" && !compact && (
                            <button
                              type="button"
                              onClick={handleClearRecents}
                              className="cursor-pointer text-[10.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <div className="space-y-[1px]">
                          <AnimatePresence initial={false}>
                            {entries.map((item) => {
                              const Icon = item.icon;
                              const isActive = item.id === effectiveActiveId;
                              const isChecked =
                                (page === "theme" &&
                                  item.valueKey === selectedTheme) ||
                                (page === "workspace" &&
                                  item.valueKey === selectedWorkspace);

                              return (
                                <motion.div
                                  key={item.id}
                                  ref={(el) => {
                                    if (el) rowRefs.current.set(item.id, el);
                                    else rowRefs.current.delete(item.id);
                                  }}
                                  layout="position"
                                  initial={{ opacity: 0, filter: "blur(2px)" }}
                                  animate={{ opacity: 1, filter: "blur(0px)" }}
                                  exit={{
                                    opacity: 0,
                                    height: 0,
                                    overflow: "hidden",
                                    transition: {
                                      opacity: { duration: 0.05 },
                                      height: { duration: 0.2, delay: 0.1, ease: SILK_EASE },
                                    },
                                  }}
                                  transition={{ duration: 0.15 }}
                                  onMouseEnter={() => {
                                    if (!compact && effectiveActiveId !== item.id) {
                                      setActiveId(item.id);
                                    }
                                  }}
                                  onClick={() => executeEntry(item)}
                                  className={cn(
                                    "group relative flex h-[34px] items-center gap-2.5 rounded-[8px] px-2.5 text-[13px]",
                                    !compact && "cursor-pointer"
                                  )}
                                >
                                  {/* Crisp Shadcn Gliding Active Highlight */}
                                  {isActive && (
                                    <motion.span
                                      layoutId={`shadcn-cmd-active-${page}`}
                                      transition={{
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 36,
                                      }}
                                      className="absolute inset-0 rounded-[8px] bg-zinc-100/95 dark:bg-[#22222d]"
                                    />
                                  )}

                                  <Icon
                                    className={cn(
                                      "relative z-10 size-[14px] shrink-0 transition-colors",
                                      isActive
                                        ? "text-zinc-900 dark:text-zinc-100"
                                        : "text-zinc-400 dark:text-zinc-500"
                                    )}
                                    strokeWidth={1.85}
                                  />

                                  <span
                                    className={cn(
                                      "relative z-10 min-w-0 flex-1 truncate font-medium tracking-[-0.01em] transition-colors",
                                      isActive
                                        ? "text-zinc-950 dark:text-white"
                                        : "text-zinc-700 dark:text-zinc-300"
                                    )}
                                  >
                                    {item.label}
                                  </span>

                                  <div className="relative z-10 flex shrink-0 items-center gap-1.5">
                                    {item.group === "Recent" && !compact ? (
                                      <button
                                        type="button"
                                        aria-label={`Remove ${item.label}`}
                                        onClick={(e) => handleDismissRecent(e, item)}
                                        className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-zinc-400 opacity-0 transition-all hover:bg-black/[0.06] hover:text-zinc-800 group-hover:opacity-100 dark:hover:bg-[#2d2d3b] dark:hover:text-zinc-100"
                                      >
                                        <X className="size-3" />
                                      </button>
                                    ) : item.group === "Recent" ? (
                                      <Clock className="size-3 text-zinc-300 dark:text-zinc-600" />
                                    ) : null}

                                    {isChecked && (
                                      <Check
                                        className="size-3.5 text-zinc-900 dark:text-white"
                                        strokeWidth={2.2}
                                      />
                                    )}

                                    {item.submenu && (
                                      <ChevronRight className="size-3.5 text-zinc-400" />
                                    )}

                                    {item.shortcut && (
                                      <span className="text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
                                        {item.shortcut}
                                      </span>
                                    )}
                                  </div>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      </div>
                    ))}

                    {filteredItems.length === 0 && (
                      <div className="py-7 text-center text-[12.5px] text-zinc-400 dark:text-zinc-500">
                        No results found.
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Minimal Quiet Footer */}
              <div className="flex items-center justify-between border-t border-black/[0.05] px-3 py-2 text-[11px] text-zinc-400 dark:border-[#22222c] dark:text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    {selectedWorkspace}
                  </span>
                  <span className="opacity-40">·</span>
                  <span>{selectedTheme}</span>
                  {recents.length === 0 && !compact && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecents(INITIAL_RECENTS);
                        if (soundEnabled) playSound("tick");
                      }}
                      className="ml-1 inline-flex cursor-pointer items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      <RotateCcw className="size-2.5" />
                      <span>Restore</span>
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {toast ? (
                    <motion.span
                      key={toast}
                      initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                      transition={{ duration: 0.14 }}
                      className="font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      {toast}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[10.5px]"
                    >
                      ↑↓ · ↵ · Esc
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CommandPalette;
