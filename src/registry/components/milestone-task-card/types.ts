export interface MilestoneTaskCardProps {
  className?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export interface Checkpoint {
  id: string;
  label: string;
  scope: string;
  done: boolean;
  ownerId: string;
}

export interface Collaborator {
  id: string;
  name: string;
  role: string;
  initials: string;
  photo?: string;
  bg: string;
  fg: string;
}

export type PriorityId = "p0" | "p1" | "p2";

export type StageId = "active" | "qa" | "shipped";

export type FilterMode = "all" | "open";
