export type DiagnosticNodeId =
  | "root"
  | "cache-miss"
  | "dns-edge"
  | "db-pool"
  | "ttl-zero"
  | "stale-key";

export type NodeState = "queued" | "checking" | "ruled_out" | "culprit" | "investigating";

export type StagePhase =
  | "skeleton"
  | "root_revealed"
  | "check_tls"
  | "check_db"
  | "expand_kv"
  | "check_ttl"
  | "check_key"
  | "isolated";

export interface AgentRunPipelineProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface NodeDetail {
  id: DiagnosticNodeId;
  title: string;
  file: string;
  extraFiles?: number;
  evidenceFiles: string[];
  checkingCopy: string;
  clearedCopy: string;
  culpritCopy?: string;
  clearedTime?: string;
}
