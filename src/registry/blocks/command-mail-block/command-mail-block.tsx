"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Command,
  Cpu,
  Download,
  Forward,
  Inbox,
  Mail,
  Paperclip,
  Pencil,
  Reply,
  ReplyAll,
  Search,
  Star,
  X,
} from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { MailCommandPalette, QuickComposeSheet } from "./command-palette";
import {
  INITIAL_COMMAND_THREADS,
  SILK_EASE,
  SPRING_PILL,
  VIKAS_USER,
} from "./constants";
import { FadeCommandMark, FileBadge, PersonAvatar } from "./icons";
import type {
  CommandMailAttachment,
  CommandMailBlockProps,
  CommandMailThread,
  SplitBucket,
} from "./types";

export type { CommandMailBlockProps } from "./types";

const SPLIT_TABS: { id: SplitBucket; label: string }[] = [
  { id: "vip", label: "VIP" },
  { id: "team", label: "Team" },
  { id: "updates", label: "Updates" },
  { id: "done", label: "Done" },
];

/** Outer-Border-Masked CurvatureBeam AI Button with Minimal Bluish Bayer-Dithered Fill */
function CommandAiBeamButton({
  active,
  busy,
  label,
  busyLabel,
  accentHex,
  onClick,
}: {
  active: boolean;
  busy: boolean;
  label: string;
  busyLabel: string;
  accentHex: string;
  onClick: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const isEngaged = active || busy;
  // Exact 1:1 outer perimeter path on 106x28 shell; inner face masks inset-[1.5px] so beam stays STRICTLY on border
  const borderPath =
    "M 8 0.9 H 98 A 7.1 7.1 0 0 1 105.1 8 V 20 A 7.1 7.1 0 0 1 98 27.1 H 8 A 7.1 7.1 0 0 1 0.9 20 V 8 A 7.1 7.1 0 0 1 8 0.9 Z";
  const beamColor = isEngaged ? "#2563eb" : accentHex || "#3b82f6";

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      type="button"
      onClick={onClick}
      className="relative inline-flex h-[28px] w-[106px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] bg-blue-500/[0.12] p-[1.5px] transition-shadow duration-300 hover:shadow-[0_2px_10px_rgba(37,99,235,0.16)] dark:bg-blue-400/[0.14]"
    >
      {/* Layer 0: Exact Outer-Perimeter CurvatureBeam (masked cleanly by inner face below!) */}
      <svg
        aria-hidden="true"
        width="106"
        height="28"
        viewBox="0 0 106 28"
        className="pointer-events-none absolute inset-0"
      >
        <CurvatureBeam
          d={borderPath}
          color={beamColor}
          duration={busy ? 2.2 : 4.8}
          repeatDelay={0}
          curveSlowdown={18}
          tailLength={28}
          emphasized={isEngaged}
        />
      </svg>

      {/* Layer 1: Opaque Inner Face (inset 1.5px) — keeps beam 100% on border + small pixelated low-opacity blue dither */}
      <span className="relative z-10 flex size-full items-center justify-center gap-1.5 overflow-hidden rounded-[6.5px] text-[11px] font-medium text-[#172554] dark:text-[#e0edff]">
        {/* Idle Whisper-Blue Base */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#f6f9ff] dark:bg-[#141d2e]"
        />

        {/* Engaged Slightly Deeper Blue Crossfade */}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: isEngaged ? 1 : 0 }}
          transition={{ duration: 0.35, ease: SILK_EASE }}
          className="pointer-events-none absolute inset-0 bg-[#eaf2ff] dark:bg-[#1a2944]"
        />

        {/* Small 1px Pixelated Low-Opacity Blue Bayer Dither Fill */}
        <svg
          aria-hidden="true"
          shapeRendering="crispEdges"
          className={cn(
            "pointer-events-none absolute inset-0 size-full transition-opacity duration-300",
            isEngaged
              ? "opacity-[0.22] dark:opacity-[0.28]"
              : "opacity-[0.13] dark:opacity-[0.18]"
          )}
        >
          <defs>
            <pattern
              id={`dither-${uid}`}
              width="3"
              height="3"
              patternUnits="userSpaceOnUse"
            >
              <rect x="0" y="0" width="1" height="1" fill="#2563eb" fillOpacity="0.85" />
              <rect x="2" y="1" width="1" height="1" fill="#3b82f6" fillOpacity="0.55" />
              <rect x="1" y="2" width="1" height="1" fill="#60a5fa" fillOpacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dither-${uid})`} />
        </svg>

        {/* Silky Shimmer Sweep when busy */}
        <AnimatePresence>
          {busy && (
            <motion.span
              aria-hidden="true"
              initial={{ x: "-130%", opacity: 0 }}
              animate={{ x: "230%", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                x: { duration: 0.95, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.2 },
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/65 to-transparent dark:via-blue-200/25"
            />
          )}
        </AnimatePresence>

        <Cpu className="relative z-10 size-3 shrink-0 text-blue-700/80 dark:text-blue-300" strokeWidth={1.9} />

        <span className="relative z-10 inline-flex overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={busy ? busyLabel : label}
              initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -5, filter: "blur(3px)" }}
              transition={{ duration: 0.24, ease: SILK_EASE }}
              className="inline-block whitespace-nowrap"
            >
              {busy ? busyLabel : label}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </motion.button>
  );
}

export function CommandMailBlock({
  className,
  accent,
  soundEnabled = true,
  interactive = true,
  compact = false,
}: CommandMailBlockProps = {}) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const replyRef = useRef<HTMLTextAreaElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [threads, setThreads] = useState<CommandMailThread[]>(INITIAL_COMMAND_THREADS);

  // Sync any newly added seed threads during HMR without wiping user edits
  useEffect(() => {
    setThreads((prev) => {
      const existing = new Set(prev.map((t) => t.id));
      const missing = INITIAL_COMMAND_THREADS.filter((t) => !existing.has(t.id));
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, []);
  const [bucket, setBucket] = useState<SplitBucket>("vip");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(INITIAL_COMMAND_THREADS[0].id);
  const [mobilePane, setMobilePane] = useState<"list" | "reader">("list");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [showTldr, setShowTldr] = useState(true);
  const [acceptedMeetings, setAcceptedMeetings] = useState<Record<string, boolean>>({});
  const [expandedMsgs, setExpandedMsgs] = useState<Record<string, boolean>>({});
  const [replyMode, setReplyMode] = useState<"reply" | "reply-all" | "forward">("reply");
  const [forwardTo, setForwardTo] = useState("");
  const [draft, setDraft] = useState("");
  const [stagedFiles, setStagedFiles] = useState<CommandMailAttachment[]>([]);
  const [draftingAi, setDraftingAi] = useState(false);
  const [summarizingAi, setSummarizingAi] = useState(false);
  const [ditherStamp, setDitherStamp] = useState(0);
  const [toast, setToast] = useState<{
    id: string;
    message: string;
    onUndo?: () => void;
  } | null>(null);

  const resolvedAccent = accent || "var(--accent, #2563eb)";
  const accentHex = accent || "#2563eb";

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: `${Date.now()}`, message, onUndo });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const bucketCounts = useMemo(() => {
    const map: Record<SplitBucket, number> = { vip: 0, team: 0, updates: 0, done: 0 };
    for (const t of threads) {
      if (t.bucket === "done") map.done++;
      else if (t.unread) map[t.bucket]++;
    }
    return map;
  }, [threads]);

  const visibleThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter((t) => {
      if (t.bucket !== bucket) return false;
      if (!q) return true;
      return `${t.subject} ${t.sender.name} ${t.snippet} ${t.aiTag}`
        .toLowerCase()
        .includes(q);
    });
  }, [threads, bucket, search]);

  const groupedThreads = useMemo(() => {
    const today = visibleThreads.filter((t) => t.group === "Today");
    const earlier = visibleThreads.filter((t) => t.group === "Earlier");
    return [
      ...(today.length > 0 ? [{ label: "Today", items: today }] : []),
      ...(earlier.length > 0 ? [{ label: "Earlier", items: earlier }] : []),
    ];
  }, [visibleThreads]);

  const activeThread = useMemo(
    () =>
      visibleThreads.find((t) => t.id === activeId) ??
      visibleThreads[0] ??
      null,
    [visibleThreads, activeId]
  );

  useEffect(() => {
    setExpandedMsgs({});
    setDraft("");
    setForwardTo("");
    setStagedFiles([]);
    setReplyMode("reply");
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [activeThread?.id]);

  const handleSelectThread = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("tick");
      setActiveId(id);
      setMobilePane("reader");
      setDitherStamp((s) => s + 1);
      setThreads((prev) =>
        prev.map((t) => (t.id === id && t.unread ? { ...t, unread: false } : t))
      );
    },
    [soundEnabled]
  );

  const handleMarkDone = useCallback(
    (id: string, rowEl?: HTMLElement | null) => {
      const target = threads.find((t) => t.id === id);
      if (!target) return;
      const prevBucket = target.bucket;
      const nextBucket: SplitBucket = prevBucket === "done" ? "vip" : "done";

      if (!prefersReducedMotion && rowEl && nextBucket === "done") {
        triggerPixelDispersion({
          element: rowEl,
          label: target.subject,
          direction: "up",
          durationScale: 0.6,
          intensity: "subtle",
        });
      }
      if (soundEnabled) playSound("morph");
      setThreads((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, bucket: nextBucket, unread: false } : t
        )
      );
      showToast(
        nextBucket === "done" ? "Marked done" : "Moved back to VIP",
        () => {
          setThreads((prev) =>
            prev.map((t) => (t.id === id ? { ...t, bucket: prevBucket } : t))
          );
          setActiveId(id);
          setToast(null);
        }
      );
    },
    [threads, prefersReducedMotion, soundEnabled, showToast]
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

  const handleSnooze = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("morph");
      setThreads((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, snoozedUntil: "Tomorrow 9 AM" } : t
        )
      );
      showToast("Reminder set for tomorrow 9:00 AM");
    },
    [soundEnabled, showToast]
  );

  const handleSendReply = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeThread) return;
    if (!draft.trim() && stagedFiles.length === 0) return;
    if (replyMode === "forward" && !forwardTo.trim()) {
      showToast("Enter a recipient email to forward");
      return;
    }
    if (soundEnabled) playSound("toggleOn");

    const latestCc =
      activeThread.messages[activeThread.messages.length - 1]?.cc ?? [];
    const recipient =
      replyMode === "forward" && forwardTo.trim()
        ? forwardTo.trim()
        : activeThread.sender.email;

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        return {
          ...t,
          updatedAt: "Just now",
          snippet:
            replyMode === "forward"
              ? `Forwarded to ${recipient}: ${draft.trim()}`
              : draft.trim(),
          messages: [
            ...t.messages,
            {
              id: `cmm_${Date.now()}`,
              from: VIKAS_USER,
              to: [recipient],
              cc:
                replyMode === "reply-all" && latestCc.length > 0
                  ? latestCc
                  : undefined,
              time: replyMode === "forward" ? "Forwarded · Just now" : "Just now",
              body:
                replyMode === "forward"
                  ? [
                      draft.trim() || "Forwarding for visibility.",
                      `— Forwarded from ${t.sender.name}`,
                    ]
                  : (draft.trim() || "Attached files.").split("\n"),
              attachments: stagedFiles.length > 0 ? stagedFiles : undefined,
              isMe: true,
            },
          ],
        };
      })
    );

    setDraft("");
    setForwardTo("");
    setStagedFiles([]);
    setReplyMode("reply");
    setDitherStamp((s) => s + 1);
    showToast(
      replyMode === "forward"
        ? `Forwarded to ${recipient}`
        : replyMode === "reply-all"
          ? "Reply sent to all"
          : "Reply sent"
    );
    window.setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 50);
  };

  const handleAiDraft = () => {
    if (!activeThread || draftingAi) return;
    if (soundEnabled) playSound("morph");
    setDraftingAi(true);
    setDitherStamp((s) => s + 1);
    window.setTimeout(() => {
      const smart = activeThread.quickReplies[0]?.body;
      setDraft(
        smart ||
          `Hi ${activeThread.sender.name.split(" ")[0]} — confirmed on my end. Ready to move forward today.`
      );
      setDraftingAi(false);
      if (soundEnabled) playSound("tick");
      replyRef.current?.focus();
    }, 1450);
  };

  // Keyboard shortcuts (⌘K, J/K, E, S)
  useEffect(() => {
    if (!interactive) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (soundEnabled) playSound("tick");
        setPaletteOpen((v) => !v);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (paletteOpen || composeOpen) return;

      const k = e.key.toLowerCase();
      if (k === "j" || k === "k") {
        if (visibleThreads.length === 0) return;
        e.preventDefault();
        const idx = visibleThreads.findIndex((t) => t.id === activeThread?.id);
        const next =
          k === "j"
            ? Math.min(visibleThreads.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        handleSelectThread(visibleThreads[next].id);
      } else if (k === "e" && activeThread) {
        e.preventDefault();
        handleMarkDone(activeThread.id);
      } else if (k === "s" && activeThread) {
        e.preventDefault();
        handleToggleStar(activeThread.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    interactive,
    paletteOpen,
    composeOpen,
    visibleThreads,
    activeThread,
    soundEnabled,
    handleSelectThread,
    handleMarkDone,
    handleToggleStar,
  ]);

  const latestMsgId =
    activeThread?.messages[activeThread.messages.length - 1]?.id;

  return (
    <div
      style={{ ["--cm-accent" as string]: resolvedAccent }}
      className={cn(
        "@container relative flex h-full w-full flex-col overflow-hidden bg-[#f6f6f8] font-sans text-[#18181b] select-none dark:bg-[#0f0f12] dark:text-[#f4f4f5]",
        compact ? "min-h-[560px]" : "min-h-[620px]",
        className
      )}
    >
      {/* CLEAN MINIMAL TOP COMMAND BAR (Tabs moved cleanly into Left Feed Pane) */}
      <header className="flex h-[48px] shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] bg-[#f4f4f6] px-4 dark:border-transparent dark:bg-[#0f0f12]">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-2 text-[#111114] dark:text-white">
          <FadeCommandMark className="size-[17px]" />
          <span className="text-[13.5px] font-semibold tracking-[-0.025em]">
            Fade Mail
          </span>
        </div>

        {/* Center Command / Search Pill */}
        <div className="flex max-w-[340px] flex-1 items-center">
          <div className="relative flex w-full items-center">
            <Search
              className="pointer-events-none absolute left-2.5 size-3.5 text-zinc-400"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mail or press ⌘K..."
              className="h-7.5 w-full rounded-[8px] bg-white pl-8 pr-11 text-[11.5px] text-[#18181b] ring-1 ring-black/[0.06] outline-none transition-colors placeholder:text-zinc-400 focus:ring-black/[0.14] dark:bg-[#141416] dark:text-white dark:ring-0 dark:placeholder:text-zinc-500 dark:focus:bg-[#1c1c22]"
            />
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setPaletteOpen(true);
              }}
              title="Open command palette (⌘K)"
              className="absolute right-1.5 inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-[4px] bg-black/[0.045] px-1.5 text-[9.5px] font-medium text-zinc-500 hover:bg-black/[0.08] dark:bg-[#23232c] dark:text-zinc-400"
            >
              <Command className="size-2.5" strokeWidth={2} />
              <span>K</span>
            </button>
          </div>
        </div>

        {/* Right: Compose + Vikas Profile Pill */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playSound("tap");
              setComposeOpen(true);
            }}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#18181b] px-2.5 text-[11.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416] dark:shadow-none dark:hover:bg-white"
          >
            <Pencil className="size-3" strokeWidth={1.9} />
            <span>Compose</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playSound("tick");
              setPaletteOpen(true);
            }}
            title={`${VIKAS_USER.name} · ${VIKAS_USER.email}`}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white py-0.5 pl-0.5 pr-2 ring-1 ring-black/[0.06] transition-colors hover:bg-zinc-50 dark:bg-[#1c1c22] dark:ring-0 dark:hover:bg-[#23232c]"
          >
            <span className="relative inline-flex">
              <PersonAvatar person={VIKAS_USER} size="xs" />
              <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-[1.5px] border-white bg-emerald-500 dark:border-[#1c1c22]" />
            </span>
            <span className="hidden text-[11px] font-medium text-[#18181b] @[640px]:inline dark:text-zinc-200">
              Vikas
            </span>
          </button>
        </div>
      </header>

      {/* 2-PANE ARCHITECTURAL SPLIT BODY */}
      <div className="flex min-h-0 flex-1 overflow-hidden bg-[#f4f4f6] p-0 @[640px]:gap-2 @[640px]:p-2 dark:bg-[#0f0f12]">
        {/* LEFT PANE: SPLIT TABS + DETAILED GROUPED FEED */}
        <aside
          className={cn(
            "flex min-h-0 w-full shrink-0 flex-col overflow-hidden bg-[#f4f4f6] @[640px]:w-[332px] @[640px]:rounded-[12px] @[640px]:bg-white/85 @[640px]:ring-1 @[640px]:ring-black/[0.055] dark:bg-[#141416] dark:@[640px]:bg-[#141416] dark:@[640px]:ring-0",
            mobilePane === "list" ? "flex" : "hidden @[640px]:flex"
          )}
        >
          {/* Split-Inbox Segmented Bar inside Left Feed */}
          <div className="shrink-0 space-y-2 border-b border-black/[0.05] px-2.5 pb-2.5 pt-2.5 dark:border-transparent">
            <div className="grid grid-cols-4 gap-0.5 rounded-[8px] bg-[#f1f1f4] p-[2.5px] dark:bg-[#0f0f12]">
              {SPLIT_TABS.map((tab) => {
                const active = bucket === tab.id;
                const badge = bucketCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playSound("tick");
                      setBucket(tab.id);
                      setMobilePane("list");
                    }}
                    className={cn(
                      "relative flex h-6.5 cursor-pointer items-center justify-center gap-1 rounded-[6px] text-[11px] transition-colors",
                      active
                        ? "font-semibold text-[#111114] dark:text-white"
                        : "font-normal text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`cm-split-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#1c1c22] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                    {badge > 0 && (
                      <span className="relative z-10 text-[9.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-1 text-[10.5px] text-zinc-400 dark:text-zinc-500">
              <span className="tabular-nums">
                {visibleThreads.length} conversations
              </span>
              {visibleThreads.some((t) => t.unread) && (
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playSound("tick");
                    setThreads((prev) =>
                      prev.map((t) =>
                        t.bucket === bucket ? { ...t, unread: false } : t
                      )
                    );
                    showToast("Marked split as read");
                  }}
                  className="cursor-pointer font-medium text-zinc-500 transition-colors hover:text-[#111114] dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 12px), transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 12px), transparent 100%)",
            }}
            className="min-h-0 flex-1 overflow-y-auto px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {groupedThreads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <span className="grid size-9 place-items-center rounded-[10px] bg-black/[0.045] text-zinc-400 dark:bg-[#1c1c22] dark:text-zinc-500">
                  <Check className="size-4" strokeWidth={1.9} />
                </span>
                <p className="mt-2.5 text-[12.5px] font-medium text-[#18181b] dark:text-zinc-200">
                  All clear
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Zero threads left in {bucket.toUpperCase()}.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {groupedThreads.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <div className="px-2 text-[10px] font-medium tracking-[0.02em] text-zinc-400 dark:text-zinc-500">
                      {group.label}
                    </div>
                    {group.items.map((thread) => {
                      const active = thread.id === activeThread?.id;
                      return (
                        <div
                          key={thread.id}
                          ref={(el) => {
                            rowRefs.current[thread.id] = el;
                          }}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectThread(thread.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectThread(thread.id);
                            }
                          }}
                          className={cn(
                            "group/item relative cursor-pointer rounded-[10px] px-2.5 py-2.5 text-left outline-none transition-colors",
                            active
                              ? "bg-white ring-1 ring-black/[0.055] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:ring-0 dark:shadow-none"
                              : "hover:bg-black/[0.03] dark:hover:bg-[#19191f]"
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <PersonAvatar person={thread.sender} size="sm" className="mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-1.5">
                                  {thread.unread && (
                                    <span
                                      style={{ backgroundColor: "var(--cm-accent)" }}
                                      className="size-1.5 shrink-0 rounded-full"
                                    />
                                  )}
                                  <span
                                    className={cn(
                                      "truncate text-[12.5px] tracking-[-0.016em]",
                                      thread.unread
                                        ? "font-semibold text-[#111114] dark:text-white"
                                        : "font-medium text-zinc-800 dark:text-zinc-200"
                                    )}
                                  >
                                    {thread.sender.name}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[10.5px] tabular-nums text-zinc-400 transition-opacity group-hover/item:opacity-0 dark:text-zinc-500">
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

                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                                  {thread.snippet}
                                </span>
                                <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1.5 py-[1px] text-[9.5px] font-medium text-zinc-600 dark:bg-[#23232c] dark:text-zinc-300">
                                  {thread.aiTag}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Hover Quick Triage */}
                          <div className="pointer-events-none absolute right-2 top-2 z-20 flex items-center gap-0.5 rounded-[7px] bg-white/95 p-0.5 opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-opacity duration-150 group-hover/item:pointer-events-auto group-hover/item:opacity-100 dark:bg-[#23232c] dark:shadow-none">
                            <button
                              type="button"
                              title={thread.bucket === "done" ? "Move to VIP" : "Done (E)"}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkDone(thread.id, rowRefs.current[thread.id]);
                              }}
                              className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-500 hover:bg-emerald-500/12 hover:text-emerald-600 dark:text-zinc-300 dark:hover:text-emerald-400"
                            >
                              <Check className="size-3.5" strokeWidth={2.2} />
                            </button>
                            <button
                              type="button"
                              title="Remind tomorrow"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSnooze(thread.id);
                              }}
                              className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                            >
                              <Clock className="size-3" strokeWidth={1.9} />
                            </button>
                            <button
                              type="button"
                              title={thread.starred ? "Unstar" : "Star"}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleStar(thread.id);
                              }}
                              className={cn(
                                "grid size-6 cursor-pointer place-items-center rounded-[5px]",
                                thread.starred
                                  ? "text-amber-500 hover:bg-amber-500/12"
                                  : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                              )}
                            >
                              <Star
                                className={cn("size-3", thread.starred && "fill-current")}
                                strokeWidth={1.9}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: FLOATING EXECUTIVE READER SHEET */}
        <main
          className={cn(
            "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white @[640px]:rounded-[12px] @[640px]:ring-1 @[640px]:ring-black/[0.06] dark:bg-[#141416] dark:@[640px]:ring-0",
            mobilePane === "reader" ? "flex" : "hidden @[640px]:flex"
          )}
        >
          <DitherTopAura stamp={ditherStamp} accentColor={accentHex} />

          {!activeThread ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="grid size-10 place-items-center rounded-[11px] bg-black/[0.045] text-zinc-400 dark:bg-[#1c1c22]">
                <Mail className="size-4.5" strokeWidth={1.75} />
              </span>
              <p className="mt-3 text-[13px] font-medium text-[#18181b] dark:text-zinc-200">
                Nothing selected
              </p>
              <p className="mt-0.5 text-[11.5px] text-zinc-500 dark:text-zinc-400">
                Press ⌘K for commands or pick a thread from the left.
              </p>
            </div>
          ) : (
            <>
              {/* Slim Reader Action Bar */}
              <div className="relative z-10 flex h-[44px] shrink-0 items-center justify-between border-b border-black/[0.055] px-5 dark:border-transparent">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMobilePane("list")}
                    className="mr-1 grid size-7 cursor-pointer place-items-center rounded-[6px] text-zinc-500 hover:bg-black/[0.05] @[640px]:hidden dark:text-zinc-400 dark:hover:bg-[#1c1c22]"
                  >
                    <ArrowLeft className="size-3.5" strokeWidth={1.9} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkDone(activeThread.id)}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f4f4f6] px-2.5 text-[11.5px] font-medium text-[#18181b] transition-colors hover:bg-[#eaeaee] dark:bg-[#1c1c22] dark:text-zinc-100 dark:hover:bg-[#23232c]"
                  >
                    {activeThread.bucket === "done" ? (
                      <>
                        <Inbox className="size-3.5" strokeWidth={1.85} />
                        <span>Move to VIP</span>
                      </>
                    ) : (
                      <>
                        <Check className="size-3.5" strokeWidth={2.1} />
                        <span>Done</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSnooze(activeThread.id)}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11.5px] text-zinc-500 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-white"
                  >
                    <Clock className="size-3.5" strokeWidth={1.8} />
                    <span className="hidden @[500px]:inline">Remind</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStar(activeThread.id)}
                    className={cn(
                      "grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors",
                      activeThread.starred
                        ? "text-amber-500 hover:bg-amber-500/10"
                        : "text-zinc-400 hover:bg-black/[0.045] hover:text-zinc-700 dark:hover:bg-[#1c1c22] dark:hover:text-zinc-200"
                    )}
                  >
                    <Star
                      className={cn("size-3.5", activeThread.starred && "fill-current")}
                      strokeWidth={1.85}
                    />
                  </button>
                </div>

                <CommandAiBeamButton
                  active={showTldr}
                  busy={summarizingAi}
                  label={showTldr ? "Hide Brief" : "AI Summary"}
                  busyLabel="Thinking..."
                  accentHex={accentHex}
                  onClick={() => {
                    if (summarizingAi) return;
                    if (soundEnabled) playSound("morph");
                    if (showTldr) {
                      setShowTldr(false);
                      return;
                    }
                    setSummarizingAi(true);
                    setDitherStamp((s) => s + 1);
                    window.setTimeout(() => {
                      setSummarizingAi(false);
                      setShowTldr(true);
                      if (soundEnabled) playSound("tick");
                    }, 1250);
                  }}
                />
              </div>

              {/* Scrollable Editorial Reading Surface (Centered Column) */}
              <div
                ref={scrollRef}
                style={{
                  maskImage:
                    "linear-gradient(to bottom, transparent 0px, black 6px, black calc(100% - 14px), transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0px, black 6px, black calc(100% - 14px), transparent 100%)",
                }}
                className="min-h-0 flex-1 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeThread.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.17, ease: SILK_EASE }}
                    className="mx-auto w-full max-w-[650px] space-y-4"
                  >
                    {/* Subject + AI Tag */}
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h1 className="text-[17px] font-semibold leading-[1.28] tracking-[-0.026em] text-[#111114] dark:text-white">
                        {activeThread.subject}
                      </h1>
                      <span className="rounded-full bg-[#f4f4f6] px-2.5 py-[2px] text-[10.5px] font-medium text-zinc-600 dark:bg-[#1c1c22] dark:text-zinc-300">
                        {activeThread.aiTag}
                      </span>
                    </div>

                    {/* Clean Architectural Timeline Divider */}
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-[6px] bg-[#f4f4f6] px-2 py-[2px] text-[10.5px] font-medium text-zinc-500 dark:bg-[#1c1c22] dark:text-zinc-400">
                        {activeThread.group}
                      </span>
                      <span className="h-px flex-1 bg-black/[0.055] dark:bg-[#1f1f27]" />
                    </div>

                    {/* Collapsible AI Summary Strip */}
                    <AnimatePresence initial={false}>
                      {showTldr && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18, ease: SILK_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="rounded-[11px] bg-[#f7f7f9] px-3.5 py-2.5 dark:bg-[#1c1c22]">
                            <p className="text-[12px] leading-[1.55] text-zinc-600 dark:text-zinc-300">
                              {activeThread.aiTldr}
                            </p>

                            {activeThread.quickReplies.length > 0 && (
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                {activeThread.quickReplies.map((qr) => (
                                  <button
                                    key={qr.id}
                                    type="button"
                                    onClick={() => {
                                      if (soundEnabled) playSound("morph");
                                      setDraft(qr.body);
                                      replyRef.current?.focus();
                                    }}
                                    className="inline-flex h-6 cursor-pointer items-center rounded-[6px] bg-white px-2.5 text-[10.5px] font-medium text-zinc-700 ring-1 ring-black/[0.06] shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] transition-colors hover:bg-zinc-50 dark:bg-[#23232c] dark:text-zinc-200 dark:ring-0 dark:shadow-none dark:hover:bg-[#2d2d38]"
                                  >
                                    {qr.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Clean Airy Message Stack */}
                    <div className="space-y-4">
                      {activeThread.messages.map((msg) => {
                        const isLatest = msg.id === latestMsgId;
                        const expanded = isLatest || Boolean(expandedMsgs[msg.id]);
                        const preview =
                          msg.body.find((p) => p.trim().length > 18) ??
                          msg.body.join(" ");
                        const mtgAccepted = msg.meeting
                          ? Boolean(acceptedMeetings[msg.meeting.id])
                          : false;

                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "transition-colors",
                              expanded
                                ? "dark:rounded-[12px] dark:bg-[#1c1c22] dark:p-4"
                                : "rounded-[9px] bg-[#f7f7f9] px-3 py-2 hover:bg-[#f1f1f4] dark:bg-[#18181e] dark:hover:bg-[#1c1c22]"
                            )}
                          >
                            <div
                              role={!isLatest ? "button" : undefined}
                              tabIndex={!isLatest ? 0 : undefined}
                              onClick={() => {
                                if (isLatest) return;
                                if (soundEnabled) playSound("tick");
                                setExpandedMsgs((p) => ({
                                  ...p,
                                  [msg.id]: !p[msg.id],
                                }));
                              }}
                              className={cn(
                                "flex items-start justify-between gap-3",
                                !isLatest && "cursor-pointer"
                              )}
                            >
                              <div className="flex min-w-0 items-start gap-3">
                                <PersonAvatar
                                  person={msg.from}
                                  size="md"
                                  className="mt-0.5"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="truncate text-[13px] font-semibold tracking-[-0.016em] text-[#111114] dark:text-white">
                                      {msg.from.name}
                                    </span>
                                    {msg.isMe && (
                                      <span className="rounded-[4px] bg-black/[0.05] px-1.5 py-[0.5px] text-[9.5px] text-zinc-500 dark:bg-[#23232c] dark:text-zinc-400">
                                        You
                                      </span>
                                    )}
                                    <span className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                                      · {msg.time}
                                    </span>
                                  </div>
                                  <div className="truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                                    {expanded
                                      ? `to ${msg.to.join(", ")}${msg.cc?.length ? ` · cc ${msg.cc.join(", ")}` : ""}`
                                      : preview}
                                  </div>
                                </div>
                              </div>

                              {!isLatest && (
                                <ChevronDown
                                  className={cn(
                                    "mt-1 size-3.5 shrink-0 text-zinc-400 transition-transform",
                                    expanded && "rotate-180"
                                  )}
                                  strokeWidth={1.85}
                                />
                              )}
                            </div>

                            {expanded && (
                              <div className="mt-2.5 space-y-3 pl-11 text-[12.5px] leading-[1.64] text-zinc-700 dark:text-zinc-300">
                                <div className="space-y-2">
                                  {msg.body.map((p, idx) => (
                                    <p key={idx} className="whitespace-pre-line">
                                      {p}
                                    </p>
                                  ))}
                                </div>

                                {/* Inline Calendar Invite Card */}
                                {msg.meeting && (
                                  <div className="flex max-w-[360px] items-center justify-between gap-3 rounded-[11px] border border-black/[0.065] bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:border-transparent dark:bg-[#23232c] dark:shadow-none">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300">
                                        <Calendar className="size-4" strokeWidth={1.85} />
                                      </span>
                                      <div className="min-w-0">
                                        <div className="truncate text-[12px] font-semibold tracking-[-0.012em] text-[#111114] dark:text-white">
                                          {msg.meeting.title}
                                        </div>
                                        <div className="mt-0.5 truncate text-[10.5px] tabular-nums text-zinc-500 dark:text-zinc-400">
                                          {msg.meeting.dateLabel} · {msg.meeting.timeRange}
                                        </div>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (soundEnabled) playSound("toggleOn");
                                        setAcceptedMeetings((p) => ({
                                          ...p,
                                          [msg.meeting!.id]: !p[msg.meeting!.id],
                                        }));
                                        showToast(
                                          mtgAccepted
                                            ? "Invite status reset"
                                            : `Accepted · ${msg.meeting!.title}`
                                        );
                                      }}
                                      className={cn(
                                        "inline-flex h-6.5 shrink-0 cursor-pointer items-center gap-1 rounded-[6.5px] px-2.5 text-[10.5px] font-medium transition-colors",
                                        mtgAccepted
                                          ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"
                                          : "bg-[#18181b] text-white hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416]"
                                      )}
                                    >
                                      {mtgAccepted && (
                                        <Check className="size-3" strokeWidth={2.4} />
                                      )}
                                      <span>{mtgAccepted ? "Accepted" : "Accept"}</span>
                                    </button>
                                  </div>
                                )}

                                {/* Airy Floating Attachment Cards with Emerald Ready Status */}
                                {msg.attachments && msg.attachments.length > 0 && (
                                  <div className="flex flex-wrap gap-2.5 pt-0.5">
                                    {msg.attachments.map((att) => (
                                      <button
                                        key={att.id}
                                        type="button"
                                        onClick={() => {
                                          if (soundEnabled) playSound("copy");
                                          showToast(`Downloaded ${att.name}`);
                                        }}
                                        className="group/att flex min-w-[205px] cursor-pointer items-center gap-2.5 rounded-[11px] border border-black/[0.065] bg-white px-3 py-2 text-left shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all hover:border-black/[0.12] dark:border-transparent dark:bg-[#23232c] dark:shadow-none dark:hover:bg-[#2a2a35]"
                                      >
                                        <FileBadge ext={att.ext} brand={att.brand} />
                                        <div className="min-w-0 flex-1">
                                          <div className="max-w-[155px] truncate text-[11.5px] font-medium text-[#111114] dark:text-zinc-100">
                                            {att.name}
                                          </div>
                                          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                                            <span>
                                              {att.size} {att.ext}
                                            </span>
                                            <span>·</span>
                                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                              <span className="size-1.5 rounded-full bg-emerald-500" />
                                              Ready
                                            </span>
                                          </div>
                                        </div>
                                        <Download
                                          className="size-3.5 shrink-0 text-zinc-300 transition-colors group-hover/att:text-[#111114] dark:text-zinc-500 dark:group-hover/att:text-white"
                                          strokeWidth={1.85}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* CENTERED DOUBLE-BEZEL SOFT DOCK COMPOSER */}
              <form
                onSubmit={handleSendReply}
                className="shrink-0 bg-white px-6 pb-3.5 pt-2 dark:bg-[#141416]"
              >
                <div className="mx-auto w-full max-w-[590px] rounded-[13px] bg-[#f4f4f6] p-[3.5px] ring-1 ring-black/[0.05] dark:bg-[#0f0f12] dark:ring-0">
                  <div className="rounded-[10px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:shadow-none">
                    {/* Mode Switcher + Monochrome Beam AI Button */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 rounded-[7px] bg-[#f4f4f6] p-[2px] dark:bg-[#141416]">
                        {(
                          [
                            { id: "reply", label: "Reply", icon: Reply },
                            { id: "reply-all", label: "All", icon: ReplyAll },
                            { id: "forward", label: "Forward", icon: Forward },
                          ] as const
                        ).map((m) => {
                          const Icon = m.icon;
                          const active = replyMode === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                if (soundEnabled) playSound("tick");
                                setReplyMode(m.id);
                              }}
                              className={cn(
                                "inline-flex h-5.5 cursor-pointer items-center gap-1 rounded-[5px] px-2 text-[10.5px] font-medium transition-colors",
                                active
                                  ? "bg-white text-[#111114] shadow-[0_1px_1.5px_rgba(0,0,0,0.05)] dark:bg-[#2a2a35] dark:text-white dark:shadow-none"
                                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                              )}
                            >
                              <Icon className="size-3" strokeWidth={1.85} />
                              <span>{m.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <CommandAiBeamButton
                        active={draft.trim().length > 0}
                        busy={draftingAi}
                        label={draft.trim().length > 0 ? "AI Polish" : "AI Draft"}
                        busyLabel="Drafting..."
                        accentHex={accentHex}
                        onClick={handleAiDraft}
                      />
                    </div>

                  {/* Forward Recipient Input */}
                  <AnimatePresence initial={false}>
                    {replyMode === "forward" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.14, ease: SILK_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 flex items-center gap-2 rounded-[7px] bg-[#f6f6f8] px-2.5 py-1.5 text-[11.5px] dark:bg-[#141416]">
                          <span className="text-[10.5px] text-zinc-400">To</span>
                          <input
                            type="email"
                            value={forwardTo}
                            onChange={(e) => setForwardTo(e.target.value)}
                            placeholder="recipient@fadeui.com"
                            className="w-full bg-transparent text-[#111114] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Comfortable 2-Row Textarea */}
                  <textarea
                    ref={replyRef}
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSendReply();
                      }
                    }}
                    placeholder={
                      replyMode === "forward"
                        ? "Add a forwarding note..."
                        : `Reply to ${activeThread.sender.name}...`
                    }
                    className="mt-2 w-full resize-none bg-transparent text-[12.5px] leading-[1.52] text-[#111114] outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />

                  {stagedFiles.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {stagedFiles.map((att) => (
                        <span
                          key={att.id}
                          className="inline-flex items-center gap-1 rounded-[5px] bg-[#f4f4f6] px-2 py-0.5 text-[10.5px] text-zinc-700 dark:bg-[#23232c] dark:text-zinc-300"
                        >
                          <span className="max-w-[130px] truncate">{att.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setStagedFiles((p) => p.filter((x) => x.id !== att.id))
                            }
                            className="cursor-pointer text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
                          >
                            <X className="size-2.5" strokeWidth={2.2} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="mt-1.5 flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <input
                        ref={fileRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          if (!e.target.files?.length) return;
                          const added: CommandMailAttachment[] = Array.from(
                            e.target.files
                          ).map((f) => ({
                            id: `f_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                            name: f.name,
                            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                            ext: f.name.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE",
                          }));
                          setStagedFiles((p) => [...p, ...added]);
                          if (soundEnabled) playSound("tick");
                        }}
                      />
                      <button
                        type="button"
                        title="Attach file"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-[11px] text-zinc-500 transition-colors hover:bg-black/[0.045] hover:text-[#111114] dark:text-zinc-400 dark:hover:bg-[#2a2a35] dark:hover:text-white"
                      >
                        <Paperclip className="size-3.5" strokeWidth={1.85} />
                        <span>Attach</span>
                      </button>
                      {(draft.trim() || stagedFiles.length > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            if (soundEnabled) playSound("tick");
                            setDraft("");
                            setStagedFiles([]);
                          }}
                          className="inline-flex h-6.5 cursor-pointer items-center rounded-[6px] px-1.5 text-[11px] text-zinc-400 hover:bg-black/[0.045] hover:text-zinc-700 dark:hover:bg-[#2a2a35] dark:hover:text-zinc-200"
                        >
                          Discard
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={!draft.trim() && stagedFiles.length === 0}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#18181b] px-3 text-[11px] font-medium text-white transition-all hover:bg-[#27272a] disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#f4f4f5] dark:text-[#141416] dark:hover:bg-white"
                    >
                      <span>{replyMode === "forward" ? "Forward" : "Send"}</span>
                      <ArrowUp className="size-3" strokeWidth={2.2} />
                    </button>
                  </div>
                  </div>
                </div>
              </form>
            </>
          )}
        </main>
      </div>

      {/* Command Palette (⌘K) */}
      <MailCommandPalette
        open={paletteOpen}
        soundEnabled={soundEnabled}
        onClose={() => setPaletteOpen(false)}
        onAction={(act) => {
          if (act.type === "compose") {
            setComposeOpen(true);
          } else if (act.type === "done-current" && activeThread) {
            handleMarkDone(activeThread.id);
          } else if (act.type === "mark-all-read") {
            setThreads((prev) =>
              prev.map((t) => (t.bucket === bucket ? { ...t, unread: false } : t))
            );
            showToast("All threads marked as read");
          } else if (act.type === "switch-bucket" && act.bucket) {
            setBucket(act.bucket);
          }
        }}
      />

      {/* Quick Compose Sheet */}
      <QuickComposeSheet
        open={composeOpen}
        soundEnabled={soundEnabled}
        onClose={() => setComposeOpen(false)}
        onSend={({ to, subject, body }) => {
          if (soundEnabled) playSound("toggleOn");
          const created: CommandMailThread = {
            id: `cm_sent_${Date.now()}`,
            bucket: "team",
            group: "Today",
            subject,
            snippet: body,
            aiTag: "Sent",
            aiTldr: `Sent to ${to}.`,
            quickReplies: [],
            unread: false,
            starred: false,
            updatedAt: "Just now",
            sender: VIKAS_USER,
            messages: [
              {
                id: `cmm_s_${Date.now()}`,
                from: VIKAS_USER,
                to: [to],
                time: "Just now",
                body: body.split("\n"),
                isMe: true,
              },
            ],
          };
          setThreads((prev) => [created, ...prev]);
          setBucket("team");
          setActiveId(created.id);
          setComposeOpen(false);
          showToast(`Sent to ${to}`);
        }}
      />

      {/* Floating Undo Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: SILK_EASE }}
            className="absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-[9px] bg-[#18181b] px-3.5 py-2 text-[11.5px] text-white shadow-[0_12px_28px_rgba(0,0,0,0.22)] dark:bg-[#23232c]"
          >
            <span>{toast.message}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={toast.onUndo}
                style={{ color: "var(--cm-accent)" }}
                className="cursor-pointer font-medium hover:underline"
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CommandMailBlock;
