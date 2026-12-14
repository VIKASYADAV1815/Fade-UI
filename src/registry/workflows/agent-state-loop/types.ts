export type StateNodeId = "index" | "plan" | "patch" | "verify" | "promote";

export interface AgentStateLoopProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface SubStep {
  label: string;
  meta: string;
}

export interface StateSpec {
  id: StateNodeId;
  title: string;
  activeTitle: string;
  subtitle: string;
  color: string;
  model: string;
  duration: string;
  tokens: string;
  files: string[];
  diff?: { added: number; removed: number };
  subSteps: SubStep[];
  healSubSteps?: SubStep[];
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

export interface RunFrame {
  node: StateNodeId;
  delayMs: number;
  isError?: boolean;
  isHealingReturn?: boolean;
  isRetryPass?: boolean;
}
