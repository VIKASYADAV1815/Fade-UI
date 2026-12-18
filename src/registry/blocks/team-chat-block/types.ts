export type PresenceStatus = "online" | "focus" | "away" | "offline";

export type ThreadKind = "dm" | "group" | "channel";

export type NavSection = "all" | "dm" | "group" | "activity" | "starred";

export type AttachmentKind = "deploy" | "voice" | "file" | "code" | "image";

export interface GroupMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  presence: PresenceStatus;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  reactedByMe?: boolean;
}

export interface ChatAttachment {
  kind: AttachmentKind;
  title: string;
  subtitle: string;
  meta?: string;
  codeSnippet?: string;
  voiceDuration?: string;
  voiceSeconds?: number;
  previewUrl?: string;
  brandIcon?: "vercel" | "linear" | "figma" | "file";
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderInitials: string;
  senderColor: string;
  senderAvatarUrl?: string;
  isMe?: boolean;
  time: string;
  dayLabel?: "Yesterday" | "Today";
  text: string;
  urgentSla?: string;
  pinned?: boolean;
  replyTo?: {
    senderName: string;
    excerpt: string;
  };
  attachment?: ChatAttachment;
  reactions?: MessageReaction[];
  read?: boolean;
}

export interface ChatThread {
  id: string;
  kind: ThreadKind;
  name: string;
  roleOrTopic: string;
  initials: string;
  avatarColor: string;
  avatarUrl?: string;
  presence: PresenceStatus;
  sourcePlatform?: "fade" | "figma" | "linear" | "vercel";
  unreadCount: number;
  isTyping?: boolean;
  pinned?: boolean;
  starred?: boolean;
  muted?: boolean;
  callNote?: string;
  location?: string;
  timezone?: string;
  memberCount?: number;
  members?: GroupMember[];
  messages: ChatMessage[];
  autoReplies: string[];
}

export interface ActivityEvent {
  id: string;
  threadId: string;
  kind: "mention" | "reply" | "reaction";
  actorName: string;
  actorInitials: string;
  actorColor: string;
  actorAvatarUrl?: string;
  targetLabel: string;
  excerpt: string;
  time: string;
  unread?: boolean;
}

export interface TeamChatBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
