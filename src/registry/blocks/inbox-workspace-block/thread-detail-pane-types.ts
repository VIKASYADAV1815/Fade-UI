import React from "react";
import type { InboxThread, ReplyModeId } from "./types";

export interface ThreadDetailPaneProps {
  thread: InboxThread | null;
  auraStamp: number;
  justSentMsgId: string | null;
  accentColor: string;
  soundEnabled: boolean;
  interactive: boolean;
  replyInputRef: React.RefObject<HTMLInputElement | null>;
  onSendReply: (threadId: string, body: string, mode: ReplyModeId) => void;
  onArchive: (thread: InboxThread) => void;
  onSnooze: (threadId: string) => void;
  onToggleUnread: (threadId: string) => void;
  onModeWave: () => void;
}
