"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AtSign,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ChevronDown,
  Copy,
  FileText,
  Hash,
  Info,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Pause,
  Phone,
  PhoneMissed,
  PhoneOff,
  Pin,
  Play,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  INITIAL_ACTIVITY_EVENTS,
  INITIAL_CHAT_THREADS,
  QUICK_EMOJIS,
  TEAM_DIRECTORY,
} from "./constants";
import type {
  ActivityEvent,
  ChatAttachment,
  ChatMessage,
  ChatThread,
  GroupMember,
  NavSection,
  PresenceStatus,
  TeamChatBlockProps,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 400, damping: 32 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const FADE_SCROLLBAR =
  "scrollbar-thin [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/[0.12] hover:[&::-webkit-scrollbar-thumb]:bg-black/[0.25] dark:[&::-webkit-scrollbar-thumb]:bg-white/[0.15] dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/[0.28]";

const PRESENCE_DOT: Record<PresenceStatus, string> = {
  online: "bg-emerald-500",
  focus: "bg-amber-500",
  away: "bg-slate-400",
  offline: "bg-zinc-400",
};

const PRESENCE_LABEL: Record<PresenceStatus, string> = {
  online: "Online",
  focus: "In Focus",
  away: "Away",
  offline: "Offline",
};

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

/** Official Fade UI Overlapping-Tile Logo Mark — Clean Unboxed Silhouette */
function FadeLogoMark({ className = "size-5" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`tc-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`tc-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.66" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#tc-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#tc-f-${uid})`}
      />
    </svg>
  );
}

function BrandEmbedLogo({
  kind,
  compactIcon = false,
}: {
  kind?: "vercel" | "linear" | "figma" | "fade" | "file";
  compactIcon?: boolean;
}) {
  const wrapClass = compactIcon
    ? "grid size-4 place-items-center rounded-full bg-white p-[2.5px] shadow-[0_1px_2px_rgba(0,0,0,0.14)] dark:bg-[#1e2432]"
    : "grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f5f7] p-1.5 ring-1 ring-black/[0.06] dark:bg-[#1e2432] dark:ring-white/[0.08]";

  if (kind === "vercel") {
    return (
      <span className={wrapClass}>
        <svg viewBox="0 0 512 512" className="size-full text-[#141416] dark:text-white" aria-hidden="true">
          <path d="M255.998 48.152L496 463.848H16L255.998 48.152z" fill="currentColor" />
        </svg>
      </span>
    );
  }
  if (kind === "linear") {
    return (
      <span className={wrapClass}>
        <svg viewBox="0 0 100 100" fill="none" className="size-full" aria-hidden="true">
          <path
            fill="#5E6AD2"
            d="M1.225 61.523c-.222-.949.908-1.546 1.597-.857l36.512 36.512c.69.69.092 1.82-.857 1.597-18.425-4.323-32.93-18.827-37.252-37.252ZM.002 46.889a.99.99 0 0 0 .29.76L52.35 99.71c.201.2.478.307.76.29 2.37-.149 4.695-.46 6.963-.927.765-.157 1.03-1.096.478-1.648L2.576 39.448c-.552-.551-1.491-.286-1.648.479a50.067 50.067 0 0 0-.926 6.962ZM4.21 29.705a.988.988 0 0 0 .208 1.1l64.776 64.776c.289.29.726.375 1.1.208a49.908 49.908 0 0 0 5.185-2.684.981.981 0 0 0 .183-1.54L8.436 24.336a.981.981 0 0 0-1.541.183 49.896 49.896 0 0 0-2.684 5.185Zm8.448-11.631a.986.986 0 0 1-.045-1.354C21.78 6.46 35.111 0 49.952 0 77.592 0 100 22.407 100 50.048c0 14.84-6.46 28.172-16.72 37.338a.986.986 0 0 1-1.354-.045L12.659 18.074Z"
          />
        </svg>
      </span>
    );
  }
  if (kind === "fade") {
    return <FadeLogoMark className={compactIcon ? "size-4 text-[#141416] dark:text-white" : "size-5 text-[#141416] dark:text-white"} />;
  }
  if (kind === "file") {
    return (
      <span className={wrapClass}>
        <FileText className="size-full text-[#52525b] dark:text-white/75" />
      </span>
    );
  }
  return (
    <span className={wrapClass}>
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

/** Single Avatar with graceful initials fallback if image URL fails */
function MemberThumb({
  avatarUrl,
  initials,
  color,
  name,
  className,
  textClass = "text-[9px]",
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
        className={cn(className, "rounded-full object-cover bg-[#e5e7eb] dark:bg-[#232b3b]")}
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

/** Stacked Overlapping Avatars for Groups (replacing plain F / R boxes!) */
function GroupAvatarStack({
  members,
  size = "md",
  selected = false,
}: {
  members?: GroupMember[];
  size?: "xs" | "sm" | "md" | "lg";
  selected?: boolean;
}) {
  const list = members && members.length > 0 ? members : TEAM_DIRECTORY.slice(0, 3);
  const ringBorder = selected
    ? "border-[#eceef2] dark:border-[#202736]"
    : "border-white dark:border-[#141820]";

  if (size === "xs") {
    return (
      <span className="inline-flex shrink-0 -space-x-1.5">
        {list.slice(0, 2).map((m) => (
          <span
            key={m.id}
            className={cn("inline-flex rounded-full border-[1.5px]", ringBorder)}
          >
            <MemberThumb
              avatarUrl={m.avatarUrl}
              initials={m.initials}
              color={m.color}
              name={m.name}
              className="size-4"
              textClass="text-[7px]"
            />
          </span>
        ))}
      </span>
    );
  }

  const circleDim =
    size === "lg" ? "size-7" : size === "md" ? "size-5.5" : "size-5";

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        size === "lg" ? "size-11" : size === "md" ? "size-9" : "size-7.5"
      )}
    >
      <span
        className={cn(
          "absolute left-0 top-0.5 rounded-full border-[1.5px]",
          ringBorder
        )}
      >
        <MemberThumb
          avatarUrl={list[0]?.avatarUrl}
          initials={list[0]?.initials ?? "A"}
          color={list[0]?.color ?? "#3f4654"}
          name={list[0]?.name ?? "Member"}
          className={circleDim}
          textClass="text-[8px]"
        />
      </span>
      <span
        className={cn(
          "absolute bottom-0.5 right-0 rounded-full border-[1.5px]",
          ringBorder
        )}
      >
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

function Avatar({
  avatarUrl,
  initials,
  color,
  name,
  presence,
  size = "md",
  kind = "dm",
  members,
  platform,
  selected = false,
}: {
  avatarUrl?: string;
  initials: string;
  color: string;
  name: string;
  presence?: PresenceStatus;
  size?: "xs" | "sm" | "md" | "lg";
  kind?: "dm" | "group" | "channel";
  members?: GroupMember[];
  platform?: "fade" | "figma" | "linear" | "vercel";
  selected?: boolean;
}) {
  const dim =
    size === "xs"
      ? "size-5"
      : size === "sm"
      ? "size-7.5"
      : size === "lg"
      ? "size-11"
      : "size-9";
  const textSz =
    size === "xs"
      ? "text-[8.5px]"
      : size === "sm"
      ? "text-[10px]"
      : size === "lg"
      ? "text-[13px]"
      : "text-[11px]";

  if (kind === "group") {
    return (
      <span className="relative inline-flex shrink-0">
        <GroupAvatarStack members={members} size={size} selected={selected} />
      </span>
    );
  }

  return (
    <span className="relative inline-flex shrink-0">
      {kind === "channel" ? (
        <span
          className={cn(
            dim,
            "grid place-items-center text-black/50 dark:text-white/55"
          )}
        >
          <Hash className={size === "xs" ? "size-3.5" : "size-4"} />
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

      {platform && kind === "dm" && (
        <span className="absolute -bottom-0.5 -left-0.5">
          <BrandEmbedLogo kind={platform} compactIcon />
        </span>
      )}

      {kind === "dm" && presence && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2",
            selected
              ? "border-[#eceef2] dark:border-[#202736]"
              : "border-white dark:border-[#141820]",
            PRESENCE_DOT[presence]
          )}
        />
      )}
    </span>
  );
}

/** Highlights `@Name` mentions cleanly */
function RichMessageText({
  text,
  isMe = false,
}: {
  text: string;
  isMe?: boolean;
}) {
  const parts = text.split(/(@[A-Za-z]+(?:\s[A-Za-z]+)?)/g);
  return (
    <p className="whitespace-pre-wrap leading-relaxed">
      {parts.map((part, i) =>
        part.startsWith("@") ? (
          <span
            key={i}
            className={cn(
              "mx-0.5 inline-block rounded-[5px] px-1 py-0.5 text-[11.5px] font-medium",
              isMe
                ? "bg-white/20 text-white"
                : "bg-blue-500/[0.11] text-[#2563eb] dark:bg-blue-500/[0.22] dark:text-[#93c5fd]"
            )}
          >
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </p>
  );
}

const VOICE_BARS = [32, 58, 44, 86, 68, 40, 94, 62, 48, 76, 88, 46, 70, 36, 74, 52, 82, 44];

export default function TeamChatBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: TeamChatBlockProps) {
  const uid = useId();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const replyCursor = useRef<Record<string, number>>({});

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_EVENTS);
  const [activeId, setActiveId] = useState<string>("grp_motion_squad");
  const [activeSpace, setActiveSpace] = useState<"fade" | "figma" | "linear" | "vercel">("fade");
  const [navSection, setNavSection] = useState<NavSection>("all");
  const [listFilter, setListFilter] = useState<"all" | "unread">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [myPresence, setMyPresence] = useState<PresenceStatus>("online");

  const [draft, setDraft] = useState<string>("");
  const [replyingTo, setReplyingTo] = useState<{ senderName: string; excerpt: string } | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState<boolean>(false);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState<boolean>(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [dragOverComposer, setDragOverComposer] = useState<boolean>(false);

  const [showInspector, setShowInspector] = useState<boolean>(false);
  const [showInChatSearch, setShowInChatSearch] = useState<boolean>(false);
  const [inChatQuery, setInChatQuery] = useState<string>("");
  const [showPinnedDrawer, setShowPinnedDrawer] = useState<boolean>(false);
  const [inHuddle, setInHuddle] = useState<boolean>(false);
  const [huddleMuted, setHuddleMuted] = useState<boolean>(false);
  const [huddleSeconds, setHuddleSeconds] = useState<number>(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceElapsed, setVoiceElapsed] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);

  const [createModalMode, setCreateModalMode] = useState<"group" | "dm" | null>(null);
  const [newGroupName, setNewGroupName] = useState<string>("");
  const [newGroupTopic, setNewGroupTopic] = useState<string>("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(["aarav", "riya"]);
  const [customDmName, setCustomDmName] = useState<string>("");
  const [customDmRole, setCustomDmRole] = useState<string>("");
  const [addMemberMenuOpen, setAddMemberMenuOpen] = useState<boolean>(false);

  const [groupsExpanded, setGroupsExpanded] = useState<boolean>(true);
  const [dmsExpanded, setDmsExpanded] = useState<boolean>(true);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) ?? threads[0],
    [activeId, threads]
  );

  useEffect(() => {
    if (!interactive) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [interactive]);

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

  const groupThreads = useMemo(
    () => threads.filter((t) => t.kind === "group" || t.kind === "channel"),
    [threads]
  );
  const dmThreads = useMemo(
    () => threads.filter((t) => t.kind === "dm"),
    [threads]
  );

  const totalUnread = useMemo(
    () => threads.reduce((acc, t) => acc + t.unreadCount, 0),
    [threads]
  );

  const visibleThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (navSection === "dm" && t.kind !== "dm") return false;
      if (navSection === "group" && t.kind === "dm") return false;
      if (navSection === "starred" && !t.starred) return false;
      if (listFilter === "unread" && t.unreadCount === 0) return false;
      if (!q) return true;
      const lastMsg = t.messages[t.messages.length - 1]?.text.toLowerCase() ?? "";
      return (
        t.name.toLowerCase().includes(q) ||
        t.roleOrTopic.toLowerCase().includes(q) ||
        lastMsg.includes(q)
      );
    });
  }, [listFilter, navSection, searchQuery, threads]);

  const visibleMessages = useMemo(() => {
    const q = inChatQuery.trim().toLowerCase();
    if (!q) return activeThread.messages;
    return activeThread.messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.attachment?.title.toLowerCase().includes(q)
    );
  }, [activeThread.messages, inChatQuery]);

  const pinnedMessages = useMemo(
    () => activeThread.messages.filter((m) => m.pinned),
    [activeThread.messages]
  );

  const sharedFilesInThread = useMemo(
    () =>
      activeThread.messages
        .filter(
          (m) =>
            m.attachment &&
            (m.attachment.kind === "file" ||
              m.attachment.kind === "image" ||
              m.attachment.kind === "deploy")
        )
        .map((m) => m.attachment!),
    [activeThread.messages]
  );

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return TEAM_DIRECTORY.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 5);
  }, [mentionQuery]);

  const availableToAdd = useMemo(
    () =>
      TEAM_DIRECTORY.filter(
        (cand) => !activeThread.members?.some((ex) => ex.id === cand.id)
      ),
    [activeThread.members]
  );

  const selectThread = (id: string) => {
    setActiveId(id);
    setReplyingTo(null);
    setShowPinnedDrawer(false);
    setShowInChatSearch(false);
    setInChatQuery("");
    setAddMemberMenuOpen(false);
    setPlayingVoiceId(null);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t)));
    if (soundEnabled) playSound("tick");
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    const match = val.match(/@([A-Za-z ]*)$/);
    setMentionQuery(match ? match[1] : null);
  };

  const insertMention = (member: GroupMember) => {
    setDraft((prev) => prev.replace(/@([A-Za-z ]*)$/, `@${member.name} `));
    setMentionQuery(null);
    if (soundEnabled) playSound("tick");
  };

  const processSelectedFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: ChatAttachment[] = Array.from(files).map((file) => {
      const isImg = file.type.startsWith("image/");
      return {
        kind: isImg ? "image" : "file",
        title: file.name,
        subtitle: isImg ? "Uploaded image" : file.type || "Uploaded file",
        meta: formatFileSize(file.size),
        previewUrl: isImg ? URL.createObjectURL(file) : undefined,
        brandIcon: file.name.endsWith(".fig") ? "figma" : "file",
      };
    });
    setPendingAttachments((prev) => [...prev, ...added]);
    setAttachMenuOpen(false);
    if (soundEnabled) playSound("tick");
  };

  const handleSend = (overrideAttachment?: ChatAttachment, overrideText?: string) => {
    if (!interactive) return;
    const text = (overrideText ?? draft).trim();
    const attachmentToSend = overrideAttachment ?? pendingAttachments[0];
    const extraAttachments = overrideAttachment ? [] : pendingAttachments.slice(1);

    if (!text && !attachmentToSend) return;

    const targetId = activeThread.id;
    const baseMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: "vikas",
      senderName: "Vikas Yadav",
      senderInitials: "VY",
      senderColor: primary,
      senderAvatarUrl: "/images/vikas-portrait.webp",
      isMe: true,
      time: "Just now",
      text:
        text ||
        (attachmentToSend?.kind === "voice"
          ? "Voice update:"
          : `Shared ${pendingAttachments.length} attachment${pendingAttachments.length > 1 ? "s" : ""}:`),
      replyTo: replyingTo ?? undefined,
      attachment: attachmentToSend,
      read: true,
    };

    const additionalMsgs: ChatMessage[] = extraAttachments.map((att, idx) => ({
      id: `msg_${Date.now()}_att_${idx}`,
      senderId: "vikas",
      senderName: "Vikas Yadav",
      senderInitials: "VY",
      senderColor: primary,
      senderAvatarUrl: "/images/vikas-portrait.webp",
      isMe: true,
      time: "Just now",
      text: `Attached ${att.title}`,
      attachment: att,
      read: true,
    }));

    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? { ...t, messages: [...t.messages, baseMsg, ...additionalMsgs] }
          : t
      )
    );
    if (!overrideText) setDraft("");
    if (!overrideAttachment) setPendingAttachments([]);
    setReplyingTo(null);
    setEmojiMenuOpen(false);
    setAttachMenuOpen(false);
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
          const firstMember = t.members?.[0];
          const responder =
            t.kind === "dm"
              ? {
                  id: t.id,
                  name: t.name,
                  initials: t.initials,
                  color: t.avatarColor,
                  avatarUrl: t.avatarUrl,
                }
              : firstMember
              ? {
                  id: firstMember.id,
                  name: firstMember.name,
                  initials: firstMember.initials,
                  color: firstMember.color,
                  avatarUrl: firstMember.avatarUrl,
                }
              : {
                  id: "riya",
                  name: "Riya Kapoor",
                  initials: "RK",
                  color: "#52525b",
                  avatarUrl: "/images/avatar-riya.jpg",
                };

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
    }, 1050);
  };

  const handleToggleVoiceRecord = () => {
    if (!interactive) return;
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      handleSend(
        {
          kind: "voice",
          title: "Quick audio note",
          subtitle: "Recorded now",
          voiceDuration: "0:12",
          voiceSeconds: 12,
        },
        "Quick voice update:"
      );
    } else {
      setIsRecordingVoice(true);
      if (soundEnabled) playSound("tick");
    }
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

  const togglePinMessage = (msgId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === msgId ? { ...m, pinned: !m.pinned } : m
              ),
            }
          : t
      )
    );
    if (soundEnabled) playSound("tick");
  };

  const toggleStarThread = (threadId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, starred: !t.starred } : t))
    );
    if (soundEnabled) playSound("tick");
  };

  const handleDeleteOwnMessage = (msg: ChatMessage) => {
    if (!interactive || !msg.isMe) return;
    const el = msgRefs.current[msg.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: msg.senderName,
        subtitle: "Message deleted",
        accent: "#f43f5e",
        direction: "up-right",
        durationScale: 0.82,
        intensity: "normal",
        maxParticles: 520,
      });
    }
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
    const cleanName = newGroupName.trim();
    if (!cleanName) return;
    const chosen = TEAM_DIRECTORY.filter((m) => selectedMemberIds.includes(m.id));
    const members = chosen.length > 0 ? chosen : [TEAM_DIRECTORY[0], TEAM_DIRECTORY[1]];
    const id = `grp_${Date.now()}`;
    const newThread: ChatThread = {
      id,
      kind: "group",
      name: cleanName,
      roleOrTopic: newGroupTopic.trim() || "Project collaboration group",
      initials: cleanName.slice(0, 2).toUpperCase(),
      avatarColor: "#3f4654",
      presence: "online",
      sourcePlatform: "fade",
      unreadCount: 0,
      starred: true,
      memberCount: members.length + 1,
      members,
      autoReplies: [
        `Joined ${cleanName}! Ready to share specs and PR previews here.`,
        "Aligned on the deliverables — syncing components shortly!",
      ],
      messages: [
        {
          id: `init_${Date.now()}`,
          senderId: "vikas",
          senderName: "Vikas Yadav",
          senderInitials: "VY",
          senderColor: primary,
          senderAvatarUrl: "/images/vikas-portrait.webp",
          isMe: true,
          dayLabel: "Today",
          time: "Just now",
          text: `Created group ${cleanName} with ${members.map((m) => `@${m.name}`).join(", ")}.`,
          read: true,
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    selectThread(id);
    setNavSection("all");
    setCreateModalMode(null);
    setNewGroupName("");
    setNewGroupTopic("");
    if (soundEnabled) playSound("copy");
  };

  const handleStartDirectChat = (member: GroupMember) => {
    const existing = threads.find(
      (t) => t.kind === "dm" && t.name.toLowerCase() === member.name.toLowerCase()
    );
    if (existing) {
      selectThread(existing.id);
      setNavSection("all");
      setCreateModalMode(null);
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
      sourcePlatform: "fade",
      unreadCount: 0,
      location: "Remote",
      timezone: "Local",
      autoReplies: [
        `Hey Vikas! Ready to collaborate — what are we reviewing next?`,
      ],
      messages: [
        {
          id: `dm_init_${Date.now()}`,
          senderId: member.id,
          senderName: member.name,
          senderInitials: member.initials,
          senderColor: member.color,
          senderAvatarUrl: member.avatarUrl,
          dayLabel: "Today",
          time: "Just now",
          text: `Hey @Vikas Yadav — opened a direct thread here.`,
        },
      ],
    };
    setThreads((prev) => [created, ...prev]);
    selectThread(id);
    setNavSection("all");
    setCreateModalMode(null);
    if (soundEnabled) playSound("copy");
  };

  const handleAddMemberToActiveGroup = (member: GroupMember) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        const curr = t.members ?? [];
        if (curr.some((m) => m.id === member.id)) return t;
        const sysMsg: ChatMessage = {
          id: `add_${Date.now()}`,
          senderId: "vikas",
          senderName: "Vikas Yadav",
          senderInitials: "VY",
          senderColor: primary,
          senderAvatarUrl: "/images/vikas-portrait.webp",
          isMe: true,
          time: "Just now",
          text: `Added @${member.name} to ${t.name}.`,
          read: true,
        };
        return {
          ...t,
          memberCount: (t.memberCount ?? curr.length + 1) + 1,
          members: [...curr, member],
          messages: [...t.messages, sysMsg],
        };
      })
    );
    setAddMemberMenuOpen(false);
    if (soundEnabled) playSound("tick");
  };

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f5f6f8] text-[#141416] dark:bg-[#0e1117] dark:text-[#eef0f4]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
        className
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={(e) => {
          processSelectedFiles(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        {/* PANE 1: SLIM WORKSPACE RAIL */}
        <nav className="hidden w-[50px] shrink-0 flex-col items-center justify-between border-r border-black/[0.06] bg-[#f7f8fa] py-3 @[920px]:flex dark:border-white/[0.07] dark:bg-[#11151d]">
          <div className="flex flex-col items-center gap-2.5">
            {(
              [
                { id: "fade", label: "Fade Studio" },
                { id: "figma", label: "Figma Design" },
                { id: "linear", label: "Linear Sprints" },
                { id: "vercel", label: "Vercel Edge" },
              ] as const
            ).map((sp) => {
              const isAct = activeSpace === sp.id;
              return (
                <motion.button
                  key={sp.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  title={sp.label}
                  onClick={() => {
                    setActiveSpace(sp.id);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative grid size-8.5 cursor-pointer place-items-center rounded-[10px] transition-all",
                    isAct
                      ? "bg-white ring-1.5 ring-[#141416]/25 shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:bg-[#1f2633] dark:ring-white/30"
                      : "opacity-75 hover:bg-white hover:opacity-100 dark:hover:bg-[#161b24]"
                  )}
                >
                  <BrandEmbedLogo kind={sp.id} compactIcon />
                </motion.button>
              );
            })}

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              title="New Group or Personal Chat"
              onClick={() => {
                setCreateModalMode("group");
                if (soundEnabled) playSound("tick");
              }}
              className="grid size-8 cursor-pointer place-items-center rounded-[9px] border border-dashed border-black/15 text-black/45 hover:border-black/35 hover:text-black dark:border-white/15 dark:text-white/45 dark:hover:text-white"
            >
              <Plus className="size-3.5" />
            </motion.button>
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              title="Activity Mentions"
              onClick={() => {
                setNavSection("activity");
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "relative grid size-8 cursor-pointer place-items-center rounded-[9px] transition-colors",
                navSection === "activity"
                  ? "bg-black/[0.07] text-[#141416] dark:bg-white/[0.12] dark:text-white"
                  : "text-black/45 hover:bg-black/[0.04] hover:text-black dark:text-white/50 dark:hover:bg-white/[0.06]"
              )}
            >
              <Activity className="size-3.5" />
              {activities.some((a) => a.unread) && (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#141416] dark:bg-white" />
              )}
            </motion.button>

            <button
              type="button"
              title="Vikas Yadav · Cycle presence"
              onClick={() => {
                const order: PresenceStatus[] = ["online", "focus", "away"];
                setMyPresence(order[(order.indexOf(myPresence) + 1) % order.length]);
                if (soundEnabled) playSound("tick");
              }}
              className="cursor-pointer"
            >
              <Avatar
                avatarUrl="/images/vikas-portrait.webp"
                initials="VY"
                color="#141416"
                name="Vikas Yadav"
                presence={myPresence}
                size="sm"
              />
            </button>
          </div>
        </nav>

        {/* PANE 2: WORKSPACE NAV + DIRECTORY (Unboxed Fade Logo + Stacked Group Avatars + Smooth Layout Pills) */}
        <aside className="hidden w-[214px] shrink-0 flex-col justify-between border-r border-black/[0.06] bg-white p-3 @[760px]:flex dark:border-white/[0.07] dark:bg-[#141820]">
          <div className="flex min-h-0 flex-1 flex-col space-y-3">
            {/* Unboxed Clean Fade Logo Header */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex min-w-0 items-center gap-2">
                <FadeLogoMark className="size-5 text-[#141416] dark:text-white" />
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-medium tracking-tight">
                    Fade Studio
                  </div>
                  <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                    Vikas Yadav · Owner
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const order: PresenceStatus[] = ["online", "focus", "away"];
                  setMyPresence(order[(order.indexOf(myPresence) + 1) % order.length]);
                  if (soundEnabled) playSound("tick");
                }}
                title="Cycle presence status"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#f4f5f7] px-2 py-0.5 text-[9px] font-medium text-black/65 hover:text-black dark:bg-[#1d222d] dark:text-white/70"
              >
                <span className={cn("size-1.5 rounded-full", PRESENCE_DOT[myPresence])} />
                <span>{PRESENCE_LABEL[myPresence]}</span>
              </button>
            </div>

            {/* Primary Nav Items with spring layoutId sliding background */}
            <div className="space-y-0.5">
              {(
                [
                  { id: "all", label: "All Messages", icon: MessageSquare, badge: totalUnread },
                  { id: "dm", label: "Personal Chats", icon: AtSign, badge: dmThreads.filter((d) => d.unreadCount > 0).length },
                  { id: "group", label: "Groups & Channels", icon: Users, badge: groupThreads.length },
                  { id: "activity", label: "Activity", icon: Activity, badge: activities.filter((a) => a.unread).length },
                  { id: "starred", label: "Starred", icon: Star, badge: threads.filter((t) => t.starred).length },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = navSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNavSection(item.id);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-1.5 text-[11.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-white"
                        : "text-black/60 hover:bg-[#f4f5f7]/70 hover:text-black dark:text-white/60 dark:hover:bg-[#1b202b]/70 dark:hover:text-white"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`tc-nav-pill-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[9px] bg-[#eceef2] dark:bg-[#202736]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon className="size-3.5 opacity-75" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={cn(
                          "relative z-10 rounded-full px-1.5 py-0.2 text-[9.5px] font-medium tabular-nums",
                          active
                            ? "bg-white text-[#141416] shadow-[0_1px_1px_rgba(0,0,0,0.06)] dark:bg-[#141820] dark:text-white"
                            : "bg-black/[0.055] text-black/55 dark:bg-white/[0.08] dark:text-white/65"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Directory with thin premium scrollbar & smooth accordions */}
            <div className={cn("min-h-0 flex-1 space-y-3 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
              <div>
                <div className="mb-1 flex items-center justify-between px-1.5">
                  <button
                    type="button"
                    onClick={() => setGroupsExpanded((v) => !v)}
                    className="flex cursor-pointer items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-black/45 hover:text-black dark:text-white/45"
                  >
                    <span>Groups</span>
                    <ChevronDown
                      className={cn(
                        "size-2.5 transition-transform duration-200",
                        !groupsExpanded && "-rotate-90"
                      )}
                    />
                  </button>
                  <button
                    type="button"
                    title="Create New Group"
                    onClick={() => {
                      setCreateModalMode("group");
                      if (soundEnabled) playSound("tick");
                    }}
                    className="grid size-4 cursor-pointer place-items-center rounded text-black/50 hover:bg-black/[0.06] hover:text-black dark:text-white/55"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {groupsExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: SILK_EASE }}
                      className="space-y-0.5 overflow-hidden"
                    >
                      {groupThreads.map((t) => {
                        const active = t.id === activeThread.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => selectThread(t.id)}
                            className={cn(
                              "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] transition-colors",
                              active
                                ? "font-medium text-[#141416] dark:text-white"
                                : "text-black/65 hover:bg-[#f4f5f7] dark:text-white/65 dark:hover:bg-[#1b202b]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId={`tc-side-grp-${uid}`}
                                transition={SPRING_PILL}
                                className="absolute inset-0 rounded-[8px] bg-[#eceef2] dark:bg-[#202736]"
                              />
                            )}
                            <span className="relative z-10 flex min-w-0 items-center gap-2">
                              <Avatar
                                kind={t.kind}
                                members={t.members}
                                initials={t.initials}
                                color={t.avatarColor}
                                name={t.name}
                                size="xs"
                                selected={active}
                              />
                              <span className="truncate">{t.name}</span>
                            </span>
                            {t.unreadCount > 0 && (
                              <span className="relative z-10 shrink-0 rounded-full bg-black/[0.08] px-1.5 text-[9px] font-semibold text-[#141416] tabular-nums dark:bg-white/[0.14] dark:text-white">
                                {t.unreadCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between px-1.5">
                  <button
                    type="button"
                    onClick={() => setDmsExpanded((v) => !v)}
                    className="flex cursor-pointer items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-black/45 hover:text-black dark:text-white/45"
                  >
                    <span>Personal</span>
                    <ChevronDown
                      className={cn(
                        "size-2.5 transition-transform duration-200",
                        !dmsExpanded && "-rotate-90"
                      )}
                    />
                  </button>
                  <button
                    type="button"
                    title="Start Personal Chat"
                    onClick={() => {
                      setCreateModalMode("dm");
                      if (soundEnabled) playSound("tick");
                    }}
                    className="grid size-4 cursor-pointer place-items-center rounded text-black/50 hover:bg-black/[0.06] hover:text-black dark:text-white/55"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {dmsExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: SILK_EASE }}
                      className="space-y-0.5 overflow-hidden"
                    >
                      {dmThreads.map((t) => {
                        const active = t.id === activeThread.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => selectThread(t.id)}
                            className={cn(
                              "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] transition-colors",
                              active
                                ? "font-medium text-[#141416] dark:text-white"
                                : "text-black/65 hover:bg-[#f4f5f7] dark:text-white/65 dark:hover:bg-[#1b202b]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId={`tc-side-grp-${uid}`}
                                transition={SPRING_PILL}
                                className="absolute inset-0 rounded-[8px] bg-[#eceef2] dark:bg-[#202736]"
                              />
                            )}
                            <span className="relative z-10 flex min-w-0 items-center gap-2">
                              <Avatar
                                avatarUrl={t.avatarUrl}
                                initials={t.initials}
                                color={t.avatarColor}
                                name={t.name}
                                presence={t.presence}
                                size="xs"
                                selected={active}
                              />
                              <span className="truncate">{t.name}</span>
                            </span>
                            {t.unreadCount > 0 && (
                              <span className="relative z-10 size-1.5 shrink-0 rounded-full bg-[#141416] dark:bg-white" />
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="mt-2 rounded-[11px] bg-[#f2f3f6] p-[3px] dark:bg-[#1b202b]">
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  setCreateModalMode("group");
                  if (soundEnabled) playSound("tick");
                }}
                className="flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-white py-1.5 text-[10.5px] font-medium text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#fafafa] dark:bg-[#141820] dark:text-white dark:shadow-none"
              >
                <Users className="size-3 opacity-75" />
                <span>New Group</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateModalMode("dm");
                  if (soundEnabled) playSound("tick");
                }}
                className="flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#141416] py-1.5 text-[10.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] hover:opacity-90 dark:bg-white dark:text-[#141416]"
              >
                <Plus className="size-3" />
                <span>New Chat</span>
              </button>
            </div>
          </div>
        </aside>

        {/* PANE 3: THREAD LIST (Smooth Active Pill + Custom Thin Scrollbar + Stacked Group Avatars) */}
        <section className="hidden w-[274px] shrink-0 flex-col border-r border-black/[0.06] bg-white @[560px]:flex dark:border-white/[0.07] dark:bg-[#141820]">
          <div className="flex items-center justify-between px-3.5 pt-3.5 pb-2">
            <motion.h2
              key={navSection}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="text-[13.5px] font-medium tracking-tight"
            >
              {navSection === "activity"
                ? "Activity"
                : navSection === "dm"
                ? "Personal Chats"
                : navSection === "group"
                ? "Groups & Channels"
                : navSection === "starred"
                ? "Starred Chats"
                : "Messages"}
            </motion.h2>
            <button
              type="button"
              title="New Group or Personal Chat"
              onClick={() => {
                setCreateModalMode(navSection === "group" ? "group" : "dm");
                if (soundEnabled) playSound("tick");
              }}
              className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-black/55 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1e2432]"
            >
              <Plus className="size-4" />
            </button>
          </div>

          <div className="space-y-2 px-3 pb-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 size-3.5 text-black/40 dark:text-white/40" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="h-8 w-full rounded-[9px] bg-[#f4f5f7] pl-8 pr-10 text-[11.5px] text-[#141416] outline-none placeholder:text-black/40 focus:ring-1 focus:ring-black/15 dark:bg-[#1b202b] dark:text-white dark:placeholder:text-white/40"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 grid size-4 cursor-pointer place-items-center text-black/45 hover:text-black"
                >
                  <X className="size-3" />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2 rounded-[5px] bg-white px-1.5 py-0.5 text-[9px] font-medium text-black/45 shadow-[0_1px_1px_rgba(0,0,0,0.05)] dark:bg-[#141820] dark:text-white/45">
                  ⌘K
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="inline-flex rounded-[8px] bg-[#f4f5f7] p-[2.5px] dark:bg-[#1b202b]">
                {(["all", "unread"] as const).map((tab) => {
                  const act = listFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setListFilter(tab);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[10px] font-medium capitalize transition-colors",
                        act
                          ? "text-[#141416] dark:text-white"
                          : "text-black/50 hover:text-black dark:text-white/50"
                      )}
                    >
                      {act && (
                        <motion.span
                          layoutId={`tc-lflt-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252c3b]"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === "all" ? `All (${visibleThreads.length})` : `Unread (${totalUnread})`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCreateModalMode("group");
                  if (soundEnabled) playSound("tick");
                }}
                className="cursor-pointer rounded-[7px] px-2 py-1 text-[10px] font-medium text-black/60 hover:bg-[#f4f5f7] hover:text-black dark:text-white/60 dark:hover:bg-[#1b202b]"
              >
                + Group
              </button>
            </div>
          </div>

          <div className={cn("min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 pb-3", FADE_SCROLLBAR)}>
            {navSection === "activity" ? (
              activities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    setActivities((prev) =>
                      prev.map((a) => (a.id === act.id ? { ...a, unread: false } : a))
                    );
                    selectThread(act.threadId);
                    setNavSection("all");
                  }}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-[11px] bg-[#f7f8fa] p-2.5 text-left transition-colors hover:bg-[#eef0f3] dark:bg-[#191f2a]"
                >
                  <Avatar
                    avatarUrl={act.actorAvatarUrl}
                    initials={act.actorInitials}
                    color={act.actorColor}
                    name={act.actorName}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 text-[9.5px] text-black/45 dark:text-white/45">
                      <span className="truncate font-medium text-[#141416] dark:text-white/85">
                        @{act.kind} in {act.targetLabel}
                      </span>
                      <span className="shrink-0 tabular-nums">{act.time}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[11.5px] font-medium">
                      {act.actorName}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-black/60 dark:text-white/60">
                      {act.excerpt}
                    </div>
                  </div>
                </button>
              ))
            ) : visibleThreads.length === 0 ? (
              <div className="py-10 text-center text-[11px] text-black/45 dark:text-white/45">
                No matching conversations found
              </div>
            ) : (
              visibleThreads.map((t) => {
                const selected = t.id === activeThread.id;
                const lastMsg = t.messages[t.messages.length - 1];
                const isTyping = typingThreadId === t.id;
                const hasAttachment = Boolean(lastMsg?.attachment);

                return (
                  <div
                    key={t.id}
                    onClick={() => selectThread(t.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") selectThread(t.id);
                    }}
                    className={cn(
                      "group relative flex w-full cursor-pointer items-start gap-2.5 rounded-[12px] px-2.5 py-2.5 text-left transition-colors",
                      selected
                        ? "text-[#141416] dark:text-white"
                        : "hover:bg-[#f6f7f9] dark:hover:bg-[#1a202c]"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`tc-thread-sel-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[12px] bg-[#eceef2] dark:bg-[#202736]"
                      />
                    )}

                    <div className="relative z-10">
                      <Avatar
                        avatarUrl={t.avatarUrl}
                        initials={t.initials}
                        color={t.avatarColor}
                        name={t.name}
                        presence={t.presence}
                        kind={t.kind}
                        members={t.members}
                        platform={t.sourcePlatform}
                        selected={selected}
                        size="md"
                      />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-[12px] font-medium text-[#141416] dark:text-white">
                          {t.kind === "channel" ? `# ${t.name}` : t.name}
                        </span>

                        <div className="flex shrink-0 items-center gap-1">
                          {t.muted && (
                            <BellOff className="size-2.5 text-black/35 dark:text-white/40" />
                          )}
                          {t.unreadCount > 0 && !selected && (
                            <span className="size-1.5 rounded-full bg-[#141416] dark:bg-white" />
                          )}
                          {hasAttachment && (
                            <Paperclip className="size-2.5 text-black/35 dark:text-white/35" />
                          )}
                          <button
                            type="button"
                            onClick={(e) => toggleStarThread(t.id, e)}
                            title={t.starred ? "Remove star" : "Star conversation"}
                            className={cn(
                              "cursor-pointer",
                              t.starred
                                ? "text-amber-500"
                                : "text-black/25 hover:text-amber-500 dark:text-white/25"
                            )}
                          >
                            <Star className={cn("size-2.5", t.starred && "fill-current")} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-1.5">
                        <span
                          className={cn(
                            "truncate text-[10.5px]",
                            isTyping
                              ? "font-medium text-[#2563eb]"
                              : selected
                              ? "text-black/65 dark:text-white/75"
                              : "text-black/50 dark:text-white/50"
                          )}
                        >
                          {isTyping
                            ? "typing..."
                            : lastMsg
                            ? `${lastMsg.isMe ? "You: " : ""}${lastMsg.text}`
                            : t.roleOrTopic}
                        </span>
                        <span className="shrink-0 text-[9.5px] tabular-nums text-black/40 dark:text-white/40">
                          {lastMsg?.time ?? ""}
                        </span>
                      </div>

                      {t.callNote && (
                        <div
                          className={cn(
                            "mt-1 inline-flex items-center gap-1 text-[9.5px] font-medium",
                            t.callNote.includes("Missed")
                              ? "text-rose-500"
                              : "text-black/45 dark:text-white/45"
                          )}
                        >
                          <PhoneMissed className="size-2.5" />
                          <span>{t.callNote}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* PANE 4: CENTER CHAT CANVAS (Blue ONLY here) */}
        <main
          onDragOver={(e) => {
            if (!interactive) return;
            e.preventDefault();
            setDragOverComposer(true);
          }}
          onDragLeave={() => setDragOverComposer(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverComposer(false);
            if (!interactive) return;
            processSelectedFiles(e.dataTransfer.files);
          }}
          className="relative flex min-w-0 flex-1 flex-col bg-white dark:bg-[#141820]"
        >
          {dragOverComposer && (
            <div className="pointer-events-none absolute inset-3 z-30 grid place-items-center rounded-[14px] border-2 border-dashed border-[#2563eb] bg-blue-500/[0.06] text-[12px] font-medium text-[#2563eb]">
              Drop files or images here to attach
            </div>
          )}

          {/* Mobile Quick Switcher */}
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-3 py-2 @[560px]:hidden dark:border-white/[0.07]">
            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {threads.slice(0, 5).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectThread(t.id)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-medium",
                    t.id === activeThread.id
                      ? "bg-[#eceef2] text-[#141416] dark:bg-[#202736] dark:text-white"
                      : "bg-[#f6f7f9] text-black/65 dark:bg-[#1a202c] dark:text-white/70"
                  )}
                >
                  {t.kind === "channel" ? `#${t.name}` : t.name.split(" ")[0]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCreateModalMode("group")}
              className="shrink-0 rounded-full bg-[#eceef2] px-2 py-1 text-[10px] font-medium text-[#141416] dark:bg-[#202736] dark:text-white"
            >
              + Group
            </button>
          </div>

          {/* Chat Header */}
          <header className="relative flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.07]">
            <motion.div
              key={activeThread.id}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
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
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-medium tracking-tight">
                    {activeThread.kind === "channel"
                      ? `#${activeThread.name}`
                      : activeThread.name}
                  </span>
                  <span className="rounded-full bg-[#f4f5f7] px-1.5 py-0.2 text-[9px] font-medium text-black/55 dark:bg-[#1e2432] dark:text-white/60">
                    {activeThread.kind === "dm"
                      ? "Personal"
                      : activeThread.kind === "group"
                      ? "Group"
                      : "Channel"}
                  </span>
                  {activeThread.muted && (
                    <span className="rounded-full bg-amber-500/[0.12] px-1.5 py-0.2 text-[9px] font-medium text-amber-700 dark:text-amber-400">
                      Muted
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 truncate text-[10.5px] text-black/50 dark:text-white/50">
                  {activeThread.kind === "dm" ? (
                    <>
                      <span>{activeThread.roleOrTopic}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        · {PRESENCE_LABEL[activeThread.presence]}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {activeThread.memberCount ?? (activeThread.members?.length ?? 4) + 1} Members
                      </span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {Math.max(2, activeThread.members?.length ?? 3)} Online
                      </span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right Header Controls */}
            <div className="flex shrink-0 items-center gap-1.5">
              {activeThread.kind !== "dm" && activeThread.members && (
                <div className="relative hidden items-center @[820px]:flex">
                  <div className="flex -space-x-1.5">
                    {activeThread.members.slice(0, 3).map((m) => (
                      <span
                        key={m.id}
                        className="rounded-full border-2 border-white dark:border-[#141820]"
                      >
                        <MemberThumb
                          avatarUrl={m.avatarUrl}
                          initials={m.initials}
                          color={m.color}
                          name={m.name}
                          className="size-6"
                          textClass="text-[9px]"
                        />
                      </span>
                    ))}
                    {(activeThread.memberCount ?? 0) > 3 && (
                      <span className="grid size-6 place-items-center rounded-full border-2 border-white bg-[#eef0f3] text-[9px] font-semibold text-[#141416] dark:border-[#141820] dark:bg-[#202736] dark:text-white">
                        +{(activeThread.memberCount ?? 4) - 3}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    title="Add teammate to group"
                    onClick={() => {
                      setAddMemberMenuOpen((v) => !v);
                      if (soundEnabled) playSound("tick");
                    }}
                    className="ml-1 grid size-6 cursor-pointer place-items-center rounded-full bg-[#f4f5f7] text-black/60 hover:bg-[#e5e7eb] hover:text-black dark:bg-[#1e2432] dark:text-white/65"
                  >
                    <Plus className="size-3" />
                  </button>

                  {addMemberMenuOpen && (
                    <div className="absolute right-0 top-8 z-30 w-52 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.12)] dark:border-white/[0.1] dark:bg-[#1a202c]">
                      <div className="px-2 py-1 text-[10px] font-semibold text-black/50 dark:text-white/50">
                        Add member to group
                      </div>
                      {availableToAdd.length === 0 ? (
                        <div className="px-2 py-2 text-[10.5px] text-black/50 dark:text-white/50">
                          All teammates are already in this group.
                        </div>
                      ) : (
                        availableToAdd.map((cand) => (
                          <button
                            key={cand.id}
                            type="button"
                            onClick={() => handleAddMemberToActiveGroup(cand)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] hover:bg-[#f4f5f7] dark:hover:bg-[#232b3b]"
                          >
                            <MemberThumb
                              avatarUrl={cand.avatarUrl}
                              initials={cand.initials}
                              color={cand.color}
                              name={cand.name}
                              className="size-5 shrink-0"
                              textClass="text-[8.5px]"
                            />
                            <span className="truncate font-medium">{cand.name}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {pinnedMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowPinnedDrawer((v) => !v);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "hidden cursor-pointer items-center gap-1 rounded-[8px] px-2 py-1 text-[10.5px] font-medium transition-colors @[680px]:inline-flex",
                    showPinnedDrawer
                      ? "bg-[#eceef2] text-[#141416] dark:bg-[#252c3b] dark:text-white"
                      : "bg-[#f4f5f7] text-black/65 hover:text-black dark:bg-[#1b202b] dark:text-white/65"
                  )}
                >
                  <Pin className="size-3" />
                  <span>{pinnedMessages.length} Pinned</span>
                </button>
              )}

              <button
                type="button"
                title="Search inside chat"
                onClick={() => {
                  setShowInChatSearch((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "grid size-7.5 cursor-pointer place-items-center rounded-[8px] transition-colors",
                  showInChatSearch
                    ? "bg-[#eceef2] text-[#141416] dark:bg-[#252c3b] dark:text-white"
                    : "text-black/55 hover:bg-[#f4f5f7] dark:text-white/55 dark:hover:bg-[#1b202b]"
                )}
              >
                <Search className="size-3.5" />
              </button>

              <button
                type="button"
                title={inHuddle ? "Leave Call" : "Start Audio Call"}
                onClick={() => {
                  setInHuddle((v) => !v);
                  if (soundEnabled) playSound(inHuddle ? "morph" : "copy");
                }}
                className={cn(
                  "grid size-7.5 cursor-pointer place-items-center rounded-[8px] transition-colors",
                  inHuddle
                    ? "bg-emerald-500/[0.14] text-emerald-700 dark:text-emerald-400"
                    : "text-black/55 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1b202b]"
                )}
              >
                {inHuddle ? <PhoneOff className="size-3.5" /> : <Phone className="size-3.5" />}
              </button>

              <button
                type="button"
                title="Video Call"
                onClick={() => {
                  setInHuddle(true);
                  if (soundEnabled) playSound("tick");
                }}
                className="hidden size-7.5 cursor-pointer place-items-center rounded-[8px] text-black/55 hover:bg-[#f4f5f7] hover:text-black @[620px]:grid dark:text-white/55 dark:hover:bg-[#1b202b]"
              >
                <Video className="size-3.5" />
              </button>

              <button
                type="button"
                title="Toggle Details Inspector"
                onClick={() => {
                  setShowInspector((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "grid size-7.5 cursor-pointer place-items-center rounded-[8px] transition-colors",
                  showInspector
                    ? "bg-[#eceef2] text-[#141416] dark:bg-[#252c3b] dark:text-white"
                    : "text-black/55 hover:bg-[#f4f5f7] dark:text-white/55 dark:hover:bg-[#1b202b]"
                )}
              >
                <Info className="size-3.5" />
              </button>
            </div>
          </header>

          <AnimatePresence>
            {showInChatSearch && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: SILK_EASE }}
                className="overflow-hidden border-b border-black/[0.06] bg-[#f7f8fa] px-4 py-2 dark:border-white/[0.07] dark:bg-[#181d27]"
              >
                <div className="flex items-center gap-2">
                  <Search className="size-3.5 text-black/50 dark:text-white/50" />
                  <input
                    type="text"
                    value={inChatQuery}
                    onChange={(e) => setInChatQuery(e.target.value)}
                    placeholder={`Filter messages in ${activeThread.name}...`}
                    className="flex-1 bg-transparent text-[11.5px] outline-none placeholder:text-black/40 dark:placeholder:text-white/40"
                  />
                  {inChatQuery && (
                    <span className="text-[10px] text-black/45 dark:text-white/45">
                      {visibleMessages.length} matches
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setInChatQuery("");
                      setShowInChatSearch(false);
                    }}
                    className="cursor-pointer rounded p-0.5 text-black/45 hover:text-black dark:text-white/45"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {showPinnedDrawer && pinnedMessages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: SILK_EASE }}
                className="overflow-hidden border-b border-black/[0.06] bg-[#f7f8fa] px-4 py-2 dark:border-white/[0.07] dark:bg-[#181d27]"
              >
                <div className="flex items-start justify-between gap-2 text-[10.5px]">
                  <div className="space-y-1">
                    {pinnedMessages.map((pm) => (
                      <div key={pm.id} className="flex items-center gap-1.5">
                        <Pin className="size-3 shrink-0 text-black/55 dark:text-white/60" />
                        <span className="font-medium">{pm.senderName}:</span>
                        <span className="line-clamp-1 text-black/65 dark:text-white/70">
                          {pm.text}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPinnedDrawer(false)}
                    className="cursor-pointer text-black/45 hover:text-black"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {inHuddle && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: SILK_EASE }}
                className="overflow-hidden border-b border-emerald-500/20 bg-emerald-500/[0.08] px-4 py-2"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                    <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                    <span className="font-medium">
                      Live Huddle · {activeThread.name}
                    </span>
                    <span className="rounded bg-white/80 px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums dark:bg-black/25">
                      {formatTimer(huddleSeconds)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHuddleMuted((m) => !m)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] bg-white px-2 py-0.5 text-[10px] font-medium text-[#141416] shadow-[0_1px_1px_rgba(0,0,0,0.06)] dark:bg-[#1e2432] dark:text-white"
                    >
                      {huddleMuted ? <MicOff className="size-3 text-rose-500" /> : <Mic className="size-3 text-emerald-600" />}
                      <span>{huddleMuted ? "Muted" : "Mic On"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInHuddle(false);
                        if (soundEnabled) playSound("morph");
                      }}
                      className="cursor-pointer rounded-[7px] bg-rose-500 px-2 py-0.5 text-[10px] font-medium text-white"
                    >
                      Leave
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message Stream with custom premium thin scrollbar */}
          <div
            ref={scrollRef}
            className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4", FADE_SCROLLBAR)}
          >
            <AnimatePresence initial={false}>
              {visibleMessages.map((msg) => {
                const isMe = Boolean(msg.isMe);
                const voiceTotal = msg.attachment?.voiceSeconds ?? 18;
                const isPlaying = playingVoiceId === msg.id;
                const activeRatio = isPlaying ? Math.min(1, voiceElapsed / voiceTotal) : 0;

                return (
                  <React.Fragment key={msg.id}>
                    {msg.dayLabel && (
                      <div className="flex items-center justify-center py-1">
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/[0.06] bg-[#f7f8fa] px-3 py-0.5 text-[10px] font-medium text-black/55 dark:border-white/[0.08] dark:bg-[#1b202b] dark:text-white/60">
                          {msg.dayLabel}
                        </span>
                      </div>
                    )}

                    <motion.div
                      layout="position"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: SILK_EASE }}
                      ref={(el) => {
                        msgRefs.current[msg.id] = el;
                      }}
                      className={cn(
                        "group relative flex items-start gap-2.5",
                        isMe ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <Avatar
                        avatarUrl={msg.senderAvatarUrl}
                        initials={msg.senderInitials}
                        color={msg.senderColor}
                        name={msg.senderName}
                        size="sm"
                      />

                      <div
                        className={cn(
                          "flex max-w-[76%] flex-col",
                          isMe ? "items-end" : "items-start"
                        )}
                      >
                        {!isMe && (
                          <div className="mb-1 flex items-center gap-1.5 text-[10.5px]">
                            <span className="font-medium text-[#141416] dark:text-white">
                              {msg.senderName}
                            </span>
                            {msg.pinned && (
                              <Pin className="size-2.5 text-black/45 dark:text-white/50" />
                            )}
                          </div>
                        )}

                        {msg.replyTo && (
                          <div className="mb-1.5 rounded-[8px] border-l-2 border-[#2563eb] bg-[#f4f5f7] px-2.5 py-1 text-[10.5px] text-black/60 dark:bg-[#1b202b] dark:text-white/65">
                            <span className="font-medium text-[#141416] dark:text-white">
                              {msg.replyTo.senderName}:{" "}
                            </span>
                            {msg.replyTo.excerpt}
                          </div>
                        )}

                        <div
                          style={isMe ? { backgroundColor: primary } : undefined}
                          className={cn(
                            "relative rounded-[14px] px-3.5 py-2.5 text-[12px]",
                            isMe
                              ? "rounded-tr-[4px] text-white shadow-[0_2px_8px_rgba(37,99,235,0.2)]"
                              : "rounded-tl-[4px] bg-[#f3f4f7] text-[#141416] dark:bg-[#1e2432] dark:text-[#eef0f4]"
                          )}
                        >
                          <RichMessageText text={msg.text} isMe={isMe} />

                          {msg.urgentSla && (
                            <div className="mt-2 inline-flex items-center gap-2 rounded-[7px] bg-white px-2 py-1 text-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#141820]">
                              <span className="rounded bg-rose-500/[0.12] px-1.5 py-0.5 font-semibold text-rose-600 dark:text-rose-400">
                                Urgent
                              </span>
                              <span className="font-medium text-black/65 dark:text-white/70">
                                {msg.urgentSla.replace("Urgent · ", "")}
                              </span>
                            </div>
                          )}

                          {msg.attachment?.kind === "code" && (
                            <div
                              className={cn(
                                "mt-2 rounded-[9px] p-2.5",
                                isMe
                                  ? "bg-black/20 text-white"
                                  : "bg-[#e9ecf2] text-[#141416] dark:bg-[#141820] dark:text-[#e2e8f0]"
                              )}
                            >
                              <div className="mb-1 flex items-center justify-between text-[9.5px] opacity-70">
                                <span>{msg.attachment.title}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(msg.attachment?.codeSnippet ?? "").catch(() => {});
                                    setCopiedId(msg.id);
                                    if (soundEnabled) playSound("copy");
                                    window.setTimeout(() => setCopiedId(null), 1300);
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1 font-medium hover:opacity-100"
                                >
                                  {copiedId === msg.id ? (
                                    <>
                                      <Check className="size-2.5" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="size-2.5" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <code className="block overflow-x-auto font-mono text-[10.5px]">
                                {msg.attachment.codeSnippet}
                              </code>
                            </div>
                          )}
                        </div>

                        {msg.attachment && msg.attachment.kind !== "code" && (
                          <div className="mt-1.5">
                            {msg.attachment.kind === "image" && msg.attachment.previewUrl ? (
                              <div className="overflow-hidden rounded-[12px] border border-black/[0.06] bg-[#f7f8fa] p-1.5 dark:border-white/[0.08] dark:bg-[#1b202b]">
                                <img
                                  src={msg.attachment.previewUrl}
                                  alt={msg.attachment.title}
                                  className="max-h-44 rounded-[8px] object-cover"
                                />
                                <div className="mt-1 flex items-center justify-between px-1 text-[10px] text-black/55 dark:text-white/60">
                                  <span className="truncate font-medium">{msg.attachment.title}</span>
                                  <span className="shrink-0 tabular-nums">{msg.attachment.meta}</span>
                                </div>
                              </div>
                            ) : msg.attachment.kind === "voice" ? (
                              <div className="flex items-center gap-2.5 rounded-[12px] border border-black/[0.06] bg-[#f7f8fa] px-3 py-2 text-[#141416] dark:border-white/[0.08] dark:bg-[#1b202b] dark:text-white">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVoiceElapsed(0);
                                    setPlayingVoiceId(isPlaying ? null : msg.id);
                                    if (soundEnabled) playSound("tick");
                                  }}
                                  style={{ backgroundColor: primary }}
                                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-white"
                                >
                                  {isPlaying ? (
                                    <Pause className="size-3" />
                                  ) : (
                                    <Play className="size-3 fill-current" />
                                  )}
                                </button>
                                <div className="flex items-center gap-[3px]">
                                  {VOICE_BARS.map((h, i) => {
                                    const barPlayed = i / VOICE_BARS.length <= activeRatio;
                                    return (
                                      <motion.span
                                        key={i}
                                        animate={
                                          isPlaying
                                            ? { scaleY: [0.6, 1.15, 0.7] }
                                            : { scaleY: 1 }
                                        }
                                        transition={{
                                          repeat: isPlaying ? Infinity : 0,
                                          duration: 0.55,
                                          delay: i * 0.04,
                                        }}
                                        style={{ height: `${Math.round((h / 100) * 18)}px` }}
                                        className={cn(
                                          "w-[2.5px] rounded-full transition-colors",
                                          barPlayed
                                            ? "bg-[#2563eb]"
                                            : "bg-[#2563eb]/35"
                                        )}
                                      />
                                    );
                                  })}
                                </div>
                                <span className="ml-1 text-[10.5px] font-medium tabular-nums text-black/60 dark:text-white/65">
                                  {isPlaying
                                    ? formatTimer(voiceElapsed)
                                    : msg.attachment.voiceDuration}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5 rounded-[12px] border border-black/[0.06] bg-[#f7f8fa] px-3 py-2 text-[#141416] dark:border-white/[0.08] dark:bg-[#1b202b] dark:text-white">
                                <BrandEmbedLogo kind={msg.attachment.brandIcon} />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[11.5px] font-medium">
                                    {msg.attachment.title}
                                  </div>
                                  <div className="truncate text-[9.5px] text-black/50 dark:text-white/50">
                                    {msg.attachment.subtitle}
                                  </div>
                                </div>
                                {msg.attachment.meta && (
                                  <span className="shrink-0 rounded-[5px] bg-black/[0.06] px-1.5 py-0.5 text-[9.5px] font-medium text-black/65 dark:bg-white/[0.1] dark:text-white/75">
                                    {msg.attachment.meta}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        <div
                          className={cn(
                            "mt-1 flex flex-wrap items-center gap-1.5",
                            isMe ? "justify-end" : "justify-start"
                          )}
                        >
                          <span className="inline-flex items-center gap-1 text-[9.5px] tabular-nums text-black/40 dark:text-white/40">
                            {isMe && <CheckCheck className="size-3 text-[#2563eb]" />}
                            <span>{msg.time}</span>
                          </span>

                          {msg.reactions?.map((r) => (
                            <button
                              key={r.emoji}
                              type="button"
                              onClick={() => toggleReaction(msg.id, r.emoji)}
                              className={cn(
                                "inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums transition-colors",
                                r.reactedByMe
                                  ? "bg-[#eceef2] font-medium text-[#141416] dark:bg-[#252c3b] dark:text-white"
                                  : "bg-[#f4f5f7] text-black/65 hover:bg-[#e8eaee] dark:bg-[#1b202b] dark:text-white/70"
                              )}
                            >
                              <span>{r.emoji}</span>
                              <span className="font-medium">{r.count}</span>
                            </button>
                          ))}

                          <div className="inline-flex items-center gap-0.5 rounded-full bg-[#f4f5f7] px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100 dark:bg-[#1b202b]">
                            <button
                              type="button"
                              title="Thumbs up"
                              onClick={() => toggleReaction(msg.id, "👍")}
                              className="cursor-pointer rounded px-1 text-[10px] hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                            >
                              👍
                            </button>
                            <button
                              type="button"
                              title="Copy message"
                              onClick={() => {
                                navigator.clipboard?.writeText(msg.text).catch(() => {});
                                setCopiedId(`txt_${msg.id}`);
                                if (soundEnabled) playSound("copy");
                                window.setTimeout(() => setCopiedId(null), 1200);
                              }}
                              className="grid size-4.5 cursor-pointer place-items-center rounded text-black/50 hover:text-black dark:text-white/55"
                            >
                              {copiedId === `txt_${msg.id}` ? (
                                <Check className="size-2.5 text-emerald-600" />
                              ) : (
                                <Copy className="size-2.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              title="Reply"
                              onClick={() => {
                                setReplyingTo({
                                  senderName: msg.senderName,
                                  excerpt: msg.text.slice(0, 44),
                                });
                                if (soundEnabled) playSound("tick");
                              }}
                              className="grid size-4.5 cursor-pointer place-items-center rounded text-black/50 hover:text-black dark:text-white/55"
                            >
                              <Reply className="size-2.5" />
                            </button>
                            <button
                              type="button"
                              title={msg.pinned ? "Unpin" : "Pin message"}
                              onClick={() => togglePinMessage(msg.id)}
                              className={cn(
                                "grid size-4.5 cursor-pointer place-items-center rounded",
                                msg.pinned
                                  ? "text-[#2563eb]"
                                  : "text-black/45 hover:text-black dark:text-white/50"
                              )}
                            >
                              <Pin className="size-2.5" />
                            </button>
                            {isMe && (
                              <button
                                type="button"
                                title="Delete your message"
                                onClick={() => handleDeleteOwnMessage(msg)}
                                className="grid size-4.5 cursor-pointer place-items-center rounded text-black/45 hover:text-rose-600 dark:text-white/50 dark:hover:text-rose-400"
                              >
                                <Trash2 className="size-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </React.Fragment>
                );
              })}
            </AnimatePresence>

            {typingThreadId === activeThread.id && (
              <div className="flex items-center gap-2 text-[10.5px] text-black/50 dark:text-white/50">
                <Avatar
                  avatarUrl={activeThread.members?.[0]?.avatarUrl ?? activeThread.avatarUrl}
                  initials={activeThread.members?.[0]?.initials ?? activeThread.initials}
                  color={activeThread.members?.[0]?.color ?? activeThread.avatarColor}
                  name={activeThread.name}
                  size="sm"
                />
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f7] px-3 py-1.5 dark:bg-[#1e2432]">
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:0ms] dark:bg-white/50" />
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:150ms] dark:bg-white/50" />
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:300ms] dark:bg-white/50" />
                </span>
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="relative shrink-0 px-4 pb-3.5 pt-1">
            {mentionQuery !== null && mentionCandidates.length > 0 && (
              <div className="absolute bottom-[calc(100%-6px)] left-4 z-30 w-60 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.12)] dark:border-white/[0.1] dark:bg-[#1a202c]">
                <div className="px-2 py-1 text-[9.5px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                  Mention Teammate
                </div>
                {mentionCandidates.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => insertMention(m)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] hover:bg-[#f4f5f7] dark:hover:bg-[#232b3b]"
                  >
                    <MemberThumb
                      avatarUrl={m.avatarUrl}
                      initials={m.initials}
                      color={m.color}
                      name={m.name}
                      className="size-5 shrink-0"
                      textClass="text-[8.5px]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{m.name}</div>
                      <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                        {m.role}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="relative rounded-[15px] bg-[#f2f3f6] p-[3.5px] dark:bg-[#1b202b]">
              {replyingTo && (
                <div className="flex items-center justify-between px-3 py-1 text-[10.5px] text-black/65 dark:text-white/70">
                  <span className="truncate">
                    Replying to <strong>{replyingTo.senderName}</strong>: “{replyingTo.excerpt}...”
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="cursor-pointer rounded p-0.5 hover:bg-black/10"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}

              {pendingAttachments.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 px-3 py-1.5">
                  {pendingAttachments.map((att, idx) => (
                    <span
                      key={`${att.title}_${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-[7px] bg-white px-2 py-1 text-[10.5px] font-medium text-[#141416] shadow-[0_1px_1px_rgba(0,0,0,0.05)] dark:bg-[#141820] dark:text-white"
                    >
                      <Paperclip className="size-3 text-[#2563eb]" />
                      <span className="max-w-[140px] truncate">{att.title}</span>
                      <span className="text-[9.5px] text-black/45 dark:text-white/45">
                        {att.meta}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="cursor-pointer rounded p-0.5 hover:bg-black/10"
                      >
                        <X className="size-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {isRecordingVoice && (
                <div className="flex items-center justify-between px-3 py-1.5 text-[11px] text-[#2563eb]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="size-2 animate-pulse rounded-full bg-rose-500" />
                    <span>Recording voice note... click Mic again to send (0:12)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsRecordingVoice(false)}
                    className="cursor-pointer text-[10px] text-black/50 hover:text-black dark:text-white/55"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <div className="rounded-[11.5px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#141820] dark:shadow-none">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Type @ to mention or message ${
                    activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name
                  }...`}
                  className="w-full bg-transparent text-[12px] text-[#141416] outline-none placeholder:text-black/40 dark:text-white dark:placeholder:text-white/40"
                />

                <div className="mt-2 flex items-center justify-between border-t border-black/[0.04] pt-2 dark:border-white/[0.05]">
                  <div className="relative flex items-center gap-1">
                    <button
                      type="button"
                      title="Upload file or attach spec"
                      onClick={() => {
                        setAttachMenuOpen((v) => !v);
                        setEmojiMenuOpen(false);
                      }}
                      className={cn(
                        "grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors",
                        pendingAttachments.length > 0 || attachMenuOpen
                          ? "bg-[#eceef2] text-[#141416] dark:bg-[#252c3b] dark:text-white"
                          : "text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1b202b]"
                      )}
                    >
                      <Paperclip className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Emoji"
                      onClick={() => {
                        setEmojiMenuOpen((v) => !v);
                        setAttachMenuOpen(false);
                      }}
                      className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1b202b]"
                    >
                      <Smile className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Mention @teammate"
                      onClick={() => handleDraftChange(`${draft}@`)}
                      className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1b202b]"
                    >
                      <AtSign className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      title={isRecordingVoice ? "Finish & send voice note" : "Record voice note"}
                      onClick={handleToggleVoiceRecord}
                      className={cn(
                        "grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors",
                        isRecordingVoice
                          ? "bg-rose-500 text-white"
                          : "text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1b202b]"
                      )}
                    >
                      <Mic className="size-3.5" />
                    </button>

                    {attachMenuOpen && (
                      <div className="absolute bottom-9 left-0 z-30 w-56 rounded-[11px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.12)] dark:border-white/[0.1] dark:bg-[#1a202c]">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-[8px] bg-[#f4f5f7] px-2.5 py-2 text-left text-[11px] font-medium text-[#141416] hover:bg-[#e8eaee] dark:bg-[#232b3b] dark:text-white"
                        >
                          <Upload className="size-3.5 text-[#2563eb]" />
                          <span>Upload from computer...</span>
                        </button>

                        <div className="px-2 py-1 text-[9.5px] font-semibold uppercase tracking-wider text-black/40 dark:text-white/40">
                          Workspace Assets
                        </div>
                        {(
                          [
                            {
                              kind: "file",
                              title: "Fade_Motion_Spec.fig",
                              subtitle: "Figma Library",
                              meta: "3.2 MB",
                              brandIcon: "figma",
                            },
                            {
                              kind: "deploy",
                              title: "fade-ui-prod-f41c",
                              subtitle: "Vercel Production · bom1",
                              meta: "0 errors",
                              brandIcon: "vercel",
                            },
                            {
                              kind: "code",
                              title: "tokens.ts",
                              subtitle: "TypeScript snippet",
                              codeSnippet: "export const ACCENT = '#2563eb';",
                            },
                          ] as ChatAttachment[]
                        ).map((opt) => (
                          <button
                            key={opt.title}
                            type="button"
                            onClick={() => {
                              setPendingAttachments((prev) => [...prev, opt]);
                              setAttachMenuOpen(false);
                              if (soundEnabled) playSound("tick");
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] hover:bg-[#f4f5f7] dark:hover:bg-[#232b3b]"
                          >
                            <BrandEmbedLogo kind={opt.brandIcon ?? "fade"} compactIcon />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium">{opt.title}</div>
                              <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                                {opt.subtitle}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {emojiMenuOpen && (
                      <div className="absolute bottom-9 left-8 z-30 flex items-center gap-1 rounded-[10px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.12)] dark:border-white/[0.1] dark:bg-[#1a202c]">
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              setDraft((d) => `${d}${em}`);
                              setEmojiMenuOpen(false);
                            }}
                            className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] text-[13px] hover:bg-[#f4f5f7] dark:hover:bg-white/[0.08]"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSend()}
                    style={{
                      backgroundColor:
                        draft.trim() || pendingAttachments.length > 0 ? primary : "#93c5fd",
                    }}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[11px] font-medium text-white shadow-[0_1px_3px_rgba(37,99,235,0.28)] transition-opacity"
                  >
                    <Send className="size-3" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* PANE 5: SMOOTH ANIMATED DETAILS INSPECTOR */}
        <AnimatePresence initial={false}>
          {showInspector && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 238, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              className="hidden shrink-0 flex-col justify-between overflow-hidden border-l border-black/[0.06] bg-[#f7f8fa] @[1100px]:flex dark:border-white/[0.07] dark:bg-[#11151d]"
            >
              <div className="flex h-full w-[238px] flex-col justify-between p-3.5">
                <div className={cn("space-y-4 overflow-y-auto pr-0.5", FADE_SCROLLBAR)}>
                  <div className="flex flex-col items-center rounded-[12px] bg-white p-3.5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#181d27] dark:shadow-none">
                    <Avatar
                      avatarUrl={activeThread.avatarUrl}
                      initials={activeThread.initials}
                      color={activeThread.avatarColor}
                      name={activeThread.name}
                      presence={activeThread.presence}
                      kind={activeThread.kind}
                      members={activeThread.members}
                      size="lg"
                    />
                    <div className="mt-2.5 text-[13px] font-medium">
                      {activeThread.kind === "channel"
                        ? `#${activeThread.name}`
                        : activeThread.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-black/50 dark:text-white/50">
                      {activeThread.roleOrTopic}
                    </div>

                    <div className="mt-3 grid w-full grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setInHuddle((v) => !v);
                          if (soundEnabled) playSound("tick");
                        }}
                        className="flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#f4f5f7] py-1.5 text-[10.5px] font-medium hover:text-black dark:bg-[#202736]"
                      >
                        <Phone className="size-3" />
                        <span>{inHuddle ? "In Call" : "Huddle"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setThreads((prev) =>
                            prev.map((t) =>
                              t.id === activeThread.id ? { ...t, muted: !t.muted } : t
                            )
                          );
                          if (soundEnabled) playSound("tick");
                        }}
                        className="flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#f4f5f7] py-1.5 text-[10.5px] font-medium hover:text-black dark:bg-[#202736]"
                      >
                        {activeThread.muted ? <BellOff className="size-3" /> : <Bell className="size-3" />}
                        <span>{activeThread.muted ? "Muted" : "Mute"}</span>
                      </button>
                    </div>
                  </div>

                  {activeThread.members && activeThread.members.length > 0 && (
                    <div>
                      <div className="mb-1.5 flex items-center justify-between px-0.5">
                        <span className="text-[9.5px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                          Members ({activeThread.members.length + 1})
                        </span>
                        <button
                          type="button"
                          onClick={() => setAddMemberMenuOpen((v) => !v)}
                          className="inline-flex cursor-pointer items-center gap-0.5 text-[9.5px] font-medium text-black/65 hover:text-black dark:text-white/65"
                        >
                          <UserPlus className="size-2.5" />
                          <span>Add</span>
                        </button>
                      </div>
                      <div className="space-y-1">
                        {activeThread.members.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleStartDirectChat(m)}
                            title={`Message ${m.name} directly`}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[9px] bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-[#eef0f3] dark:bg-[#181d27]"
                          >
                            <MemberThumb
                              avatarUrl={m.avatarUrl}
                              initials={m.initials}
                              color={m.color}
                              name={m.name}
                              className="size-6 shrink-0"
                              textClass="text-[9px]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[11px] font-medium">{m.name}</div>
                              <div className="truncate text-[9px] text-black/45 dark:text-white/45">
                                Open personal chat
                              </div>
                            </div>
                            <span className={cn("size-1.5 rounded-full", PRESENCE_DOT[m.presence])} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-1.5 px-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                      Shared Files ({sharedFilesInThread.length})
                    </div>
                    {sharedFilesInThread.length === 0 ? (
                      <div className="rounded-[9px] bg-white p-3 text-center text-[10px] text-black/45 dark:bg-[#181d27] dark:text-white/45">
                        No files shared yet
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {sharedFilesInThread.map((f, idx) => (
                          <div
                            key={`${f.title}_${idx}`}
                            className="flex items-center gap-2 rounded-[9px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#181d27] dark:shadow-none"
                          >
                            <BrandEmbedLogo kind={f.brandIcon ?? "file"} compactIcon />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[10.5px] font-medium">{f.title}</div>
                              <div className="text-[9px] text-black/45 dark:text-white/45">
                                {f.meta ?? f.subtitle}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 text-center text-[9.5px] text-black/40 dark:text-white/40">
                  End-to-end encrypted · Fade Relay
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* CREATE GROUP OR START PERSONAL CHAT MODAL */}
      <AnimatePresence>
        {createModalMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 grid place-items-center bg-black/20 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="w-full max-w-[380px] rounded-[16px] bg-[#f2f3f6] p-[4px] shadow-[0_24px_48px_rgba(15,23,42,0.18)] dark:bg-[#1b202b]"
            >
              <div className="rounded-[12px] bg-white p-4 dark:bg-[#141820]">
                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-[8px] bg-[#f4f5f7] p-[2.5px] dark:bg-[#1b202b]">
                    {(
                      [
                        { id: "group", label: "Create Group" },
                        { id: "dm", label: "Personal Chat" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCreateModalMode(m.id)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-3 py-1 text-[11px] font-medium transition-colors",
                          createModalMode === m.id
                            ? "bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252c3b] dark:text-white"
                            : "text-black/55 hover:text-black dark:text-white/55"
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateModalMode(null)}
                    className="grid size-6 cursor-pointer place-items-center rounded-[7px] text-black/45 hover:bg-[#f4f5f7] dark:text-white/45"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                {createModalMode === "group" ? (
                  <form onSubmit={handleCreateGroup} className="mt-3.5 space-y-3">
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-black/60 dark:text-white/60">
                        Group Name
                      </label>
                      <input
                        type="text"
                        required
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        placeholder="e.g. Fade Mobile Architecture"
                        className="h-8.5 w-full rounded-[9px] bg-[#f4f5f7] px-3 text-[11.5px] outline-none focus:ring-1 focus:ring-black/20 dark:bg-[#1b202b]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-black/60 dark:text-white/60">
                        Topic
                      </label>
                      <input
                        type="text"
                        value={newGroupTopic}
                        onChange={(e) => setNewGroupTopic(e.target.value)}
                        placeholder="e.g. Gesture tokens & fluid layout"
                        className="h-8.5 w-full rounded-[9px] bg-[#f4f5f7] px-3 text-[11.5px] outline-none focus:ring-1 focus:ring-black/20 dark:bg-[#1b202b]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] font-medium text-black/60 dark:text-white/60">
                        Select Group Members ({selectedMemberIds.length})
                      </label>
                      <div className={cn("max-h-36 space-y-1 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
                        {TEAM_DIRECTORY.map((m) => {
                          const picked = selectedMemberIds.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() =>
                                setSelectedMemberIds((prev) =>
                                  picked ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                                )
                              }
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-1.5 text-left text-[11px] transition-colors",
                                picked
                                  ? "bg-[#eceef2] font-medium text-[#141416] dark:bg-[#252c3b] dark:text-white"
                                  : "bg-[#f7f8fa] hover:bg-[#eff0f3] dark:bg-[#1b202b]"
                              )}
                            >
                              <span className="flex items-center gap-2">
                                <MemberThumb
                                  avatarUrl={m.avatarUrl}
                                  initials={m.initials}
                                  color={m.color}
                                  name={m.name}
                                  className="size-5 shrink-0"
                                  textClass="text-[8.5px]"
                                />
                                <span>{m.name}</span>
                              </span>
                              {picked && <Check className="size-3.5 text-[#141416] dark:text-white" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      type="submit"
                      style={{ backgroundColor: primary }}
                      className="h-8.5 w-full cursor-pointer rounded-[9px] text-[11.5px] font-medium text-white"
                    >
                      Create Group & Open Chat
                    </button>
                  </form>
                ) : (
                  <div className="mt-3.5 space-y-3">
                    <div className={cn("max-h-48 space-y-1 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                        Teammates
                      </div>
                      {TEAM_DIRECTORY.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleStartDirectChat(m)}
                          className="flex w-full cursor-pointer items-center justify-between rounded-[9px] bg-[#f7f8fa] px-2.5 py-2 text-left transition-colors hover:bg-[#eceef2] dark:bg-[#1b202b]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <MemberThumb
                              avatarUrl={m.avatarUrl}
                              initials={m.initials}
                              color={m.color}
                              name={m.name}
                              className="size-6 shrink-0"
                              textClass="text-[9px]"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-[11.5px] font-medium">{m.name}</div>
                              <div className="truncate text-[9.5px] text-black/50 dark:text-white/50">
                                {m.role}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 text-[10px] font-medium text-[#2563eb]">
                            Message
                          </span>
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const name = customDmName.trim();
                        if (!name) return;
                        handleStartDirectChat({
                          id: `ext_${Date.now()}`,
                          name,
                          role: customDmRole.trim() || "External Collaborator",
                          initials: name
                            .split(" ")
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase(),
                          color: "#3f4654",
                          presence: "online",
                        });
                        setCustomDmName("");
                        setCustomDmRole("");
                      }}
                      className="space-y-2 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]"
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                        Or Invite Someone New
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={customDmName}
                          onChange={(e) => setCustomDmName(e.target.value)}
                          placeholder="Full name"
                          className="h-8 rounded-[8px] bg-[#f4f5f7] px-2.5 text-[11px] outline-none focus:ring-1 focus:ring-black/20 dark:bg-[#1b202b]"
                        />
                        <input
                          type="text"
                          value={customDmRole}
                          onChange={(e) => setCustomDmRole(e.target.value)}
                          placeholder="Role / city"
                          className="h-8 rounded-[8px] bg-[#f4f5f7] px-2.5 text-[11px] outline-none focus:ring-1 focus:ring-black/20 dark:bg-[#1b202b]"
                        />
                      </div>
                      <button
                        type="submit"
                        style={{ backgroundColor: primary }}
                        className="h-8 w-full cursor-pointer rounded-[8px] text-[11px] font-medium text-white"
                      >
                        Start Personal Chat
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
