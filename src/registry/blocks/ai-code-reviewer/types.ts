export type ReviewerModelId = "claude" | "codex" | "gemini";

export interface ReviewerModelOption {
  id: ReviewerModelId;
  label: string;
  fullName: string;
  tagline: string;
}

export interface DiffRow {
  oldNo?: number;
  newNo?: number;
  kind: "ctx" | "del" | "add";
  code: string;
}

export interface ReviewBranch {
  id: string;
  branchName: string;
  meta: string;
  addedCount: number;
  removedCount: number;
  statusDot: "rose" | "amber" | "blue" | "emerald";
  userPrompt: string;
  thinkingSummary: string;
  grepQuery: string;
  grepMatches: number;
  readLines: number;
  filePath: string;
  shortFile: string;
  analysisText: string;
  diffRows: DiffRow[];
  terminalLines: string[];
  prNumber: string;
}

export interface AiCodeReviewerProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onCreatePr?: (branchId: string) => void;
  className?: string;
}
