export type SplitBucket = "vip" | "team" | "updates" | "done";

export type BrandSenderId =
  | "stripe"
  | "linear"
  | "vercel"
  | "figma"
  | "github";

export interface CommandMailPerson {
  name: string;
  email: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  brand?: BrandSenderId;
  title?: string;
}

export interface CommandMailAttachment {
  id: string;
  name: string;
  size: string;
  ext: string;
  brand?: BrandSenderId;
}

export interface CommandMailMeeting {
  id: string;
  title: string;
  dateLabel: string;
  timeRange: string;
  platform: string;
}

export interface CommandMailMessage {
  id: string;
  from: CommandMailPerson;
  to: string[];
  cc?: string[];
  time: string;
  body: string[];
  attachments?: CommandMailAttachment[];
  meeting?: CommandMailMeeting;
  isMe?: boolean;
}

export interface CommandMailThread {
  id: string;
  bucket: SplitBucket;
  group: "Today" | "Earlier";
  subject: string;
  snippet: string;
  aiTag: string;
  aiTldr: string;
  quickReplies: {
    id: string;
    label: string;
    body: string;
  }[];
  unread: boolean;
  starred: boolean;
  snoozedUntil?: string;
  updatedAt: string;
  sender: CommandMailPerson;
  messages: CommandMailMessage[];
}

export interface CommandMailBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
