"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  Download,
  Forward,
  Inbox,
  Mail,
  MailOpen,
  Paperclip,
  Reply,
  ReplyAll,
  Send,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { MAIL_LABELS, SILK_EASE, SNOOZE_PRESETS } from "./constants";
import { AttachmentIcon, MailAvatar } from "./icons";
import type {
  AiReplyTone,
  MailAttachment,
  MailLabelId,
  MailThread,
} from "./types";

interface MailReaderProps {
  thread: MailThread | null;
  accentHex: string;
  soundEnabled: boolean;
  ditherStamp: number;
  replyInputRef: React.RefObject<HTMLTextAreaElement | null>;
  onBackMobile?: () => void;
  onArchive: () => void;
  onMoveToInbox: () => void;
  onDelete: () => void;
  onToggleStar: () => void;
  onToggleRead: () => void;
  onSnooze: (label: string) => void;
  onToggleLabel: (label: MailLabelId) => void;
  onToggleActionItem: (actionId: string) => void;
  onSendDraft?: () => void;
  onSendReply: (payload: {
    mode: "reply" | "reply-all" | "forward";
    to?: string;
    body: string;
    attachments: MailAttachment[];
  }) => void;
  onNotify: (msg: string) => void;
}

const LABEL_MAP = Object.fromEntries(MAIL_LABELS.map((l) => [l.id, l]));

/** Silky Light-Gradient AI Button (Zero Purple) — smooth opacity crossfade when typing, zero width jitter, glass shimmer & blur-fade text morph */
function AiBeamButton({
  active,
  busy,
  label,
  busyLabel,
  onClick,
}: {
  active: boolean;
  busy: boolean;
  label: string;
  busyLabel: string;
  onClick: () => void;
}) {
  const isEngaged = active || busy;
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      type="button"
      onClick={onClick}
      className={cn(
        "relative inline-flex h-6.5 min-w-[88px] cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full px-2.5 text-[10.5px] font-medium text-[#18181b] ring-1 transition-shadow duration-300 dark:text-zinc-100 dark:ring-0",
        isEngaged
          ? "ring-black/[0.11] shadow-[0_2px_8px_rgba(56,189,248,0.18)]"
          : "ring-black/[0.065] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:ring-black/[0.11]"
      )}
    >
      {/* Layer 1: Idle soft sky-slate to warm-sand gradient (ZERO purple) */}
      <span
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(108deg, #dcebff 0%, #e7eef4 50%, #f8e5cc 100%)",
        }}
        className="pointer-events-none absolute inset-0 dark:hidden"
      />
      <span
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(108deg, #1e293b 0%, #263140 52%, #332a22 100%)",
        }}
        className="pointer-events-none absolute inset-0 hidden dark:block"
      />

      {/* Layer 2: Engaged darker sky-teal-amber gradient (smooth opacity crossfade!) */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isEngaged ? 1 : 0 }}
        transition={{ duration: 0.35, ease: SILK_EASE }}
        style={{
          backgroundImage:
            "linear-gradient(108deg, #a7cdfd 0%, #b7dfe8 50%, #f4c68e 100%)",
        }}
        className="pointer-events-none absolute inset-0 dark:hidden"
      />
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isEngaged ? 1 : 0 }}
        transition={{ duration: 0.35, ease: SILK_EASE }}
        style={{
          backgroundImage:
            "linear-gradient(108deg, #254169 0%, #264a56 52%, #593e24 100%)",
        }}
        className="pointer-events-none absolute inset-0 hidden dark:block"
      />

      {/* Silky Glass Shimmer Sweep when busy */}
      <AnimatePresence>
        {busy && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-130%", opacity: 0 }}
            animate={{ x: "230%", opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              x: { duration: 1.0, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 0.2 },
            }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/25"
          />
        )}
      </AnimatePresence>

      <Cpu
        className={cn(
          "relative z-10 size-3 shrink-0 transition-transform duration-300",
          busy && "scale-105"
        )}
        strokeWidth={1.9}
      />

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
    </motion.button>
  );
}

export function MailReader({
  thread,
  accentHex,
  soundEnabled,
  ditherStamp,
  replyInputRef,
  onBackMobile,
  onArchive,
  onMoveToInbox,
  onDelete,
  onToggleStar,
  onToggleRead,
  onSnooze,
  onToggleLabel,
  onToggleActionItem,
  onSendDraft,
  onSendReply,
  onNotify,
}: MailReaderProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const snoozeRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);

  const [showBrief, setShowBrief] = useState(true);
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [labelOpen, setLabelOpen] = useState(false);
  const [expandedMsgIds, setExpandedMsgIds] = useState<Record<string, boolean>>({});
  const [replyMode, setReplyMode] = useState<"reply" | "reply-all" | "forward">("reply");
  const [forwardTo, setForwardTo] = useState("");
  const [draft, setDraft] = useState("");
  const [stagedAttachments, setStagedAttachments] = useState<MailAttachment[]>([]);
  const [rewritingTone, setRewritingTone] = useState<AiReplyTone | "draft" | null>(null);
  const [localStamp, setLocalStamp] = useState(0);

  // Reset per-thread transient UI cleanly when switching thread
  useEffect(() => {
    setSnoozeOpen(false);
    setLabelOpen(false);
    setExpandedMsgIds({});
    setDraft("");
    setForwardTo("");
    setStagedAttachments([]);
    setReplyMode("reply");
    setRewritingTone(null);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [thread?.id]);

  // Close popovers on outside click / Escape
  useEffect(() => {
    if (!snoozeOpen && !labelOpen) return;
    const onDown = (e: MouseEvent) => {
      if (snoozeOpen && !snoozeRef.current?.contains(e.target as Node)) {
        setSnoozeOpen(false);
      }
      if (labelOpen && !labelRef.current?.contains(e.target as Node)) {
        setLabelOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSnoozeOpen(false);
        setLabelOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [snoozeOpen, labelOpen]);

  if (!thread) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center dark:bg-[#141416]">
        <span className="grid size-10 place-items-center rounded-[11px] bg-black/[0.045] text-zinc-400 dark:bg-[#1c1c22] dark:text-zinc-500">
          <Mail className="size-4.5" strokeWidth={1.75} />
        </span>
        <p className="mt-3 text-[13px] font-medium text-[#18181b] dark:text-zinc-200">
          Select a conversation
        </p>
        <p className="mt-1 text-[11.5px] text-zinc-500 dark:text-zinc-400">
          Press J / K to navigate or C to compose a new message.
        </p>
      </div>
    );
  }

  const lastMessageId = thread.messages[thread.messages.length - 1]?.id;

  const handleApplyQuickDraft = (body: string) => {
    if (soundEnabled) playSound("morph");
    setDraft(body);
    setLocalStamp((s) => s + 1);
    window.setTimeout(() => replyInputRef.current?.focus(), 40);
  };

  const handleToneRewrite = (tone: AiReplyTone | "draft") => {
    if (rewritingTone) return;
    if (soundEnabled) playSound("morph");
    setRewritingTone(tone);
    setLocalStamp((s) => s + 1);
    const firstName = thread.sender.name.split(" ")[0];
    const base = draft.trim();

    window.setTimeout(() => {
      if (tone === "draft") {
        const smart = thread.aiBrief.quickDrafts[0]?.body;
        setDraft(
          smart ||
            `Hi ${firstName},\n\nThanks for the update on "${thread.subject}". Everything looks good on my end — let's move forward.`
        );
      } else if (tone === "concise") {
        setDraft(
          base
            ? `Hi ${firstName} — confirmed on my end. ${base.split(".")[0].trim()}. Let's proceed today.`
            : `Hi ${firstName} — looks great, approved from my side. Ready to proceed today.`
        );
      } else if (tone === "warm") {
        setDraft(
          base
            ? `Hey ${firstName}, really appreciate the thoughtful update! ${base} Happy to jump on a quick call if anything else comes up.`
            : `Hey ${firstName}, thanks so much for sending this over! Everything looks super clean — happy to move forward whenever you're ready.`
        );
      } else {
        setDraft(
          base
            ? `${firstName} — aligned. ${base} Next step: finalize and ship by EOD.`
            : `${firstName} — aligned on all points. Please proceed and ping me once it's live.`
        );
      }
      setRewritingTone(null);
      if (soundEnabled) playSound("tick");
    }, 360);
  };

  const handlePickFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: MailAttachment[] = Array.from(files).map((f) => ({
      id: `ratt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      size:
        f.size < 1024 * 1024
          ? `${Math.max(1, Math.round(f.size / 1024))} KB`
          : `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
      ext: f.name.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE",
    }));
    setStagedAttachments((prev) => [...prev, ...next]);
    if (soundEnabled) playSound("tick");
  };

  const handleSubmitReply = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() && stagedAttachments.length === 0) return;
    if (replyMode === "forward" && !forwardTo.trim()) {
      onNotify("Enter a recipient email to forward");
      return;
    }
    onSendReply({
      mode: replyMode,
      to: replyMode === "forward" ? forwardTo.trim() : undefined,
      body: draft.trim() || "Attached files for review.",
      attachments: stagedAttachments,
    });
    setDraft("");
    setForwardTo("");
    setStagedAttachments([]);
    setReplyMode("reply");
    setLocalStamp((s) => s + 1);
    window.setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 60);
  };

  const canMoveToInbox =
    thread.folder === "archive" ||
    thread.folder === "snoozed" ||
    thread.folder === "trash";
  const latestCc = thread.messages[thread.messages.length - 1]?.cc ?? [];

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-white dark:bg-[#141416]">
      {/* Subtle 1.1px Bayer Micro-Pixel Top Aura on Thread Switch / AI Action */}
      <DitherTopAura stamp={ditherStamp + localStamp} accentColor={accentHex} />

      {/* Top Action Toolbar */}
      <div className="relative z-20 flex h-[48px] shrink-0 items-center justify-between gap-2 border-b border-black/[0.06] px-4 dark:border-transparent dark:bg-[#141416]">
        <div className="flex items-center gap-1">
          {onBackMobile && (
            <button
              type="button"
              onClick={onBackMobile}
              aria-label="Back to thread list"
              className="mr-1 grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-black/[0.05] hover:text-[#18181b] @[640px]:hidden dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-white"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.9} />
            </button>
          )}

          {canMoveToInbox ? (
            <button
              type="button"
              title="Move to Inbox"
              onClick={onMoveToInbox}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] text-zinc-600 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-300 dark:hover:bg-[#1c1c22] dark:hover:text-white"
            >
              <Inbox className="size-3.5" strokeWidth={1.8} />
              <span className="hidden @[480px]:inline">Move to Inbox</span>
            </button>
          ) : (
            <button
              type="button"
              title="Archive (E)"
              onClick={onArchive}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] text-zinc-600 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-300 dark:hover:bg-[#1c1c22] dark:hover:text-white"
            >
              <Archive className="size-3.5" strokeWidth={1.8} />
              <span className="hidden @[480px]:inline">Archive</span>
            </button>
          )}

          {thread.folder === "drafts" && onSendDraft && (
            <button
              type="button"
              onClick={onSendDraft}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#18181b] px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416] dark:hover:bg-white"
            >
              <Send className="size-3" strokeWidth={1.9} />
              <span>Send draft</span>
            </button>
          )}

          {/* Snooze Popover */}
          <div ref={snoozeRef} className="relative">
            <button
              type="button"
              title="Snooze"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setSnoozeOpen((v) => !v);
                setLabelOpen(false);
              }}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] transition-colors",
                snoozeOpen
                  ? "bg-black/[0.06] text-[#18181b] dark:bg-[#23232c] dark:text-white"
                  : "text-zinc-600 hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-300 dark:hover:bg-[#1c1c22] dark:hover:text-white"
              )}
            >
              <Clock className="size-3.5" strokeWidth={1.8} />
              <span className="hidden @[540px]:inline">Snooze</span>
            </button>

            <AnimatePresence>
              {snoozeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 3, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: SILK_EASE }}
                  className="absolute left-0 top-full z-30 mt-1.5 w-[204px] rounded-[10px] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.07] dark:bg-[#23232c] dark:shadow-[0_14px_36px_rgba(0,0,0,0.55)] dark:ring-0"
                >
                  <div className="px-2 py-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                    Snooze until
                  </div>
                  {SNOOZE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSnoozeOpen(false);
                        onSnooze(`${preset.label} · ${preset.meta}`);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-[11.5px] text-zinc-700 transition-colors hover:bg-black/[0.045] dark:text-zinc-200 dark:hover:bg-[#2d2d38]"
                    >
                      <span>{preset.label}</span>
                      <span className="text-[10.5px] tabular-nums text-zinc-400">
                        {preset.meta}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Label Popover */}
          <div ref={labelRef} className="relative">
            <button
              type="button"
              title="Labels"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setLabelOpen((v) => !v);
                setSnoozeOpen(false);
              }}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors",
                labelOpen
                  ? "bg-black/[0.06] text-[#18181b] dark:bg-[#23232c] dark:text-white"
                  : "text-zinc-500 hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-white"
              )}
            >
              <Tag className="size-3.5" strokeWidth={1.8} />
            </button>

            <AnimatePresence>
              {labelOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 3, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: SILK_EASE }}
                  className="absolute left-0 top-full z-30 mt-1.5 w-[164px] rounded-[10px] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.07] dark:bg-[#23232c] dark:shadow-[0_14px_36px_rgba(0,0,0,0.55)] dark:ring-0"
                >
                  <div className="px-2 py-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                    Toggle labels
                  </div>
                  {MAIL_LABELS.map((lbl) => {
                    const has = thread.labels.includes(lbl.id);
                    return (
                      <button
                        key={lbl.id}
                        type="button"
                        onClick={() => onToggleLabel(lbl.id)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-[11.5px] text-zinc-700 transition-colors hover:bg-black/[0.045] dark:text-zinc-200 dark:hover:bg-[#2d2d38]"
                      >
                        <span className="flex items-center gap-2">
                          <span className={cn("size-2 rounded-full", lbl.dot)} />
                          <span>{lbl.label}</span>
                        </span>
                        {has && (
                          <Check className="size-3 text-emerald-500" strokeWidth={2.4} />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            title={thread.unread ? "Mark read" : "Mark unread"}
            onClick={onToggleRead}
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-white"
          >
            {thread.unread ? (
              <MailOpen className="size-3.5" strokeWidth={1.8} />
            ) : (
              <Mail className="size-3.5" strokeWidth={1.8} />
            )}
          </button>

          <button
            type="button"
            title={thread.folder === "trash" ? "Delete permanently" : "Move to trash"}
            onClick={onDelete}
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 className="size-3.5" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title={thread.starred ? "Unstar (S)" : "Star (S)"}
            onClick={onToggleStar}
            className={cn(
              "grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors",
              thread.starred
                ? "text-amber-500 hover:bg-amber-500/10"
                : "text-zinc-400 hover:bg-black/[0.045] hover:text-zinc-700 dark:hover:bg-[#1c1c22] dark:hover:text-zinc-200"
            )}
          >
            <Star
              className={cn("size-3.5", thread.starred && "fill-current")}
              strokeWidth={1.85}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playSound("tick");
              setShowBrief((v) => !v);
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
              showBrief
                ? "bg-black/[0.06] text-[#18181b] dark:bg-[#23232c] dark:text-white"
                : "text-zinc-500 hover:bg-black/[0.04] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#1c1c22] dark:hover:text-zinc-200"
            )}
          >
            <Cpu className="size-3" strokeWidth={1.85} />
            <span>AI Brief</span>
          </button>
        </div>
      </div>

      {/* Scrollable Reading Surface */}
      <div
        ref={scrollRef}
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 6px, black calc(100% - 14px), transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 6px, black calc(100% - 14px), transparent 100%)",
        }}
        className="min-h-0 flex-1 overflow-y-auto px-5 py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={thread.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="space-y-3"
          >
            {/* Subject Header */}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-[16.5px] font-semibold leading-[1.3] tracking-[-0.026em] text-[#111114] dark:text-white">
                {thread.subject}
              </h1>
              <div className="flex flex-wrap items-center gap-1.5">
                {thread.labels.map((id) => {
                  const meta = LABEL_MAP[id];
                  if (!meta) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f4f4f6] px-2 py-[2px] text-[10.5px] font-normal text-zinc-600 dark:bg-[#1c1c22] dark:text-zinc-300"
                    >
                      <span className={cn("size-1.5 rounded-full", meta.dot)} />
                      {meta.label}
                    </span>
                  );
                })}
                <span className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  {thread.messages.length}{" "}
                  {thread.messages.length === 1 ? "message" : "messages"}
                </span>
              </div>
            </div>

            {/* Compact Collapsible AI Brief Card */}
            <AnimatePresence initial={false}>
              {showBrief && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="overflow-hidden"
                >
                  <div className="rounded-[11px] bg-[#f6f6f8] px-3.5 py-2.5 dark:bg-[#1c1c22]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Cpu
                          className="size-3.5 text-zinc-500 dark:text-zinc-400"
                          strokeWidth={1.85}
                        />
                        <span className="text-[11.5px] font-medium tracking-[-0.012em] text-[#18181b] dark:text-white">
                          AI Brief
                        </span>
                        <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] text-zinc-500 dark:bg-[#23232c] dark:text-zinc-400">
                          {thread.aiBrief.intent}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBrief(false)}
                        className="cursor-pointer text-[10.5px] text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        Hide
                      </button>
                    </div>

                    {/* Summary Line */}
                    <p className="mt-1.5 text-[11.5px] leading-[1.52] text-zinc-600 dark:text-zinc-300">
                      {thread.aiBrief.summary.join(" ")}
                    </p>

                    {/* Compact Checkable Action Items + Smart Reply Chips */}
                    {(thread.aiBrief.actionItems.length > 0 ||
                      thread.aiBrief.quickDrafts.length > 0) && (
                      <div className="mt-2.5 flex flex-col gap-2 border-t border-black/[0.05] pt-2 dark:border-transparent dark:pt-1.5">
                        {thread.aiBrief.actionItems.length > 0 && (
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {thread.aiBrief.actionItems.map((act) => (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => onToggleActionItem(act.id)}
                                className="inline-flex cursor-pointer items-center gap-1.5 text-left text-[11px] transition-colors hover:text-[#18181b] dark:hover:text-white"
                              >
                                <span
                                  style={
                                    act.done
                                      ? { backgroundColor: "var(--mail-accent)" }
                                      : undefined
                                  }
                                  className={cn(
                                    "grid size-3.5 shrink-0 place-items-center rounded-[4px] transition-colors",
                                    act.done
                                      ? "text-white"
                                      : "bg-black/[0.07] dark:bg-[#23232c]"
                                  )}
                                >
                                  {act.done && (
                                    <Check className="size-2.5" strokeWidth={2.6} />
                                  )}
                                </span>
                                <span
                                  className={cn(
                                    act.done
                                      ? "text-zinc-400 line-through dark:text-zinc-500"
                                      : "text-zinc-700 dark:text-zinc-300"
                                  )}
                                >
                                  {act.text}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {thread.aiBrief.quickDrafts.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {thread.aiBrief.quickDrafts.map((qd) => (
                              <button
                                key={qd.id}
                                type="button"
                                onClick={() => handleApplyQuickDraft(qd.body)}
                                className="inline-flex h-6 cursor-pointer items-center rounded-[6px] bg-white px-2 text-[10.5px] font-medium text-zinc-700 ring-1 ring-black/[0.05] shadow-[0_1px_1.5px_rgba(0,0,0,0.03)] transition-colors hover:bg-zinc-50 dark:bg-[#23232c] dark:text-zinc-200 dark:ring-0 dark:shadow-none dark:hover:bg-[#2c2c37]"
                              >
                                {qd.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message Thread Stack — Calm Hairline Hierarchy */}
            <div className="divide-y divide-black/[0.055] dark:divide-transparent dark:space-y-2">
              {thread.messages.map((msg) => {
                const isLatest = msg.id === lastMessageId;
                const expanded = isLatest || Boolean(expandedMsgIds[msg.id]);
                const collapsedPreview =
                  msg.body.find((p) => p.trim().length > 18) ??
                  msg.body.join(" ");

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "transition-colors",
                      expanded
                        ? "py-3.5 first:pt-1 dark:rounded-[11px] dark:bg-[#1c1c22] dark:p-4"
                        : "rounded-[9px] px-2.5 py-2 hover:bg-[#f6f6f8] dark:bg-[#18181e] dark:px-3.5 dark:py-2.5 dark:hover:bg-[#1c1c22]"
                    )}
                  >
                    {/* Message Header */}
                    <div
                      role={!isLatest ? "button" : undefined}
                      tabIndex={!isLatest ? 0 : undefined}
                      onClick={() => {
                        if (isLatest) return;
                        if (soundEnabled) playSound("tick");
                        setExpandedMsgIds((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }));
                      }}
                      className={cn(
                        "flex items-center justify-between gap-3",
                        !isLatest && "cursor-pointer"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MailAvatar participant={msg.from} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[12.5px] font-semibold tracking-[-0.015em] text-[#111114] dark:text-white">
                              {msg.from.name}
                            </span>
                            {msg.isMe && (
                              <span className="rounded-[4px] bg-black/[0.05] px-1.5 py-[0.5px] text-[9.5px] text-zinc-500 dark:bg-[#23232c] dark:text-zinc-400">
                                You
                              </span>
                            )}
                          </div>
                          {expanded ? (
                            <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                              to {msg.to.join(", ")}
                              {msg.cc && msg.cc.length > 0
                                ? ` · cc ${msg.cc.join(", ")}`
                                : ""}
                            </div>
                          ) : (
                            <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                              {collapsedPreview}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                        <span>{msg.timestamp}</span>
                        {!isLatest && (
                          <ChevronDown
                            className={cn(
                              "size-3.5 transition-transform duration-150",
                              expanded && "rotate-180"
                            )}
                            strokeWidth={1.85}
                          />
                        )}
                      </div>
                    </div>

                    {/* Expanded Body + Attachments */}
                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18, ease: SILK_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3.5 space-y-2.5 text-[12.5px] leading-[1.62] text-zinc-700 dark:text-zinc-300">
                            {msg.body.map((para, i) => (
                              <p key={i} className="whitespace-pre-line">
                                {para}
                              </p>
                            ))}
                          </div>

                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {msg.attachments.map((att) => (
                                <button
                                  key={att.id}
                                  type="button"
                                  onClick={() => {
                                    if (soundEnabled) playSound("copy");
                                    onNotify(`Downloaded ${att.name}`);
                                  }}
                                  className="group/att flex cursor-pointer items-center gap-2.5 rounded-[9px] bg-[#f6f6f8] px-2.5 py-2 text-left transition-colors hover:bg-[#ededf1] dark:bg-[#23232c] dark:hover:bg-[#2b2b36]"
                                >
                                  <AttachmentIcon
                                    ext={att.ext}
                                    brand={att.brand}
                                  />
                                  <div className="min-w-0">
                                    <div className="max-w-[165px] truncate text-[11.5px] font-medium text-[#18181b] dark:text-zinc-100">
                                      {att.name}
                                    </div>
                                    <div className="text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                                      {att.ext} · {att.size}
                                    </div>
                                  </div>
                                  <Download
                                    className="ml-1 size-3.5 shrink-0 text-zinc-400 transition-colors group-hover/att:text-[#18181b] dark:group-hover/att:text-white"
                                    strokeWidth={1.85}
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Centered, Balanced Floating Reply / Forward Composer */}
      <form
        onSubmit={handleSubmitReply}
        className="shrink-0 bg-white px-6 pb-4 pt-2 dark:bg-[#141416]"
      >
        <div className="mx-auto w-full max-w-[600px] rounded-[13px] border border-black/[0.08] bg-white px-3.5 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition-all focus-within:border-black/[0.15] focus-within:shadow-[0_4px_16px_rgba(0,0,0,0.06)] dark:border-transparent dark:bg-[#1c1c22] dark:shadow-none dark:focus-within:bg-[#202028]">
          {/* Slim Top Mode + Subtle Gradient AI Pill */}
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

            <div className="flex items-center gap-1">
              <AiBeamButton
                active={draft.trim().length > 0}
                busy={rewritingTone === "draft"}
                label={draft.trim().length > 0 ? "AI Polish" : "AI Draft"}
                busyLabel="Drafting..."
                onClick={() => handleToneRewrite("draft")}
              />
              {(["concise", "warm", "direct"] as const).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => handleToneRewrite(tone)}
                  className={cn(
                    "hidden h-6 cursor-pointer rounded-[6px] px-1.5 text-[10.5px] capitalize transition-colors @[460px]:inline-flex @[460px]:items-center",
                    rewritingTone === tone
                      ? "bg-black/[0.06] font-medium text-[#111114] dark:bg-[#2a2a35] dark:text-white"
                      : "text-zinc-400 hover:bg-black/[0.04] hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-[#2a2a35] dark:hover:text-zinc-200"
                  )}
                >
                  {rewritingTone === tone ? "Refining..." : tone}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Recipient Row for Forward / Reply All */}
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
                  <span className="shrink-0 text-[10.5px] text-zinc-400">To</span>
                  <input
                    type="email"
                    value={forwardTo}
                    onChange={(e) => setForwardTo(e.target.value)}
                    placeholder="colleague@fadeui.com"
                    className="w-full bg-transparent text-[#111114] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                  />
                </div>
              </motion.div>
            )}

            {replyMode === "reply-all" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.14, ease: SILK_EASE }}
                className="overflow-hidden"
              >
                <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                  <span className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-[1px] dark:bg-[#23232c]">
                    To: {thread.sender.email}
                  </span>
                  {latestCc.map((ccEmail) => (
                    <span
                      key={ccEmail}
                      className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-[1px] dark:bg-[#23232c]"
                    >
                      Cc: {ccEmail}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Balanced Textarea */}
          <textarea
            ref={replyInputRef}
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleSubmitReply();
              }
            }}
            placeholder={
              replyMode === "forward"
                ? "Add a note before forwarding..."
                : `Reply to ${thread.sender.name}...`
            }
            className="mt-2 w-full resize-none bg-transparent text-[12.5px] leading-[1.52] text-[#111114] outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />

          {/* Staged Attachments */}
          {stagedAttachments.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {stagedAttachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f4f4f6] px-2 py-0.5 text-[10.5px] text-zinc-700 dark:bg-[#23232c] dark:text-zinc-300"
                >
                  <span className="max-w-[130px] truncate">{att.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setStagedAttachments((prev) =>
                        prev.filter((a) => a.id !== att.id)
                      )
                    }
                    className="cursor-pointer text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
                  >
                    <X className="size-2.5" strokeWidth={2.2} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Bottom Controls */}
          <div className="mt-1.5 flex items-center justify-between pt-1">
            <div className="flex items-center gap-1">
              <input
                ref={fileRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handlePickFiles(e.target.files)}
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
              {(draft.trim() || stagedAttachments.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playSound("tick");
                    setDraft("");
                    setStagedAttachments([]);
                  }}
                  className="inline-flex h-6.5 cursor-pointer items-center rounded-[6px] px-1.5 text-[11px] text-zinc-400 transition-colors hover:bg-black/[0.045] hover:text-zinc-700 dark:hover:bg-[#2a2a35] dark:hover:text-zinc-200"
                >
                  Discard
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!draft.trim() && stagedAttachments.length === 0}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#18181b] px-3 text-[11px] font-medium text-white transition-all hover:bg-[#27272a] disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#f4f4f5] dark:text-[#141416] dark:hover:bg-white"
            >
              <span>{replyMode === "forward" ? "Forward" : "Send"}</span>
              <ArrowUp className="size-3" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
