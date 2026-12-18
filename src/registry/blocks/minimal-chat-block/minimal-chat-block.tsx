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
  FileText,
  Hash,
  Info,
  Mic,
  MicOff,
  Paperclip,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Reply,
  Search,
  Smile,
  Trash2,
  Upload,
  Users,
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

const SPRING_PILL = { type: "spring" as const, stiffness: 400, damping: 32 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const FADE_SCROLLBAR =
  "scrollbar-thin [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/[0.12] hover:[&::-webkit-scrollbar-thumb]:bg-black/[0.24] dark:[&::-webkit-scrollbar-thumb]:bg-white/[0.14] dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/[0.26]";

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

function BrandEmbedLogo({ kind }: { kind?: "vercel" | "linear" | "figma" | "file" }) {
  const wrap =
    "grid size-7 shrink-0 place-items-center rounded-[7px] bg-[#f3f4f6] p-1.5 ring-1 ring-black/[0.06] dark:bg-[#22242b] dark:ring-white/[0.08]";
  if (kind === "vercel") {
    return (
      <span className={wrap}>
        <svg viewBox="0 0 512 512" className="size-full text-[#18191d] dark:text-white" aria-hidden="true">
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
  if (kind === "file") {
    return (
      <span className={wrap}>
        <FileText className="size-full text-[#52525b] dark:text-white/75" />
      </span>
    );
  }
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
        className={cn(className, "rounded-full object-cover bg-[#e5e7eb] dark:bg-[#23262e]")}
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
}) {
  const dim = size === "sm" ? "size-7" : size === "lg" ? "size-11" : "size-8.5";
  const textSz = size === "sm" ? "text-[10px]" : size === "lg" ? "text-[13px]" : "text-[10.5px]";

  if (kind === "group") {
    const list = members && members.length > 0 ? members : MINIMAL_DIRECTORY.slice(0, 2);
    const ringBorder = selected
      ? "border-white dark:border-[#1e2027]"
      : "border-[#f3f4f6] dark:border-[#121317]";
    const circleDim = size === "lg" ? "size-7" : "size-5";
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          size === "lg" ? "size-11" : "size-8.5"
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
        <span className={cn(dim, "grid place-items-center text-black/45 dark:text-white/50")}>
          <Hash className="size-4" />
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
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#f3f4f6] dark:border-[#121317]",
            PRESENCE_DOT[presence]
          )}
        />
      )}
    </span>
  );
}

const VOICE_BARS = [35, 62, 48, 88, 70, 42, 92, 65, 50, 78, 84, 46, 68, 38, 74, 52];

export default function MinimalChatBlock({
  className,
  soundEnabled = true,
  interactive = true,
  compact = false,
}: MinimalChatBlockProps) {
  const uid = useId();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const replyCursor = useRef<Record<string, number>>({});

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_MINIMAL_THREADS);
  const [activeId, setActiveId] = useState<string>("grp_motion");
  const [filterMode, setFilterMode] = useState<"all" | "groups" | "direct" | "unread">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [myPresence, setMyPresence] = useState<PresenceStatus>("online");

  const [draft, setDraft] = useState<string>("");
  const [replyingTo, setReplyingTo] = useState<{ senderName: string; excerpt: string } | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState<boolean>(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);

  // Slide-over Inspector + New Group / DM Sheet
  const [showInspector, setShowInspector] = useState<boolean>(false);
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
    return MINIMAL_DIRECTORY.filter((m) => m.name.toLowerCase().includes(q));
  }, [mentionQuery]);

  const selectThread = (id: string) => {
    setActiveId(id);
    setReplyingTo(null);
    setPlayingVoiceId(null);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t)));
    if (soundEnabled) playSound("tick");
  };

  const handleRealFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: ChatAttachment[] = Array.from(files).map((f) => {
      const isImg = f.type.startsWith("image/");
      return {
        kind: isImg ? "image" : "file",
        title: f.name,
        subtitle: isImg ? "Image upload" : f.type || "Uploaded file",
        meta: formatFileSize(f.size),
        previewUrl: isImg ? URL.createObjectURL(f) : undefined,
        brandIcon: f.name.endsWith(".fig") ? "figma" : "file",
      };
    });
    setPendingAttachments((prev) => [...prev, ...added]);
    if (soundEnabled) playSound("tick");
  };

  const handleSend = (overrideAttachment?: ChatAttachment, overrideText?: string) => {
    if (!interactive) return;
    const text = (overrideText ?? draft).trim();
    const att = overrideAttachment ?? pendingAttachments[0];
    if (!text && !att) return;

    const targetId = activeThread.id;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: "vikas",
      senderName: "Vikas Yadav",
      senderInitials: "VY",
      senderColor: "#22242a",
      senderAvatarUrl: "/images/vikas-portrait.webp",
      isMe: true,
      time: "Just now",
      text: text || `Attached ${att?.title ?? "file"}`,
      replyTo: replyingTo ?? undefined,
      attachment: att,
      read: true,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetId ? { ...t, messages: [...t.messages, newMsg] } : t
      )
    );
    if (!overrideText) setDraft("");
    if (!overrideAttachment) setPendingAttachments([]);
    setReplyingTo(null);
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

  // Strict own-message only delete
  const handleDeleteOwnMessage = (msg: ChatMessage) => {
    if (!interactive || !msg.isMe) return;
    const el = msgRefs.current[msg.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: msg.senderName,
        subtitle: "Message deleted",
        accent: "#71717a",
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
      autoReplies: [
        `Joined ${title}! Drop your design files or questions below.`,
      ],
      messages: [
        {
          id: `g_init_${Date.now()}`,
          senderId: "vikas",
          senderName: "Vikas Yadav",
          senderInitials: "VY",
          senderColor: "#22242a",
          senderAvatarUrl: "/images/vikas-portrait.webp",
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
          text: `Hey Vikas — started our direct chat here.`,
        },
      ],
    };
    setThreads((prev) => [created, ...prev]);
    selectThread(id);
    setCreateMode(null);
    if (soundEnabled) playSound("copy");
  };

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f2f3f5] p-2.5 text-[#18191d] dark:bg-[#0d0e11] dark:text-[#eceef2]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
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

      {/* DISTINCT 2-PANE FLOATING SOFT-DOCK SHELL (Grayish Theme, Zero Blue) */}
      <div className="relative flex min-h-0 min-w-0 flex-1 gap-2.5 overflow-hidden">
        {/* LEFT FLOATING SOFT-DOCK THREAD PANEL */}
        <aside className="hidden w-[268px] shrink-0 flex-col justify-between rounded-[16px] bg-[#f8f8fa] p-3 ring-1 ring-black/[0.045] @[720px]:flex dark:bg-[#131418] dark:ring-white/[0.06]">
          <div className="flex min-h-0 flex-1 flex-col space-y-3">
            {/* Unboxed Fade Logo + Founder Row */}
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <FadeLogoMark className="size-5 text-[#18191d] dark:text-white" />
                <div>
                  <div className="text-[12.5px] font-medium leading-tight tracking-tight">
                    Fade Direct
                  </div>
                  <div className="text-[9.5px] text-black/45 dark:text-white/45">
                    Minimal Workspace
                  </div>
                </div>
              </div>

              <button
                type="button"
                title="Create Group or Direct Chat"
                onClick={() => {
                  setCreateMode("group");
                  if (soundEnabled) playSound("tick");
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-white px-2 py-1 text-[10px] font-medium text-[#18191d] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#f0f1f4] dark:bg-[#1e2027] dark:text-white"
              >
                <Plus className="size-3" />
                <span>New</span>
              </button>
            </div>

            {/* Founder Status Strip */}
            <button
              type="button"
              onClick={() => {
                const order: PresenceStatus[] = ["online", "focus", "away"];
                setMyPresence(order[(order.indexOf(myPresence) + 1) % order.length]);
                if (soundEnabled) playSound("tick");
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] bg-white p-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#fafafa] dark:bg-[#191b21] dark:shadow-none"
            >
              <Avatar
                avatarUrl="/images/vikas-portrait.webp"
                initials="VY"
                color="#22242a"
                name="Vikas Yadav"
                presence={myPresence}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium">Vikas Yadav</div>
                <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                  {PRESENCE_LABEL[myPresence]} · @vikas
                </div>
              </div>
              <span className={cn("size-1.5 rounded-full", PRESENCE_DOT[myPresence])} />
            </button>

            {/* Search Input + Smooth Pill Segmented Filter */}
            <div className="space-y-2">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 size-3 text-black/40 dark:text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search people or groups..."
                  className="h-7.5 w-full rounded-[9px] bg-white pl-7 pr-6 text-[11px] text-[#18191d] shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none placeholder:text-black/35 dark:bg-[#191b21] dark:text-white dark:placeholder:text-white/35"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-1.5 grid size-4 cursor-pointer place-items-center text-black/40 hover:text-black"
                  >
                    <X className="size-2.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-0.5 rounded-[9px] bg-black/[0.045] p-[3px] dark:bg-[#191b21]">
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
                      onClick={() => {
                        setFilterMode(f.id);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[6px] py-1 text-[9.5px] font-medium transition-colors",
                        active
                          ? "text-[#18191d] dark:text-white"
                          : "text-black/50 hover:text-black dark:text-white/50"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`mc-flt-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272a33] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thread List with Custom Thin Scrollbar & Spring Active Highlight */}
            <div className={cn("min-h-0 flex-1 space-y-1 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
              {filteredThreads.map((t) => {
                const selected = t.id === activeThread.id;
                const lastMsg = t.messages[t.messages.length - 1];
                const isTyping = typingThreadId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectThread(t.id)}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 text-left transition-colors",
                      selected
                        ? "text-[#18191d] dark:text-white"
                        : "hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`mc-row-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[11px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.055)] dark:bg-[#1e2027] dark:shadow-none"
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
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-[11.5px] font-medium">
                          {t.kind === "channel" ? `#${t.name}` : t.name}
                        </span>
                        <span className="shrink-0 text-[9px] tabular-nums text-black/40 dark:text-white/40">
                          {lastMsg?.time ?? ""}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={cn(
                            "truncate text-[10px]",
                            isTyping
                              ? "font-medium text-[#18191d] dark:text-white"
                              : "text-black/50 dark:text-white/50"
                          )}
                        >
                          {isTyping
                            ? "typing..."
                            : lastMsg
                            ? `${lastMsg.isMe ? "You: " : ""}${lastMsg.text}`
                            : t.roleOrTopic}
                        </span>
                        {t.unreadCount > 0 && (
                          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#22242a] text-[9px] font-medium text-white tabular-nums dark:bg-white dark:text-[#18191d]">
                            {t.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-[10px] bg-white px-2.5 py-1.5 text-[10px] text-black/55 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#191b21] dark:text-white/55">
            <span>Monochrome E2EE</span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Active
            </span>
          </div>
        </aside>

        {/* RIGHT WIDE CHAT CARD CANVAS (Grayish Theme + Multi-Row Prompt Box) */}
        <section className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white ring-1 ring-black/[0.045] dark:bg-[#141519] dark:ring-white/[0.06]">
          {/* Compact Mobile Header Switcher */}
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.05] px-3 py-2 @[720px]:hidden dark:border-white/[0.06]">
            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {threads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectThread(t.id)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium",
                    t.id === activeThread.id
                      ? "bg-[#22242a] text-white dark:bg-white dark:text-[#18191d]"
                      : "bg-[#f3f4f6] text-black/65 dark:bg-[#1e2027] dark:text-white/70"
                  )}
                >
                  {t.kind === "channel" ? `#${t.name}` : t.name.split(" ")[0]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCreateMode("group")}
              className="shrink-0 rounded-full bg-[#f3f4f6] px-2.5 py-1 text-[10px] font-medium dark:bg-[#1e2027]"
            >
              + New
            </button>
          </div>

          {/* Minimal Top Header */}
          <header className="flex items-center justify-between gap-3 border-b border-black/[0.05] px-4 py-3 dark:border-white/[0.06]">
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
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-medium tracking-tight">
                    {activeThread.kind === "channel"
                      ? `#${activeThread.name}`
                      : activeThread.name}
                  </span>
                  {activeThread.kind === "group" && (
                    <span className="rounded-full bg-[#f3f4f6] px-2 py-0.2 text-[9px] font-medium text-black/55 dark:bg-[#1e2027] dark:text-white/60">
                      {activeThread.memberCount ?? (activeThread.members?.length ?? 2) + 1} members
                    </span>
                  )}
                  {activeThread.muted && (
                    <BellOff className="size-3 text-black/40 dark:text-white/40" />
                  )}
                </div>
                <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                  {activeThread.roleOrTopic}
                </div>
              </div>
            </motion.div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setInHuddle((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[10.5px] font-medium transition-colors",
                  inHuddle
                    ? "bg-emerald-500/[0.14] text-emerald-700 dark:text-emerald-400"
                    : "bg-[#f3f4f6] text-black/70 hover:text-black dark:bg-[#1e2027] dark:text-white/75"
                )}
              >
                {inHuddle ? <PhoneOff className="size-3" /> : <Phone className="size-3" />}
                <span>{inHuddle ? `Live ${formatTimer(huddleSeconds)}` : "Huddle"}</span>
              </button>

              {inHuddle && (
                <button
                  type="button"
                  onClick={() => setHuddleMuted((m) => !m)}
                  className="grid size-7.5 cursor-pointer place-items-center rounded-[8px] bg-[#f3f4f6] text-black/70 dark:bg-[#1e2027] dark:text-white"
                  title={huddleMuted ? "Unmute" : "Mute mic"}
                >
                  {huddleMuted ? <MicOff className="size-3.5 text-rose-500" /> : <Mic className="size-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowInspector((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "grid size-7.5 cursor-pointer place-items-center rounded-[8px] transition-colors",
                  showInspector
                    ? "bg-[#22242a] text-white dark:bg-white dark:text-[#18191d]"
                    : "bg-[#f3f4f6] text-black/60 hover:text-black dark:bg-[#1e2027] dark:text-white/65"
                )}
                title="Thread details & shared files"
              >
                <Info className="size-3.5" />
              </button>
            </div>
          </header>

          {/* Message Stream with Custom Thin Scrollbar */}
          <div
            ref={scrollRef}
            className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4", FADE_SCROLLBAR)}
          >
            <AnimatePresence initial={false}>
              {activeThread.messages.map((msg) => {
                const isMe = Boolean(msg.isMe);
                const voiceTotal = msg.attachment?.voiceSeconds ?? 18;
                const isPlaying = playingVoiceId === msg.id;
                return (
                  <motion.div
                    key={msg.id}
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
                      <div className="mb-1 flex items-center gap-1.5 text-[10px]">
                        <span className="font-medium text-[#18191d] dark:text-white">
                          {msg.senderName}
                        </span>
                        <span className="tabular-nums text-black/40 dark:text-white/40">
                          {msg.time}
                        </span>
                        {isMe && <CheckCheck className="size-3 text-black/45 dark:text-white/55" />}
                      </div>

                      {msg.replyTo && (
                        <div className="mb-1 rounded-[8px] border-l-2 border-black/35 bg-[#f4f5f7] px-2.5 py-1 text-[10px] text-black/60 dark:border-white/35 dark:bg-[#1c1e24] dark:text-white/65">
                          <span className="font-medium text-[#18191d] dark:text-white">
                            {msg.replyTo.senderName}:{" "}
                          </span>
                          {msg.replyTo.excerpt}
                        </div>
                      )}

                      {/* GRAYISH MONOCHROME BUBBLE (Charcoal Slate outgoing, Soft Mist incoming) */}
                      <div
                        className={cn(
                          "relative rounded-[14px] px-3.5 py-2.5 text-[12px] leading-relaxed",
                          isMe
                            ? "rounded-tr-[4px] bg-[#22242a] text-white dark:bg-[#2c2f38] dark:text-[#f4f5f7]"
                            : "rounded-tl-[4px] bg-[#f2f3f5] text-[#18191d] dark:bg-[#1d1f26] dark:text-[#eceef2]"
                        )}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>

                        {msg.attachment && (
                          <div className="mt-2">
                            {msg.attachment.kind === "image" && msg.attachment.previewUrl ? (
                              <div className="overflow-hidden rounded-[9px] bg-white p-1 dark:bg-[#141519]">
                                <img
                                  src={msg.attachment.previewUrl}
                                  alt={msg.attachment.title}
                                  className="max-h-40 rounded-[6px] object-cover"
                                />
                              </div>
                            ) : msg.attachment.kind === "deploy" || msg.attachment.kind === "file" ? (
                              <div className="flex items-center gap-2.5 rounded-[10px] bg-white p-2 text-[#18191d] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#141519] dark:text-white dark:shadow-none">
                                <BrandEmbedLogo kind={msg.attachment.brandIcon} />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[11px] font-medium">
                                    {msg.attachment.title}
                                  </div>
                                  <div className="truncate text-[9.5px] text-black/50 dark:text-white/50">
                                    {msg.attachment.subtitle}
                                  </div>
                                </div>
                                {msg.attachment.meta && (
                                  <span className="shrink-0 rounded-[5px] bg-[#f2f3f5] px-1.5 py-0.5 text-[9px] font-medium text-black/70 dark:bg-[#252830] dark:text-white/75">
                                    {msg.attachment.meta}
                                  </span>
                                )}
                              </div>
                            ) : msg.attachment.kind === "voice" ? (
                              <div className="flex items-center gap-2.5 rounded-[10px] bg-white px-2.5 py-2 text-[#18191d] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#141519] dark:text-white dark:shadow-none">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVoiceElapsed(0);
                                    setPlayingVoiceId(isPlaying ? null : msg.id);
                                    if (soundEnabled) playSound("tick");
                                  }}
                                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-[#22242a] text-white dark:bg-white dark:text-[#18191d]"
                                >
                                  {isPlaying ? <Pause className="size-3" /> : <Play className="size-3 fill-current" />}
                                </button>
                                <div className="flex items-center gap-0.5">
                                  {VOICE_BARS.map((h, i) => (
                                    <motion.span
                                      key={i}
                                      animate={isPlaying ? { scaleY: [0.6, 1.15, 0.7] } : { scaleY: 1 }}
                                      transition={{
                                        repeat: isPlaying ? Infinity : 0,
                                        duration: 0.55,
                                        delay: i * 0.04,
                                      }}
                                      style={{ height: `${Math.round((h / 100) * 18)}px` }}
                                      className={cn(
                                        "w-[2.5px] rounded-full",
                                        isPlaying && i / VOICE_BARS.length <= voiceElapsed / voiceTotal
                                          ? "bg-[#22242a] dark:bg-white"
                                          : "bg-black/25 dark:bg-white/30"
                                      )}
                                    />
                                  ))}
                                </div>
                                <span className="ml-1 text-[10px] font-medium tabular-nums text-black/55 dark:text-white/55">
                                  {isPlaying ? formatTimer(voiceElapsed) : msg.attachment.voiceDuration}
                                </span>
                              </div>
                            ) : msg.attachment.kind === "code" ? (
                              <div className="rounded-[9px] bg-[#e9eaee] p-2.5 text-[#18191d] dark:bg-[#141519] dark:text-[#e5e7eb]">
                                <div className="mb-1 flex items-center justify-between text-[9.5px] opacity-65">
                                  <span>{msg.attachment.title}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(msg.attachment?.codeSnippet ?? "").catch(() => {});
                                      setCopiedCodeId(msg.id);
                                      if (soundEnabled) playSound("copy");
                                      window.setTimeout(() => setCopiedCodeId(null), 1300);
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1"
                                  >
                                    {copiedCodeId === msg.id ? <Check className="size-2.5" /> : <Copy className="size-2.5" />}
                                    <span>{copiedCodeId === msg.id ? "Copied" : "Copy"}</span>
                                  </button>
                                </div>
                                <code className="block overflow-x-auto font-mono text-[10px]">
                                  {msg.attachment.codeSnippet}
                                </code>
                              </div>
                            ) : null}
                          </div>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {msg.reactions?.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            onClick={() => toggleReaction(msg.id, r.emoji)}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums transition-colors",
                              r.reactedByMe
                                ? "bg-[#e5e6ea] font-medium text-[#18191d] dark:bg-[#2a2d36] dark:text-white"
                                : "bg-[#f3f4f6] text-black/60 hover:bg-[#e9eaee] dark:bg-[#1d1f26] dark:text-white/65"
                            )}
                          >
                            <span>{r.emoji}</span>
                            <span className="font-medium">{r.count}</span>
                          </button>
                        ))}

                        <div className="inline-flex items-center gap-0.5 rounded-full bg-[#f3f4f6] px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100 dark:bg-[#1d1f26]">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f3f5] px-2.5 py-1.5 dark:bg-[#1d1f26]">
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:0ms] dark:bg-white/50" />
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:150ms] dark:bg-white/50" />
                  <span className="size-1.5 animate-bounce rounded-full bg-black/40 [animation-delay:300ms] dark:bg-white/50" />
                </span>
              </div>
            )}
          </div>

          {/* UPGRADED MULTI-ROW FLOATING PROMPT COMPOSER (Grayish Monochrome Soft-Dock) */}
          <div className="relative shrink-0 px-4 pb-3.5 pt-1">
            {mentionQuery !== null && mentionCandidates.length > 0 && (
              <div className="absolute bottom-[calc(100%-6px)] left-4 z-30 w-56 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.1)] dark:border-white/[0.1] dark:bg-[#1d1f26]">
                {mentionCandidates.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => prev.replace(/@([A-Za-z ]*)$/, `@${m.name} `));
                      setMentionQuery(null);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[11px] hover:bg-[#f2f3f5] dark:hover:bg-[#272a33]"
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
              </div>
            )}

            <div className="rounded-[17px] bg-[#f2f3f5] p-[4px] dark:bg-[#1b1d23]">
              {replyingTo && (
                <div className="flex items-center justify-between px-3 py-1 text-[10px] text-black/60 dark:text-white/65">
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
                <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5">
                  {pendingAttachments.map((att, idx) => (
                    <span
                      key={`${att.title}_${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-[7px] bg-white px-2 py-1 text-[10px] font-medium shadow-[0_1px_1px_rgba(0,0,0,0.04)] dark:bg-[#141519]"
                    >
                      <Paperclip className="size-3 opacity-60" />
                      <span className="max-w-[140px] truncate">{att.title}</span>
                      <span className="opacity-50">{att.meta}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="cursor-pointer"
                      >
                        <X className="size-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="rounded-[13px] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#141519] dark:shadow-none">
                <input
                  type="text"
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
                  placeholder={`Write a message to ${
                    activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name
                  }...`}
                  className="w-full bg-transparent text-[12px] text-[#18191d] outline-none placeholder:text-black/35 dark:text-white dark:placeholder:text-white/35"
                />

                <div className="mt-2.5 flex items-center justify-between border-t border-black/[0.045] pt-2 dark:border-white/[0.06]">
                  <div className="relative flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f4f5f7] px-2.5 text-[10.5px] font-medium text-black/70 hover:bg-[#eaecf0] hover:text-black dark:bg-[#1e2027] dark:text-white/75"
                    >
                      <Upload className="size-3" />
                      <span>Upload</span>
                    </button>

                    <button
                      type="button"
                      title="Emoji"
                      onClick={() => setEmojiMenuOpen((v) => !v)}
                      className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1e2027]"
                    >
                      <Smile className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Mention @teammate"
                      onClick={() => {
                        setDraft((d) => `${d}@`);
                        setMentionQuery("");
                      }}
                      className="grid size-7 cursor-pointer place-items-center rounded-[8px] text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1e2027]"
                    >
                      <AtSign className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Send voice update"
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
                        "grid size-7 cursor-pointer place-items-center rounded-[8px] transition-colors",
                        isRecordingVoice
                          ? "bg-rose-500 text-white"
                          : "text-black/50 hover:bg-[#f4f5f7] hover:text-black dark:text-white/55 dark:hover:bg-[#1e2027]"
                      )}
                    >
                      <Mic className="size-3.5" />
                    </button>

                    {emojiMenuOpen && (
                      <div className="absolute bottom-9 left-0 z-20 flex items-center gap-1 rounded-[10px] border border-black/[0.06] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-[#1e2027]">
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              setDraft((d) => `${d}${em}`);
                              setEmojiMenuOpen(false);
                            }}
                            className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-[13px] hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden text-[9.5px] text-black/35 @[520px]:inline dark:text-white/35">
                      Enter to send
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSend()}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-[#22242a] px-3 text-[11px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-[#18191d]"
                    >
                      <span>Send</span>
                      <ArrowUp className="size-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE-OVER INSPECTOR SHEET */}
          <AnimatePresence>
            {showInspector && (
              <motion.aside
                initial={{ x: "100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="absolute right-0 top-0 bottom-0 z-30 flex w-[250px] flex-col justify-between border-l border-black/[0.06] bg-[#f8f8fa] p-3.5 shadow-[-12px_0_32px_rgba(0,0,0,0.06)] dark:border-white/[0.07] dark:bg-[#131418]"
              >
                <div className={cn("space-y-4 overflow-y-auto pr-0.5", FADE_SCROLLBAR)}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium">Thread Details</span>
                    <button
                      type="button"
                      onClick={() => setShowInspector(false)}
                      className="grid size-6 cursor-pointer place-items-center rounded-[7px] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-col items-center rounded-[12px] bg-white p-3.5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1b21]">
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
                    <div className="mt-2.5 text-[12.5px] font-medium">
                      {activeThread.kind === "channel" ? `#${activeThread.name}` : activeThread.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-black/50 dark:text-white/50">
                      {activeThread.roleOrTopic}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setThreads((prev) =>
                          prev.map((t) =>
                            t.id === activeThread.id ? { ...t, muted: !t.muted } : t
                          )
                        )
                      }
                      className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#f3f4f6] py-1.5 text-[10.5px] font-medium dark:bg-[#24262f]"
                    >
                      {activeThread.muted ? <BellOff className="size-3" /> : <Bell className="size-3" />}
                      <span>{activeThread.muted ? "Unmute alerts" : "Mute alerts"}</span>
                    </button>
                  </div>

                  <div>
                    <div className="mb-1.5 px-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-black/45 dark:text-white/45">
                      Shared Files ({sharedFilesInThread.length})
                    </div>
                    <div className="space-y-1.5">
                      {sharedFilesInThread.length === 0 ? (
                        <div className="rounded-[9px] bg-white p-3 text-center text-[10px] text-black/45 dark:bg-[#1a1b21]">
                          No files shared yet
                        </div>
                      ) : (
                        sharedFilesInThread.map((f, idx) => (
                          <div
                            key={`${f.title}_${idx}`}
                            className="flex items-center gap-2 rounded-[9px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1b21]"
                          >
                            <BrandEmbedLogo kind={f.brandIcon} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[10.5px] font-medium">{f.title}</div>
                              <div className="text-[9px] text-black/45 dark:text-white/45">
                                {f.meta ?? f.subtitle}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* NEW GROUP / DIRECT CHAT MODAL (Grayish Theme) */}
      <AnimatePresence>
        {createMode && (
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
              className="w-full max-w-[360px] rounded-[16px] bg-[#f2f3f5] p-[4px] shadow-[0_20px_44px_rgba(0,0,0,0.16)] dark:bg-[#1d1f26]"
            >
              <div className="rounded-[12px] bg-white p-4 dark:bg-[#141519]">
                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-[8px] bg-[#f3f4f6] p-[2.5px] dark:bg-[#1d1f26]">
                    {(
                      [
                        { id: "group", label: "Create Group" },
                        { id: "dm", label: "Personal Chat" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCreateMode(m.id)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-3 py-1 text-[11px] font-medium transition-colors",
                          createMode === m.id
                            ? "bg-white text-[#18191d] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#2a2d36] dark:text-white"
                            : "text-black/55 hover:text-black dark:text-white/55"
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateMode(null)}
                    className="grid size-6 cursor-pointer place-items-center rounded-[7px] text-black/45 hover:bg-[#f3f4f6]"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                {createMode === "group" ? (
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
                        placeholder="e.g. Design Review Sync"
                        className="h-8.5 w-full rounded-[9px] bg-[#f3f4f6] px-3 text-[11.5px] outline-none focus:ring-1 focus:ring-black/20 dark:bg-[#1d1f26]"
                      />
                    </div>
                    <div className={cn("max-h-36 space-y-1 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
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
                              "flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-1.5 text-left text-[11px]",
                              picked
                                ? "bg-[#eceef2] font-medium dark:bg-[#2a2d36]"
                                : "bg-[#f8f8fa] hover:bg-[#eff0f2] dark:bg-[#1d1f26]"
                            )}
                          >
                            <span className="flex items-center gap-2">
                              <MemberThumb
                                avatarUrl={m.avatarUrl}
                                initials={m.initials}
                                color={m.color}
                                name={m.name}
                                className="size-5 shrink-0"
                              />
                              <span>{m.name}</span>
                            </span>
                            {picked && <Check className="size-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="submit"
                      className="h-8.5 w-full cursor-pointer rounded-[9px] bg-[#22242a] text-[11.5px] font-medium text-white dark:bg-white dark:text-[#18191d]"
                    >
                      Create Group
                    </button>
                  </form>
                ) : (
                  <div className={cn("mt-3.5 max-h-56 space-y-1.5 overflow-y-auto pr-1", FADE_SCROLLBAR)}>
                    {MINIMAL_DIRECTORY.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleStartDm(m)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-[9px] bg-[#f8f8fa] px-2.5 py-2 text-left hover:bg-[#eceef2] dark:bg-[#1d1f26]"
                      >
                        <span className="flex items-center gap-2">
                          <MemberThumb
                            avatarUrl={m.avatarUrl}
                            initials={m.initials}
                            color={m.color}
                            name={m.name}
                            className="size-6 shrink-0"
                          />
                          <div>
                            <div className="text-[11.5px] font-medium">{m.name}</div>
                            <div className="text-[9.5px] text-black/50 dark:text-white/50">
                              {m.role}
                            </div>
                          </div>
                        </span>
                        <Users className="size-3.5 opacity-40" />
                      </button>
                    ))}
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
