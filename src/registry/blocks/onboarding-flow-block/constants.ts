import type {
  AccentChoice,
  DeploymentProfileId,
  OnboardingStepId,
  ProvisionTask,
  RegionId,
  StackChoice,
  TeamInvite,
  TeamRole,
} from "./types";

export const OWNER_NAME = "Vikas Yadav";

export const OWNER_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 500,
  damping: 34,
  mass: 0.72,
};

export const SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

export const ONBOARDING_STEPS: {
  id: OnboardingStepId;
  index: number;
  label: string;
  headline: string;
  subtitle: string;
}[] = [
  {
    id: "workspace",
    index: 0,
    label: "Workspace",
    headline: "Configure your workspace",
    subtitle: "Define namespace, edge routing, surface mode, and deployment scale.",
  },
  {
    id: "stack",
    index: 1,
    label: "Stack",
    headline: "Select registry runtime",
    subtitle: "Tailor generated TypeScript primitives and CLI config to your stack.",
  },
  {
    id: "team",
    index: 2,
    label: "Team",
    headline: "Invite collaborators",
    subtitle: "Add engineers or designers with scoped workspace permissions.",
  },
  {
    id: "launch",
    index: 3,
    label: "Provision",
    headline: "Provisioning environment",
    subtitle: "Allocating edge namespace, tokens, and scoped registry keys.",
  },
];

export const REGIONS: {
  id: RegionId;
  label: string;
  city: string;
  latency: string;
  bars: number;
  flag: string;
}[] = [
  { id: "us-east", label: "US-East", city: "Virginia", latency: "22ms", bars: 3, flag: "iad1" },
  { id: "eu-west", label: "EU-West", city: "Frankfurt", latency: "29ms", bars: 3, flag: "fra1" },
  { id: "ap-south", label: "AP-South", city: "Mumbai", latency: "36ms", bars: 2, flag: "bom1" },
];

export const DEPLOYMENT_PROFILES: {
  id: DeploymentProfileId;
  label: string;
  meta: string;
  pops: number;
  seatCap: number;
  badge: string;
}[] = [
  {
    id: "solo",
    label: "Solo Builder",
    meta: "Up to 2 seats",
    pops: 14,
    seatCap: 2,
    badge: "TLS 1.3",
  },
  {
    id: "team",
    label: "Product Team",
    meta: "12 seats · Preview URLs",
    pops: 38,
    seatCap: 12,
    badge: "Preview URLs",
  },
  {
    id: "enterprise",
    label: "Enterprise",
    meta: "SOC2 · SAML SSO",
    pops: 52,
    seatCap: 50,
    badge: "SOC2 + SSO",
  },
];

export const ACCENT_CHOICES: AccentChoice[] = [
  { id: "cobalt", label: "Cobalt", hex: "#2563eb" },
  { id: "emerald", label: "Emerald", hex: "#10b981" },
  { id: "amber", label: "Amber", hex: "#d97706" },
  { id: "rose", label: "Rose", hex: "#e11d48" },
  { id: "obsidian", label: "Slate", hex: "#475569" },
];

export const STACK_CHOICES: StackChoice[] = [
  { id: "nextjs", label: "Next.js 15", category: "App Router", flag: "--next", sizeKb: 4.2 },
  { id: "tailwind", label: "Tailwind v4", category: "Design Tokens", flag: "--tw4", sizeKb: 2.1 },
  { id: "motion", label: "Framer Motion", category: "Spring Physics", flag: "--motion", sizeKb: 5.8 },
  { id: "typescript", label: "TypeScript 5", category: "Strict Types", flag: "--ts", sizeKb: 0.0 },
  { id: "mcp", label: "MCP Server", category: "Agent Sync", flag: "--mcp", sizeKb: 1.6 },
  { id: "audio", label: "Micro-Acoustics", category: "Web Audio SFX", flag: "--sfx", sizeKb: 1.4 },
];

export const ROLE_CYCLE: TeamRole[] = ["Admin", "Editor", "Viewer"];

export const AVATAR_TINTS = [
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#e11d48",
];

export const INITIAL_TEAM: TeamInvite[] = [
  {
    id: "inv-1",
    name: "Rohan Kapoor",
    email: "rohan@northstar.dev",
    role: "Admin",
    initials: "AM",
    tint: "#2563eb",
  },
  {
    id: "inv-2",
    name: "Elena Rostova",
    email: "elena@northstar.dev",
    role: "Editor",
    initials: "ER",
    tint: "#059669",
  },
  {
    id: "inv-3",
    name: "Rohan Kapoor",
    email: "rohan@northstar.dev",
    role: "Viewer",
    initials: "RK",
    tint: "#d97706",
  },
];

export const QUICK_SUGGESTIONS: { name: string; email: string; role: TeamRole }[] = [
  { name: "Mira Chen", email: "mira@northstar.dev", role: "Editor" },
  { name: "Dev Patel", email: "dev@northstar.dev", role: "Admin" },
  { name: "Sofia Lind", email: "sofia@northstar.dev", role: "Viewer" },
];

export const PROVISION_TASKS: ProvisionTask[] = [
  {
    id: "p1",
    stepNum: "1/4",
    label: "Allocated edge namespace & DNS",
    meta: "TLS 1.3 cert + anycast routing bound",
    hash: "9f2a4c",
    branch: "main",
    duration: "142ms",
    color: "#2563eb",
    lane: 0,
  },
  {
    id: "p2",
    stepNum: "2/4",
    label: "Compiled Light & Matte Dark tokens",
    meta: "Semantic CSS variables + Tailwind v4 theme",
    hash: "4b81e0",
    branch: "tokens",
    duration: "88ms",
    color: "#7c3aed",
    lane: 1,
  },
  {
    id: "p3",
    stepNum: "3/4",
    label: "Issued scoped team & MCP invites",
    meta: "Signed short-lived onboarding tokens",
    hash: "7c03d9",
    branch: "access",
    duration: "210ms",
    color: "#d97706",
    lane: 1,
  },
  {
    id: "p4",
    stepNum: "4/4",
    label: "Verified bundle checksums & promoted",
    meta: "Zero cold-start cache warmed across PoPs",
    hash: "1e54a2",
    branch: "prod",
    duration: "64ms",
    color: "#10b981",
    lane: 0,
  },
];

export function slugifyWorkspace(name: string): string {
  const clean = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "workspace";
}

export function getMonogram(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
