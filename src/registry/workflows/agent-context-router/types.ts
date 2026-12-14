export type ContextSourceId = "github" | "notion" | "linear" | "slack";

export interface AgentContextRouterProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface ContextSource {
  id: ContextSourceId;
  citeNum: number;
  label: string;
  sub: string;
  tokens: number;
  score: number;
  color: string;
  y: number;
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

export interface BulletSpec {
  id: string;
  lead: string;
  body: string;
  cites: { id: ContextSourceId; num: number }[];
}
