"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, RotateCcw } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  INITIAL_THREADS,
  OWNER_AVATAR,
  OWNER_NAME,
  SILK_EASE,
  SIMULATED_PINGS,
} from "./constants";
import { InboxListPane } from "./inbox-list-pane";
import { ThreadDetailPane } from "./thread-detail-pane";
import type {
  InboxStreamId,
  InboxThread,
  InboxWorkspaceBlockProps,
  ReplyModeId,
  ThreadMessage,
} from "./types";

/**
 * Fade UI — Unified Inbox Workspace Block (AI Workspace Architectural Edition):
 * - Recessed left sidebar rail (`#f2f3f5` / `dark:#0d0d10`) with monochrome rows, stream spaces,
 *   and signature category-style double-boxed 16-segment Inbox-Zero + Vikas Pro profile footer
 * - Floating pure-white/matte right sheet (`6px` margin, `10px` radius, hairline contact shadow)
 * - Editorial stream with 3-col telemetry highlights, syntax-tinted code wells & toggleable Split Inspector
 * - Signature double-bezel CLI-style Soft Dock reply composer with `/` slash macros & gliding mode rail
 * - Real-pixel Fade Canvas dispersion on Archive (`E` / click) + Undo & Bayer 4x4 silky DitherTopAura
 */
export default function InboxWorkspaceBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: InboxWorkspaceBlockProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [threads, setThreads] = useState<InboxThread[]>(INITIAL_THREADS);
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_THREADS[0].id);
  const [activeStream, setActiveStream] = useState<InboxStreamId>("all");
  const [onlyUnread, setOnlyUnread] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [archivedCount, setArchivedCount] = useState<number>(3);
  const [auraStamp, setAuraStamp] = useState<number>(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [justSentMsgId, setJustSentMsgId] = useState<string | null>(null);
  const [lastArchived, setLastArchived] = useState<InboxThread | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const replyInputRef = useRef<HTMLInputElement | null>(null);
  const simIdxRef = useRef<number>(0);
  const undoTimerRef = useRef<number | null>(null);
  const addTimerRef = useRef<number | null>(null);
  const sentTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current);
    };
  }, []);

  const unreadCount = useMemo(
    () => threads.filter((t) => t.unread).length,
    [threads]
  );

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (activeStream !== "all" && t.stream !== activeStream) return false;
      if (onlyUnread && !t.unread) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.sender.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.preview.toLowerCase().includes(q)
      );
    });
  }, [threads, activeStream, onlyUnread, searchQuery]);

  // Always resolve selection inside the currently filtered stream so filtering switches right pane cleanly!
  const selectedThread = useMemo(
    () =>
      filteredThreads.find((t) => t.id === selectedId) ??
      filteredThreads[0] ??
      null,
    [filteredThreads, selectedId]
  );

  const handleSelectThread = (id: string) => {
    if (soundEnabled) playSound("tick");
    setSelectedId(id);
    setThreads((prev) =>
      prev.map((t) => (t.id === id && t.unread ? { ...t, unread: false } : t))
    );
  };

  const handleArchiveThread = (target: InboxThread, fromRow = false) => {
    if (!fromRow && rootRef.current) {
      const rowEl = rootRef.current.querySelector<HTMLElement>(
        `[data-inbox-row="${target.id}"]`
      );
      if (rowEl) {
        triggerPixelDispersion({
          element: rowEl,
          label: target.title,
          subtitle: target.sender,
          accent: primaryColor,
          direction: "up-right",
          intensity: "normal",
          durationScale: 1.0,
          maxParticles: 860,
        });
      }
    }
    if (soundEnabled) playSound("morph");
    setThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === target.id);
      const next = prev.filter((t) => t.id !== target.id);
      if (selectedId === target.id) {
        const fallback = next[Math.min(idx, next.length - 1)] ?? null;
        setSelectedId(fallback?.id ?? null);
      }
      return next;
    });
    setArchivedCount((c) => c + 1);
    setAuraStamp((n) => n + 1);
    setLastArchived(target);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setLastArchived(null), 4200);
  };

  const handleUndoArchive = () => {
    if (!lastArchived) return;
    if (soundEnabled) playSound("tick");
    setThreads((prev) => [lastArchived, ...prev]);
    setSelectedId(lastArchived.id);
    setArchivedCount((c) => Math.max(0, c - 1));
    setJustAddedId(lastArchived.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
    setLastArchived(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handleSnoozeThread = (id: string) => {
    if (soundEnabled) playSound("tick");
    setThreads((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "snoozed" ? "open" : "snoozed" }
          : t
      )
    );
    setAuraStamp((n) => n + 1);
  };

  const handleToggleUnread = (id: string) => {
    if (soundEnabled) playSound("tick");
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: !t.unread } : t))
    );
    setAuraStamp((n) => n + 1);
  };

  const handleSendReply = (
    threadId: string,
    body: string,
    mode: ReplyModeId
  ) => {
    if (soundEnabled) playSound("copy");
    const newMsg: ThreadMessage = {
      id: `msg-${Date.now()}`,
      author: OWNER_NAME,
      handle: "@vikas",
      initials: "VK",
      tint: primaryColor,
      avatar: OWNER_AVATAR,
      isOwner: true,
      isNote: mode === "note",
      timeAgo: "Just now",
      body: mode === "action" ? `Assigned action: ${body}` : body,
    };
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              preview: body,
              timeAgo: "Now",
              slaLabel: mode === "action" ? "Action assigned" : t.slaLabel,
              messages: [...t.messages, newMsg],
            }
          : t
      )
    );
    setJustSentMsgId(newMsg.id);
    setAuraStamp((n) => n + 1);
    if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current);
    sentTimerRef.current = window.setTimeout(() => setJustSentMsgId(null), 950);
  };

  const handleSimulatePing = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    const template =
      SIMULATED_PINGS[simIdxRef.current % SIMULATED_PINGS.length];
    simIdxRef.current += 1;
    const created: InboxThread = {
      ...template,
      id: `thr-live-${Date.now()}`,
    };
    setThreads((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setActiveStream("all");
    setOnlyUnread(false);
    setJustAddedId(created.id);
    setAuraStamp((n) => n + 1);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
  };

  // Watertight keyboard triage shortcuts: E archive, S snooze, R reply, J/K or Up/Down navigate, 1/2/3 stream switch
  const keyHandlersRef = useRef({
    selectedThread,
    filteredThreads,
    handleArchiveThread,
    handleSnoozeThread,
    handleSelectThread,
    setActiveStream,
  });
  keyHandlersRef.current = {
    selectedThread,
    filteredThreads,
    handleArchiveThread,
    handleSnoozeThread,
    handleSelectThread,
    setActiveStream,
  };

  useEffect(() => {
    if (!interactive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const h = keyHandlersRef.current;

      // Cmd/Ctrl + 1 / 2 / 3 switches Streams cleanly
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "1") {
          e.preventDefault();
          h.setActiveStream((cur) => (cur === "engineering" ? "all" : "engineering"));
        } else if (e.key === "2") {
          e.preventDefault();
          h.setActiveStream((cur) => (cur === "deployments" ? "all" : "deployments"));
        } else if (e.key === "3") {
          e.preventDefault();
          h.setActiveStream((cur) => (cur === "billing" ? "all" : "billing"));
        }
        return;
      }

      if (e.altKey || !h.selectedThread) return;
      const key = e.key.toLowerCase();
      if (key === "e") {
        e.preventDefault();
        h.handleArchiveThread(h.selectedThread, false);
      } else if (key === "s") {
        e.preventDefault();
        h.handleSnoozeThread(h.selectedThread.id);
      } else if (key === "r") {
        e.preventDefault();
        replyInputRef.current?.focus();
      } else if (key === "j" || e.key === "ArrowDown") {
        const idx = h.filteredThreads.findIndex((t) => t.id === h.selectedThread?.id);
        if (idx >= 0 && idx < h.filteredThreads.length - 1) {
          e.preventDefault();
          h.handleSelectThread(h.filteredThreads[idx + 1].id);
        }
      } else if (key === "k" || e.key === "ArrowUp") {
        const idx = h.filteredThreads.findIndex((t) => t.id === h.selectedThread?.id);
        if (idx > 0) {
          e.preventDefault();
          h.handleSelectThread(h.filteredThreads[idx - 1].id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [interactive]);

  return (
    /* EXACT AI WORKSPACE FULL-BLEED SHELL: RECESSED SIDEBAR RAIL + FLOATING CRISP RIGHT SHEET */
    <div className="@container w-full">
      <div
        ref={rootRef}
        className={cn(
          "relative grid h-[580px] w-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#f2f3f5] font-sans select-none @min-[700px]:grid-cols-[224px_1fr] @min-[700px]:grid-rows-1 dark:bg-[#0d0d10]",
          className
        )}
      >
        {/* Narrow-width bar: the thread list lives behind the menu button */}
        <div className="flex shrink-0 items-center gap-2 px-2.5 py-2 @min-[700px]:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileNav(true)}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground @min-[700px]:hidden dark:hover:bg-white/[0.07]"
          >
            <Menu className="size-3.5" strokeWidth={1.8} />
          </button>
          <span className="truncate text-[12px] font-medium text-foreground">
            {selectedThread?.title ?? "Inbox"}
          </span>
        </div>

        {mobileNav && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 z-40 bg-black/30 @min-[700px]:hidden"
          />
        )}
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) setMobileNav(false);
          }}
          className={mobileNav ? "absolute inset-y-0 left-0 z-50 flex w-[240px] flex-col bg-[#f2f3f5] shadow-[12px_0_32px_-12px_rgba(0,0,0,0.3)] dark:bg-[#0d0d10] [&>aside]:flex [&>aside]:min-h-0 [&>aside]:flex-1 @min-[700px]:static @min-[700px]:block @min-[700px]:w-auto @min-[700px]:bg-transparent @min-[700px]:shadow-none" : "hidden h-full @min-[700px]:block"}
        >
          <InboxListPane
            threads={filteredThreads}
            selectedId={selectedThread?.id ?? null}
            activeStream={activeStream}
            onlyUnread={onlyUnread}
            searchQuery={searchQuery}
            justAddedId={justAddedId}
            unreadCount={unreadCount}
            archivedCount={archivedCount}
            accentColor={primaryColor}
            interactive={interactive}
            onSelect={handleSelectThread}
            onStreamChange={(s) => {
              if (soundEnabled) playSound("tick");
              setActiveStream(s);
            }}
            onToggleUnreadOnly={() => {
              if (soundEnabled) playSound("tick");
              setOnlyUnread((u) => !u);
            }}
            onSearchChange={setSearchQuery}
            onSimulatePing={handleSimulatePing}
            onArchive={(t) => handleArchiveThread(t, true)}
            onSnooze={handleSnoozeThread}
            onRestoreAll={() => {
              if (soundEnabled) playSound("tick");
              setThreads(INITIAL_THREADS);
              setSelectedId(INITIAL_THREADS[0].id);
              setActiveStream("all");
              setOnlyUnread(false);
              setSearchQuery("");
            }}
          />
        </div>

        <ThreadDetailPane
          thread={selectedThread}
          auraStamp={auraStamp}
          justSentMsgId={justSentMsgId}
          accentColor={primaryColor}
          soundEnabled={soundEnabled}
          interactive={interactive}
          replyInputRef={replyInputRef}
          onSendReply={handleSendReply}
          onArchive={(t) => handleArchiveThread(t, false)}
          onSnooze={handleSnoozeThread}
          onToggleUnread={handleToggleUnread}
          onModeWave={() => setAuraStamp((n) => n + 1)}
        />

        {/* FLOATING UNDO TOAST FOR DISSOLVED THREADS */}
        <AnimatePresence>
          {lastArchived && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-white px-3 py-1.5 text-[11px] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.2),0_1px_3px_rgba(15,23,42,0.08)] dark:bg-[#22222c] dark:shadow-none"
            >
              <span className="max-w-[200px] truncate text-muted-foreground">
                Archived{" "}
                <span className="font-medium text-foreground">
                  {lastArchived.code}
                </span>
              </span>
              <button
                type="button"
                onClick={handleUndoArchive}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
