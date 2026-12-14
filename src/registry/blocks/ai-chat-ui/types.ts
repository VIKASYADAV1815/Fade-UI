export type ChatModelId = "claude" | "openai" | "gemini" | "grok";

export type ChatToneId = "concise" | "balanced" | "detailed" | "creative";

export type RefineVariantId = "default" | "shorter" | "bullets";

export type SessionIconKind = "chart" | "pen" | "layers" | "chat";

export interface AiChatUiProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface AttachedFile {
  id: string;
  name: string;
  size: string;
}

export interface TraceStep {
  label: string;
  meta: string;
}

export interface CitationSource {
  id: string;
  domain: string;
  title: string;
  excerpt: string;
}

export interface TableRow {
  segment: string;
  metric: string;
  delta: string;
  positive?: boolean;
}

export interface ActionCheckItem {
  id: string;
  label: string;
  eta: string;
  done?: boolean;
}

export interface ReplyVersion {
  id: string;
  model: ChatModelId;
  reply: string;
  shorterReply?: string;
  bulletReply?: string[];
  thoughtTime?: string;
  steps?: TraceStep[];
  sources?: CitationSource[];
  table?: {
    title: string;
    headers: [string, string, string];
    rows: TableRow[];
  };
  checklist?: ActionCheckItem[];
  followUps?: string[];
}

export interface ChatPair {
  id: string;
  timestamp: string;
  userText: string;
  attachments?: AttachedFile[];
  toneUsed: ChatToneId;
  usedWeb?: boolean;
  usedThink?: boolean;
  versions: ReplyVersion[];
  activeVersionIdx: number;
  activeRefine?: RefineVariantId;
  stream?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  preview: string;
  icon: SessionIconKind;
  group: "Today" | "Yesterday";
  updatedAt: string;
  pinned?: boolean;
  pairs: ChatPair[];
}

export type MetallicAuraId = "concise" | "balanced" | "detailed" | "creative" | "web" | "think";
