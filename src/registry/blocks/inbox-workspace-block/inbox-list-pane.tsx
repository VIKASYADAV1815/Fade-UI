"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Inbox, Plus, RotateCcw, Search, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  OWNER_AVATAR,
  OWNER_EMAIL,
  OWNER_NAME,
  SILK_EASE,
  STREAMS,
} from "./constants";
import type { InboxStreamId, InboxThread } from "./types";

interface InboxListPaneProps {
  threads: InboxThread[];
  selectedId: string | null;
  activeStream: InboxStreamId;
  onlyUnread: boolean;
  searchQuery: string;
  justAddedId: string | null;
  unreadCount: number;
  archivedCount: number;
  accentColor: string;
  interactive: boolean;
  onSelect: (id: string) => void;
  onStreamChange: (stream: InboxStreamId) => void;
  onToggleUnreadOnly: () => void;
  onSearchChange: (q: string) => void;
  onSimulatePing: () => void;
  onArchive: (thread: InboxThread) => void;
  onSnooze: (id: string) => void;
  onRestoreAll: () => void;
}

function SidebarThreadRow({
  thread,
  isSelected,
  isJustAdded,
  accentColor,
  interactive,
  onSelect,
  onArchive,
  onSnooze,
}: {
  thread: InboxThread;
  isSelected: boolean;
  isJustAdded: boolean;
  accentColor: string;
  interactive: boolean;
  onSelect: (id: string) => void;
  onArchive: (thread: InboxThread) => void;
  onSnooze: (id: string) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isJustAdded || coalescedRef.current || !rowRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!rowRef.current) return;
      triggerPixelCoalescence({
        element: rowRef.current,
        label: thread.title,
        subtitle: thread.sender,
        accent: accentColor,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.85,
        maxParticles: 680,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustAdded, thread.title, thread.sender, accentColor]);

  const handleArchiveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (rowRef.current) {
      triggerPixelDispersion({
        element: rowRef.current,
        label: thread.title,
        subtitle: thread.sender,
        accent: accentColor,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.0,
        maxParticles: 860,
      });
    }
    onArchive(thread);
  };

  return (
    <motion.div
      ref={rowRef}
      data-inbox-row={thread.id}
      layout
      initial={{ opacity: 0, filter: "blur(3px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.03 },
          height: { duration: 0.26, delay: 0.18, ease: SILK_EASE },
        },
      }}
      transition={{ duration: 0.22, ease: SILK_EASE }}
      onClick={() => {
        if (interactive) onSelect(thread.id);
      }}
      className={cn(
        "group relative flex cursor-pointer items-center justify-between gap-1.5 rounded-[8px] px-2 py-1.5 transition-all",
        isSelected
          ? "bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.045] dark:bg-[#1b1b23] dark:shadow-none dark:ring-0"
          : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.05]"
      )}
    >
      <div className="min-w-0 flex-1 leading-[1.28]">
        <div className="flex items-center gap-1.5">
          <span
            style={{
              backgroundColor: thread.unread ? accentColor : thread.streamDot,
              opacity: thread.unread ? 1 : 0.42,
            }}
            className="size-1.5 shrink-0 rounded-full"
          />
          <span
            className={cn(
              "truncate text-[11px] tracking-[-0.012em]",
              isSelected || thread.unread
                ? "font-medium text-foreground"
                : "font-normal text-foreground/80"
            )}
          >
            {thread.title}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 pl-3 text-[9.5px] text-muted-foreground/75 tabular-nums">
          <span className="truncate">{thread.sender}</span>
          <span className="opacity-40">·</span>
          <span className="shrink-0">
            {thread.status === "snoozed" ? "Snoozed" : thread.timeAgo}
          </span>
        </div>
      </div>

      {/* Hover Micro Triage Actions (Snooze + Fade Dissolve Archive) */}
      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          title="Snooze (S)"
          onClick={(e) => {
            e.stopPropagation();
            if (interactive) onSnooze(thread.id);
          }}
          className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/75 transition-colors hover:bg-black/[0.06] hover:text-amber-600 dark:hover:bg-white/[0.1] dark:hover:text-amber-400"
        >
          <Clock className="size-2.5" strokeWidth={2.1} />
        </button>
        <button
          type="button"
          title="Done & dissolve (E)"
          aria-label={`Archive ${thread.title}`}
          onClick={handleArchiveClick}
          className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/75 transition-colors hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          <Check className="size-2.5" strokeWidth={2.5} />
        </button>
      </div>
    </motion.div>
  );
}

export function InboxListPane({
  threads,
  selectedId,
  activeStream,
  onlyUnread,
  searchQuery,
  justAddedId,
  unreadCount,
  archivedCount,
  accentColor,
  interactive,
  onSelect,
  onStreamChange,
  onToggleUnreadOnly,
  onSearchChange,
  onSimulatePing,
  onArchive,
  onSnooze,
  onRestoreAll,
}: InboxListPaneProps) {
  const totalPool = Math.max(1, threads.length + archivedCount);
  const triagePct = Math.round((archivedCount / totalPool) * 100);
  const filledSegments = Math.max(
    2,
    Math.min(16, Math.round((triagePct / 100) * 16))
  );

  return (
    /* EXACT AI WORKSPACE RECESSED SIDEBAR RAIL — ZERO OUTER CARD WRAPPER! */
    <aside className="flex h-full flex-col justify-between overflow-hidden px-2.5 py-2.5">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top Brand + Subtle Ping Button */}
        <div className="flex shrink-0 items-center justify-between px-1.5 py-1">
          <span className="flex items-center gap-1.5 text-[12px] font-medium tracking-[-0.024em] text-foreground">
            <BrandMark size="sm" className="size-[15px]" />
            <span>fade inbox</span>
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onSimulatePing}
            title="Simulate live incoming notification"
            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[10px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] transition-colors hover:text-foreground dark:bg-[#191920] dark:shadow-none dark:ring-0 dark:hover:bg-[#22222c]"
          >
            <Plus className="size-2.5" strokeWidth={2.2} />
            <span>Ping</span>
          </motion.button>
        </div>

        {/* Quiet Inline Search */}
        <div className="mt-2 flex h-7 shrink-0 items-center gap-1.5 rounded-[7.5px] bg-black/[0.04] px-2 text-muted-foreground transition-colors focus-within:bg-black/[0.06] dark:bg-[#16161c] dark:focus-within:bg-[#1c1c24]">
          <Search className="size-3 shrink-0 opacity-60" strokeWidth={1.85} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter inbox..."
            className="w-full bg-transparent text-[10.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="cursor-pointer hover:text-foreground"
            >
              <X className="size-2.5" />
            </button>
          )}
        </div>

        {/* Threads Queue Header + Unread Toggle */}
        <div className="mt-3 mb-1 flex shrink-0 items-center justify-between px-1.5 text-[9.5px] font-medium text-muted-foreground/70">
          <span>
            Queue{" "}
            <span className="tabular-nums opacity-70">{threads.length}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              if (interactive) onToggleUnreadOnly();
            }}
            className={cn(
              "cursor-pointer rounded-[4.5px] px-1.5 py-[0.5px] text-[9px] transition-colors tabular-nums",
              onlyUnread
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
            )}
          >
            Unread {unreadCount}
          </button>
        </div>

        {/* Scrollable Monochrome Inbox Rows (Soft Bottom Fade!) */}
        <div
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
          }}
          className="no-scrollbar min-h-0 flex-1 space-y-[3px] overflow-y-auto pb-4"
        >
          <AnimatePresence initial={false}>
            {threads.map((th) => (
              <SidebarThreadRow
                key={th.id}
                thread={th}
                isSelected={th.id === selectedId}
                isJustAdded={th.id === justAddedId}
                accentColor={accentColor}
                interactive={interactive}
                onSelect={onSelect}
                onArchive={onArchive}
                onSnooze={onSnooze}
              />
            ))}
          </AnimatePresence>

          {threads.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[9px] bg-black/[0.03] px-2.5 py-6 text-center dark:bg-white/[0.03]">
              <Inbox className="mb-1.5 size-4 text-emerald-500" strokeWidth={1.8} />
              <span className="text-[10.5px] font-medium text-foreground">
                Inbox Zero
              </span>
              <button
                type="button"
                onClick={onRestoreAll}
                className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 py-0.5 text-[9.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#22222c] dark:shadow-none"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Restore</span>
              </button>
            </div>
          )}
        </div>

        {/* Streams Filter Section (Exact AI Workspace Spaces Style!) */}
        <div className="mt-2 shrink-0">
          <div className="mb-1 flex items-center justify-between px-1.5 text-[9.5px] font-medium text-muted-foreground/65">
            <span>Streams</span>
            {activeStream !== "all" && (
              <button
                type="button"
                onClick={() => onStreamChange("all")}
                className="cursor-pointer text-[9px] text-foreground/75 hover:text-foreground"
              >
                Show all
              </button>
            )}
          </div>
          <div className="space-y-[1.5px]">
            {STREAMS.map((sp) => {
              const active = activeStream === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    if (interactive)
                      onStreamChange(active ? "all" : sp.id);
                  }}
                  className={cn(
                    "flex h-6 w-full cursor-pointer items-center justify-between rounded-[7px] px-2 text-[10.5px] tracking-[-0.01em] transition-colors",
                    active
                      ? "bg-black/[0.055] font-medium text-foreground dark:bg-white/[0.075]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      style={{ backgroundColor: sp.dot }}
                      className="size-1.5 shrink-0 rounded-full"
                    />
                    <span className="truncate">{sp.label}</span>
                  </span>
                  <span className="text-[9px] text-muted-foreground/50 tabular-nums">
                    {sp.shortcut}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER: EXACT AI WORKSPACE DOUBLE-BOXED 16-SEGMENT TRIAGE + VIKAS PRO PROFILE */}
      <div className="shrink-0 pt-2">
        <div className="flex flex-col rounded-[12.5px] bg-[#e6e7ec]/80 p-[3px] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.055] dark:bg-[#08080a] dark:shadow-none dark:ring-0">
          {/* Top Recessed 16-Segment Hardware Inbox-Zero Micro-Gauge */}
          <div className="px-2 pt-1.5 pb-2">
            <div className="flex items-center justify-between text-[9.5px] tabular-nums">
              <span className="font-medium text-foreground/80">Inbox zero</span>
              <span className="font-medium text-foreground/85">
                {archivedCount}
                <span className="text-muted-foreground/55"> / {totalPool}</span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-1.5 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px] rounded-[4px] bg-black/[0.045] p-[2px] dark:bg-white/[0.04]"
            >
              {Array.from({ length: 16 }).map((_, segIdx) => {
                const isFilled = segIdx < filledSegments;
                return (
                  <motion.span
                    key={segIdx}
                    initial={false}
                    animate={{
                      opacity: isFilled
                        ? 0.65 + (segIdx / 16) * 0.35
                        : 0.16,
                    }}
                    transition={{ duration: 0.25, ease: SILK_EASE }}
                    style={
                      isFilled
                        ? {
                            backgroundColor:
                              triagePct === 100 ? "#10b981" : accentColor,
                          }
                        : undefined
                    }
                    className={cn(
                      "h-[4.5px] rounded-[1.5px]",
                      !isFilled && "bg-foreground/45 dark:bg-white/35"
                    )}
                  />
                );
              })}
            </div>

            <div className="mt-1 flex items-center justify-between text-[8.5px] text-muted-foreground/65 tabular-nums">
              <span>{triagePct}% triaged</span>
              <span>E archive · S snooze</span>
            </div>
          </div>

          {/* Bottom Inner Crisp Floating White/Matte Profile Sheet with Gold Pro Badge */}
          <div className="flex items-center justify-between gap-2 rounded-[9.5px] bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#15151a] dark:shadow-none dark:ring-0">
            <div className="flex min-w-0 items-center gap-2">
              <div className="relative shrink-0">
                <img
                  src={OWNER_AVATAR}
                  alt={OWNER_NAME}
                  className="size-6.5 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-[1.5px] ring-white dark:ring-[#15151a]" />
              </div>
              <div className="min-w-0 leading-[1.2]">
                <span className="block truncate text-[11px] font-medium tracking-[-0.014em] text-foreground">
                  {OWNER_NAME}
                </span>
                <span className="block truncate text-[9px] text-muted-foreground/75">
                  {OWNER_EMAIL}
                </span>
              </div>
            </div>
            <span className="badge-pro shrink-0 !rounded-[5px] !px-1.5 !py-[1px] !text-[8.5px] !leading-[1.35]">
              Pro
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
