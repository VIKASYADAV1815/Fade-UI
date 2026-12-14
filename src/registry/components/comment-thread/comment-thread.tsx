"use client";


import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, RotateCcw, Send } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { CommentNode, CommentThreadProps } from "./types";
import { SILK_EASE, USER_AVATAR, ALEX_AVATAR, LIVE_REPLIES, INITIAL_COMMENTS } from "./constants";
import { countAll, toggleReactionInTree, addReplyToTree, deleteFromTree, CommentItem } from "./parts";

export type { CommentNode } from "./types";
export type { CommentThreadProps } from "./types";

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
