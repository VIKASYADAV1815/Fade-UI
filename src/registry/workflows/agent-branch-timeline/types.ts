export type AgentTrack = "orchestrator" | "test" | "security";

export interface TimelineStep {
  id: string;
  lane: 0 | 1;
  track: AgentTrack;
  agentHandle: string;
  model: string;
  duration: string;
  activeVerb: string;
  title: string;
  detail: string;
  filesLabel: string;
  added?: number;
  removed?: number;
  snippet: string;
  skeletonWidth: string;
  isHead?: boolean;
}

export interface AgentBranchTimelineProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
