export type ChatbotModelId = "antigravity" | "claude" | "gemini" | "cursor";

export type ChatModeId = "search" | "think" | "canvas";

export interface AiChatbotBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface TraceStep {
  label: string;
  runningLabel: string;
  meta: string;
}

export interface CodeArtifact {
  file: string;
  lang: string;
  lines: string[];
  diffBefore?: string[];
}

export interface AttachedFile {
  id: string;
  name: string;
  size: string;
}

export interface ChatHighlight {
  label: string;
  value: string;
  accent?: "emerald" | "amber";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mention?: { handle: string; color: string };
  attachments?: AttachedFile[];
  highlights?: ChatHighlight[];
  model?: ChatbotModelId;
  modeUsed?: ChatModeId;
  sources?: string[];
  thoughtTime?: string;
  steps?: TraceStep[];
  codeBlock?: CodeArtifact;
  stream?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
}

export interface SlashSkill {
  id: string;
  cmd: string;
  description: string;
  prompt: string;
  mention: { handle: string; color: string };
}
