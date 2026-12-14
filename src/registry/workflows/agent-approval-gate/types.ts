export type WorkflowStageId = "draft" | "audit" | "gate" | "release" | "rollback";

export interface AgentApprovalGateProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface StageSpec {
  id: WorkflowStageId;
  step: string;
  title: string;
  activeVerb: string;
  subtitle: string;
  metaLeft: string;
  metaRight: string;
  metaRightTone?: "diff" | "emerald" | "rose" | "neutral";
  latency: string;
  commitSha: string;
  command: string;
  note: string;
  x: number;
  y: number;
  w: number;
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

export type FlowPhase =
  | "skeleton"
  | "drafting"
  | "auditing"
  | "awaiting"
  | "approved"
  | "rejected";
