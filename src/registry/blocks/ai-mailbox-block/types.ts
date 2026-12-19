export type MailFolderId =
  | "inbox"
  | "starred"
  | "snoozed"
  | "sent"
  | "drafts"
  | "archive"
  | "trash";

export type MailSmartViewId = "priority" | "needs-reply" | "receipts";

export type MailNavFilter =
  | { kind: "folder"; id: MailFolderId }
  | { kind: "smart"; id: MailSmartViewId }
  | { kind: "label"; id: MailLabelId };

export type MailLabelId = "product" | "engineering" | "design" | "finance";

export type MailBrandId =
  | "stripe"
  | "linear"
  | "vercel"
  | "figma"
  | "github"
  | "resend";

export type AiPriority = "high" | "normal" | "low";

export type AiReplyTone = "concise" | "warm" | "direct";

export interface MailAttachment {
  id: string;
  name: string;
  size: string;
  ext: string;
  brand?: MailBrandId;
}

export interface MailParticipant {
  name: string;
  email: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  brand?: MailBrandId;
  role?: string;
}

export interface MailMessage {
  id: string;
  from: MailParticipant;
  to: string[];
  cc?: string[];
  timestamp: string;
  fullDate: string;
  body: string[];
  attachments?: MailAttachment[];
  isMe?: boolean;
}

export interface MailActionItem {
  id: string;
  text: string;
  done: boolean;
}

export interface MailAiBrief {
  summary: string[];
  intent: string;
  actionItems: MailActionItem[];
  quickDrafts: {
    id: string;
    label: string;
    body: string;
  }[];
}

export interface MailThread {
  id: string;
  subject: string;
  snippet: string;
  folder: MailFolderId;
  labels: MailLabelId[];
  priority: AiPriority;
  needsReply?: boolean;
  isReceipt?: boolean;
  unread: boolean;
  starred: boolean;
  snoozedUntil?: string;
  updatedAt: string;
  sender: MailParticipant;
  messages: MailMessage[];
  aiBrief: MailAiBrief;
}

export interface MailToast {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export interface AiMailboxBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
