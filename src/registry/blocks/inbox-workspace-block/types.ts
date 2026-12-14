export type InboxStreamId = "all" | "engineering" | "deployments" | "billing";

export type InboxStatus = "open" | "snoozed" | "resolved";

export type ReplyModeId = "reply" | "note" | "action";

export interface ThreadHighlight {
  label: string;
  value: string;
  tone?: "emerald" | "amber";
}

export interface ThreadCodeSnippet {
  file: string;
  lines: string[];
}

export interface ThreadMessage {
  id: string;
  author: string;
  handle: string;
  initials: string;
  tint: string;
  avatar?: string;
  isOwner?: boolean;
  isNote?: boolean;
  timeAgo: string;
  body: string;
  highlights?: ThreadHighlight[];
  codeSnippet?: ThreadCodeSnippet;
}

export interface InboxThread {
  id: string;
  code: string;
  stream: Exclude<InboxStreamId, "all">;
  streamDot: string;
  status: InboxStatus;
  unread: boolean;
  sender: string;
  senderInitials: string;
  senderTint: string;
  title: string;
  preview: string;
  timeAgo: string;
  branch?: string;
  commitHash?: string;
  slaLabel: string;
  participants: { name: string; initials: string; tint: string; avatar?: string }[];
  messages: ThreadMessage[];
}

export interface InboxWorkspaceBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
