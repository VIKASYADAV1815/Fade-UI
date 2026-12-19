"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Copy,
  FileArchive,
  FileText,
  Film,
  Hash,
  Image as ImageIcon,
  Menu,
  Mic,
  MicOff,
  PanelRight,
  Paperclip,
  Pause,
  Phone,
  PhoneOff,
  Pin,
  Play,
  Plus,
  Reply,
  Search,
  Smile,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  INITIAL_MINIMAL_THREADS,
  MINIMAL_DIRECTORY,
  QUICK_EMOJIS,
} from "./constants";
import type {
  ChatAttachment,
  ChatMessage,
  ChatThread,
  GroupMember,
  MinimalChatBlockProps,
  PresenceStatus,
} from "./types";

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 480, damping: 36 };
const SPRING_POP = { type: "spring" as const, stiffness: 540, damping: 30 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type StagedFileKind = "pdf" | "image" | "video" | "archive" | "doc";
type StagedUploadStatus = "uploading" | "paused" | "complete";

interface StagedAsset {
  id: string;
  name: string;
  sizeBytes: number;
  kind: StagedFileKind;
  progress: number;
  status: StagedUploadStatus;
  previewUrl?: string;
  attachment: ChatAttachment;
}

function detectAssetKind(name: string, mime?: string): StagedFileKind {
  const lower = name.toLowerCase();
  if (mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif|svg)$/.test(lower)) {
    return "image";
  }
  if (mime?.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/.test(lower)) {
    return "video";
  }
  if (lower.endsWith(".pdf") || mime === "application/pdf") return "pdf";
  if (/\.(zip|tar|gz|rar|7z)$/.test(lower)) return "archive";
  return "doc";
}

function assetKindColor(kind: StagedFileKind): string {
  if (kind === "pdf") return "#e11d48";
  if (kind === "image") return "#2563eb";
  if (kind === "video") return "#d97706";
  if (kind === "archive") return "#7c3aed";
  return "#64748b";
}

function assetKindTag(kind: StagedFileKind): string {
  if (kind === "pdf") return "PDF";
  if (kind === "image") return "IMG";
  if (kind === "video") return "MP4";
  if (kind === "archive") return "ZIP";
  return "DOC";
}

const FADE_SCROLLBAR =
  "scrollbar-thin [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/[0.08] hover:[&::-webkit-scrollbar-thumb]:bg-black/[0.18] dark:[&::-webkit-scrollbar-thumb]:bg-white/[0.09] dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/[0.20]";

const PRESENCE_DOT: Record<PresenceStatus, string> = {
  online: "bg-emerald-500",
  focus: "bg-amber-500",
  away: "bg-zinc-400",
  offline: "bg-zinc-400",
};

const PRESENCE_LABEL: Record<PresenceStatus, string> = {
  online: "Online",
  focus: "Focus",
  away: "Away",
  offline: "Offline",
};

const VOICE_BARS = [32, 58, 42, 82, 64, 38, 88, 60, 44, 74, 80, 42, 64, 36, 68, 46];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getFileTint(ext: string) {
  switch (ext) {
    case "FIG":
      return "bg-violet-500/12 text-violet-600 dark:bg-violet-400/16 dark:text-violet-300";
    case "PDF":
      return "bg-rose-500/12 text-rose-600 dark:bg-rose-400/16 dark:text-rose-300";
    case "PNG":
    case "JPG":
    case "WEBP":
    case "SVG":
      return "bg-sky-500/12 text-sky-600 dark:bg-sky-400/16 dark:text-sky-300";
    case "TSX":
    case "TS":
    case "JS":
    case "JSON":
      return "bg-amber-500/12 text-amber-700 dark:bg-amber-400/16 dark:text-amber-300";
    case "ZIP":
    case "MP4":
      return "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/16 dark:text-emerald-300";
    default:
      return "bg-black/[0.06] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300";
  }
}

/** Clean Unboxed Official Fade Logo Mark */
function FadeLogoMark({ className = "size-5" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`mc-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`mc-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.66" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#mc-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#mc-f-${uid})`}
      />
    </svg>
  );
}

function BrandEmbedLogo({
  kind,
  ext,
}: {
  kind?: "vercel" | "linear" | "figma" | "file";
  ext?: string;
}) {
  const wrap =
    "grid size-8 shrink-0 place-items-center rounded-[8px] bg-black/[0.045] p-1.5 dark:bg-white/[0.07]";
  if (kind === "vercel") {
    return (
      <span className={wrap}>
        <svg viewBox="0 0 512 512" className="size-full text-[#18181b] dark:text-white" aria-hidden="true">
          <path d="M255.998 48.152L496 463.848H16L255.998 48.152z" fill="currentColor" />
        </svg>
      </span>
    );
  }
  if (kind === "linear") {
    return (
      <span className={wrap}>
        <svg viewBox="0 0 100 100" fill="none" className="size-full" aria-hidden="true">
          <path
            fill="#5E6AD2"
            d="M1.225 61.523c-.222-.949.908-1.546 1.597-.857l36.512 36.512c.69.69.092 1.82-.857 1.597-18.425-4.323-32.93-18.827-37.252-37.252ZM.002 46.889a.99.99 0 0 0 .29.76L52.35 99.71c.201.2.478.307.76.29 2.37-.149 4.695-.46 6.963-.927.765-.157 1.03-1.096.478-1.648L2.576 39.448c-.552-.551-1.491-.286-1.648.479a50.067 50.067 0 0 0-.926 6.962ZM4.21 29.705a.988.988 0 0 0 .208 1.1l64.776 64.776c.289.29.726.375 1.1.208a49.908 49.908 0 0 0 5.185-2.684.981.981 0 0 0 .183-1.54L8.436 24.336a.981.981 0 0 0-1.541.183 49.896 49.896 0 0 0-2.684 5.185Zm8.448-11.631a.986.986 0 0 1-.045-1.354C21.78 6.46 35.111 0 49.952 0 77.592 0 100 22.407 100 50.048c0 14.84-6.46 28.172-16.72 37.338a.986.986 0 0 1-1.354-.045L12.659 18.074Z"
          />
        </svg>
      </span>
    );
  }
  if (kind === "figma") {
    return (
      <span className={wrap}>
        <svg viewBox="0 0 54 80" fill="none" className="h-full w-auto" aria-hidden="true">
          <path d="M13.3333 80.0002C20.6933 80.0002 26.6667 74.0268 26.6667 66.6668V53.3335H13.3333C5.97333 53.3335 0 59.3068 0 66.6668C0 74.0268 5.97333 80.0002 13.3333 80.0002Z" fill="#0ACF83" />
          <path d="M0 39.9998C0 32.6398 5.97333 26.6665 13.3333 26.6665H26.6667V53.3332H13.3333C5.97333 53.3332 0 47.3598 0 39.9998Z" fill="#A259FF" />
          <path d="M0 13.3333C0 5.97333 5.97333 0 13.3333 0H26.6667V26.6667H13.3333C5.97333 26.6667 0 20.6933 0 13.3333Z" fill="#F24E1E" />
          <path d="M26.6667 0H40.0001C47.3601 0 53.3334 5.97333 53.3334 13.3333C53.3334 20.6933 47.3601 26.6667 40.0001 26.6667H26.6667V0Z" fill="#FF7262" />
          <path d="M53.3334 39.9998C53.3334 47.3598 47.3601 53.3332 40.0001 53.3332C32.6401 53.3332 26.6667 47.3598 26.6667 39.9998C26.6667 32.6398 32.6401 26.6665 40.0001 26.6665C47.3601 26.6665 53.3334 32.6398 53.3334 39.9998Z" fill="#1ABCFE" />
        </svg>
      </span>
    );
  }
  const cleanExt = (ext ?? "FILE").toUpperCase().slice(0, 4);
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[8px] text-[9.5px] font-semibold tracking-tight",
        getFileTint(cleanExt)
      )}
    >
      {cleanExt === "FILE" ? <FileText className="size-4" /> : cleanExt}
    </span>
  );
}

function MemberThumb({
  avatarUrl,
  initials,
  color,
  name,
  className,
  textClass = "text-[10px]",
}: {
  avatarUrl?: string;
  initials: string;
  color: string;
  name: string;
  className: string;
  textClass?: string;
}) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [avatarUrl]);

  if (avatarUrl && !imgErr) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgErr(true)}
        className={cn(className, "rounded-full bg-[#e4e4e7] object-cover dark:bg-[#23252c]")}
      />
    );
  }
  return (
    <span
      className={cn(
        className,
        textClass,
        "grid place-items-center rounded-full font-semibold text-white"
      )}
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  );
}

function Avatar({
  avatarUrl,
  initials,
  color,
  name,
  presence,
  size = "md",
  kind = "dm",
  members,
  selected = false,
  ringClass = "border-[#f5f5f7] dark:border-[#141518]",
}: {
  avatarUrl?: string;
  initials: string;
  color: string;
  name: string;
  presence?: PresenceStatus;
  size?: "sm" | "md" | "lg";
  kind?: "dm" | "group" | "channel";
  members?: GroupMember[];
  selected?: boolean;
  ringClass?: string;
}) {
  const dim = size === "sm" ? "size-7" : size === "lg" ? "size-12" : "size-8.5";
  const textSz = size === "sm" ? "text-[10px]" : size === "lg" ? "text-[14px]" : "text-[11px]";

  if (kind === "group") {
    const list = members && members.length > 0 ? members : MINIMAL_DIRECTORY.slice(0, 2);
    const ringBorder = selected
      ? "border-white dark:border-[#1f2128]"
      : ringClass;
    const circleDim = size === "lg" ? "size-7.5" : "size-5";
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          size === "lg" ? "size-12" : "size-8.5"
        )}
      >
        <span className={cn("absolute left-0 top-0.5 rounded-full border-[1.5px]", ringBorder)}>
          <MemberThumb
            avatarUrl={list[0]?.avatarUrl}
            initials={list[0]?.initials ?? "A"}
            color={list[0]?.color ?? "#3f4654"}
            name={list[0]?.name ?? "Member"}
            className={circleDim}
            textClass="text-[8px]"
          />
        </span>
        <span className={cn("absolute bottom-0.5 right-0 rounded-full border-[1.5px]", ringBorder)}>
          <MemberThumb
            avatarUrl={list[1]?.avatarUrl}
            initials={list[1]?.initials ?? "R"}
            color={list[1]?.color ?? "#52525b"}
            name={list[1]?.name ?? "Member"}
            className={circleDim}
            textClass="text-[8px]"
          />
        </span>
      </span>
    );
  }

  return (
    <span className="relative inline-flex shrink-0">
      {kind === "channel" ? (
        <span
          className={cn(
            dim,
            "grid place-items-center rounded-[9px] bg-black/[0.045] text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300"
          )}
        >
          <Hash className="size-3.5" />
        </span>
      ) : (
        <MemberThumb
          avatarUrl={avatarUrl}
          initials={initials}
          color={color}
          name={name}
          className={dim}
          textClass={textSz}
        />
      )}
      {kind === "dm" && presence && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2",
            ringClass,
            PRESENCE_DOT[presence]
          )}
        />
      )}
    </span>
  );
}

/** Clean Single-Layer Asset Card */
function FileAssetRow({
  attachment,
  isOutgoing = false,
}: {
  attachment: ChatAttachment;
  isOutgoing?: boolean;
}) {
  const ext = attachment.title.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE";
  const sub = [ext, attachment.meta ?? attachment.subtitle].filter(Boolean).join(" · ");

  return (
    <div
      className={cn(
        "flex w-full min-w-[208px] max-w-[272px] items-center gap-2.5 rounded-[10px] px-2.5 py-2 transition-colors",
        isOutgoing
          ? "bg-white/[0.09] text-white hover:bg-white/[0.13]"
          : "bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-[#fcfcfd] dark:bg-white/[0.06] dark:text-[#f4f4f5] dark:shadow-none dark:hover:bg-white/[0.09]"
      )}
    >
      <BrandEmbedLogo kind={attachment.brandIcon} ext={ext} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] font-medium leading-snug tracking-[-0.01em]">
          {attachment.title}
        </div>
        <div
          className={cn(
            "truncate text-[10.5px] tabular-nums",
            isOutgoing ? "text-white/60" : "text-zinc-500 dark:text-zinc-400"
          )}
        >
          {sub}
        </div>
      </div>
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-[6px]",
          isOutgoing
            ? "bg-emerald-400/20 text-emerald-300"
            : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
        )}
      >
        <Check className="size-3" strokeWidth={2.4} />
      </span>
    </div>
  );
}

/** Left Sidebar Content with Pinned/Recent Grouping, Quick Actions & Refined Profile Card */
function ThreadSidebarContent({
  uid,
  myPresence,
  onCyclePresence,
  searchQuery,
  onSearchChange,
  filterMode,
  onFilterChange,
  filteredThreads,
  activeThreadId,
  typingThreadId,
  totalUnread,
  onSelectThread,
  onTogglePinThread,
  onToggleMuteThread,
  onMarkAllRead,
  onOpenCreate,
  onCloseMobile,
}: {
  uid: string;
  myPresence: PresenceStatus;
  onCyclePresence: () => void;
  searchQuery: string;
  onSearchChange: (v: string) => void;
  filterMode: "all" | "groups" | "direct" | "unread";
  onFilterChange: (m: "all" | "groups" | "direct" | "unread") => void;
  filteredThreads: ChatThread[];
  activeThreadId: string;
  typingThreadId: string | null;
  totalUnread: number;
  onSelectThread: (id: string) => void;
  onTogglePinThread: (id: string) => void;
  onToggleMuteThread: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenCreate: () => void;
  onCloseMobile?: () => void;
}) {
  const pinnedThreads = useMemo(
    () => filteredThreads.filter((t) => t.pinned),
    [filteredThreads]
  );
  const regularThreads = useMemo(
    () => filteredThreads.filter((t) => !t.pinned),
    [filteredThreads]
  );

  const renderThreadRow = (t: ChatThread) => {
    const selected = t.id === activeThreadId;
    const lastMsg = t.messages[t.messages.length - 1];
    const isTyping = typingThreadId === t.id;
    return (
      <div
        key={t.id}
        role="button"
        tabIndex={0}
        onClick={() => onSelectThread(t.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectThread(t.id);
          }
        }}
        className={cn(
          "group/row relative flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left outline-none transition-colors",
          selected
            ? "text-[#18181b] dark:text-white"
            : "hover:bg-black/[0.035] dark:hover:bg-[#1b1c22]/80"
        )}
      >
        {selected && (
          <motion.span
            layoutId={`mc-row-${uid}`}
            transition={SPRING_SNAPPY}
            className="absolute inset-0 rounded-[10px] bg-white dark:bg-[#1c1c22]"
          />
        )}
        <span className="relative z-10">
          <Avatar
            avatarUrl={t.avatarUrl}
            initials={t.initials}
            color={t.avatarColor}
            name={t.name}
            presence={t.presence}
            kind={t.kind}
            members={t.members}
            selected={selected}
            size="sm"
          />
        </span>
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1">
              <span className="truncate text-[13px] font-medium tracking-[-0.012em]">
                {t.kind === "channel" ? `#${t.name}` : t.name}
              </span>
              {t.muted && (
                <BellOff className="size-2.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
              )}
            </span>
            <span className="shrink-0 text-[10.5px] tabular-nums text-zinc-400 transition-opacity group-hover/row:opacity-0">
              {lastMsg?.time ?? ""}
            </span>
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span
              className={cn(
                "truncate text-[11.5px]",
                isTyping
                  ? "font-medium text-[#0071e3] dark:text-sky-400"
                  : "text-zinc-500 dark:text-zinc-400"
              )}
            >
              {isTyping
                ? "typing..."
                : lastMsg
                ? `${lastMsg.isMe ? "You: " : ""}${lastMsg.text}`
                : t.roleOrTopic}
            </span>
            {t.unreadCount > 0 && (
              <span
                className={cn(
                  "inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-[#0071e3] text-[9.5px] font-normal leading-none tabular-nums text-white transition-opacity group-hover/row:opacity-0",
                  t.unreadCount > 9 && "px-1"
                )}
              >
                <span className="translate-y-[0.5px]">{t.unreadCount}</span>
              </span>
            )}
          </div>
        </div>

        {/* Subtle Hover Quick Actions (Pin + Mute) */}
        <div className="pointer-events-none absolute right-2 top-1/2 z-20 flex -translate-y-1/2 items-center gap-0.5 rounded-[7px] bg-[#f5f5f7] p-0.5 opacity-0 transition-opacity duration-150 group-hover/row:pointer-events-auto group-hover/row:opacity-100 dark:bg-[#23232c]">
          <button
            type="button"
            title={t.pinned ? "Unpin conversation" : "Pin conversation"}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePinThread(t.id);
            }}
            className={cn(
              "grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors",
              t.pinned
                ? "text-[#0071e3] hover:bg-[#0071e3]/10 dark:text-sky-400 dark:hover:bg-sky-400/15"
                : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
            )}
          >
            <Pin className="size-3" strokeWidth={1.85} />
          </button>
          <button
            type="button"
            title={t.muted ? "Unmute conversation" : "Mute conversation"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMuteThread(t.id);
            }}
            className={cn(
              "grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors",
              t.muted
                ? "text-amber-600 hover:bg-amber-500/12 dark:text-amber-400"
                : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
            )}
          >
            {t.muted ? (
              <BellOff className="size-3" strokeWidth={1.85} />
            ) : (
              <Bell className="size-3" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <FadeLogoMark className="size-[18px] text-[#18181b] dark:text-white" />
          <span className="text-[14px] font-medium tracking-[-0.025em]">Fade</span>
        </div>

        <div className="flex items-center gap-1">
          {totalUnread > 0 && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              title="Mark all as read"
              onClick={onMarkAllRead}
              className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-[#23232c] dark:hover:text-zinc-200"
            >
              <CheckCheck className="size-3.5" strokeWidth={1.85} />
            </motion.button>
          )}
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            title="New conversation"
            onClick={onOpenCreate}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] bg-[#0071e3] px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-[#0077ed]"
          >
            <Plus className="size-3" strokeWidth={2.2} />
            <span>New</span>
          </motion.button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-zinc-500 hover:bg-black/[0.05] dark:text-zinc-400 dark:hover:bg-[#23232c]"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search + Segmented Filter */}
      <div className="shrink-0 space-y-2 px-3 pb-2.5">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search threads..."
            className="h-8 w-full rounded-[9px] bg-black/[0.045] pl-8 pr-7 text-[12.5px] text-[#18181b] outline-none transition-colors placeholder:text-zinc-400 focus:bg-black/[0.065] dark:bg-[#1c1c22] dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-[#23232c]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 grid size-4 cursor-pointer place-items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-0.5 rounded-[9px] bg-black/[0.04] p-[3px] dark:bg-[#101114]">
          {(
            [
              { id: "all", label: "All" },
              { id: "groups", label: "Groups" },
              { id: "direct", label: "Direct" },
              { id: "unread", label: "Unread" },
            ] as const
          ).map((f) => {
            const active = filterMode === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className={cn(
                  "relative cursor-pointer rounded-[6.5px] py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-[#18181b] dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`mc-flt-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-[6.5px] bg-white dark:bg-[#23232c]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center justify-center gap-1">
                  <span>{f.label}</span>
                  {f.id === "unread" && totalUnread > 0 && !active && (
                    <span className="size-1.5 rounded-full bg-[#0071e3]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Thread List with Pinned / Messages Sections */}
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 10px), transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 10px), transparent 100%)",
        }}
        className={cn("min-h-0 flex-1 overflow-y-auto px-2.5 py-2", FADE_SCROLLBAR)}
      >
        {filteredThreads.length === 0 ? (
          <div className="px-3 py-10 text-center text-[12px] text-zinc-400">
            {filterMode === "unread" ? "All caught up" : "No conversations"}
          </div>
        ) : (
          <div className="space-y-3">
            {pinnedThreads.length > 0 && (
              <div className="space-y-0.5">
                {regularThreads.length > 0 && (
                  <div className="flex items-center gap-1 px-2 pb-1 text-[10px] font-medium tracking-[0.02em] text-zinc-400 dark:text-zinc-500">
                    <Pin className="size-2.5" strokeWidth={1.9} />
                    <span>Pinned</span>
                  </div>
                )}
                {pinnedThreads.map(renderThreadRow)}
              </div>
            )}

            {regularThreads.length > 0 && (
              <div className="space-y-0.5">
                {pinnedThreads.length > 0 && (
                  <div className="px-2 pb-1 text-[10px] font-medium tracking-[0.02em] text-zinc-400 dark:text-zinc-500">
                    Messages
                  </div>
                )}
                {regularThreads.map(renderThreadRow)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Borderless Tonal Profile Dock Card */}
      <div className="shrink-0 px-3 pb-3 pt-2">
        <motion.button
          whileTap={{ scale: 0.985 }}
          type="button"
          onClick={onCyclePresence}
          title="Click to switch status (Online · Focus · Away)"
          className="group/prof flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] bg-white px-2.5 py-2 text-left transition-colors hover:bg-white/80 dark:bg-[#1c1c22] dark:hover:bg-[#23232c]"
        >
          <span className="relative inline-flex shrink-0">
            <MemberThumb
              avatarUrl="/testimonials/vikas.webp"
              initials="VY"
              color="#1c1d21"
              name="Vikas Yadav"
              className="size-8"
              textClass="text-[11px]"
            />
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white dark:border-[#1c1c22] dark:group-hover/prof:border-[#23232c]",
                PRESENCE_DOT[myPresence]
              )}
            />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12.5px] font-medium leading-tight tracking-[-0.015em] text-[#18181b] dark:text-white">
              Vikas Yadav
            </div>
            <div className="mt-0.5 truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
              @vikas
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[7px] bg-[#f2f3f5] px-2 py-1 text-[10.5px] font-normal text-zinc-600 transition-colors group-hover/prof:bg-[#e8eaee] dark:bg-[#23232c] dark:text-zinc-300 dark:group-hover/prof:bg-[#2b2b36]">
            <span className={cn("size-1.5 rounded-full", PRESENCE_DOT[myPresence])} />
            <span>{PRESENCE_LABEL[myPresence]}</span>
          </span>
        </motion.button>
      </div>
    </div>
  );
}

/** Borderless Right Details Panel */
function InspectorPanelContent({
  activeThread,
  sharedFiles,
  inHuddle,
  huddleSeconds,
  onToggleHuddle,
  onToggleMute,
  onStartDm,
  onClose,
}: {
  activeThread: ChatThread;
  sharedFiles: ChatAttachment[];
  inHuddle: boolean;
  huddleSeconds: number;
  onToggleHuddle: () => void;
  onToggleMute: () => void;
  onStartDm: (member: GroupMember) => void;
  onClose: () => void;
}) {
  const membersList =
    activeThread.kind !== "dm"
      ? activeThread.members && activeThread.members.length > 0
        ? activeThread.members
        : MINIMAL_DIRECTORY.slice(0, 3)
      : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-4">
        <span className="text-[12px] font-medium text-zinc-400">Details</span>
        <button
          type="button"
          onClick={onClose}
          title="Close"
          className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08] dark:hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className={cn("min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-5 pt-2", FADE_SCROLLBAR)}>
        <div className="flex flex-col items-center text-center">
          <Avatar
            avatarUrl={activeThread.avatarUrl}
            initials={activeThread.initials}
            color={activeThread.avatarColor}
            name={activeThread.name}
            presence={activeThread.presence}
            kind={activeThread.kind}
            members={activeThread.members}
            size="lg"
            ringClass="border-[#f8f8fa] dark:border-[#121316]"
          />
          <div className="mt-3 text-[14px] font-semibold tracking-[-0.02em]">
            {activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name}
          </div>
          <div className="mt-0.5 text-[11.5px] leading-snug text-zinc-500 dark:text-zinc-400">
            {activeThread.roleOrTopic}
          </div>

          <div className="mt-4 grid w-full grid-cols-2 gap-2">
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onToggleMute}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[11.5px] font-medium transition-colors",
                activeThread.muted
                  ? "bg-amber-500/14 text-amber-700 dark:text-amber-400"
                  : "bg-black/[0.045] text-zinc-700 hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.1]"
              )}
            >
              {activeThread.muted ? <BellOff className="size-3.5" /> : <Bell className="size-3.5" />}
              <span>{activeThread.muted ? "Muted" : "Mute"}</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onToggleHuddle}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[11.5px] font-medium transition-colors",
                inHuddle
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/18 dark:bg-emerald-500/15 dark:text-emerald-300"
              )}
            >
              {inHuddle ? <PhoneOff className="size-3.5" /> : <Phone className="size-3.5" />}
              <span className="tabular-nums">
                {inHuddle ? formatTimer(huddleSeconds) : "Huddle"}
              </span>
            </motion.button>
          </div>
        </div>

        {membersList.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-medium text-zinc-400">Members</span>
              <span className="text-[11px] tabular-nums text-zinc-400">
                {activeThread.memberCount ?? membersList.length + 1}
              </span>
            </div>
            <div className="space-y-0.5">
              {membersList.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onStartDm(member)}
                  title={`Message ${member.name}`}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-left transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                >
                  <span className="relative shrink-0">
                    <MemberThumb
                      avatarUrl={member.avatarUrl}
                      initials={member.initials}
                      color={member.color}
                      name={member.name}
                      className="size-6.5"
                    />
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-[1.5px] border-[#f8f8fa] dark:border-[#121316]",
                        PRESENCE_DOT[member.presence]
                      )}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-medium leading-tight">
                      {member.name}
                    </div>
                    <div className="truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                      {member.role}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-medium text-zinc-400">Files</span>
            <span className="text-[11px] tabular-nums text-zinc-400">{sharedFiles.length}</span>
          </div>
          <div className="space-y-1">
            {sharedFiles.length === 0 ? (
              <div className="px-2 py-3 text-[11.5px] text-zinc-400">No shared files yet</div>
            ) : (
              sharedFiles.map((f, idx) => {
                const ext = f.title.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE";
                return (
                  <div
                    key={`${f.title}_${idx}`}
                    className="flex items-center gap-2.5 rounded-[9px] px-2 py-1.5 transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.04]"
                  >
                    <BrandEmbedLogo kind={f.brandIcon} ext={ext} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-medium leading-tight">
                        {f.title}
                      </div>
                      <div className="mt-0.5 truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                        {f.meta ?? f.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MinimalChatBlock({
  className,
  soundEnabled = true,
  interactive = true,
  compact = false,
}: MinimalChatBlockProps) {
  const uid = useId();
  const uidClean = uid.replace(/:/g, "");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const assetCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const objectUrlsRef = useRef<string[]>([]);
  const replyCursor = useRef<Record<string, number>>({});

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_MINIMAL_THREADS);
  const [activeId, setActiveId] = useState<string>("grp_motion");
  const [filterMode, setFilterMode] = useState<"all" | "groups" | "direct" | "unread">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [myPresence, setMyPresence] = useState<PresenceStatus>("online");

  const [draft, setDraft] = useState<string>("");
  const [replyingTo, setReplyingTo] = useState<{ senderName: string; excerpt: string } | null>(null);
  const [stagedAssets, setStagedAssets] = useState<StagedAsset[]>([]);
  const [stackHovered, setStackHovered] = useState<boolean>(false);
  const [isDraggingOverChat, setIsDraggingOverChat] = useState<boolean>(false);
  const [reactPickerMsgId, setReactPickerMsgId] = useState<string | null>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState<boolean>(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);

  // Seamless wide-screen right rail (open by default on wide screens, toggleable)
  const [desktopInspectorOpen, setDesktopInspectorOpen] = useState<boolean>(!compact);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const [createMode, setCreateMode] = useState<"group" | "dm" | null>(null);
  const [newGroupName, setNewGroupName] = useState<string>("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>(["aarav", "riya"]);
  const [inHuddle, setInHuddle] = useState<boolean>(false);
  const [huddleMuted, setHuddleMuted] = useState<boolean>(false);
  const [huddleSeconds, setHuddleSeconds] = useState<number>(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceElapsed, setVoiceElapsed] = useState<number>(0);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) ?? threads[0],
    [activeId, threads]
  );

  const totalUnread = useMemo(
    () => threads.reduce((acc, t) => acc + t.unreadCount, 0),
    [threads]
  );

  const canSend = draft.trim().length > 0 || stagedAssets.length > 0;
  const totalStagedBytes = useMemo(
    () => stagedAssets.reduce((acc, it) => acc + it.sizeBytes, 0),
    [stagedAssets]
  );

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // 60fps smooth liquid upload progression inside staged asset cards
  useEffect(() => {
    const hasUploading = stagedAssets.some((it) => it.status === "uploading");
    if (!hasUploading) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      let finishedNow = false;
      setStagedAssets((prev) =>
        prev.map((it) => {
          if (it.status !== "uploading") return it;
          const sizeScale = Math.max(
            0.6,
            Math.min(1.45, 5_000_000 / Math.max(1_000_000, it.sizeBytes))
          );
          const speed = (28 + Math.sin(it.progress * 0.14) * 5) * sizeScale;
          const next = Math.min(100, it.progress + dt * speed);
          if (next >= 100) {
            finishedNow = true;
            return { ...it, progress: 100, status: "complete" };
          }
          return { ...it, progress: next };
        })
      );

      if (finishedNow && soundEnabled) playSound("tick");
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [stagedAssets, soundEnabled]);

  // Tight single-line baseline (32px), expands only when text wraps
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "32px";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [draft]);

  useEffect(() => {
    if (!inHuddle) {
      setHuddleSeconds(0);
      return;
    }
    const id = window.setInterval(() => setHuddleSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inHuddle]);

  useEffect(() => {
    if (!playingVoiceId) {
      setVoiceElapsed(0);
      return;
    }
    const targetMsg = activeThread.messages.find((m) => m.id === playingVoiceId);
    const maxSec = targetMsg?.attachment?.voiceSeconds ?? 18;
    const id = window.setInterval(() => {
      setVoiceElapsed((prev) => {
        if (prev + 1 >= maxSec) {
          setPlayingVoiceId(null);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playingVoiceId, activeThread.messages]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [activeId, activeThread.messages.length, typingThreadId]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (filterMode === "groups" && t.kind === "dm") return false;
      if (filterMode === "direct" && t.kind !== "dm") return false;
      if (filterMode === "unread" && t.unreadCount === 0) return false;
      return !q || t.name.toLowerCase().includes(q) || t.roleOrTopic.toLowerCase().includes(q);
    });
  }, [filterMode, searchQuery, threads]);

  const sharedFilesInThread = useMemo(() => {
    const out: ChatAttachment[] = [];
    for (const m of activeThread.messages) {
      if (
        m.attachment &&
        (m.attachment.kind === "file" ||
          m.attachment.kind === "image" ||
          m.attachment.kind === "deploy")
      ) {
        out.push(m.attachment);
      }
      if (m.attachments) {
        for (const a of m.attachments) {
          if (a.kind === "file" || a.kind === "image" || a.kind === "deploy") {
            out.push(a);
          }
        }
      }
    }
    return out;
  }, [activeThread.messages]);

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return MINIMAL_DIRECTORY.filter((m) => m.name.toLowerCase().includes(q));
  }, [mentionQuery]);

  const selectThread = (id: string) => {
    setActiveId(id);
    setReplyingTo(null);
    setReactPickerMsgId(null);
    setPlayingVoiceId(null);
    setMobileSidebarOpen(false);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t)));
    if (soundEnabled) playSound("tick");
  };

  const togglePinThread = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
    if (soundEnabled) playSound("tick");
  };

  const toggleMuteThread = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, muted: !t.muted } : t))
    );
    if (soundEnabled) playSound("tick");
  };

  const handleMarkAllRead = () => {
    setThreads((prev) => prev.map((t) => ({ ...t, unreadCount: 0 })));
    if (soundEnabled) playSound("tick");
  };

  const handleCyclePresence = () => {
    const order: PresenceStatus[] = ["online", "focus", "away"];
    setMyPresence(order[(order.indexOf(myPresence) + 1) % order.length]);
    if (soundEnabled) playSound("tick");
  };

  const handleRealFileSelect = (files: FileList | File[] | null) => {
    if (!files) return;
    const arr = Array.from(files);
    if (arr.length === 0) return;

    const added: StagedAsset[] = arr.slice(0, 6).map((f, i) => {
      const kind = detectAssetKind(f.name, f.type);
      let previewUrl: string | undefined;
      if (kind === "image") {
        previewUrl = URL.createObjectURL(f);
        objectUrlsRef.current.push(previewUrl);
      }
      const sizeBytes = Math.max(12_000, f.size);
      const attachment: ChatAttachment = {
        kind: kind === "image" ? "image" : "file",
        title: f.name,
        subtitle: kind === "image" ? "Image" : assetKindTag(kind),
        meta: formatFileSize(sizeBytes),
        previewUrl,
        brandIcon: f.name.toLowerCase().endsWith(".fig") ? "figma" : "file",
      };
      return {
        id: `asset-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        sizeBytes,
        kind,
        progress: 6,
        status: "uploading",
        previewUrl,
        attachment,
      };
    });

    setStagedAssets((prev) => [...prev, ...added].slice(-6));
    if (soundEnabled) playSound("tick");
  };

  const togglePauseStagedAsset = (id: string) => {
    setStagedAssets((prev) =>
      prev.map((it) => {
        if (it.id !== id || it.status === "complete") return it;
        return { ...it, status: it.status === "uploading" ? "paused" : "uploading" };
      })
    );
    if (soundEnabled) playSound("tick");
  };

  const removeStagedAsset = (item: StagedAsset) => {
    const cardEl = assetCardRefs.current.get(item.id);
    if (cardEl && !compact) {
      triggerPixelDispersion({
        element: cardEl,
        label: item.name,
        direction: "up-right",
        intensity: "normal",
        durationScale: 0.78,
        maxParticles: 560,
      });
    }
    if (soundEnabled) playSound("morph");
    setStagedAssets((prev) => prev.filter((it) => it.id !== item.id));
  };

  const handleSend = (overrideAttachment?: ChatAttachment, overrideText?: string) => {
    if (!interactive) return;
    const text = (overrideText ?? draft).trim();
    const readyAttachments = overrideAttachment
      ? [overrideAttachment]
      : stagedAssets.map((a) => a.attachment);
    if (!text && readyAttachments.length === 0) return;

    const targetId = activeThread.id;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: "vikas",
      senderName: "Vikas Yadav",
      senderInitials: "VY",
      senderColor: "#1b1c20",
      senderAvatarUrl: "/testimonials/vikas.webp",
      isMe: true,
      time: "Just now",
      text:
        text ||
        (readyAttachments.length === 1
          ? `Shared ${readyAttachments[0].title}`
          : `Shared ${readyAttachments.length} assets`),
      replyTo: replyingTo ?? undefined,
      attachment: readyAttachments.length === 1 ? readyAttachments[0] : undefined,
      attachments: readyAttachments.length > 1 ? readyAttachments : undefined,
      read: true,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetId ? { ...t, messages: [...t.messages, newMsg] } : t
      )
    );
    if (!overrideText) setDraft("");
    if (!overrideAttachment) {
      setStagedAssets([]);
    }
    setReplyingTo(null);
    setReactPickerMsgId(null);
    setEmojiMenuOpen(false);
    setMentionQuery(null);
    if (soundEnabled) playSound("copy");

    setTypingThreadId(targetId);
    window.setTimeout(() => {
      setTypingThreadId((curr) => (curr === targetId ? null : curr));
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== targetId) return t;
          const idx = (replyCursor.current[targetId] ?? 0) % t.autoReplies.length;
          replyCursor.current[targetId] = idx + 1;
          const responder =
            t.kind === "dm"
              ? {
                  id: t.id,
                  name: t.name,
                  initials: t.initials,
                  color: t.avatarColor,
                  avatarUrl: t.avatarUrl,
                }
              : t.members?.[0] ?? MINIMAL_DIRECTORY[0];

          const replyMsg: ChatMessage = {
            id: `rep_${Date.now()}`,
            senderId: responder.id,
            senderName: responder.name,
            senderInitials: responder.initials,
            senderColor: responder.color,
            senderAvatarUrl: responder.avatarUrl,
            time: "Just now",
            text: t.autoReplies[idx],
          };
          return { ...t, messages: [...t.messages, replyMsg] };
        })
      );
      if (soundEnabled) playSound("tap");
    }, 1000);
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        return {
          ...t,
          messages: t.messages.map((m) => {
            if (m.id !== msgId) return m;
            const list = m.reactions ?? [];
            const existing = list.find((r) => r.emoji === emoji);
            if (existing) {
              const updated = existing.reactedByMe ? existing.count - 1 : existing.count + 1;
              return {
                ...m,
                reactions:
                  updated <= 0
                    ? list.filter((r) => r.emoji !== emoji)
                    : list.map((r) =>
                        r.emoji === emoji
                          ? { ...r, count: updated, reactedByMe: !r.reactedByMe }
                          : r
                      ),
              };
            }
            return {
              ...m,
              reactions: [...list, { emoji, count: 1, reactedByMe: true }],
            };
          }),
        };
      })
    );
    if (soundEnabled) playSound("tick");
  };

  const handleDeleteOwnMessage = (msg: ChatMessage) => {
    if (!interactive || !msg.isMe) return;
    const el = msgRefs.current[msg.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: msg.text.slice(0, 48),
        accent: "#71717a",
        direction: "up-right",
        durationScale: 0.82,
        intensity: "normal",
        maxParticles: 520,
      });
    }
    setReactPickerMsgId((curr) => (curr === msg.id ? null : curr));
    if (soundEnabled) playSound("morph");
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: t.messages.filter((m) => m.id !== msg.id) }
          : t
      )
    );
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newGroupName.trim();
    if (!title) return;
    const chosen = MINIMAL_DIRECTORY.filter((m) => selectedMembers.includes(m.id));
    const members = chosen.length > 0 ? chosen : MINIMAL_DIRECTORY.slice(0, 2);
    const id = `grp_${Date.now()}`;
    const newGrp: ChatThread = {
      id,
      kind: "group",
      name: title,
      roleOrTopic: "Collaborative group thread",
      initials: title.slice(0, 2).toUpperCase(),
      avatarColor: "#3f4654",
      presence: "online",
      unreadCount: 0,
      memberCount: members.length + 1,
      members,
      autoReplies: [`Joined ${title}! Drop your design files or questions below.`],
      messages: [
        {
          id: `g_init_${Date.now()}`,
          senderId: "vikas",
          senderName: "Vikas Yadav",
          senderInitials: "VY",
          senderColor: "#1b1c20",
          senderAvatarUrl: "/testimonials/vikas.webp",
          isMe: true,
          time: "Just now",
          text: `Created group ${title} with ${members.map((m) => m.name.split(" ")[0]).join(", ")}.`,
          read: true,
        },
      ],
    };
    setThreads((prev) => [newGrp, ...prev]);
    selectThread(id);
    setCreateMode(null);
    setNewGroupName("");
    if (soundEnabled) playSound("copy");
  };

  const handleStartDm = (member: GroupMember) => {
    const existing = threads.find(
      (t) => t.kind === "dm" && t.name.toLowerCase() === member.name.toLowerCase()
    );
    if (existing) {
      selectThread(existing.id);
      setCreateMode(null);
      setMobileInspectorOpen(false);
      return;
    }
    const id = `dm_${Date.now()}`;
    const created: ChatThread = {
      id,
      kind: "dm",
      name: member.name,
      roleOrTopic: member.role,
      initials: member.initials,
      avatarColor: member.color,
      avatarUrl: member.avatarUrl,
      presence: member.presence,
      unreadCount: 0,
      location: "Remote",
      timezone: "Local",
      autoReplies: ["Hey Vikas! Ready to review when you are."],
      messages: [
        {
          id: `dm_init_${Date.now()}`,
          senderId: member.id,
          senderName: member.name,
          senderInitials: member.initials,
          senderColor: member.color,
          senderAvatarUrl: member.avatarUrl,
          time: "Just now",
          text: "Hey Vikas — started our direct chat here.",
        },
      ],
    };
    setThreads((prev) => [created, ...prev]);
    selectThread(id);
    setCreateMode(null);
    setMobileInspectorOpen(false);
    if (soundEnabled) playSound("copy");
  };

  const toggleMuteActiveThread = () => {
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, muted: !t.muted } : t))
    );
    if (soundEnabled) playSound("tick");
  };

  const toggleHuddle = () => {
    setInHuddle((v) => !v);
    if (soundEnabled) playSound("tick");
  };

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full select-none overflow-hidden bg-white text-[#18181b] dark:bg-[#0e0f12] dark:text-[#f4f4f5]",
        compact ? "min-h-[540px]" : "min-h-[640px]",
        className
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={(e) => {
          handleRealFileSelect(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      {/* 1. LEFT TONAL RAIL */}
      <aside className="hidden w-[262px] shrink-0 flex-col bg-[#f5f5f7] @[740px]:flex @[1180px]:w-[280px] dark:bg-[#141518]">
        <ThreadSidebarContent
          uid={`${uid}-desk`}
          myPresence={myPresence}
          onCyclePresence={handleCyclePresence}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterMode={filterMode}
          onFilterChange={(m) => {
            setFilterMode(m);
            if (soundEnabled) playSound("tick");
          }}
          filteredThreads={filteredThreads}
          activeThreadId={activeThread.id}
          typingThreadId={typingThreadId}
          totalUnread={totalUnread}
          onSelectThread={selectThread}
          onTogglePinThread={togglePinThread}
          onToggleMuteThread={toggleMuteThread}
          onMarkAllRead={handleMarkAllRead}
          onOpenCreate={() => {
            setCreateMode("group");
            if (soundEnabled) playSound("tick");
          }}
        />
      </aside>

      {/* 2. OPEN AIRY CHAT STAGE */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDraggingOverChat) setIsDraggingOverChat(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDraggingOverChat(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOverChat(false);
          if (e.dataTransfer.files?.length) {
            handleRealFileSelect(e.dataTransfer.files);
          }
        }}
        className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-white dark:bg-[#0e0f12]"
      >
        {/* Frosted Drag-and-Drop Overlay */}
        <AnimatePresence>
          {isDraggingOverChat && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="pointer-events-none absolute inset-3 z-40 grid place-items-center rounded-[16px] border border-dashed border-[#0071e3]/50 bg-white/80 backdrop-blur-md dark:border-sky-400/40 dark:bg-[#14151a]/82"
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="grid size-10 place-items-center rounded-full bg-[#0071e3]/10 text-[#0071e3] dark:bg-sky-400/15 dark:text-sky-400">
                  <Upload className="size-4.5" strokeWidth={1.85} />
                </span>
                <div className="text-[13px] font-medium tracking-[-0.015em] text-[#18181b] dark:text-white">
                  Drop assets into {activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Images, PDFs, videos & archives
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Translucent Floating Header */}
        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-white via-white/95 to-white/0 px-4 pb-5 pt-3.5 @[740px]:px-6 dark:from-[#0e0f12] dark:via-[#0e0f12]/95 dark:to-[#0e0f12]/0">
          <div className="pointer-events-auto flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(true);
                if (soundEnabled) playSound("tick");
              }}
              aria-label="Open conversations"
              className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] text-zinc-600 hover:bg-black/[0.05] @[740px]:hidden dark:text-zinc-300 dark:hover:bg-white/[0.08]"
            >
              <Menu className="size-4" />
              {totalUnread > 0 && (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#0071e3]" />
              )}
            </button>

            <motion.div
              key={activeThread.id}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="flex min-w-0 items-center gap-2.5"
            >
              <Avatar
                avatarUrl={activeThread.avatarUrl}
                initials={activeThread.initials}
                color={activeThread.avatarColor}
                name={activeThread.name}
                presence={activeThread.presence}
                kind={activeThread.kind}
                members={activeThread.members}
                size="md"
                ringClass="border-white dark:border-[#0e0f12]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[14.5px] font-semibold leading-tight tracking-[-0.022em]">
                    {activeThread.kind === "channel"
                      ? `#${activeThread.name}`
                      : activeThread.name}
                  </span>
                  {activeThread.kind === "group" && (
                    <span className="hidden rounded-[6px] bg-black/[0.045] px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-500 @[480px]:inline-block dark:bg-white/[0.07] dark:text-zinc-400">
                      {activeThread.memberCount ?? (activeThread.members?.length ?? 2) + 1}
                    </span>
                  )}
                  {activeThread.muted && (
                    <BellOff className="size-3.5 shrink-0 text-amber-500" />
                  )}
                </div>
                <div className="truncate text-[11.5px] text-zinc-400 dark:text-zinc-500">
                  {activeThread.roleOrTopic}
                </div>
              </div>
            </motion.div>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={toggleHuddle}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11.5px] font-medium transition-colors",
                inHuddle
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/16 dark:bg-emerald-500/14 dark:text-emerald-300 dark:hover:bg-emerald-500/22"
              )}
            >
              {inHuddle ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-white" />
                  <PhoneOff className="size-3.5" />
                  <span className="tabular-nums">{formatTimer(huddleSeconds)}</span>
                </>
              ) : (
                <>
                  <Phone className="size-3.5" />
                  <span className="hidden @[480px]:inline">Huddle</span>
                </>
              )}
            </motion.button>

            {inHuddle && (
              <motion.button
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setHuddleMuted((m) => !m)}
                className={cn(
                  "grid size-8 cursor-pointer place-items-center rounded-[8px] transition-colors",
                  huddleMuted
                    ? "bg-rose-500/14 text-rose-600 dark:text-rose-400"
                    : "bg-black/[0.045] text-zinc-700 hover:bg-black/[0.08] dark:bg-white/[0.07] dark:text-zinc-200"
                )}
                title={huddleMuted ? "Unmute" : "Mute mic"}
              >
                {huddleMuted ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
              </motion.button>
            )}

            <motion.button
              whileTap={{ scale: 0.93 }}
              type="button"
              onClick={() => {
                setDesktopInspectorOpen((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "hidden size-8 cursor-pointer place-items-center rounded-[8px] transition-colors @[1100px]:grid",
                desktopInspectorOpen
                  ? "bg-black/[0.08] text-[#18181b] dark:bg-white/[0.12] dark:text-white"
                  : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08] dark:hover:text-white"
              )}
              title="Thread details"
            >
              <PanelRight className="size-4" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.93 }}
              type="button"
              onClick={() => {
                setMobileInspectorOpen((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "grid size-8 cursor-pointer place-items-center rounded-[8px] transition-colors @[1100px]:hidden",
                mobileInspectorOpen
                  ? "bg-black/[0.08] text-[#18181b] dark:bg-white/[0.12] dark:text-white"
                  : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08]"
              )}
              title="Thread details"
            >
              <PanelRight className="size-4" />
            </motion.button>
          </div>
        </header>

        {/* Message Stream */}
        <div
          ref={scrollRef}
          className={cn(
            "min-h-0 flex-1 overflow-y-auto px-4 pb-24 pt-20 @[740px]:px-8",
            FADE_SCROLLBAR
          )}
        >
          <div className="mx-auto w-full max-w-[660px]">
            <AnimatePresence initial={false}>
              {activeThread.messages.map((msg, index) => {
                const isMe = Boolean(msg.isMe);
                const prevMsg = index > 0 ? activeThread.messages[index - 1] : null;
                const nextMsg =
                  index < activeThread.messages.length - 1
                    ? activeThread.messages[index + 1]
                    : null;

                const isFirstInGroup =
                  !prevMsg || prevMsg.senderId !== msg.senderId || Boolean(msg.replyTo);
                const isLastInGroup =
                  !nextMsg || nextMsg.senderId !== msg.senderId || Boolean(nextMsg.replyTo);
                const voiceTotal = msg.attachment?.voiceSeconds ?? 18;
                const isPlaying = playingVoiceId === msg.id;

                const bubbleRadius = isMe
                  ? cn(
                      "rounded-[15px]",
                      !isFirstInGroup && "rounded-tr-[5px]",
                      !isLastInGroup && "rounded-br-[5px]",
                      isFirstInGroup && isLastInGroup && "rounded-br-[5px]"
                    )
                  : cn(
                      "rounded-[15px]",
                      !isFirstInGroup && "rounded-tl-[5px]",
                      !isLastInGroup && "rounded-bl-[5px]",
                      isFirstInGroup && isLastInGroup && "rounded-bl-[5px]"
                    );

                return (
                  <motion.div
                    key={msg.id}
                    layout="position"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.04 } }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className={cn(
                      "group relative flex items-end gap-2.5",
                      isMe ? "flex-row-reverse" : "flex-row",
                      !isFirstInGroup ? "mt-1" : index === 0 ? "mt-0" : "mt-4.5"
                    )}
                  >
                    {isLastInGroup ? (
                      <div className="mb-0.5 shrink-0">
                        <Avatar
                          avatarUrl={msg.senderAvatarUrl}
                          initials={msg.senderInitials}
                          color={msg.senderColor}
                          name={msg.senderName}
                          size="sm"
                        />
                      </div>
                    ) : (
                      <div className="w-7 shrink-0" />
                    )}

                    <div
                      className={cn(
                        "flex min-w-0 max-w-[82%] flex-col @[640px]:max-w-[74%]",
                        isMe ? "items-end" : "items-start"
                      )}
                    >
                      {/* Ultra-Minimal Threaded Reply Indicator Above Bubble */}
                      {msg.replyTo && (
                        <div
                          className={cn(
                            "mb-1 flex max-w-full items-center gap-1.5 px-1 text-[11px] text-zinc-400 dark:text-zinc-500",
                            isMe ? "flex-row-reverse" : "flex-row"
                          )}
                        >
                          <Reply className="size-2.5 shrink-0 opacity-60" strokeWidth={2} />
                          <span className="shrink-0 font-medium text-zinc-500 dark:text-zinc-400">
                            {msg.replyTo.senderName}
                          </span>
                          <span className="max-w-[220px] truncate opacity-75">
                            {msg.replyTo.excerpt}
                          </span>
                        </div>
                      )}

                      {/* Sender + Time (Only at group start when no reply header) */}
                      {isFirstInGroup && !msg.replyTo && (
                        <div
                          className={cn(
                            "mb-1 flex items-center gap-1.5 px-0.5 text-[11px]",
                            isMe ? "flex-row-reverse" : "flex-row"
                          )}
                        >
                          <span className="font-medium text-zinc-600 dark:text-zinc-300">
                            {isMe ? "You" : msg.senderName}
                          </span>
                          <span className="tabular-nums text-[10.5px] text-zinc-400">
                            {msg.time}
                          </span>
                          {isMe && (
                            <CheckCheck className="size-3 text-zinc-400 dark:text-zinc-500" />
                          )}
                        </div>
                      )}

                      {/* Bubble (Exact Ref Target for Pixel Dispersion!) + Minimal Action Capsule */}
                      <div
                        className={cn(
                          "relative flex items-center gap-1.5",
                          isMe ? "flex-row-reverse" : "flex-row"
                        )}
                      >
                        <div
                          ref={(el) => {
                            msgRefs.current[msg.id] = el;
                          }}
                          className={cn(
                            "relative px-3.5 py-2 text-[13.5px] leading-[1.48] tracking-[-0.008em]",
                            bubbleRadius,
                            isMe
                              ? "bg-[#1b1c20] text-[#f8f8fa] shadow-[0_1px_2px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.08)] dark:bg-[#2a2c35] dark:text-[#f4f4f5] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                              : "bg-[#f2f3f5] text-[#18181b] dark:bg-[#191b21] dark:text-[#eceef2]"
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 grid grid-cols-2 gap-1.5">
                              {msg.attachments.map((att, aIdx) =>
                                att.kind === "image" && att.previewUrl ? (
                                  <img
                                    key={`${att.title}_${aIdx}`}
                                    src={att.previewUrl}
                                    alt={att.title}
                                    className="h-28 w-full rounded-[9px] object-cover"
                                  />
                                ) : (
                                  <div key={`${att.title}_${aIdx}`} className="col-span-2">
                                    <FileAssetRow attachment={att} isOutgoing={isMe} />
                                  </div>
                                )
                              )}
                            </div>
                          )}

                          {msg.attachment && (
                            <div className="mt-2">
                              {msg.attachment.kind === "image" && msg.attachment.previewUrl ? (
                                <img
                                  src={msg.attachment.previewUrl}
                                  alt={msg.attachment.title}
                                  className="max-h-52 w-full rounded-[10px] object-cover transition-transform duration-300 hover:scale-[1.015]"
                                />
                              ) : msg.attachment.kind === "deploy" ||
                                msg.attachment.kind === "file" ? (
                                <FileAssetRow attachment={msg.attachment} isOutgoing={isMe} />
                              ) : msg.attachment.kind === "voice" ? (
                                <div
                                  className={cn(
                                    "flex items-center gap-2.5 rounded-[10px] px-2.5 py-2",
                                    isMe
                                      ? "bg-white/[0.09] text-white"
                                      : "bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-white/[0.06] dark:text-white dark:shadow-none"
                                  )}
                                >
                                  <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    onClick={() => {
                                      setVoiceElapsed(0);
                                      setPlayingVoiceId(isPlaying ? null : msg.id);
                                      if (soundEnabled) playSound("tick");
                                    }}
                                    className={cn(
                                      "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] transition-colors",
                                      isMe
                                        ? "bg-white text-[#18181b]"
                                        : "bg-[#18181b] text-white dark:bg-white dark:text-[#18181b]"
                                    )}
                                  >
                                    {isPlaying ? (
                                      <Pause className="size-3" />
                                    ) : (
                                      <Play className="size-3 translate-x-[0.5px] fill-current" />
                                    )}
                                  </motion.button>
                                  <div className="flex items-center gap-[2.5px]">
                                    {VOICE_BARS.map((h, i) => {
                                      const activeBar =
                                        isPlaying &&
                                        i / VOICE_BARS.length <= voiceElapsed / voiceTotal;
                                      return (
                                        <motion.span
                                          key={i}
                                          animate={
                                            isPlaying ? { scaleY: [0.6, 1.15, 0.7] } : { scaleY: 1 }
                                          }
                                          transition={{
                                            repeat: isPlaying ? Infinity : 0,
                                            duration: 0.5,
                                            delay: i * 0.035,
                                          }}
                                          style={{ height: `${Math.round((h / 100) * 16)}px` }}
                                          className={cn(
                                            "w-[2px] rounded-full",
                                            activeBar
                                              ? "bg-[#0071e3] dark:bg-sky-400"
                                              : isMe
                                              ? "bg-white/30"
                                              : "bg-black/20 dark:bg-white/25"
                                          )}
                                        />
                                      );
                                    })}
                                  </div>
                                  <span
                                    className={cn(
                                      "ml-1 text-[11px] font-medium tabular-nums",
                                      isMe ? "text-white/70" : "text-zinc-500 dark:text-zinc-400"
                                    )}
                                  >
                                    {isPlaying
                                      ? formatTimer(voiceElapsed)
                                      : msg.attachment.voiceDuration}
                                  </span>
                                </div>
                              ) : msg.attachment.kind === "code" ? (
                                <div className="overflow-hidden rounded-[9px] bg-black/[0.045] text-[#18181b] dark:bg-black/35 dark:text-[#e4e4e7]">
                                  <div className="flex items-center justify-between px-3 py-1.5 text-[10.5px] text-zinc-500 dark:text-zinc-400">
                                    <span className="font-medium">{msg.attachment.title}</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard
                                          ?.writeText(msg.attachment?.codeSnippet ?? "")
                                          .catch(() => {});
                                        setCopiedCodeId(msg.id);
                                        if (soundEnabled) playSound("copy");
                                        window.setTimeout(() => setCopiedCodeId(null), 1300);
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 hover:text-zinc-900 dark:hover:text-white"
                                    >
                                      {copiedCodeId === msg.id ? (
                                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                      ) : (
                                        <Copy className="size-3" />
                                      )}
                                      <span>{copiedCodeId === msg.id ? "Copied" : "Copy"}</span>
                                    </button>
                                  </div>
                                  <code className="block overflow-x-auto px-3 pb-2.5 font-mono text-[11.5px] leading-relaxed">
                                    {msg.attachment.codeSnippet}
                                  </code>
                                </div>
                              ) : null}
                            </div>
                          )}
                        </div>

                        {/* Theme-Matched Minimal Action Bar (No capsule, no blink — anchored blur-fade emoji tray) */}
                        <div className="relative flex shrink-0 items-center">
                          {/* Anchored Emoji Tray Above Action Bar */}
                          <AnimatePresence>
                            {reactPickerMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                exit={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                                transition={{ duration: 0.16, ease: SILK_EASE }}
                                className={cn(
                                  "absolute bottom-[calc(100%+6px)] z-30 flex items-center gap-0.5 rounded-[10px] bg-[#f2f3f5] p-1 shadow-[0_6px_20px_-6px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] dark:bg-[#1c1c22] dark:shadow-[0_10px_28px_rgba(0,0,0,0.5)] dark:ring-0",
                                  isMe ? "right-0" : "left-0"
                                )}
                              >
                                {QUICK_EMOJIS.map((em) => (
                                  <motion.button
                                    key={em}
                                    whileHover={{ scale: 1.15 }}
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    onClick={() => {
                                      toggleReaction(msg.id, em);
                                      setReactPickerMsgId(null);
                                    }}
                                    className="grid size-6.5 cursor-pointer place-items-center rounded-[7px] text-[13px] transition-colors hover:bg-white dark:hover:bg-[#2a2c35]"
                                  >
                                    {em}
                                  </motion.button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Minimal Rectangular-Rounded Action Bar Matching Chat Bubble Theme */}
                          <div
                            className={cn(
                              "flex items-center gap-0.5 rounded-[10px] bg-[#f2f3f5] p-0.5 transition-all duration-150 dark:bg-[#191b21]",
                              reactPickerMsgId === msg.id
                                ? "pointer-events-auto opacity-100"
                                : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
                            )}
                          >
                            <button
                              type="button"
                              title="React"
                              onClick={() => {
                                setReactPickerMsgId((curr) => (curr === msg.id ? null : msg.id));
                                if (soundEnabled) playSound("tick");
                              }}
                              className={cn(
                                "grid size-6 cursor-pointer place-items-center rounded-[7px] transition-colors",
                                reactPickerMsgId === msg.id
                                  ? "bg-[#1b1c20] text-white dark:bg-[#2a2c35] dark:text-white"
                                  : "text-zinc-500 hover:bg-white hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-white"
                              )}
                            >
                              <Smile className="size-3.5" strokeWidth={1.85} />
                            </button>
                            <button
                              type="button"
                              title="Reply"
                              onClick={() => {
                                setReactPickerMsgId(null);
                                setReplyingTo({
                                  senderName: msg.senderName,
                                  excerpt: msg.text.slice(0, 68),
                                });
                                textareaRef.current?.focus();
                                if (soundEnabled) playSound("tick");
                              }}
                              className="grid size-6 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-white hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-white"
                            >
                              <Reply className="size-3.5" strokeWidth={1.85} />
                            </button>
                            {isMe && (
                              <button
                                type="button"
                                title="Delete"
                                onClick={() => handleDeleteOwnMessage(msg)}
                                className="grid size-6 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
                              >
                                <Trash2 className="size-3.5" strokeWidth={1.85} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Theme-Matched Reaction Chips */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div className="mt-1 flex flex-wrap items-center gap-1 px-0.5">
                          <AnimatePresence>
                            {msg.reactions.map((r) => (
                              <motion.button
                                key={r.emoji}
                                initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                exit={{ opacity: 0, filter: "blur(2px)" }}
                                whileTap={{ scale: 0.92 }}
                                transition={{ duration: 0.14, ease: SILK_EASE }}
                                type="button"
                                onClick={() => toggleReaction(msg.id, r.emoji)}
                                className={cn(
                                  "inline-flex h-[22px] cursor-pointer items-center gap-1 rounded-[8px] px-1.5 text-[10.5px] font-normal tabular-nums transition-colors",
                                  r.reactedByMe
                                    ? "bg-[#1b1c20] text-[#f8f8fa] dark:bg-[#2a2c35] dark:text-[#f4f4f5]"
                                    : "bg-[#f2f3f5] text-zinc-600 hover:bg-[#e8eaee] dark:bg-[#191b21] dark:text-zinc-300 dark:hover:bg-[#23232c]"
                                )}
                              >
                                <span className="text-[11px] leading-none">{r.emoji}</span>
                                <span>{r.count}</span>
                              </motion.button>
                            ))}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {typingThreadId === activeThread.id && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-center gap-2.5 text-[11.5px] text-zinc-400"
              >
                <Avatar
                  avatarUrl={activeThread.members?.[0]?.avatarUrl ?? activeThread.avatarUrl}
                  initials={activeThread.members?.[0]?.initials ?? activeThread.initials}
                  color={activeThread.members?.[0]?.color ?? activeThread.avatarColor}
                  name={activeThread.name}
                  size="sm"
                />
                <span className="inline-flex items-center gap-1 rounded-[12px] bg-[#f2f3f5] px-3 py-2.5 dark:bg-[#191b21]">
                  <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:140ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:280ms]" />
                </span>
              </motion.div>
            )}
          </div>
        </div>

        {/* SLIM, NARROW, LOW-PROFILE COMPOSER (Zero unwanted height, max-w-[520px]) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-white via-white/95 to-white/0 px-4 pb-3.5 pt-6 @[740px]:px-8 dark:from-[#0e0f12] dark:via-[#0e0f12]/95 dark:to-[#0e0f12]/0">
          <div className="pointer-events-auto relative mx-auto w-full max-w-[520px]">
            {/* Mention Popover */}
            <AnimatePresence>
              {mentionQuery !== null && mentionCandidates.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14, ease: SILK_EASE }}
                  className="absolute bottom-[calc(100%+8px)] left-0 z-30 w-56 rounded-[11px] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] dark:bg-[#1a1c22] dark:ring-white/[0.08]"
                >
                  {mentionCandidates.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setDraft((prev) => prev.replace(/@([A-Za-z ]*)$/, `@${m.name} `));
                        setMentionQuery(null);
                        textareaRef.current?.focus();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                    >
                      <MemberThumb
                        avatarUrl={m.avatarUrl}
                        initials={m.initials}
                        color={m.color}
                        name={m.name}
                        className="size-5 shrink-0"
                      />
                      <span className="truncate font-medium">{m.name}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Compact Tilted Fanned Asset Stack — Tucked Behind Composer Top Edge (Rises on Hover!) */}
            <AnimatePresence>
              {stagedAssets.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  onMouseEnter={() => setStackHovered(true)}
                  onMouseLeave={() => setStackHovered(false)}
                  className="relative z-0 -mb-[26px] flex items-end gap-2.5 px-2.5 pt-2"
                >
                  <div className="flex items-end">
                    <AnimatePresence initial={false}>
                      {stagedAssets.map((item, idx) => {
                        const count = stagedAssets.length;
                        const offset = idx - (count - 1) / 2;
                        const isPaused = item.status === "paused";
                        const isComplete = item.status === "complete";
                        const color = assetKindColor(item.kind);

                        // Tucked behind composer at rest (bottom ~35% hidden), rises smoothly out on hover!
                        const restRot =
                          count === 1
                            ? -4
                            : offset * Math.min(6.5, 18 / Math.max(1, count - 1));
                        const hoverRot =
                          count === 1
                            ? -1
                            : offset * Math.min(4, 11 / Math.max(1, count - 1));
                        const restY = Math.abs(offset) * 2.5;
                        const hoverY = -22 + Math.abs(offset) * 1.5;

                        return (
                          <motion.div
                            key={item.id}
                            layout="position"
                            ref={(el) => {
                              if (el) assetCardRefs.current.set(item.id, el);
                              else assetCardRefs.current.delete(item.id);
                            }}
                            initial={{ opacity: 0, y: 20, rotate: restRot - 6 }}
                            animate={{
                              opacity: 1,
                              y: stackHovered ? hoverY : restY,
                              rotate: stackHovered ? hoverRot : restRot,
                              marginLeft: idx === 0 ? 0 : stackHovered ? 6 : -16,
                            }}
                            exit={{ opacity: 0, transition: { duration: 0.04 } }}
                            transition={{
                              type: "spring",
                              stiffness: 250,
                              damping: 18.5,
                              mass: 0.85,
                            }}
                            style={{ zIndex: 10 + idx }}
                            className={cn(
                              "group/scard relative flex h-[76px] w-[66px] shrink-0 flex-col justify-between overflow-hidden rounded-[10px] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.07] dark:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.65)] dark:ring-0",
                              item.previewUrl
                                ? "bg-[#16171d] p-0"
                                : "bg-white p-1.5 dark:bg-[#23232c]"
                            )}
                          >
                            {/* Dual-Wave Liquid Upload Progress Fill */}
                            {!isComplete && (
                              <div
                                aria-hidden="true"
                                style={{ height: `${Math.max(14, item.progress).toFixed(1)}%` }}
                                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-visible transition-[height] duration-100 ease-linear"
                              >
                                <motion.svg
                                  viewBox="0 0 216 140"
                                  preserveAspectRatio="none"
                                  animate={isPaused ? { x: 0 } : { x: ["-50%", "0%"] }}
                                  transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                                  className="absolute -top-[6px] left-0 h-[calc(100%+6px)] w-[200%]"
                                >
                                  <defs>
                                    <linearGradient
                                      id={`chat-wb-${uidClean}-${item.id}`}
                                      x1="0"
                                      y1="0"
                                      x2="0"
                                      y2="1"
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor={isPaused ? "#94a3b8" : "#0071e3"}
                                        stopOpacity="0.28"
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor={isPaused ? "#94a3b8" : "#0071e3"}
                                        stopOpacity="0.03"
                                      />
                                    </linearGradient>
                                  </defs>
                                  <path
                                    d="M0,7 Q18,1 36,7 T72,7 T108,7 T144,7 T180,7 T216,7 L216,140 L0,140 Z"
                                    fill={`url(#chat-wb-${uidClean}-${item.id})`}
                                  />
                                </motion.svg>
                                <motion.svg
                                  viewBox="0 0 216 140"
                                  preserveAspectRatio="none"
                                  animate={isPaused ? { x: 0 } : { x: ["0%", "-50%"] }}
                                  transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                                  className="absolute -top-[5px] left-0 h-[calc(100%+5px)] w-[200%]"
                                >
                                  <defs>
                                    <linearGradient
                                      id={`chat-wf-${uidClean}-${item.id}`}
                                      x1="0"
                                      y1="0"
                                      x2="0"
                                      y2="1"
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor={isPaused ? "#64748b" : "#0071e3"}
                                        stopOpacity="0.52"
                                      />
                                      <stop
                                        offset="45%"
                                        stopColor={isPaused ? "#94a3b8" : "#0071e3"}
                                        stopOpacity="0.2"
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor={isPaused ? "#94a3b8" : "#0071e3"}
                                        stopOpacity="0.04"
                                      />
                                    </linearGradient>
                                  </defs>
                                  <path
                                    d="M0,6 Q18,12 36,6 T72,6 T108,6 T144,6 T180,6 T216,6 L216,140 L0,140 Z"
                                    fill={`url(#chat-wf-${uidClean}-${item.id})`}
                                  />
                                </motion.svg>
                              </div>
                            )}

                            {/* Remove Button (HiDPI Pixel Dispersion) */}
                            <button
                              type="button"
                              title={`Remove ${item.name}`}
                              onClick={() => removeStagedAsset(item)}
                              className={cn(
                                "absolute right-1 top-1 z-30 grid size-4 cursor-pointer place-items-center rounded-full opacity-0 transition-opacity group-hover/scard:opacity-100",
                                item.previewUrl
                                  ? "bg-black/60 text-white hover:bg-black/85"
                                  : "bg-black/[0.08] text-zinc-600 hover:bg-black/[0.15] hover:text-zinc-900 dark:bg-white/[0.12] dark:text-zinc-200 dark:hover:bg-white/[0.22]"
                              )}
                            >
                              <X className="size-2.5" strokeWidth={2.4} />
                            </button>

                            {item.previewUrl ? (
                              <>
                                <img
                                  src={item.previewUrl}
                                  alt={item.name}
                                  draggable={false}
                                  className="absolute inset-0 size-full object-cover"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                                />
                                <div className="relative z-20 mt-auto px-1.5 pb-1 text-left">
                                  <div className="truncate text-[8.5px] font-medium leading-tight text-white">
                                    {item.name}
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="relative z-20 flex items-center">
                                  <span
                                    style={{ backgroundColor: `${color}18`, color }}
                                    className="inline-flex items-center gap-0.5 rounded-[4px] px-1 py-[1.5px] text-[7.5px] font-medium tracking-wide"
                                  >
                                    {item.kind === "pdf" && (
                                      <FileText className="size-2" strokeWidth={2} />
                                    )}
                                    {item.kind === "image" && (
                                      <ImageIcon className="size-2" strokeWidth={2} />
                                    )}
                                    {item.kind === "video" && (
                                      <Film className="size-2" strokeWidth={2} />
                                    )}
                                    {item.kind === "archive" && (
                                      <FileArchive className="size-2" strokeWidth={2} />
                                    )}
                                    <span>{assetKindTag(item.kind)}</span>
                                  </span>
                                </div>

                                <div className="relative z-20 space-y-1">
                                  <span className="block h-[2px] w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                                  <span className="block h-[2px] w-3/4 rounded-full bg-black/[0.045] dark:bg-white/[0.06]" />
                                </div>

                                <div className="relative z-20 flex items-end justify-between gap-0.5 text-left">
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-[8.5px] font-medium leading-tight text-[#18181b] dark:text-white">
                                      {item.name}
                                    </div>
                                    <div className="text-[7.5px] tabular-nums text-zinc-400">
                                      {isComplete
                                        ? formatFileSize(item.sizeBytes)
                                        : isPaused
                                        ? "Paused"
                                        : `${Math.round(item.progress)}%`}
                                    </div>
                                  </div>
                                  {!isComplete && (
                                    <button
                                      type="button"
                                      title={isPaused ? "Resume" : "Pause"}
                                      onClick={() => togglePauseStagedAsset(item.id)}
                                      className="grid size-3.5 shrink-0 cursor-pointer place-items-center rounded-[4px] bg-black/[0.07] text-zinc-700 dark:bg-white/[0.14] dark:text-white"
                                    >
                                      {isPaused ? (
                                        <Play className="size-2 fill-current" />
                                      ) : (
                                        <Pause className="size-2 fill-current" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Subtle Inline Meta + Add More (sits neatly above composer lip) */}
                  <div className="mb-[32px] flex items-center gap-1.5 text-[10.5px] text-zinc-400">
                    <span className="tabular-nums">
                      {stagedAssets.length} · {formatFileSize(totalStagedBytes)}
                    </span>
                    <button
                      type="button"
                      title="Add more files"
                      onClick={() => fileInputRef.current?.click()}
                      className="grid size-5 cursor-pointer place-items-center rounded-[6px] bg-[#f2f3f5] text-zinc-500 transition-colors hover:bg-[#e8eaee] hover:text-zinc-900 dark:bg-[#1c1c22] dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-white"
                    >
                      <Plus className="size-3" strokeWidth={2} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Single-Surface Sleek Composer (z-10 so tucked asset stack hides cleanly behind its top edge) */}
            <div className="relative z-10 rounded-[12px] bg-[#f4f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] transition-all focus-within:bg-white focus-within:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.09)] focus-within:ring-black/[0.12] dark:bg-[#17181d] dark:ring-0 dark:focus-within:bg-[#1c1c22]">
              {/* Ultra-Minimal Reply Strip */}
              <AnimatePresence>
                {replyingTo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden border-b border-black/[0.05] dark:border-white/[0.05]"
                  >
                    <div className="flex items-center gap-2 px-3 py-1.5 text-[11px]">
                      <span className="h-3.5 w-[2px] shrink-0 rounded-full bg-[#0071e3]/75 dark:bg-sky-400/80" />
                      <span className="shrink-0 font-medium text-zinc-600 dark:text-zinc-300">
                        {replyingTo.senderName}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-zinc-400 dark:text-zinc-500">
                        {replyingTo.excerpt}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-400 hover:bg-black/[0.06] hover:text-zinc-800 dark:hover:bg-[#23232c] dark:hover:text-white"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Compact Single-Row Input Bar (~44px total height) */}
              <div className="relative flex items-end gap-1 px-1.5 py-1.5">
                <button
                  type="button"
                  title="Attach files"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] transition-colors",
                    stagedAssets.length > 0
                      ? "bg-[#1b1c20]/10 text-[#18181b] dark:bg-[#2a2c35] dark:text-white"
                      : "text-zinc-500 hover:bg-black/[0.05] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-white"
                  )}
                >
                  <Paperclip className="size-4" />
                  {stagedAssets.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 inline-flex size-3.5 items-center justify-center rounded-full bg-[#0071e3] text-[8.5px] font-normal leading-none tabular-nums text-white">
                      <span className="translate-y-[0.5px]">{stagedAssets.length}</span>
                    </span>
                  )}
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={draft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft(val);
                    const match = val.match(/@([A-Za-z ]*)$/);
                    setMentionQuery(match ? match[1] : null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Message ${
                    activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name
                  }`}
                  className={cn(
                    "h-[32px] max-h-[96px] min-w-0 flex-1 resize-none bg-transparent py-[6px] pl-0.5 pr-1 text-[13px] leading-[20px] text-[#18181b] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500",
                    FADE_SCROLLBAR
                  )}
                />

                <div className="relative flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    title="Emoji"
                    onClick={() => setEmojiMenuOpen((v) => !v)}
                    className={cn(
                      "grid size-7.5 cursor-pointer place-items-center rounded-[7px] transition-colors",
                      emojiMenuOpen
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        : "text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    )}
                  >
                    <Smile className="size-3.5" />
                  </button>

                  <button
                    type="button"
                    title="Mention"
                    onClick={() => {
                      setDraft((d) => `${d}@`);
                      setMentionQuery("");
                      textareaRef.current?.focus();
                    }}
                    className="hidden size-7.5 cursor-pointer place-items-center rounded-[7px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-800 @[420px]:grid dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                  >
                    <AtSign className="size-3.5" />
                  </button>

                  <button
                    type="button"
                    title={isRecordingVoice ? "Send voice note" : "Voice note"}
                    onClick={() => {
                      if (isRecordingVoice) {
                        setIsRecordingVoice(false);
                        handleSend(
                          {
                            kind: "voice",
                            title: "Voice clip",
                            subtitle: "Recorded now",
                            voiceDuration: "0:12",
                            voiceSeconds: 12,
                          },
                          "Quick voice follow-up:"
                        );
                      } else {
                        setIsRecordingVoice(true);
                        if (soundEnabled) playSound("tick");
                      }
                    }}
                    className={cn(
                      "inline-flex h-7.5 cursor-pointer items-center justify-center gap-1 rounded-[7px] transition-all",
                      isRecordingVoice
                        ? "bg-rose-500 px-2 text-[10.5px] font-medium text-white"
                        : "w-7.5 text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    )}
                  >
                    <Mic className="size-3.5" />
                    {isRecordingVoice && <span>Send</span>}
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    disabled={!canSend}
                    onClick={() => handleSend()}
                    aria-label="Send message"
                    className={cn(
                      "ml-0.5 grid size-8 cursor-pointer place-items-center rounded-[8px] transition-colors",
                      canSend
                        ? "bg-[#0071e3] text-white shadow-[0_1px_4px_rgba(0,113,227,0.3)] hover:bg-[#0077ed]"
                        : "cursor-not-allowed bg-black/[0.05] text-zinc-400 dark:bg-white/[0.06] dark:text-zinc-500"
                    )}
                  >
                    <ArrowUp className="size-4" strokeWidth={2.3} />
                  </motion.button>

                  {/* Clean Grid Emoji Picker Popover */}
                  <AnimatePresence>
                    {emojiMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.95 }}
                        transition={SPRING_POP}
                        className="absolute bottom-10 right-0 z-30 w-[216px] rounded-[12px] bg-white p-2 shadow-[0_12px_36px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.07] dark:bg-[#1c1e24] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] dark:ring-white/[0.09]"
                      >
                        <div className="mb-1.5 flex items-center justify-between px-1">
                          <span className="text-[10.5px] font-medium text-zinc-400">Reactions</span>
                          <button
                            type="button"
                            onClick={() => setEmojiMenuOpen(false)}
                            className="grid size-4.5 cursor-pointer place-items-center rounded-[5px] text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                          >
                            <X className="size-2.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-6 gap-1">
                          {QUICK_EMOJIS.map((em) => (
                            <motion.button
                              key={em}
                              whileHover={{ scale: 1.18 }}
                              whileTap={{ scale: 0.9 }}
                              type="button"
                              onClick={() => {
                                setDraft((d) => `${d}${em}`);
                                setEmojiMenuOpen(false);
                                textareaRef.current?.focus();
                              }}
                              className="grid size-7.5 cursor-pointer place-items-center rounded-[7px] text-[15px] transition-colors hover:bg-black/[0.055] dark:hover:bg-white/[0.08]"
                            >
                              {em}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE / TABLET SLIDE-OVER DETAILS */}
        <AnimatePresence>
          {mobileInspectorOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileInspectorOpen(false)}
                className="absolute inset-0 z-20 bg-black/15 backdrop-blur-[1.5px] @[1100px]:hidden"
              />
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="absolute bottom-0 right-0 top-0 z-30 flex w-[264px] flex-col bg-[#f8f8fa] shadow-[-12px_0_32px_rgba(0,0,0,0.08)] @[1100px]:hidden dark:bg-[#121316]"
              >
                <InspectorPanelContent
                  activeThread={activeThread}
                  sharedFiles={sharedFilesInThread}
                  inHuddle={inHuddle}
                  huddleSeconds={huddleSeconds}
                  onToggleHuddle={toggleHuddle}
                  onToggleMute={toggleMuteActiveThread}
                  onStartDm={handleStartDm}
                  onClose={() => setMobileInspectorOpen(false)}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </section>

      {/* 3. RIGHT BORDERLESS TONAL INSPECTOR (@[1100px]+) */}
      <AnimatePresence initial={false}>
        {desktopInspectorOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 262, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="hidden shrink-0 overflow-hidden bg-[#f8f8fa] @[1100px]:flex dark:bg-[#121316]"
          >
            <div className="flex h-full w-[262px] flex-col">
              <InspectorPanelContent
                activeThread={activeThread}
                sharedFiles={sharedFilesInThread}
                inHuddle={inHuddle}
                huddleSeconds={huddleSeconds}
                onToggleHuddle={toggleHuddle}
                onToggleMute={toggleMuteActiveThread}
                onStartDm={handleStartDm}
                onClose={() => setDesktopInspectorOpen(false)}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MOBILE SLIDE-OVER LEFT THREADS DRAWER */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute inset-0 z-30 bg-black/20 backdrop-blur-[2px] @[740px]:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-0 left-0 top-0 z-40 flex w-[280px] max-w-[85%] flex-col bg-[#f5f5f7] shadow-[12px_0_32px_rgba(0,0,0,0.12)] @[740px]:hidden dark:bg-[#141518]"
            >
              <ThreadSidebarContent
                uid={`${uid}-mob`}
                myPresence={myPresence}
                onCyclePresence={handleCyclePresence}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filterMode={filterMode}
                onFilterChange={(m) => {
                  setFilterMode(m);
                  if (soundEnabled) playSound("tick");
                }}
                filteredThreads={filteredThreads}
                activeThreadId={activeThread.id}
                typingThreadId={typingThreadId}
                totalUnread={totalUnread}
                onSelectThread={selectThread}
                onTogglePinThread={togglePinThread}
                onToggleMuteThread={toggleMuteThread}
                onMarkAllRead={handleMarkAllRead}
                onOpenCreate={() => {
                  setMobileSidebarOpen(false);
                  setCreateMode("group");
                  if (soundEnabled) playSound("tick");
                }}
                onCloseMobile={() => setMobileSidebarOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* NEW GROUP / DIRECT CHAT MODAL */}
      <AnimatePresence>
        {createMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreateMode(null)}
            className="absolute inset-0 z-50 grid place-items-center bg-black/20 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[356px] rounded-[14px] bg-white p-4 shadow-[0_24px_56px_rgba(0,0,0,0.16)] dark:bg-[#16171c]"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-[9px] bg-black/[0.045] p-[3px] dark:bg-white/[0.06]">
                  {(
                    [
                      { id: "group", label: "Group" },
                      { id: "dm", label: "Direct" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCreateMode(m.id)}
                      className={cn(
                        "cursor-pointer rounded-[6.5px] px-3 py-1 text-[11.5px] font-medium transition-colors",
                        createMode === m.id
                          ? "bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272932] dark:text-white"
                          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCreateMode(null)}
                  className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-800 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              {createMode === "group" ? (
                <form onSubmit={handleCreateGroup} className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
                      Group Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      placeholder="Design Review"
                      className="h-9 w-full rounded-[9px] bg-black/[0.045] px-3 text-[13px] outline-none transition-colors placeholder:text-zinc-400 focus:bg-black/[0.065] dark:bg-white/[0.06] dark:focus:bg-white/[0.09]"
                    />
                  </div>
                  <div className={cn("max-h-40 space-y-0.5 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
                    {MINIMAL_DIRECTORY.map((m) => {
                      const picked = selectedMembers.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setSelectedMembers((prev) =>
                              picked ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                            )
                          }
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-2 text-left text-[12.5px] transition-colors",
                            picked
                              ? "bg-black/[0.06] font-medium dark:bg-white/[0.1]"
                              : "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <MemberThumb
                              avatarUrl={m.avatarUrl}
                              initials={m.initials}
                              color={m.color}
                              name={m.name}
                              className="size-5.5 shrink-0"
                            />
                            <span>{m.name}</span>
                          </span>
                          {picked && <Check className="size-3.5 text-[#0071e3] dark:text-sky-400" />}
                        </button>
                      );
                    })}
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="h-9 w-full cursor-pointer rounded-[9px] bg-[#0071e3] text-[12.5px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                  >
                    Create Group
                  </motion.button>
                </form>
              ) : (
                <div
                  className={cn("mt-3.5 max-h-56 space-y-0.5 overflow-y-auto pr-1", FADE_SCROLLBAR)}
                >
                  {MINIMAL_DIRECTORY.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleStartDm(m)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-2 text-left transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                    >
                      <span className="flex items-center gap-2.5">
                        <MemberThumb
                          avatarUrl={m.avatarUrl}
                          initials={m.initials}
                          color={m.color}
                          name={m.name}
                          className="size-6.5 shrink-0"
                        />
                        <div>
                          <div className="text-[12.5px] font-medium leading-tight">{m.name}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {m.role}
                          </div>
                        </div>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}