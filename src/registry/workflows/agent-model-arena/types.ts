export type ArenaModelId = "antigravity" | "claude" | "cursor" | "gemini";

export interface AgentModelArenaProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface ArenaCandidate {
  id: ArenaModelId;
  name: string;
  version: string;
  color: string;
  latency: string;
  score: number;
  statusVerb: string;
  statusVerb2: string;
  rationale: string;
  removedLine: string;
  addedLine: string;
  delta: { added: number; removed: number };
}
