export interface AgentWaterfallTraceProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export type AgentId =
  | "architect"
  | "indexer"
  | "builder"
  | "verifier"
  | "auditor"
  | "publisher";

export interface AgentLane {
  id: AgentId;
  name: string;
  model: string;
  spanLabel: string;
  tokens: string;
  color: string;
  pillClass: string;
  moteColor: string;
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
