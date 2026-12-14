export type OnboardingStepId = "workspace" | "stack" | "team" | "launch";

export type RegionId = "us-east" | "eu-west" | "ap-south";

export type DeploymentProfileId = "solo" | "team" | "enterprise";

export type SurfacePreset = "light" | "dark";

export type TeamRole = "Admin" | "Editor" | "Viewer";

export interface AccentChoice {
  id: string;
  label: string;
  hex: string;
}

export interface StackChoice {
  id: string;
  label: string;
  category: string;
  flag: string;
  sizeKb: number;
}

export interface TeamInvite {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  initials: string;
  tint: string;
}

export interface ProvisionTask {
  id: string;
  stepNum: string;
  label: string;
  meta: string;
  hash: string;
  branch: string;
  duration: string;
  color: string;
  lane: 0 | 1;
}

export interface OnboardingFlowBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
