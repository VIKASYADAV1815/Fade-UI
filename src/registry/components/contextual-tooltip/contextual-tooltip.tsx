"use client";

import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlignCenter,
  AlignLeft,
  Bold,
  Bookmark,
  Check,
  Download,
  Italic,
  Link2,
  MessageSquare,
  Underline,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface TooltipAction {
  id: string;
  label: string;
  detail: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  group: "format" | "align" | "utility";
}

export interface ContextualTooltipProps {
  defaultPlacement?: "top" | "bottom";
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const TOOLBAR_ACTIONS: TooltipAction[] = [
  {
    id: "bold",
    label: "Bold",
    detail: "Weight · 600 Semibold",
    shortcut: "⌘B",
    icon: Bold,
    group: "format",
  },
  {
    id: "italic",
    label: "Italic",
    detail: "Style · Slanted emphasis",
    shortcut: "⌘I",
    icon: Italic,
    group: "format",
  },
  {
    id: "underline",
    label: "Underline",
    detail: "Offset · 4px crisp rule",
    shortcut: "⌘U",
    icon: Underline,
    group: "format",
  },
  {
    id: "link",
    label: "Insert link",
    detail: "Attach reference URL",
    shortcut: "⌘K",
    icon: Link2,
    group: "format",
  },
  {
    id: "align-left",
    label: "Align left",
    detail: "Flush left reading edge",
    shortcut: "⇧⌘L",
    icon: AlignLeft,
    group: "align",
  },
  {
    id: "align-center",
    label: "Align center",
    detail: "Balanced editorial block",
    shortcut: "⇧⌘E",
    icon: AlignCenter,
    group: "align",
  },
  {
    id: "comment",
    label: "Comments",
    detail: "3 notes · 1 unread",
    shortcut: "⌘M",
    icon: MessageSquare,
    group: "utility",
  },
  {
    id: "bookmark",
    label: "Bookmark",
    detail: "Pin to saved notes",
    shortcut: "⌘D",
    icon: Bookmark,
    group: "utility",
  },
  {
    id: "export",
    label: "Export note",
    detail: "Save clean Markdown",
    shortcut: "⇧⌘S",
    icon: Download,
    group: "utility",
  },
];

interface Collaborator {
  id: string;
  name: string;
  role: string;
  status: string;
  avatar?: string;
  initials: string;
  tone: string;
}

const COLLABORATORS: Collaborator[] = [
  {
    id: "c-vikas",
    name: "Vikas Yadav",
    role: "Design Engineer",
    status: "Editing now",
    avatar: "https://www.vikass.me/images/vikas-portrait.webp",
    initials: "VY",
    tone: "bg-zinc-900 text-white",
  },
  {
    id: "c-maya",
    name: "Maya Lin",
    role: "Type Direction",
    status: "Viewed 4m ago",
    initials: "ML",
    tone: "bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300",
  },
  {
    id: "c-noah",
    name: "Noah Park",
    role: "Motion Craft",
    status: "Approved",
    initials: "NP",
    tone: "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300",
  },
];

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function ContextualTooltip({
  defaultPlacement = "top",
  soundEnabled = true,
  compact = false,
  className,
}: ContextualTooltipProps) {
  const prefersReduced = useReducedMotion();
  const [placement, setPlacement] = useState<"top" | "bottom">(defaultPlacement);
  const [hoveredId, setHoveredId] = useState<string | null>(
    compact ? "bold" : null
  );
  const [hoveredCollab, setHoveredCollab] = useState<string | null>(null);
  const [anchorX, setAnchorX] = useState<number>(22);
  const [activeFormats, setActiveFormats] = useState<Set<string>>(
    () => new Set(["bold"])
  );
  const [align, setAlign] = useState<"left" | "center">("left");
  const [commentOpen, setCommentOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [exported, setExported] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const leaveTimer = useRef<number | null>(null);

  const visibleActions = compact
    ? TOOLBAR_ACTIONS.slice(0, 6)
    : TOOLBAR_ACTIONS;

  const measureAnchor = useCallback((id: string) => {
    const dock = dockRef.current;
    const btn = btnRefs.current.get(id);
    if (!dock || !btn) return;
    const dockRect = dock.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setAnchorX(btnRect.left - dockRect.left + btnRect.width / 2);
  }, []);

  useLayoutEffect(() => {
    if (hoveredId) {
      measureAnchor(hoveredId);
    }
  }, [hoveredId, measureAnchor]);

  const handleEnter = (id: string) => {
    if (compact) return;
    if (leaveTimer.current) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    if (hoveredId !== id && soundEnabled) {
      playSound("tick");
    }
    measureAnchor(id);
    setHoveredId(id);
  };

  const handleLeaveDock = () => {
    if (compact) return;
    leaveTimer.current = window.setTimeout(() => {
      setHoveredId(null);
    }, 80);
  };

  const handleActionClick = (action: TooltipAction) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");

    if (action.group === "format") {
      setActiveFormats((prev) => {
        const next = new Set(prev);
        if (next.has(action.id)) next.delete(action.id);
        else next.add(action.id);
        return next;
      });
      return;
    }

    if (action.id === "align-left") {
      setAlign("left");
      return;
    }
    if (action.id === "align-center") {
      setAlign("center");
      return;
    }
    if (action.id === "comment") {
      setCommentOpen((c) => !c);
      return;
    }
    if (action.id === "bookmark") {
      setBookmarked((b) => !b);
      return;
    }
    if (action.id === "export") {
      setExported(true);
      if (soundEnabled) playSound("copy");
      window.setTimeout(() => setExported(false), 1400);
    }
  };

  const isActionActive = (action: TooltipAction) => {
    if (action.group === "format") return activeFormats.has(action.id);
    if (action.id === "align-left") return align === "left";
    if (action.id === "align-center") return align === "center";
    if (action.id === "comment") return commentOpen;
    if (action.id === "bookmark") return bookmarked;
    if (action.id === "export") return exported;
    return false;
  };

  const activeTooltip = visibleActions.find((a) => a.id === hoveredId) ?? null;
  const activeTooltipIsOn = activeTooltip ? isActionActive(activeTooltip) : false;

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center font-sans select-none",
        compact ? "max-w-[348px] py-5" : "max-w-[480px] py-4",
        className
      )}
    >
      {/* Borderless Apple iOS Frosted Glass Editorial Card */}
      <div className="w-full rounded-[20px] bg-[rgba(224,227,234,0.78)] p-5 backdrop-blur-[72px] backdrop-saturate-[1.6] dark:bg-[#17171f]">
        {/* Header Bar */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            <span className="text-[12.5px] font-semibold tracking-[-0.014em] text-zinc-900 dark:text-zinc-100">
              Studio Note
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              · Draft
            </span>
            {bookmarked && (
              <span className="rounded-[5px] bg-amber-500/[0.15] px-1.5 py-[1px] text-[10px] font-medium text-amber-700 dark:bg-amber-400/[0.16] dark:text-amber-300">
                Pinned
              </span>
            )}
            {exported && (
              <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.14] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/[0.16] dark:text-emerald-300">
                <Check className="size-2.5" strokeWidth={2.4} />
                <span>Exported</span>
              </span>
            )}
          </div>

          {!compact && (
            <div className="inline-flex items-center rounded-[7px] bg-black/[0.055] p-[2px] dark:bg-[#22222e]">
              {(["top", "bottom"] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    setPlacement(pos);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "cursor-pointer rounded-[5px] px-2 py-[2px] text-[10.5px] font-medium capitalize transition-colors",
                    placement === pos
                      ? "bg-white text-zinc-900 dark:bg-[#2d2d3d] dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  )}
                >
                  {pos}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Reactive Typography Preview */}
        <div
          className={cn(
            "mb-4 rounded-[13px] bg-white/85 px-4 py-3.5 transition-all dark:bg-[#1e1e28]",
            align === "center" ? "text-center" : "text-left"
          )}
        >
          <p
            className={cn(
              "text-[14px] leading-[1.55] tracking-[-0.012em] text-zinc-900 transition-all dark:text-zinc-100",
              activeFormats.has("bold") ? "font-semibold" : "font-normal",
              activeFormats.has("italic") && "italic",
              activeFormats.has("underline") && "underline underline-offset-4",
              activeFormats.has("link") &&
                "text-sky-700 decoration-sky-400/70 dark:text-sky-300"
            )}
          >
            Every detail should glide without flicker.
          </p>
          <p className="mt-1 text-[11px] leading-[1.5] text-zinc-500 dark:text-zinc-400">
            {commentOpen
              ? "3 studio comments attached · Maya approved typography spacing."
              : "Hover across icons for shared-geometry spring tracking and live shortcut hints."}
          </p>

          {/* Subtle Metadata Strip inside Preview */}
          {!compact && (
            <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 dark:border-[#292936]">
              <div className="flex items-center gap-1.5">
                {COLLABORATORS.map((c) => {
                  const open = hoveredCollab === c.id;
                  return (
                    <div
                      key={c.id}
                      onMouseEnter={() => {
                        setHoveredCollab(c.id);
                        if (soundEnabled) playSound("tick");
                      }}
                      onMouseLeave={() => setHoveredCollab(null)}
                      className="relative"
                    >
                      <button
                        type="button"
                        aria-label={c.name}
                        className={cn(
                          "grid size-6 cursor-pointer place-items-center overflow-hidden rounded-full text-[9.5px] font-semibold transition-transform hover:scale-105",
                          c.tone
                        )}
                      >
                        {c.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.avatar}
                            alt={c.name}
                            draggable={false}
                            className="size-full object-cover"
                          />
                        ) : (
                          c.initials
                        )}
                      </button>

                      <AnimatePresence>
                        {open && (
                          <motion.div
                            initial={
                              prefersReduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 4, scale: 0.96 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 2, scale: 0.97 }}
                            transition={{ duration: 0.14, ease: SILK_EASE }}
                            className="pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-[#16161c] px-2.5 py-1.5 text-left text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.28)] dark:bg-[#f4f4f7] dark:text-[#111115]"
                          >
                            <div className="text-[11px] font-semibold leading-tight">
                              {c.name}
                            </div>
                            <div className="mt-0.5 text-[9.5px] text-white/65 dark:text-zinc-500">
                              {c.role} · {c.status}
                            </div>
                            <svg
                              width="12"
                              height="6"
                              viewBox="0 0 12 6"
                              aria-hidden="true"
                              className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 text-[#16161c] dark:text-[#f4f4f7]"
                            >
                              <path
                                d="M0 0L5.1 5.1C5.6 5.6 6.4 5.6 6.9 5.1L12 0H0Z"
                                fill="currentColor"
                              />
                            </svg>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                <span>6 words</span>
                <span>·</span>
                <span>{activeFormats.size} active</span>
              </div>
            </div>
          )}
        </div>

        {/* Toolbar Dock with Single Persistent Gliding Rich Tooltip */}
        <div className="flex justify-center">
          <div
            ref={dockRef}
            onMouseLeave={handleLeaveDock}
            className="relative inline-flex items-center gap-0.5 rounded-[12px] bg-white/90 p-1 dark:bg-[#21212c]"
          >
            {/* Persistent Gliding Tooltip */}
            <AnimatePresence>
              {activeTooltip && (
                <motion.div
                  key="gliding-tooltip"
                  initial={
                    prefersReduced
                      ? { opacity: 0, x: anchorX }
                      : {
                          opacity: 0,
                          x: anchorX,
                          y: placement === "top" ? 5 : -5,
                          scale: 0.96,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: anchorX,
                    y: 0,
                    scale: 1,
                  }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: placement === "top" ? 3 : -3,
                          scale: 0.97,
                          transition: { duration: 0.12 },
                        }
                  }
                  transition={{
                    x: prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 34, mass: 0.7 },
                    opacity: { duration: 0.14, ease: SILK_EASE },
                    y: { duration: 0.16, ease: SILK_EASE },
                    scale: { duration: 0.16, ease: SILK_EASE },
                  }}
                  style={{ willChange: "transform, opacity" }}
                  className={cn(
                    "pointer-events-none absolute left-0 z-30",
                    placement === "top"
                      ? "bottom-[calc(100%+10px)]"
                      : "top-[calc(100%+10px)]"
                  )}
                >
                  <div className="relative -translate-x-1/2 whitespace-nowrap rounded-[9px] bg-[#16161c] px-2.5 py-2 text-white shadow-[0_12px_26px_-8px_rgba(0,0,0,0.34)] dark:bg-[#f4f4f7] dark:text-[#111115]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeTooltip.id}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, filter: "blur(2px)" }
                        }
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, transition: { duration: 0.05 } }}
                        transition={{ duration: 0.13, ease: SILK_EASE }}
                        className="flex flex-col gap-0.5"
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold leading-tight">
                            {activeTooltipIsOn && (
                              <span className="size-1.5 rounded-full bg-emerald-400 dark:bg-emerald-500" />
                            )}
                            <span>{activeTooltip.label}</span>
                          </span>
                          <kbd className="rounded-[4px] bg-white/[0.14] px-1 py-[0.5px] font-sans text-[9.5px] font-medium tabular-nums text-white/85 dark:bg-black/[0.08] dark:text-zinc-600">
                            {activeTooltip.shortcut}
                          </kbd>
                        </div>
                        <span className="text-[10px] leading-tight text-white/60 dark:text-zinc-500">
                          {activeTooltip.detail}
                        </span>
                      </motion.div>
                    </AnimatePresence>

                    {/* Precision Seamless SVG Caret */}
                    <svg
                      width="14"
                      height="7"
                      viewBox="0 0 14 7"
                      aria-hidden="true"
                      className={cn(
                        "absolute left-1/2 -translate-x-1/2 text-[#16161c] dark:text-[#f4f4f7]",
                        placement === "top"
                          ? "-bottom-[6px]"
                          : "-top-[6px] rotate-180"
                      )}
                    >
                      <path
                        d="M0 0L6.1 6.1C6.6 6.6 7.4 6.6 7.9 6.1L14 0H0Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {visibleActions.map((action, idx) => {
              const Icon = action.icon;
              const active = isActionActive(action);
              const prevGroup =
                idx > 0 ? visibleActions[idx - 1].group : action.group;
              const needsDivider = idx > 0 && prevGroup !== action.group;

              return (
                <React.Fragment key={action.id}>
                  {needsDivider && (
                    <span
                      aria-hidden="true"
                      className="mx-1 h-4 w-px bg-black/[0.08] dark:bg-[#313142]"
                    />
                  )}
                  <button
                    ref={(el) => {
                      if (el) btnRefs.current.set(action.id, el);
                      else btnRefs.current.delete(action.id);
                    }}
                    type="button"
                    aria-label={action.label}
                    onMouseEnter={() => handleEnter(action.id)}
                    onFocus={() => handleEnter(action.id)}
                    onClick={() => handleActionClick(action)}
                    className={cn(
                      "relative grid size-8 cursor-pointer place-items-center rounded-[8px] transition-colors",
                      active
                        ? "text-zinc-950 dark:text-white"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    )}
                  >
                    {hoveredId === action.id && (
                      <motion.span
                        layoutId="tooltip-toolbar-hover"
                        transition={{
                          type: "spring",
                          stiffness: 480,
                          damping: 36,
                        }}
                        className="absolute inset-0 rounded-[8px] bg-black/[0.06] dark:bg-[#2d2d3d]"
                      />
                    )}
                    {active && (
                      <span className="absolute inset-[2px] rounded-[6px] bg-black/[0.075] dark:bg-[#303042]" />
                    )}
                    <Icon
                      className="relative z-10 size-3.5"
                      strokeWidth={active ? 2.15 : 1.75}
                    />
                    {action.id === "comment" && (
                      <span className="absolute right-1.5 top-1.5 z-10 size-1.5 rounded-full bg-sky-500" />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContextualTooltip;
