"use client";

import React, { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Check,
  CheckCheck,
  Clock,
  Mail,
  MailOpen,
  Paperclip,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MAIL_LABELS, SILK_EASE, SPRING_SNAPPY } from "./constants";
import { MailAvatar } from "./icons";
import type { MailThread } from "./types";

interface MailThreadListProps {
  uid: string;
  heading: string;
  threads: MailThread[];
  activeThreadId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  listTab: "all" | "unread" | "priority";
  onListTabChange: (t: "all" | "unread" | "priority") => void;
  selectedIds: string[];
  onToggleSelectId: (id: string) => void;
  onClearSelection: () => void;
  onBulkAction: (action: "read" | "archive" | "trash") => void;
  onSelectThread: (id: string) => void;
  onToggleStar: (id: string) => void;
  onToggleRead: (id: string) => void;
  onArchiveThread: (id: string, rowEl?: HTMLElement | null) => void;
  onDeleteThread: (id: string, rowEl?: HTMLElement | null) => void;
  onMarkAllRead: () => void;
  unreadCount: number;
}

const LABEL_DOT_MAP = Object.fromEntries(
  MAIL_LABELS.map((l) => [l.id, l.dot])
) as Record<string, string>;

export function MailThreadList({
  uid,
  heading,
  threads,
  activeThreadId,
  searchQuery,
  onSearchChange,
  searchInputRef,
  listTab,
  onListTabChange,
  selectedIds,
  onToggleSelectId,
  onClearSelection,
  onBulkAction,
  onSelectThread,
  onToggleStar,
  onToggleRead,
  onArchiveThread,
  onDeleteThread,
  onMarkAllRead,
  unreadCount,
}: MailThreadListProps) {
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  return (
    <div className="flex h-full min-h-0 flex-col border-r border-black/[0.06] bg-[#f7f7f9] dark:border-transparent dark:bg-[#141416]">
      {/* List Header */}
      <div className="flex h-[48px] shrink-0 items-center justify-between px-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[14px] font-semibold tracking-[-0.024em] text-[#111114] dark:text-[#f4f4f5]">
            {heading}
          </h2>
          <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[1px] text-[10.5px] font-medium tabular-nums text-zinc-500 dark:bg-[#1c1c22] dark:text-zinc-400">
            {threads.length}
          </span>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            title="Mark all as read"
            onClick={onMarkAllRead}
            className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-normal text-zinc-500 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-zinc-200"
          >
            <CheckCheck className="size-3.5" strokeWidth={1.8} />
            <span className="hidden @[360px]:inline">Read all</span>
          </button>
        )}
      </div>

      {/* Search + Segmented Filter */}
      <div className="shrink-0 space-y-2 px-3 pb-2.5">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-2.5 size-3.5 text-zinc-400"
            strokeWidth={1.8}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search mail, people, labels..."
            className="h-8 w-full rounded-[8px] bg-black/[0.045] pl-8 pr-7 text-[12px] text-[#18181b] outline-none transition-colors placeholder:text-zinc-400 focus:bg-black/[0.065] dark:bg-[#1c1c22] dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-[#23232c]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 grid size-4 cursor-pointer place-items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
            >
              <X className="size-3" strokeWidth={2} />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2 rounded-[4px] bg-black/[0.05] px-1.5 py-[1px] text-[9.5px] text-zinc-400 dark:bg-[#23232c] dark:text-zinc-500">
              /
            </span>
          )}
        </div>

        {/* Segmented Control */}
        <div className="grid grid-cols-3 gap-0.5 rounded-[9px] bg-black/[0.045] p-[3px] dark:bg-[#0f0f12]">
          {(
            [
              { id: "all", label: "All" },
              { id: "unread", label: "Unread" },
              { id: "priority", label: "AI Priority" },
            ] as const
          ).map((tab) => {
            const active = listTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onListTabChange(tab.id)}
                className={cn(
                  "relative cursor-pointer rounded-[6px] py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-[#18181b] dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`mail-tab-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence initial={false}>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="shrink-0 overflow-hidden px-3 pb-2"
          >
            <div className="flex items-center justify-between rounded-[8px] bg-[#18181b] px-2.5 py-1.5 text-[11px] text-white dark:bg-[#23232c]">
              <span className="font-medium tabular-nums">
                {selectedIds.length} selected
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Mark read"
                  onClick={() => onBulkAction("read")}
                  className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-white/80 hover:bg-white/12 hover:text-white"
                >
                  <MailOpen className="size-3.5" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Archive selected"
                  onClick={() => onBulkAction("archive")}
                  className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-white/80 hover:bg-white/12 hover:text-white"
                >
                  <Archive className="size-3.5" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Move to trash"
                  onClick={() => onBulkAction("trash")}
                  className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="size-3.5" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Clear selection"
                  onClick={onClearSelection}
                  className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-white/60 hover:bg-white/12 hover:text-white"
                >
                  <X className="size-3.5" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thread Rows with Feathered Scroll Mask */}
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 12px), transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 12px), transparent 100%)",
        }}
        className="min-h-0 flex-1 overflow-y-auto px-2.5 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <span className="grid size-9 place-items-center rounded-[10px] bg-black/[0.045] text-zinc-400 dark:bg-[#1c1c22] dark:text-zinc-500">
              <Mail className="size-4" strokeWidth={1.75} />
            </span>
            <p className="mt-2.5 text-[12.5px] font-medium text-[#18181b] dark:text-zinc-200">
              Inbox zero
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              No threads match this view.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {threads.map((thread) => {
              const active = thread.id === activeThreadId;
              const checked = selectedIds.includes(thread.id);
              const hasAttachments = thread.messages.some(
                (m) => m.attachments && m.attachments.length > 0
              );
              return (
                <div
                  key={thread.id}
                  ref={(el) => {
                    rowRefs.current[thread.id] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectThread(thread.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectThread(thread.id);
                    }
                  }}
                  className={cn(
                    "group/row relative cursor-pointer rounded-[10px] px-2.5 py-2 text-left outline-none transition-colors",
                    active
                      ? "bg-white ring-1 ring-black/[0.055] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:ring-0 dark:shadow-none"
                      : "hover:bg-black/[0.03] dark:hover:bg-[#19191f]"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Avatar / Hover Checkbox */}
                    <div className="relative mt-0.5 shrink-0">
                      <MailAvatar
                        participant={thread.sender}
                        size="sm"
                        className={cn(
                          "transition-opacity duration-150",
                          checked
                            ? "opacity-0"
                            : "group-hover/row:opacity-0"
                        )}
                      />
                      <button
                        type="button"
                        aria-label={`Select ${thread.subject}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSelectId(thread.id);
                        }}
                        style={
                          checked
                            ? { backgroundColor: "var(--mail-accent)" }
                            : undefined
                        }
                        className={cn(
                          "absolute inset-0 grid cursor-pointer place-items-center rounded-full transition-opacity duration-150",
                          checked
                            ? "opacity-100 text-white"
                            : "bg-black/[0.06] text-zinc-500 opacity-0 group-hover/row:opacity-100 dark:bg-[#23232c] dark:text-zinc-300"
                        )}
                      >
                        <Check className="size-3" strokeWidth={2.4} />
                      </button>
                    </div>

                    {/* Text Body */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {thread.unread && (
                            <span
                              style={{ backgroundColor: "var(--mail-accent)" }}
                              className="size-1.5 shrink-0 rounded-full"
                            />
                          )}
                          <span
                            className={cn(
                              "truncate text-[12.5px] tracking-[-0.015em]",
                              thread.unread
                                ? "font-semibold text-[#111114] dark:text-white"
                                : "font-medium text-zinc-800 dark:text-zinc-200"
                            )}
                          >
                            {thread.sender.name}
                          </span>
                          {thread.messages.length > 1 && (
                            <span className="shrink-0 text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                              {thread.messages.length}
                            </span>
                          )}
                        </div>

                        <span className="shrink-0 text-[10.5px] tabular-nums text-zinc-400 transition-opacity group-hover/row:opacity-0 dark:text-zinc-500">
                          {thread.updatedAt}
                        </span>
                      </div>

                      <div
                        className={cn(
                          "mt-0.5 truncate text-[12px] leading-snug tracking-[-0.012em]",
                          thread.unread
                            ? "font-medium text-[#18181b] dark:text-zinc-100"
                            : "font-normal text-zinc-600 dark:text-zinc-400"
                        )}
                      >
                        {thread.subject}
                      </div>

                      <p className="mt-0.5 line-clamp-1 text-[11px] leading-[1.45] text-zinc-400 dark:text-zinc-500">
                        {thread.snippet}
                      </p>

                      {/* Bottom Meta Row: Labels + Priority + Attachment + Snooze */}
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {thread.priority === "high" && (
                            <span className="inline-flex items-center gap-1 rounded-[4px] bg-black/[0.045] px-1.5 py-[1px] text-[9.5px] font-medium text-zinc-700 dark:bg-[#23232c] dark:text-zinc-300">
                              <span className="size-1 rounded-full bg-amber-500" />
                              Priority
                            </span>
                          )}
                          {thread.snoozedUntil && (
                            <span className="inline-flex items-center gap-1 rounded-[4px] bg-black/[0.05] px-1.5 py-[1px] text-[9.5px] text-zinc-500 dark:bg-[#23232c] dark:text-zinc-400">
                              <Clock className="size-2.5" strokeWidth={1.9} />
                              {thread.snoozedUntil}
                            </span>
                          )}
                          {thread.labels.slice(0, 2).map((lbl) => (
                            <span
                              key={lbl}
                              className="inline-flex items-center gap-1 text-[10px] capitalize text-zinc-400 dark:text-zinc-500"
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  LABEL_DOT_MAP[lbl] ?? "bg-zinc-400"
                                )}
                              />
                              {lbl}
                            </span>
                          ))}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 text-zinc-400 dark:text-zinc-500">
                          {hasAttachments && (
                            <Paperclip className="size-3" strokeWidth={1.8} />
                          )}
                          {thread.starred && (
                            <Star
                              className="size-3 fill-amber-400 text-amber-400"
                              strokeWidth={1.8}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hover Quick Actions */}
                  <div className="pointer-events-none absolute right-2 top-2 z-20 flex items-center gap-0.5 rounded-[7px] bg-white/95 p-0.5 opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-opacity duration-150 group-hover/row:pointer-events-auto group-hover/row:opacity-100 dark:bg-[#23232c] dark:shadow-none">
                    <button
                      type="button"
                      title={thread.starred ? "Unstar" : "Star"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(thread.id);
                      }}
                      className={cn(
                        "grid size-6 cursor-pointer place-items-center rounded-[5px] transition-colors",
                        thread.starred
                          ? "text-amber-500 hover:bg-amber-500/12"
                          : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                      )}
                    >
                      <Star
                        className={cn(
                          "size-3",
                          thread.starred && "fill-current"
                        )}
                        strokeWidth={1.85}
                      />
                    </button>
                    <button
                      type="button"
                      title={thread.unread ? "Mark read" : "Mark unread"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRead(thread.id);
                      }}
                      className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    >
                      {thread.unread ? (
                        <MailOpen className="size-3" strokeWidth={1.85} />
                      ) : (
                        <Mail className="size-3" strokeWidth={1.85} />
                      )}
                    </button>
                    <button
                      type="button"
                      title="Archive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchiveThread(thread.id, rowRefs.current[thread.id]);
                      }}
                      className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    >
                      <Archive className="size-3" strokeWidth={1.85} />
                    </button>
                    <button
                      type="button"
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(thread.id, rowRefs.current[thread.id]);
                      }}
                      className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="size-3" strokeWidth={1.85} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
