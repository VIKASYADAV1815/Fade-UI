"use client";

import React, { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  CornerDownRight,
  MessageSquare,
  RotateCcw,
  Send,
  SmilePlus,
  Trash2,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const USER_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";
const ALEX_AVATAR =
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=120&auto=format&fit=crop&crop=faces";

const QUICK_EMOJIS = ["❤️", "🔥", "👍", "🚀"] as const;

const LIVE_REPLIES = [
  "Love that call — pushing the tweak right now.",
  "Just checked on dark mode, looks super clean.",
  "Agreed, shipping this in the next build.",
];

interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface CommentNode {
  id: string;
  author: string;
  role?: string;
  avatar: string;
  content: string;
  time: string;
  reactions: Reaction[];
  isFresh?: boolean;
  replies?: CommentNode[];
}

export interface CommentThreadProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

const INITIAL_COMMENTS: CommentNode[] = [
  {
    id: "c-1",
    author: "Sarah Chen",
    role: "Design",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&crop=faces",
    content: "Tighter vertical rhythm feels way sharper. Love the contrast.",
    time: "2h",
    reactions: [
      { emoji: "❤️", count: 14, reacted: false },
      { emoji: "🔥", count: 4, reacted: true },
    ],
    replies: [
      {
        id: "c-2",
        author: "Alex Morgan",
        role: "Eng",
        avatar: ALEX_AVATAR,
        content: "Spring timing on nested replies feels instant.",
        time: "1h",
        reactions: [{ emoji: "👍", count: 5, reacted: false }],
      },
    ],
  },
  {
    id: "c-3",
    author: "James Wilson",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&crop=faces",
    content: "Ready to ship v2.4 once the keyboard ripple merges.",
    time: "38m",
    reactions: [{ emoji: "🚀", count: 6, reacted: false }],
  },
];

function countAll(list: CommentNode[]): number {
  return list.reduce(
    (acc, c) => acc + 1 + (c.replies ? countAll(c.replies) : 0),
    0
  );
}

function toggleReactionInTree(
  list: CommentNode[],
  id: string,
  emoji: string
): CommentNode[] {
  return list.map((item) => {
    if (item.id === id) {
      const exists = item.reactions.find((r) => r.emoji === emoji);
      let nextReactions: Reaction[];
      if (exists) {
        const nextReacted = !exists.reacted;
        const nextCount = exists.count + (nextReacted ? 1 : -1);
        nextReactions =
          nextCount <= 0
            ? item.reactions.filter((r) => r.emoji !== emoji)
            : item.reactions.map((r) =>
                r.emoji === emoji
                  ? { ...r, reacted: nextReacted, count: nextCount }
                  : r
              );
      } else {
        nextReactions = [...item.reactions, { emoji, count: 1, reacted: true }];
      }
      return { ...item, reactions: nextReactions };
    }
    if (item.replies) {
      return { ...item, replies: toggleReactionInTree(item.replies, id, emoji) };
    }
    return item;
  });
}

function addReplyToTree(
  list: CommentNode[],
  parentId: string,
  reply: CommentNode
): CommentNode[] {
  return list.map((item) => {
    if (item.id === parentId) {
      return { ...item, replies: [...(item.replies ?? []), reply] };
    }
    if (item.replies) {
      return { ...item, replies: addReplyToTree(item.replies, parentId, reply) };
    }
    return item;
  });
}

function deleteFromTree(list: CommentNode[], id: string): CommentNode[] {
  return list
    .filter((item) => item.id !== id)
    .map((item) =>
      item.replies ? { ...item, replies: deleteFromTree(item.replies, id) } : item
    );
}

function CommentItem({
  comment,
  depth = 0,
  onToggleReaction,
  onAddReply,
  onDelete,
}: {
  comment: CommentNode;
  depth?: number;
  onToggleReaction: (id: string, emoji: string) => void;
  onAddReply: (parentId: string, text: string) => void;
  onDelete: (id: string, el: HTMLElement | null) => void;
}) {
  const itemRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [repliesCollapsed, setRepliesCollapsed] = useState(false);
  const [replyDraft, setReplyDraft] = useState("");
  const [burstMap, setBurstMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!comment.isFresh || coalescedRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (itemRef.current) {
        triggerPixelCoalescence({
          element: itemRef.current,
          label: comment.author,
          subtitle: comment.content,
          intensity: "subtle",
          maxParticles: 520,
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [comment.isFresh, comment.author, comment.content]);

  const submitReply = () => {
    if (!replyDraft.trim()) return;
    onAddReply(comment.id, replyDraft.trim());
    setReplyDraft("");
    setReplyOpen(false);
    setRepliesCollapsed(false);
  };

  const triggerReaction = (emoji: string) => {
    setBurstMap((prev) => ({ ...prev, [emoji]: Date.now() }));
    onToggleReaction(comment.id, emoji);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, height: 0, y: 12, scale: 0.96, filter: "blur(6px)" }}
      animate={{
        opacity: 1,
        height: "auto",
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      }}
      exit={{
        height: 0,
        opacity: 0,
        marginTop: 0,
        marginBottom: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.04 },
          height: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
          marginTop: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
          marginBottom: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
        },
      }}
      transition={{ duration: 0.38, ease: SILK_EASE }}
      className="group relative overflow-visible"
    >
      {/* Comment Content Layer — Hands Off Directly to Real HiDPI Pixel Dispersion Canvas on Delete */}
      <div ref={itemRef} className="relative">
        {/* Subtle Arrival Shimmer Sweep on Newly Materialized Comments/Replies */}
        {comment.isFresh && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-120%", opacity: 0.7 }}
            animate={{ x: "220%", opacity: 0 }}
            transition={{ duration: 0.9, ease: SILK_EASE }}
            className="pointer-events-none absolute inset-y-0 z-10 w-1/3 -skew-x-12 rounded-[8px] bg-gradient-to-r from-transparent via-foreground/[0.08] to-transparent"
          />
        )}

        <div className="flex gap-2.5">
          <img
            src={comment.avatar}
            alt={comment.author}
            className={cn(
              "mt-0.5 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]",
              depth === 0 ? "size-7" : "size-5.5"
            )}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[12px] font-medium text-foreground">
                  {comment.author}
                </span>
                {comment.role && (
                  <span className="rounded-[4px] bg-black/[0.045] px-1.5 py-[0.5px] text-[9px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                    {comment.role}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground/65 tabular-nums">
                  {comment.time}
                </span>
              </div>

              <button
                type="button"
                title="Dissolve comment"
                onClick={() => onDelete(comment.id, itemRef.current)}
                className="cursor-pointer rounded-[4px] p-0.5 text-muted-foreground/45 transition-all hover:bg-rose-500/10 hover:text-rose-500 group-hover:text-muted-foreground/80"
              >
                <Trash2 className="size-3" />
              </button>
            </div>

            <p className="mt-0.5 text-[12px] leading-[1.46] text-foreground/82">
              {comment.content}
            </p>

            {/* Morphing Reaction Pills — Burst Anchored Directly Inside Each Clicked Pill */}
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <AnimatePresence initial={false}>
                {comment.reactions.map((r) => (
                  <motion.button
                    key={r.emoji}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    whileTap={{ scale: 0.88 }}
                    onClick={() => triggerReaction(r.emoji)}
                    className={cn(
                      "relative inline-flex h-5 cursor-pointer items-center gap-1 rounded-[6px] border px-1.5 text-[10px] font-medium tabular-nums transition-colors",
                      r.reacted
                        ? "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-transparent dark:bg-[#3b82f6]/18 dark:text-[#93c5fd]"
                        : "border-black/[0.065] bg-black/[0.025] text-muted-foreground hover:text-foreground dark:border-transparent dark:bg-white/[0.05]"
                    )}
                  >
                    <AnimatePresence>
                      {burstMap[r.emoji] && (
                        <motion.span
                          key={burstMap[r.emoji]}
                          aria-hidden="true"
                          initial={{ opacity: 0.95, y: 0, scale: 0.75 }}
                          animate={{ opacity: 0, y: -22, scale: 1.25 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.48, ease: "easeOut" }}
                          className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 text-[12px]"
                        >
                          {r.emoji}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <span className="text-[10px] leading-none">{r.emoji}</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={r.count}
                        initial={{ y: 4, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -4, opacity: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        {r.count}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                ))}
              </AnimatePresence>

              <div className="relative">
                <button
                  type="button"
                  title="Add reaction"
                  onClick={() => setPickerOpen((o) => !o)}
                  className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/70 transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <SmilePlus className="size-3" />
                </button>

                <AnimatePresence>
                  {pickerOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.85, y: 4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85, y: 4 }}
                      transition={{ duration: 0.16, ease: SILK_EASE }}
                      className="absolute bottom-6 left-0 z-30 flex items-center gap-0.5 rounded-[8px] border border-black/[0.08] bg-white p-0.5 shadow-md dark:border-transparent dark:bg-[#1e1e24]"
                    >
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => {
                            triggerReaction(em);
                            setPickerOpen(false);
                          }}
                          className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-[12px] transition-transform hover:scale-120 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                        >
                          {em}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {depth < 2 && (
                <button
                  type="button"
                  onClick={() => setReplyOpen((o) => !o)}
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <CornerDownRight className="size-2.5" />
                  <span>Reply</span>
                </button>
              )}

              {comment.replies && comment.replies.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRepliesCollapsed((c) => !c)}
                  className="ml-auto inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-medium text-muted-foreground/75 transition-colors hover:text-foreground"
                >
                  <ChevronDown
                    className={cn(
                      "size-3 transition-transform duration-200",
                      repliesCollapsed && "-rotate-90"
                    )}
                  />
                  <span className="tabular-nums">
                    {comment.replies.length}{" "}
                    {comment.replies.length === 1 ? "reply" : "replies"}
                  </span>
                </button>
              )}
            </div>

            <AnimatePresence>
              {replyOpen && (
                <motion.div
                  initial={{
                    opacity: 0,
                    height: 0,
                    marginTop: 0,
                    filter: "blur(4px)",
                  }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                    marginTop: 8,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    marginTop: 0,
                    filter: "blur(4px)",
                  }}
                  transition={{ duration: 0.24, ease: SILK_EASE }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-1 rounded-[8px] border border-black/[0.08] bg-[#fafafa] p-1 pl-2 dark:border-transparent dark:bg-[#1c1c21]">
                    <input
                      autoFocus
                      type="text"
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          submitReply();
                        }
                        if (e.key === "Escape") setReplyOpen(false);
                      }}
                      placeholder={`Reply to ${comment.author.split(" ")[0]}...`}
                      className="h-6 flex-1 bg-transparent text-[11.5px] text-foreground outline-none placeholder:text-muted-foreground/55"
                    />
                    <button
                      type="button"
                      disabled={!replyDraft.trim()}
                      onClick={submitReply}
                      className="h-6 cursor-pointer rounded-[5px] bg-foreground px-2 text-[10px] font-medium text-background disabled:opacity-40"
                    >
                      Send
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Collapsible Nested Thread Branch */}
        <AnimatePresence initial={false}>
          {comment.replies &&
            comment.replies.length > 0 &&
            !repliesCollapsed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.26, ease: SILK_EASE }}
                className="ml-3.5 mt-2.5 space-y-2.5 overflow-visible border-l border-black/[0.08] pl-3 dark:border-white/[0.08]"
              >
                <AnimatePresence initial={false}>
                  {comment.replies.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      depth={depth + 1}
                      onToggleReaction={onToggleReaction}
                      onAddReply={onAddReply}
                      onDelete={onDelete}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function CommentThread({
  className,
  accent,
  soundEnabled = true,
}: CommentThreadProps) {
  const sortId = useId();
  const [comments, setComments] = useState<CommentNode[]>(INITIAL_COMMENTS);
  const [sortBy, setSortBy] = useState<"latest" | "top">("latest");
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [inlineStatus, setInlineStatus] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);
  const replyCursorRef = useRef(0);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const flashInlineStatus = (msg: string) => {
    setInlineStatus(msg);
    const t = window.setTimeout(() => setInlineStatus(null), 1600);
    timersRef.current.push(t);
  };

  const handlePost = () => {
    if (!draft.trim()) return;
    if (soundEnabled) playSound("copy");
    const newId = `c-${Date.now()}`;
    const next: CommentNode = {
      id: newId,
      author: "Vikas Yadav",
      role: "You",
      avatar: USER_AVATAR,
      content: draft.trim(),
      time: "now",
      reactions: [],
      isFresh: true,
    };
    setComments((prev) => [next, ...prev]);
    setDraft("");
    flashInlineStatus("Posted");

    setIsTyping(true);
    const tReply = window.setTimeout(() => {
      setIsTyping(false);
      if (soundEnabled) playSound("tick");
      const text = LIVE_REPLIES[replyCursorRef.current++ % LIVE_REPLIES.length];
      const liveReply: CommentNode = {
        id: `live-${Date.now()}`,
        author: "Alex Morgan",
        role: "Eng",
        avatar: ALEX_AVATAR,
        content: text,
        time: "now",
        reactions: [{ emoji: "👍", count: 1, reacted: false }],
        isFresh: true,
      };
      setComments((prev) => addReplyToTree(prev, newId, liveReply));
    }, 1450);
    timersRef.current.push(tReply);
  };

  const handleAddReply = (parentId: string, text: string) => {
    if (soundEnabled) playSound("copy");
    const reply: CommentNode = {
      id: `r-${Date.now()}`,
      author: "Vikas Yadav",
      role: "You",
      avatar: USER_AVATAR,
      content: text,
      time: "now",
      reactions: [],
      isFresh: true,
    };
    setComments((prev) => addReplyToTree(prev, parentId, reply));
    flashInlineStatus("Replied");
  };

  const handleToggleReaction = (id: string, emoji: string) => {
    if (soundEnabled) playSound("tick");
    setComments((prev) => toggleReactionInTree(prev, id, emoji));
  };

  // Real HiDPI Pixel Dispersion Delete: Fractures the exact comment pixels upward into airy mist!
  const handleDelete = (id: string, el: HTMLElement | null) => {
    const findNode = (list: CommentNode[]): CommentNode | undefined => {
      for (const item of list) {
        if (item.id === id) return item;
        if (item.replies) {
          const found = findNode(item.replies);
          if (found) return found;
        }
      }
      return undefined;
    };
    const target = findNode(comments);
    if (el && target) {
      triggerPixelDispersion({
        element: el,
        label: target.author,
        subtitle: target.content,
        direction: "up-right",
        durationScale: 1.0,
        maxParticles: 1050,
      });
    }
    if (soundEnabled) playSound("morph");
    setComments((prev) => deleteFromTree(prev, id));
    flashInlineStatus("Dissolved");
  };

  const score = (c: CommentNode) =>
    c.reactions.reduce((s, r) => s + r.count, 0);

  const ordered =
    sortBy === "top"
      ? [...comments].sort((a, b) => score(b) - score(a))
      : comments;

  const totalCount = countAll(comments);

  const accentStyle: CSSProperties | undefined =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? {
          background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 86%, white) 0%, ${accent} 52%, color-mix(in srgb, ${accent} 82%, black) 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 0 0 1px color-mix(in srgb, ${accent} 80%, black)`,
        }
      : undefined;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[400px] flex-col rounded-[15px] border border-black/[0.08] bg-[#f2f2f4] p-[3px] font-sans shadow-[0_1px_2px_rgba(15,23,42,0.03),0_12px_30px_-16px_rgba(15,23,42,0.09)] dark:border-transparent dark:bg-[#0e0e10] dark:shadow-none",
        className
      )}
    >
      {/* Top Header Strip with Clean Inline Morphing Status */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <MessageSquare
            className="size-3.5 text-muted-foreground"
            strokeWidth={1.85}
          />
          <h3 className="text-[12px] font-medium tracking-[-0.015em] text-foreground">
            Design feedback
          </h3>
          <AnimatePresence mode="wait" initial={false}>
            {inlineStatus ? (
              <motion.span
                key={inlineStatus}
                initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                transition={{ duration: 0.18 }}
                className="rounded-[5px] bg-emerald-500/12 px-1.5 py-[0.5px] text-[10px] font-medium text-emerald-600 dark:text-emerald-400"
              >
                {inlineStatus}
              </motion.span>
            ) : (
              <motion.span
                key="count"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-[5px] bg-black/[0.05] px-1.5 py-[0.5px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.07]"
              >
                {totalCount}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1">
          {totalCount < 3 && (
            <button
              type="button"
              title="Restore comments"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setComments(INITIAL_COMMENTS);
                flashInlineStatus("Restored");
              }}
              className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
            >
              <RotateCcw className="size-3" />
            </button>
          )}
          <div className="relative flex items-center rounded-[6px] bg-black/[0.04] p-0.5 dark:bg-white/[0.06]">
            {(["latest", "top"] as const).map((tab) => {
              const active = sortBy === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setSortBy(tab);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative h-5 cursor-pointer rounded-[4.5px] px-2 text-[10px] font-medium capitalize transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${sortId}-sort`}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-[4.5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#222228]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Elevated Inner Discussion Card — overflow-visible so Vapor Dust & Reaction Bursts Never Clip */}
      <motion.div
        layout
        transition={{ duration: 0.34, ease: SILK_EASE }}
        className="flex flex-col overflow-visible rounded-[12px] border border-black/[0.065] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_16px_-6px_rgba(15,23,42,0.07)] dark:border-transparent dark:bg-[#141416] dark:shadow-none"
      >
        <div className="space-y-3 p-3.5">
          <AnimatePresence initial={false}>
            {ordered.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                onToggleReaction={handleToggleReaction}
                onAddReply={handleAddReply}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>

          {ordered.length === 0 && (
            <div className="py-6 text-center text-[11.5px] text-muted-foreground/70">
              All comments evaporated — post below or restore
            </div>
          )}

          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                exit={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="flex items-center gap-2 overflow-hidden pt-1 text-[11px] text-muted-foreground"
              >
                <img
                  src={ALEX_AVATAR}
                  alt="Alex"
                  className="size-4.5 rounded-full object-cover"
                />
                <span>Alex is typing</span>
                <span className="inline-flex gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 0.7,
                        repeat: Infinity,
                        delay: i * 0.14,
                      }}
                      className="size-1 rounded-full bg-muted-foreground"
                    />
                  ))}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inline Tactile Composer */}
        <div className="flex items-center gap-2 rounded-b-[12px] border-t border-black/[0.055] bg-[#fafafa] px-2.5 py-2 dark:border-white/[0.05] dark:bg-[#101013]">
          <img
            src={USER_AVATAR}
            alt="You"
            className="size-6 shrink-0 rounded-full object-cover"
          />
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handlePost();
              }
            }}
            placeholder="Post a comment to trigger live reply..."
            className="h-7 flex-1 bg-transparent px-1 text-[11.5px] text-foreground outline-none placeholder:text-muted-foreground/55"
          />
          <button
            type="button"
            onClick={handlePost}
            disabled={!draft.trim()}
            style={accentStyle}
            className="tactile-btn tactile-btn-primary h-6.5 px-2.5 text-[10.5px] disabled:opacity-40"
          >
            <span>Post</span>
            <Send className="size-2.5" strokeWidth={2.2} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
