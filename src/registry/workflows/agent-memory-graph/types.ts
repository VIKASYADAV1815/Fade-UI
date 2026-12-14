export interface AgentMemoryGraphProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface ContextPill {
  id: string;
  label: string;
  kind: "table" | "file";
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

export type RunStatus = "typing" | "running" | "paused" | "done";
