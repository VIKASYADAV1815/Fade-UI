export type PresenceStatus = "online" | "focus" | "away" | "offline";

export type ThreadKind = "dm" | "group" | "channel";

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
  text: string;
  replyTo?: {
    senderName: string;
    excerpt: string;
  };
  attachment?: ChatAttachment;
  attachments?: ChatAttachment[];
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
  unreadCount: number;
  pinned?: boolean;
  muted?: boolean;
  location?: string;
  timezone?: string;
  memberCount?: number;
  members?: GroupMember[];
  messages: ChatMessage[];
  autoReplies: string[];
}

export interface MinimalChatBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
