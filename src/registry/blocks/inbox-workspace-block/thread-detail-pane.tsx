"use client";


import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUp, Check, Clock, GitBranch, GitCommitHorizontal, Inbox, MailOpen, MessageSquare, PanelRight, StickyNote, UserCheck } from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { REPLY_MODES, SILK_EASE, SLASH_MACROS, SPRING_SNAPPY, STREAMS } from "./constants";
import type { ReplyModeId } from "./types";
import type { ThreadDetailPaneProps } from "./thread-detail-pane-types";
import { MorphText, EditorialMessageRow } from "./parts";

export function ThreadDetailPane({
  thread,
  auraStamp,
  justSentMsgId,
  accentColor,
  soundEnabled,
  interactive,
  replyInputRef,
  onSendReply,
  onArchive,
  onSnooze,
  onToggleUnread,
  onModeWave,
}: ThreadDetailPaneProps) {
  const uid = useId();
  const [draft, setDraft] = useState("");
  const [replyMode, setReplyMode] = useState<ReplyModeId>("reply");
  const [macrosOpen, setMacrosOpen] = useState(false);
  const [hoveredMacroIdx, setHoveredMacroIdx] = useState(0);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const composerRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (justSentMsgId) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [justSentMsgId]);

  useEffect(() => {
    if (!macrosOpen) return;
    const onDown = (e: MouseEvent) => {
      if (composerRef.current && !composerRef.current.contains(e.target as Node)) {
        setMacrosOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [macrosOpen]);

  const handleCopy = (id: string, text: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500);
  };

  const submitReply = (text: string) => {
    if (!interactive || !thread || !text.trim()) return;
    onSendReply(thread.id, text.trim(), replyMode);
    setDraft("");
    setMacrosOpen(false);
  };

  const streamMeta = thread
    ? STREAMS.find((s) => s.id === thread.stream) ?? STREAMS[0]
    : STREAMS[0];

  return (
    /* EXACT AI WORKSPACE FLOATING PURE-WHITE SHEET: TIGHT 6PX MARGIN + 10PX RADIUS + SUBTLE RING */
    <div className="relative flex h-full min-w-0 overflow-hidden bg-white @min-[700px]:my-1.5 @min-[700px]:mr-1.5 @min-[700px]:ml-0 @min-[700px]:h-[calc(100%-12px)] @min-[700px]:rounded-[10px] @min-[700px]:shadow-[0_1px_2px_rgba(15,23,42,0.035)] @min-[700px]:ring-1 @min-[700px]:ring-black/[0.045] dark:bg-[#16161b] dark:shadow-none dark:ring-0">
      {/* Zero initial beam — Bayer 4x4 silky dither wave ONLY on triage / mode toggle / reply */}
      <DitherTopAura
        stamp={auraStamp}
        accentColor={thread?.streamDot || accentColor}
        roundedClassName="@min-[700px]:rounded-[10px]"
      />

      {!thread ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="grid size-9 place-items-center rounded-[9px] bg-[#f4f5f7] text-emerald-600 dark:bg-[#1f1f28] dark:text-emerald-400">
            <Inbox className="size-4" strokeWidth={1.8} />
          </span>
          <h3 className="mt-3 text-[15px] font-medium tracking-[-0.024em] text-foreground">
            Inbox Zero reached
          </h3>
          <p className="mt-1 max-w-[260px] text-[11px] leading-[1.5] text-muted-foreground">
            Every thread has been triaged. Click{" "}
            <strong className="font-medium text-foreground">+ Ping</strong> on
            the left rail to test live coalescence.
          </p>
        </div>
      ) : (
        <>
          {/* MAIN CONVERSATION COLUMN */}
          <div className="relative z-10 flex h-full min-w-0 flex-1 flex-col">
            {/* Crisp Minimal Breadcrumb Top Bar (Exact AI Workspace Craft!) */}
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-2.5 pb-1.5 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-muted-foreground">
                  <span
                    style={{ backgroundColor: streamMeta.dot }}
                    className="size-1.5 rounded-full"
                  />
                  <span>{streamMeta.label}</span>
                </span>
                <span className="text-muted-foreground/30">/</span>
                <span className="shrink-0 text-[10.5px] font-medium text-muted-foreground/80 tabular-nums">
                  {thread.code}
                </span>
                <MorphText
                  text={thread.title}
                  className="min-w-0 truncate font-medium tracking-[-0.014em] text-foreground"
                />
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {thread.status === "snoozed" && (
                  <span className="hidden rounded-[5px] bg-amber-500/[0.12] px-1.5 py-[1px] text-[9px] font-medium text-amber-700 @min-[640px]:inline dark:text-amber-300">
                    Snoozed
                  </span>
                )}
                <button
                  type="button"
                  title="Mark unread"
                  onClick={() => {
                    if (interactive) onToggleUnread(thread.id);
                  }}
                  className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                >
                  <MailOpen className="size-3" strokeWidth={1.85} />
                </button>
                <button
                  type="button"
                  title="Snooze (S)"
                  onClick={() => {
                    if (interactive) onSnooze(thread.id);
                  }}
                  className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-amber-600 dark:hover:bg-white/[0.07] dark:hover:text-amber-400"
                >
                  <Clock className="size-3" strokeWidth={1.85} />
                </button>
                <button
                  type="button"
                  title="Toggle inspector"
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setInspectorOpen((o) => !o);
                  }}
                  className={cn(
                    "grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors",
                    inspectorOpen
                      ? "bg-black/[0.06] text-foreground dark:bg-white/[0.09]"
                      : "text-muted-foreground hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                  )}
                >
                  <PanelRight className="size-3" strokeWidth={1.85} />
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    if (interactive) onArchive(thread);
                  }}
                  className="ml-0.5 inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-foreground px-2 text-[10px] font-medium text-background transition-opacity hover:opacity-90"
                >
                  <Check className="size-2.5" strokeWidth={2.6} />
                  <span>Done</span>
                </motion.button>
              </div>
            </div>

            {/* SCROLLABLE EDITORIAL STREAM WITH SILKY TOP/BOTTOM FADE */}
            <div
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 5%, black 90%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 5%, black 90%, transparent 100%)",
              }}
              className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 @min-[640px]:px-6"
            >
              <div className="mx-auto max-w-[530px] space-y-4">
                {thread.messages.map((msg) => (
                  <EditorialMessageRow
                    key={msg.id}
                    msg={msg}
                    isJustSent={justSentMsgId === msg.id}
                    accentColor={accentColor}
                    copiedId={copiedId}
                    onCopy={handleCopy}
                  />
                ))}
                <div ref={endRef} />
              </div>
            </div>

            {/* ================================================================
                SIGNATURE DOUBLE-BEZEL CLI-STYLE SOFT DOCK REPLY COMPOSER
                Exact AI Workspace Outer Tray + Elevated White Sheet + Mode Rail
               ================================================================ */}
            <div
              ref={composerRef}
              className="relative mx-auto w-full max-w-[540px] shrink-0 px-4 pb-3"
            >
              {/* Floating Slash Macros Overlay */}
              <AnimatePresence>
                {macrosOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.985 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="absolute inset-x-4 bottom-[calc(100%+6px)] z-30 rounded-[12px] bg-[#f4f4f6]/95 p-[3px] shadow-[0_10px_28px_-12px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06] backdrop-blur-md dark:bg-[#121216]/95 dark:shadow-none dark:ring-0"
                  >
                    <div className="rounded-[9px] bg-white p-1 dark:bg-[#1b1b22]">
                      {SLASH_MACROS.map((m, idx) => {
                        const focused = hoveredMacroIdx === idx;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onMouseEnter={() => setHoveredMacroIdx(idx)}
                            onClick={() => submitReply(m.text)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left transition-colors",
                              focused
                                ? "bg-[#f4f5f7] text-foreground dark:bg-white/[0.07]"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="grid size-4 shrink-0 place-items-center rounded-[4px] bg-black/[0.05] text-[9.5px] font-semibold text-foreground/75 dark:bg-white/[0.09]">
                                /
                              </span>
                              <div className="min-w-0">
                                <span className="block text-[11px] font-medium tracking-[-0.01em] text-foreground">
                                  {m.cmd}
                                </span>
                                <span className="block truncate text-[9.5px] text-muted-foreground">
                                  {m.description}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 text-[9px] font-medium text-muted-foreground/60">
                              Send ↵
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Outer Recessed Soft-Dock Double-Bezel Tray */}
              <div className="relative rounded-[15px] bg-[#f4f4f6] p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_8px_20px_-14px_rgba(0,0,0,0.1)] ring-1 ring-black/[0.055] dark:bg-[#0e0e11] dark:shadow-none dark:ring-0">
                {/* Inner Elevated Prompt Surface */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitReply(draft);
                  }}
                  className="relative rounded-[11px] bg-white px-3 pt-2.5 pb-2 shadow-[0_1px_3px_rgba(0,0,0,0.025),0_4px_12px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045] transition-shadow focus-within:ring-black/[0.11] dark:bg-[#1b1b21] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0"
                >
                  <input
                    ref={replyInputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft(v);
                      if (v === "/") setMacrosOpen(true);
                      else if (macrosOpen && !v.startsWith("/")) {
                        setMacrosOpen(false);
                      }
                    }}
                    placeholder={REPLY_MODES[replyMode].placeholder}
                    className="w-full bg-transparent px-0.5 pb-2 text-[12px] tracking-[-0.008em] text-foreground placeholder:text-muted-foreground/55 outline-none"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!interactive) return;
                          if (soundEnabled) playSound("tick");
                          setMacrosOpen((o) => !o);
                        }}
                        title="Reply macros (/)"
                        className={cn(
                          "grid size-6 cursor-pointer place-items-center rounded-[6px] text-[10.5px] font-semibold transition-colors",
                          macrosOpen
                            ? "bg-foreground text-background"
                            : "text-muted-foreground hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                        )}
                      >
                        /
                      </button>

                      <span className="h-3 w-px bg-black/[0.08] dark:bg-white/[0.08]" />

                      {/* Gliding Mode Rail inside composer */}
                      <LayoutGroup id={`${uid}-reply-mode`}>
                        <div className="inline-flex items-center gap-0.5">
                          {(
                            [
                              { id: "reply" as const, label: "Reply", icon: MessageSquare },
                              { id: "note" as const, label: "Note", icon: StickyNote },
                              { id: "action" as const, label: "Assign", icon: UserCheck },
                            ] as const
                          ).map((m) => {
                            const Icon = m.icon;
                            const active = replyMode === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  if (!interactive) return;
                                  if (soundEnabled) playSound("tick");
                                  setReplyMode(m.id);
                                  onModeWave();
                                }}
                                className={cn(
                                  "relative inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10px] font-medium transition-colors",
                                  active
                                    ? "text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {active && (
                                  <motion.span
                                    layoutId={`${uid}-reply-pill`}
                                    transition={SPRING_SNAPPY}
                                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-black/[0.055] dark:bg-white/[0.085]"
                                  />
                                )}
                                <Icon className="relative z-10 size-2.5 opacity-75" strokeWidth={1.9} />
                                <span className="relative z-10">{m.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </LayoutGroup>
                    </div>

                    {/* Minimal Circular Send Control */}
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.92 }}
                      disabled={!draft.trim()}
                      aria-label="Send"
                      className={cn(
                        "grid size-6.5 shrink-0 place-items-center rounded-full transition-colors",
                        draft.trim()
                          ? "cursor-pointer bg-foreground text-background hover:opacity-90"
                          : "cursor-not-allowed bg-black/[0.06] text-muted-foreground/45 dark:bg-white/[0.07]"
                      )}
                    >
                      <ArrowUp className="size-3.5" strokeWidth={2.3} />
                    </motion.button>
                  </div>
                </form>

                {/* Subtle Bottom Dock Status Strip */}
                <div className="flex items-center justify-between px-2.5 pt-1.5 pb-0.5 text-[9.5px] text-muted-foreground/75">
                  <span>{REPLY_MODES[replyMode].hint}</span>
                  <span className="tabular-nums">
                    Press <strong className="font-medium text-foreground/80">/</strong> for macros
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TOGGLEABLE STUDIO SPLIT INSPECTOR (Spring Width Morph like AI Workspace Canvas!) */}
          <AnimatePresence initial={false}>
            {inspectorOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 214, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="relative z-10 hidden h-full shrink-0 flex-col justify-between overflow-hidden border-l border-black/[0.05] bg-[#fafbfc] p-3 @min-[740px]:flex dark:border-white/[0.05] dark:bg-[#121217]"
              >
                <div className="space-y-3.5">
                  <div>
                    <span className="text-[9.5px] font-medium text-muted-foreground/70">
                      Context
                    </span>
                    <div className="mt-1.5 space-y-1.5 text-[10.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <span className="rounded-[5px] bg-emerald-500/[0.1] px-1.5 py-[1px] text-[9.5px] font-medium text-emerald-700 dark:text-emerald-400">
                          {thread.slaLabel}
                        </span>
                      </div>
                      {thread.branch && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Branch</span>
                          <span className="inline-flex min-w-0 items-center gap-1 truncate font-medium text-foreground">
                            <GitBranch className="size-2.5 shrink-0 opacity-65" />
                            <span className="truncate">{thread.branch}</span>
                          </span>
                        </div>
                      )}
                      {thread.commitHash && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Commit</span>
                          <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
                            <GitCommitHorizontal className="size-3 opacity-65" />
                            <span>{thread.commitHash}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-[9.5px] font-medium text-muted-foreground/70">
                      Participants
                    </span>
                    <div className="mt-1.5 space-y-1.5">
                      {thread.participants.map((p) => (
                        <div key={p.name} className="flex items-center gap-2 text-[10.5px]">
                          {p.avatar ? (
                            <img
                              src={p.avatar}
                              alt={p.name}
                              className="size-5 rounded-full object-cover"
                            />
                          ) : (
                            <span
                              style={{
                                backgroundColor: `color-mix(in srgb, ${p.tint} 16%, var(--surface))`,
                                color: p.tint,
                              }}
                              className="grid size-5 place-items-center rounded-full text-[8px] font-semibold"
                            >
                              {p.initials}
                            </span>
                          )}
                          <span className="truncate font-medium text-foreground/90">
                            {p.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-[9.5px] text-muted-foreground/65 tabular-nums">
                  Synced · {thread.messages.length}{" "}
                  {thread.messages.length === 1 ? "message" : "messages"}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
