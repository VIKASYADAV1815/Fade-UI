export interface SmartCodeDiffProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

export interface DiffSpan {
  text: string;
  emphasis?: boolean;
  tone?: "keyword" | "tag" | "prop" | "string" | "comment" | "type" | "plain";
}

export interface UnifiedLine {
  id: string;
  oldNum?: number;
  newNum?: number;
  kind: "context" | "removed" | "added";
  spans: DiffSpan[];
}

export interface DiffFileSpec {
  id: string;
  name: string;
  folder: string;
  stickyHeader: { oldNum: number; newNum: number; text: string };
  addedCount: number;
  removedCount: number;
  lines: UnifiedLine[];
  rawPatched: string;
}

export interface MistMote {
  leftPct: number;
  topPct: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
  duration: number;
}
