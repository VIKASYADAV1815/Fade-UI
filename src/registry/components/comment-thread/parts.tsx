"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, CornerDownRight, SmilePlus, Trash2 } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import type { Reaction, CommentNode } from "./types";
import { SILK_EASE, QUICK_EMOJIS } from "./constants";

export function countAll(list: CommentNode[]): number {
  return list.reduce(
    (acc, c) => acc + 1 + (c.replies ? countAll(c.replies) : 0),
    0
  );
}

export function toggleReactionInTree(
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

export function addReplyToTree(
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

export function deleteFromTree(list: CommentNode[], id: string): CommentNode[] {
  return list
    .filter((item) => item.id !== id)
    .map((item) =>
      item.replies ? { ...item, replies: deleteFromTree(item.replies, id) } : item
    );
}

export function CommentItem({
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
