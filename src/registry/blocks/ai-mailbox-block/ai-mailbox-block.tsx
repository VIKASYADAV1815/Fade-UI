"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Pencil } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { ComposeModal } from "./compose-modal";
import {
  INITIAL_MAIL_THREADS,
  MAIL_LABELS,
  SILK_EASE,
  VIKAS_PROFILE,
} from "./constants";
import { FadeMailMark } from "./icons";
import { MailReader } from "./mail-reader";
import { MailSidebar } from "./mail-sidebar";
import { MailThreadList } from "./mail-thread-list";
import type {
  AiMailboxBlockProps,
  MailAttachment,
  MailLabelId,
  MailNavFilter,
  MailThread,
  MailToast,
} from "./types";

export type { AiMailboxBlockProps } from "./types";

function getNavHeading(filter: MailNavFilter): string {
  if (filter.kind === "folder") {
    return filter.id.charAt(0).toUpperCase() + filter.id.slice(1);
  }
  if (filter.kind === "smart") {
    if (filter.id === "priority") return "AI Priority";
    if (filter.id === "needs-reply") return "Needs Reply";
    return "Receipts";
  }
  return MAIL_LABELS.find((l) => l.id === filter.id)?.label ?? "Label";
}

export function AiMailboxBlock({
  className,
  accent,
  soundEnabled = true,
  interactive = true,
  compact = false,
}: AiMailboxBlockProps = {}) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const replyInputRef = useRef<HTMLTextAreaElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [threads, setThreads] = useState<MailThread[]>(INITIAL_MAIL_THREADS);

  useEffect(() => {
    setThreads((prev) => {
      const existing = new Set(prev.map((t) => t.id));
      const missing = INITIAL_MAIL_THREADS.filter((t) => !existing.has(t.id));
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, []);
  const [navFilter, setNavFilter] = useState<MailNavFilter>({
    kind: "folder",
    id: "inbox",
  });
  const [listTab, setListTab] = useState<"all" | "unread" | "priority">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    INITIAL_MAIL_THREADS[0].id
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"list" | "reader">("list");
  const [ditherStamp, setDitherStamp] = useState(0);
  const [toast, setToast] = useState<MailToast | null>(null);

  const resolvedAccent = accent || "var(--accent, #2563eb)";
  const accentHexForAura = accent || "#2563eb";

  const showToast = useCallback((next: Omit<MailToast, "id">) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: `${Date.now()}`, ...next });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sidebar live counts
  const counts = useMemo(() => {
    const labels: Record<MailLabelId, number> = {
      product: 0,
      engineering: 0,
      design: 0,
      finance: 0,
    };
    let inboxUnread = 0;
    let starred = 0;
    let snoozed = 0;
    let drafts = 0;
    let priority = 0;
    let needsReply = 0;
    let receipts = 0;

    for (const t of threads) {
      if (t.folder === "inbox" && t.unread) inboxUnread++;
      if (t.starred && t.folder !== "trash") starred++;
      if (t.folder === "snoozed") snoozed++;
      if (t.folder === "drafts") drafts++;
      if (t.folder === "inbox" && t.priority === "high") priority++;
      if (t.folder === "inbox" && t.needsReply) needsReply++;
      if (t.folder !== "trash" && t.isReceipt) receipts++;
      if (t.folder !== "trash") {
        for (const l of t.labels) {
          labels[l] = (labels[l] ?? 0) + 1;
        }
      }
    }

    return {
      inboxUnread,
      starred,
      snoozed,
      drafts,
      priority,
      needsReply,
      receipts,
      labels,
    };
  }, [threads]);

  // Filtered thread list
  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (navFilter.kind === "folder") {
        if (navFilter.id === "starred") {
          if (!t.starred || t.folder === "trash") return false;
        } else if (t.folder !== navFilter.id) {
          return false;
        }
      } else if (navFilter.kind === "smart") {
        if (t.folder === "trash") return false;
        if (navFilter.id === "priority" && t.priority !== "high") return false;
        if (navFilter.id === "needs-reply" && !t.needsReply) return false;
        if (navFilter.id === "receipts" && !t.isReceipt) return false;
      } else if (navFilter.kind === "label") {
        if (t.folder === "trash" || !t.labels.includes(navFilter.id)) {
          return false;
        }
      }

      if (listTab === "unread" && !t.unread) return false;
      if (listTab === "priority" && t.priority !== "high") return false;

      if (q) {
        const hay = `${t.subject} ${t.sender.name} ${t.sender.email} ${t.snippet} ${t.labels.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [threads, navFilter, listTab, searchQuery]);

  const activeThread = useMemo(
    () =>
      filteredThreads.find((t) => t.id === activeThreadId) ??
      filteredThreads[0] ??
      null,
    [filteredThreads, activeThreadId]
  );

  const visibleUnreadCount = useMemo(
    () => filteredThreads.filter((t) => t.unread).length,
    [filteredThreads]
  );

  // Handlers
  const handleSelectThread = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("tick");
      setActiveThreadId(id);
      setMobilePane("reader");
      setDitherStamp((s) => s + 1);
      setThreads((prev) =>
        prev.map((t) => (t.id === id && t.unread ? { ...t, unread: false } : t))
      );
    },
    [soundEnabled]
  );

  const handleToggleStar = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("tick");
      setThreads((prev) =>
        prev.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t))
      );
    },
    [soundEnabled]
  );

  const handleToggleRead = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("tick");
      setThreads((prev) =>
        prev.map((t) => (t.id === id ? { ...t, unread: !t.unread } : t))
      );
    },
    [soundEnabled]
  );

  const handleMoveFolder = useCallback(
    (
      id: string,
      targetFolder: "inbox" | "archive" | "trash",
      rowEl?: HTMLElement | null
    ) => {
      const target = threads.find((t) => t.id === id);
      if (!target) return;
      const prevFolder = target.folder;
      const prevSnooze = target.snoozedUntil;

      // Permanent delete if already inside Trash
      if (targetFolder === "trash" && prevFolder === "trash") {
        if (!prefersReducedMotion && rowEl) {
          triggerPixelDispersion({
            element: rowEl,
            label: target.subject,
            direction: "right",
            durationScale: 0.65,
            intensity: "subtle",
          });
        }
        if (soundEnabled) playSound("tap");
        setThreads((prev) => prev.filter((t) => t.id !== id));
        setSelectedIds((prev) => prev.filter((x) => x !== id));
        showToast({
          message: "Deleted permanently",
          undoLabel: "Undo",
          onUndo: () => {
            setThreads((prev) => [target, ...prev]);
            setActiveThreadId(id);
            setToast(null);
          },
        });
        return;
      }

      if (!prefersReducedMotion && rowEl && targetFolder !== "inbox") {
        triggerPixelDispersion({
          element: rowEl,
          label: target.subject,
          direction: targetFolder === "archive" ? "up" : "right",
          durationScale: 0.65,
          intensity: "subtle",
        });
      }
      if (soundEnabled) playSound(targetFolder === "trash" ? "tap" : "morph");

      setThreads((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                folder: targetFolder,
                snoozedUntil: targetFolder === "inbox" ? undefined : t.snoozedUntil,
                unread: targetFolder === "inbox" ? t.unread : false,
              }
            : t
        )
      );
      setSelectedIds((prev) => prev.filter((x) => x !== id));

      showToast({
        message:
          targetFolder === "inbox"
            ? "Moved to Inbox"
            : targetFolder === "archive"
              ? "Conversation archived"
              : "Moved to trash",
        undoLabel: "Undo",
        onUndo: () => {
          setThreads((prev) =>
            prev.map((t) =>
              t.id === id
                ? { ...t, folder: prevFolder, snoozedUntil: prevSnooze }
                : t
            )
          );
          setActiveThreadId(id);
          setToast(null);
        },
      });
    },
    [threads, prefersReducedMotion, soundEnabled, showToast]
  );

  const handleSendDraft = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("toggleOn");
      setThreads((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                folder: "sent",
                updatedAt: "Just now",
                snippet: t.snippet.replace(/^Draft:\s*/i, ""),
              }
            : t
        )
      );
      setNavFilter({ kind: "folder", id: "sent" });
      setActiveThreadId(id);
      showToast({ message: "Draft sent" });
    },
    [soundEnabled, showToast]
  );

  const handleSnoozeThread = useCallback(
    (id: string, untilLabel: string) => {
      const target = threads.find((t) => t.id === id);
      if (!target) return;
      const prevFolder = target.folder;
      const prevSnooze = target.snoozedUntil;

      if (soundEnabled) playSound("morph");
      setThreads((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, folder: "snoozed", snoozedUntil: untilLabel, unread: false }
            : t
        )
      );
      showToast({
        message: `Snoozed until ${untilLabel}`,
        undoLabel: "Undo",
        onUndo: () => {
          setThreads((prev) =>
            prev.map((t) =>
              t.id === id
                ? { ...t, folder: prevFolder, snoozedUntil: prevSnooze }
                : t
            )
          );
          setToast(null);
        },
      });
    },
    [threads, soundEnabled, showToast]
  );

  const handleToggleLabel = useCallback(
    (id: string, label: MailLabelId) => {
      if (soundEnabled) playSound("tick");
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const exists = t.labels.includes(label);
          return {
            ...t,
            labels: exists
              ? t.labels.filter((l) => l !== label)
              : [...t.labels, label],
          };
        })
      );
    },
    [soundEnabled]
  );

  const handleToggleActionItem = useCallback(
    (threadId: string, actionId: string) => {
      if (soundEnabled) playSound("tick");
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          return {
            ...t,
            aiBrief: {
              ...t.aiBrief,
              actionItems: t.aiBrief.actionItems.map((a) =>
                a.id === actionId ? { ...a, done: !a.done } : a
              ),
            },
          };
        })
      );
    },
    [soundEnabled]
  );

  const handleSendReply = useCallback(
    (
      threadId: string,
      payload: {
        mode: "reply" | "reply-all" | "forward";
        to?: string;
        body: string;
        attachments: MailAttachment[];
      }
    ) => {
      if (soundEnabled) playSound("toggleOn");
      const nowTime = "Just now";
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          const latestMsg = t.messages[t.messages.length - 1];
          const recipientList =
            payload.mode === "forward" && payload.to
              ? [payload.to]
              : [t.sender.email];
          const ccList =
            payload.mode === "reply-all" && latestMsg?.cc?.length
              ? latestMsg.cc
              : undefined;
          const formattedBody =
            payload.mode === "forward"
              ? [
                  payload.body,
                  `— Forwarded from ${t.sender.name} (${t.sender.email})`,
                ]
              : payload.body.split("\n");

          return {
            ...t,
            updatedAt: nowTime,
            snippet:
              payload.mode === "forward" && payload.to
                ? `Forwarded to ${payload.to}: ${payload.body}`
                : payload.body,
            needsReply: false,
            messages: [
              ...t.messages,
              {
                id: `msg_${Date.now()}`,
                from: VIKAS_PROFILE,
                to: recipientList,
                cc: ccList,
                timestamp:
                  payload.mode === "forward"
                    ? `Forwarded · ${nowTime}`
                    : nowTime,
                fullDate: "Just now",
                body: formattedBody,
                attachments:
                  payload.attachments.length > 0
                    ? payload.attachments
                    : undefined,
                isMe: true,
              },
            ],
          };
        })
      );
      showToast({
        message:
          payload.mode === "forward" && payload.to
            ? `Forwarded to ${payload.to}`
            : payload.mode === "reply-all"
              ? "Reply sent to all"
              : "Reply sent",
      });
    },
    [soundEnabled, showToast]
  );

  const handleComposeSend = useCallback(
    (payload: {
      to: string;
      cc?: string;
      subject: string;
      body: string;
      attachments: MailAttachment[];
    }) => {
      if (soundEnabled) playSound("toggleOn");
      const newThread: MailThread = {
        id: `thr_sent_${Date.now()}`,
        subject: payload.subject,
        snippet: payload.body,
        folder: "sent",
        labels: ["product"],
        priority: "normal",
        unread: false,
        starred: false,
        updatedAt: "Just now",
        sender: VIKAS_PROFILE,
        messages: [
          {
            id: `m_sent_${Date.now()}`,
            from: VIKAS_PROFILE,
            to: [payload.to],
            cc: payload.cc ? [payload.cc] : undefined,
            timestamp: "Just now",
            fullDate: "Just now",
            body: payload.body.split("\n"),
            attachments:
              payload.attachments.length > 0 ? payload.attachments : undefined,
            isMe: true,
          },
        ],
        aiBrief: {
          intent: "Outgoing message",
          summary: [`Sent to ${payload.to}.`],
          actionItems: [],
          quickDrafts: [],
        },
      };
      setThreads((prev) => [newThread, ...prev]);
      setComposeOpen(false);
      setNavFilter({ kind: "folder", id: "sent" });
      setActiveThreadId(newThread.id);
      showToast({ message: `Sent to ${payload.to}` });
    },
    [soundEnabled, showToast]
  );

  const handleSaveDraft = useCallback(
    (payload: { to: string; subject: string; body: string }) => {
      if (soundEnabled) playSound("tick");
      const newDraft: MailThread = {
        id: `thr_draft_${Date.now()}`,
        subject: payload.subject,
        snippet: `Draft: ${payload.body}`,
        folder: "drafts",
        labels: [],
        priority: "normal",
        unread: false,
        starred: false,
        updatedAt: "Just now",
        sender: VIKAS_PROFILE,
        messages: [
          {
            id: `m_draft_${Date.now()}`,
            from: VIKAS_PROFILE,
            to: [payload.to],
            timestamp: "Draft · Just now",
            fullDate: "Just now",
            body: payload.body.split("\n"),
            isMe: true,
          },
        ],
        aiBrief: {
          intent: "Saved draft",
          summary: [`Draft addressed to ${payload.to}.`],
          actionItems: [],
          quickDrafts: [],
        },
      };
      setThreads((prev) => [newDraft, ...prev]);
      showToast({ message: "Saved to Drafts" });
    },
    [soundEnabled, showToast]
  );

  const handleBulkAction = useCallback(
    (action: "read" | "archive" | "trash") => {
      if (selectedIds.length === 0) return;
      if (soundEnabled) playSound("morph");
      const count = selectedIds.length;
      setThreads((prev) =>
        prev.map((t) => {
          if (!selectedIds.includes(t.id)) return t;
          if (action === "read") return { ...t, unread: false };
          return { ...t, folder: action, unread: false };
        })
      );
      setSelectedIds([]);
      showToast({
        message:
          action === "read"
            ? `Marked ${count} as read`
            : action === "archive"
              ? `Archived ${count} conversations`
              : `Moved ${count} to trash`,
      });
    },
    [selectedIds, soundEnabled, showToast]
  );

  const handleMarkAllRead = useCallback(() => {
    if (soundEnabled) playSound("tick");
    const ids = new Set(filteredThreads.map((t) => t.id));
    setThreads((prev) =>
      prev.map((t) => (ids.has(t.id) ? { ...t, unread: false } : t))
    );
    showToast({ message: "All conversations marked as read" });
  }, [filteredThreads, soundEnabled, showToast]);

  // Keyboard shortcuts (J/K, E, S, R, C, /)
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
      if (composeOpen) return;

      const key = e.key.toLowerCase();
      if (key === "c") {
        e.preventDefault();
        if (soundEnabled) playSound("tap");
        setComposeOpen(true);
      } else if (key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (key === "j" || key === "k") {
        if (filteredThreads.length === 0) return;
        e.preventDefault();
        const curIdx = filteredThreads.findIndex(
          (t) => t.id === activeThread?.id
        );
        const nextIdx =
          key === "j"
            ? Math.min(filteredThreads.length - 1, curIdx + 1)
            : Math.max(0, curIdx - 1);
        handleSelectThread(filteredThreads[nextIdx].id);
      } else if (key === "e" && activeThread) {
        e.preventDefault();
        handleMoveFolder(activeThread.id, "archive");
      } else if (key === "s" && activeThread) {
        e.preventDefault();
        handleToggleStar(activeThread.id);
      } else if (key === "r" && activeThread) {
        e.preventDefault();
        replyInputRef.current?.focus();
      } else if (key === "[") {
        e.preventDefault();
        if (soundEnabled) playSound("tick");
        setSidebarCollapsed((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    interactive,
    composeOpen,
    filteredThreads,
    activeThread,
    soundEnabled,
    handleSelectThread,
    handleMoveFolder,
    handleToggleStar,
  ]);

  return (
    <div
      style={{ ["--mail-accent" as string]: resolvedAccent }}
      className={cn(
        "@container relative flex h-full w-full flex-col overflow-hidden bg-[#f5f5f7] font-sans text-[#18181b] select-none dark:bg-[#0f0f12] dark:text-[#f4f4f5]",
        compact ? "min-h-[560px]" : "min-h-[620px]",
        className
      )}
    >
      {/* Mobile / Narrow Top Header (< 640px) */}
      <div className="flex h-[46px] shrink-0 items-center justify-between border-b border-black/[0.065] bg-[#f5f5f7] px-3 @[640px]:hidden dark:border-transparent dark:bg-[#0f0f12]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open folders"
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-600 hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-[#1c1c22]"
          >
            <Menu className="size-4" strokeWidth={1.85} />
          </button>
          <FadeMailMark className="size-4 text-[#18181b] dark:text-white" />
          <span className="text-[13px] font-medium tracking-[-0.02em]">
            Fade Mail
          </span>
        </div>

        <button
          type="button"
          onClick={() => setComposeOpen(true)}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#18181b] px-2.5 text-[11px] font-medium text-white dark:bg-[#f4f4f5] dark:text-[#141416]"
        >
          <Pencil className="size-3" strokeWidth={1.9} />
          <span>Compose</span>
        </button>
      </div>

      {/* Responsive 3-Pane Workspace with Smooth Collapsible Left Rail */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Pane 1: Desktop Left Sidebar (smoothly collapses to 58px icon rail) */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarCollapsed ? 58 : 206 }}
          transition={{ duration: 0.24, ease: SILK_EASE }}
          className="hidden min-h-0 shrink-0 overflow-hidden border-r border-black/[0.065] @[920px]:block dark:border-transparent"
        >
          <MailSidebar
            uid={uid}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => {
              if (soundEnabled) playSound("tick");
              setSidebarCollapsed((v) => !v);
            }}
            navFilter={navFilter}
            onSelectFilter={(f) => {
              if (soundEnabled) playSound("tick");
              setNavFilter(f);
              setSelectedIds([]);
              setMobilePane("list");
            }}
            counts={counts}
            onOpenCompose={() => {
              if (soundEnabled) playSound("tap");
              setComposeOpen(true);
            }}
          />
        </motion.aside>

        {/* Pane 2: Thread List */}
        <section
          className={cn(
            "min-h-0 w-full shrink-0 @[640px]:w-[288px] @[920px]:w-[316px]",
            mobilePane === "list" ? "block" : "hidden @[640px]:block"
          )}
        >
          <MailThreadList
            uid={uid}
            heading={getNavHeading(navFilter)}
            threads={filteredThreads}
            activeThreadId={activeThread?.id ?? null}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            listTab={listTab}
            onListTabChange={(t) => {
              if (soundEnabled) playSound("tick");
              setListTab(t);
            }}
            selectedIds={selectedIds}
            onToggleSelectId={(id) => {
              if (soundEnabled) playSound("tick");
              setSelectedIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              );
            }}
            onClearSelection={() => setSelectedIds([])}
            onBulkAction={handleBulkAction}
            onSelectThread={handleSelectThread}
            onToggleStar={handleToggleStar}
            onToggleRead={handleToggleRead}
            onArchiveThread={(id, el) => handleMoveFolder(id, "archive", el)}
            onDeleteThread={(id, el) => handleMoveFolder(id, "trash", el)}
            onMarkAllRead={handleMarkAllRead}
            unreadCount={visibleUnreadCount}
          />
        </section>

        {/* Pane 3: Reader + AI Brief + Reply Dock */}
        <main
          className={cn(
            "min-h-0 min-w-0 flex-1",
            mobilePane === "reader" ? "block" : "hidden @[640px]:block"
          )}
        >
          <MailReader
            thread={activeThread}
            accentHex={accentHexForAura}
            soundEnabled={soundEnabled}
            ditherStamp={ditherStamp}
            replyInputRef={replyInputRef}
            onBackMobile={
              mobilePane === "reader"
                ? () => setMobilePane("list")
                : undefined
            }
            onArchive={() =>
              activeThread && handleMoveFolder(activeThread.id, "archive")
            }
            onMoveToInbox={() =>
              activeThread && handleMoveFolder(activeThread.id, "inbox")
            }
            onDelete={() =>
              activeThread && handleMoveFolder(activeThread.id, "trash")
            }
            onToggleStar={() =>
              activeThread && handleToggleStar(activeThread.id)
            }
            onToggleRead={() => {
              if (!activeThread) return;
              const willBeUnread = !activeThread.unread;
              handleToggleRead(activeThread.id);
              showToast({
                message: willBeUnread ? "Marked as unread" : "Marked as read",
              });
            }}
            onSnooze={(label) =>
              activeThread && handleSnoozeThread(activeThread.id, label)
            }
            onToggleLabel={(lbl) =>
              activeThread && handleToggleLabel(activeThread.id, lbl)
            }
            onToggleActionItem={(actionId) =>
              activeThread && handleToggleActionItem(activeThread.id, actionId)
            }
            onSendDraft={
              activeThread?.folder === "drafts"
                ? () => handleSendDraft(activeThread.id)
                : undefined
            }
            onSendReply={(payload) =>
              activeThread && handleSendReply(activeThread.id, payload)
            }
            onNotify={(message) => showToast({ message })}
          />
        </main>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: SILK_EASE }}
            onClick={() => setMobileDrawerOpen(false)}
            className="absolute inset-0 z-40 bg-black/30 backdrop-blur-[2px] @[920px]:hidden"
          >
            <motion.div
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-[228px] shadow-xl"
            >
              <MailSidebar
                uid={`${uid}-m`}
                navFilter={navFilter}
                onSelectFilter={(f) => {
                  if (soundEnabled) playSound("tick");
                  setNavFilter(f);
                  setMobileDrawerOpen(false);
                  setMobilePane("list");
                }}
                counts={counts}
                onOpenCompose={() => {
                  setMobileDrawerOpen(false);
                  setComposeOpen(true);
                }}
                onCloseMobile={() => setMobileDrawerOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compose Modal */}
      <ComposeModal
        open={composeOpen}
        soundEnabled={soundEnabled}
        onClose={() => setComposeOpen(false)}
        onSend={handleComposeSend}
        onSaveDraft={handleSaveDraft}
      />

      {/* Undo / Status Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="pointer-events-auto absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-[10px] bg-[#18181b] px-3.5 py-2 text-[11.5px] text-white shadow-[0_12px_28px_rgba(0,0,0,0.22)] dark:bg-[#23232c]"
          >
            <span>{toast.message}</span>
            {toast.undoLabel && toast.onUndo && (
              <button
                type="button"
                onClick={toast.onUndo}
                style={{ color: "var(--mail-accent)" }}
                className="cursor-pointer font-medium hover:underline"
              >
                {toast.undoLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AiMailboxBlock;
