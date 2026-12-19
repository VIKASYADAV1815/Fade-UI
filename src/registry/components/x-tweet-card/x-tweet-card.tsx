"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Share,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface XTweetCardProps {
  name?: string;
  handle?: string;
  avatar?: string;
  verified?: boolean;
  content?: string;
  timestamp?: string;
  source?: string;
  reposts?: number;
  quotes?: number;
  likes?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const HEART_BURST_ANGLES = [0, 60, 120, 180, 240, 300];

function RollingCount({ value }: { value: number }) {
  const formatted = value.toLocaleString("en-US");
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {formatted.split("").map((ch, idx) => {
        if (ch < "0" || ch > "9") {
          return (
            <span key={`sep-${idx}`} className="inline-block">
              {ch}
            </span>
          );
        }
        const d = Number(ch);
        return (
          <span
            key={`d-${formatted.length - idx}`}
            className="relative inline-block h-[1.2em] w-[0.6em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.2em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.2em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function XVerifiedBadge() {
  return (
    <svg
      viewBox="0 0 22 22"
      aria-label="Verified account"
      className="size-[16px] shrink-0"
    >
      <path
        d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"
        fill="#1d9bf0"
      />
      <path
        d="M9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function XTweetCard({
  name = "VIKAS YADAV",
  handle = "VikasYadav1518",
  avatar = "/images/x-profile/avatar.webp",
  verified = true,
  content = "I build interfaces to impress myself.",
  timestamp = "8:13 PM · Dec 19, 2026",
  source = "X for iPhone",
  reposts = 142,
  quotes = 28,
  likes = 1842,
  soundEnabled = true,
  compact = false,
  className,
}: XTweetCardProps) {
  const prefersReduced = useReducedMotion();

  const [liked, setLiked] = useState(false);
  const [likeBurstKey, setLikeBurstKey] = useState(0);
  const [reposted, setReposted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState("");
  const [replySent, setReplySent] = useState(false);

  const liveReposts = reposts + (reposted ? 1 : 0);
  const liveQuotes = quotes + (replySent ? 1 : 0);
  const liveLikes = likes + (liked ? 1 : 0);

  const handleLike = () => {
    if (compact) return;
    const next = !liked;
    setLiked(next);
    if (next) setLikeBurstKey((k) => k + 1);
    if (soundEnabled) playSound("tick");
  };

  const handleRepost = () => {
    if (compact) return;
    setReposted((v) => !v);
    if (soundEnabled) playSound("tick");
  };

  const handleBookmark = () => {
    if (compact) return;
    setBookmarked((v) => !v);
    if (soundEnabled) playSound("tick");
  };

  const handleShare = () => {
    if (compact) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`https://x.com/${handle}/status/1869742019283`)
        .catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleSendReply = () => {
    if (!replyDraft.trim()) return;
    if (soundEnabled) playSound("copy");
    setReplyDraft("");
    setReplySent(true);
    setReplyOpen(false);
  };

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center font-sans select-none",
        className
      )}
    >
      <article
        className={cn(
          "w-full overflow-hidden rounded-[15px] bg-white ring-1 ring-black/[0.08] dark:bg-[#14151a] dark:ring-0",
          compact ? "max-w-[320px] p-3.5" : "max-w-[388px] px-4 pb-2 pt-3.5"
        )}
      >
        {/* Author Header */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "shrink-0 overflow-hidden rounded-full bg-[#1a2026]",
                compact ? "size-8.5" : "size-9.5"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatar}
                alt={name}
                draggable={false}
                className="size-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-[13.5px] font-semibold tracking-[-0.016em] text-[#0f1419] dark:text-[#f3f4f6]">
                  {name}
                </span>
                {verified && <XVerifiedBadge />}
              </div>
              <div className="text-[12px] font-normal leading-tight text-[#536471] dark:text-zinc-500">
                @{handle}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Share tweet"
            onClick={handleShare}
            className="grid size-7 cursor-pointer place-items-center rounded-full text-[#536471] transition-colors hover:bg-black/[0.05] hover:text-[#0f1419] dark:text-zinc-500 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200"
          >
            <MoreHorizontal className="size-3.5" />
          </button>
        </div>

        {/* Tweet Copy */}
        <p
          className={cn(
            "mt-2.5 font-normal tracking-[-0.016em] text-[#0f1419] dark:text-[#f4f5f7]",
            compact
              ? "text-[14.5px] leading-[1.38]"
              : "text-[16.5px] leading-[1.4]"
          )}
        >
          {content}
        </p>

        {/* Timestamp + Source */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#536471] dark:text-zinc-500">
          <span>{timestamp}</span>
          <span>·</span>
          <span>{source}</span>
        </div>

        {/* Metrics Divider Strip */}
        <div className="mt-2.5 flex flex-wrap items-center gap-3.5 border-y border-black/[0.07] py-2 text-[12px] dark:border-[#23252f]">
          <div className="flex items-baseline gap-1">
            <span className="font-semibold text-[#0f1419] dark:text-[#f3f4f6]">
              <RollingCount value={liveReposts} />
            </span>
            <span className="text-[#536471] dark:text-zinc-500">Reposts</span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="font-semibold text-[#0f1419] dark:text-[#f3f4f6]">
              <RollingCount value={liveQuotes} />
            </span>
            <span className="text-[#536471] dark:text-zinc-500">
              Quotes
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="font-semibold text-[#0f1419] dark:text-[#f3f4f6]">
              <RollingCount value={liveLikes} />
            </span>
            <span className="text-[#536471] dark:text-zinc-500">Likes</span>
          </div>
        </div>

        {/* Action Row */}
        <div className="mt-1 flex items-center justify-around">
          {/* Reply */}
          <button
            type="button"
            aria-label="Reply"
            onClick={() => {
              if (compact) return;
              setReplyOpen((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
              replyOpen
                ? "bg-sky-500/10 text-[#1d9bf0]"
                : "text-[#536471] hover:bg-sky-500/10 hover:text-[#1d9bf0] dark:text-zinc-500 dark:hover:text-[#1d9bf0]"
            )}
          >
            <MessageCircle className="size-[15.5px]" strokeWidth={1.75} />
          </button>

          {/* Repost */}
          <button
            type="button"
            aria-label="Repost"
            aria-pressed={reposted}
            onClick={handleRepost}
            className={cn(
              "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
              reposted
                ? "text-emerald-500"
                : "text-[#536471] hover:bg-emerald-500/10 hover:text-emerald-500 dark:text-zinc-500 dark:hover:text-emerald-400"
            )}
          >
            <motion.span
              animate={{ rotate: reposted ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
            >
              <Repeat2 className="size-[16.5px]" strokeWidth={1.8} />
            </motion.span>
          </button>

          {/* Like with Micro-Dot Burst */}
          <button
            type="button"
            aria-label="Like"
            aria-pressed={liked}
            onClick={handleLike}
            className={cn(
              "relative grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
              liked
                ? "text-rose-500"
                : "text-[#536471] hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
            )}
          >
            <AnimatePresence>
              {liked && !prefersReduced && (
                <span
                  key={likeBurstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid place-items-center"
                >
                  {HEART_BURST_ANGLES.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <motion.span
                        key={deg}
                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                        animate={{
                          x: Math.cos(rad) * 14,
                          y: Math.sin(rad) * 14,
                          scale: 0,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.42, ease: SILK_EASE }}
                        className="absolute size-1 rounded-full bg-rose-500"
                      />
                    );
                  })}
                </span>
              )}
            </AnimatePresence>

            <motion.span
              animate={
                liked && !prefersReduced
                  ? { scale: [1, 1.3, 0.92, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.32, ease: SILK_EASE }}
            >
              <Heart
                className={cn("size-[15.5px]", liked && "fill-current")}
                strokeWidth={1.75}
              />
            </motion.span>
          </button>

          {/* Bookmark */}
          <button
            type="button"
            aria-label="Bookmark"
            aria-pressed={bookmarked}
            onClick={handleBookmark}
            className={cn(
              "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
              bookmarked
                ? "text-[#1d9bf0]"
                : "text-[#536471] hover:bg-sky-500/10 hover:text-[#1d9bf0] dark:text-zinc-500 dark:hover:text-[#1d9bf0]"
            )}
          >
            <motion.span
              animate={
                bookmarked && !prefersReduced
                  ? { scale: [1, 1.24, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.24, ease: SILK_EASE }}
            >
              <Bookmark
                className={cn("size-[15px]", bookmarked && "fill-current")}
                strokeWidth={1.75}
              />
            </motion.span>
          </button>

          {/* Share / Copy */}
          <button
            type="button"
            aria-label="Copy link"
            onClick={handleShare}
            className={cn(
              "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
              copied
                ? "text-emerald-500"
                : "text-[#536471] hover:bg-sky-500/10 hover:text-[#1d9bf0] dark:text-zinc-500 dark:hover:text-[#1d9bf0]"
            )}
          >
            {copied ? (
              <Check className="size-[15px]" strokeWidth={2.2} />
            ) : (
              <Share className="size-[15px]" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Inline Smooth Quick Reply Drawer */}
        <AnimatePresence initial={false}>
          {replyOpen && !compact && (
            <motion.div
              key="tweet-reply"
              initial={
                prefersReduced
                  ? { opacity: 0, height: "auto" }
                  : { opacity: 0, height: 0 }
              }
              animate={{ opacity: 1, height: "auto" }}
              exit={
                prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }
              }
              transition={{
                height: { duration: 0.24, ease: SILK_EASE },
                opacity: { duration: 0.18, ease: SILK_EASE },
              }}
              className="overflow-hidden"
            >
              <div className="mt-2.5 flex items-center gap-2 border-t border-black/[0.06] pt-2.5 dark:border-[#23252f]">
                <input
                  type="text"
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendReply();
                    if (e.key === "Escape") setReplyOpen(false);
                  }}
                  placeholder="Post your reply…"
                  className="h-8.5 min-w-0 flex-1 rounded-full bg-[#f2f4f6] px-3.5 text-[12.5px] text-[#0f1419] placeholder:text-[#536471] focus:outline-none dark:bg-[#1e2028] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  disabled={!replyDraft.trim()}
                  onClick={handleSendReply}
                  className="h-8.5 shrink-0 cursor-pointer rounded-full bg-[#0f1419] px-3.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 dark:bg-white dark:text-[#0f1419]"
                >
                  Reply
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </div>
  );
}

export default XTweetCard;
