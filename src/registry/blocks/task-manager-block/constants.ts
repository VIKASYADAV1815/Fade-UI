import type { TaskAssignee, TaskItem, TaskPriority, TaskStatus } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;
export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };
export const SPRING_CARD = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.85 };
/** Exact CoreStack elastic jump-settle bounce spring for tactile card drops */
export const SPRING_BOUNCE_SETTLE = {
  type: "spring" as const,
  stiffness: 430,
  damping: 11,
  mass: 0.88,
};

export const VIKAS_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const ASSIGNEES: TaskAssignee[] = [
  { name: "Vikas", initials: "VK", avatar: VIKAS_AVATAR, tint: "#2563eb" },
  { name: "Aarav", initials: "AR", tint: "#059669" },
  { name: "Elena", initials: "EL", tint: "#d97706" },
  { name: "Rohan", initials: "RK", tint: "#6366f1" },
];

export const COLUMNS: {
  id: TaskStatus;
  label: string;
  dot: string;
}[] = [
  { id: "backlog", label: "Backlog", dot: "#94a3b8" },
  { id: "in-progress", label: "In Progress", dot: "#2563eb" },
  { id: "review", label: "In Review", dot: "#d97706" },
  { id: "done", label: "Done", dot: "#10b981" },
];

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; dot: string; badgeClass: string }
> = {
  urgent: {
    label: "Urgent",
    dot: "#e11d48",
    badgeClass:
      "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  },
  high: {
    label: "High",
    dot: "#ea580c",
    badgeClass:
      "bg-orange-500/10 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  },
  medium: {
    label: "Medium",
    dot: "#d97706",
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  low: {
    label: "Low",
    dot: "#64748b",
    badgeClass:
      "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.07] dark:text-muted-foreground",
  },
};

export const AVAILABLE_LABELS = [
  "Motion",
  "Design",
  "Core",
  "Blocks",
  "Perf",
  "Docs",
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: "tsk-1",
    code: "FD-104",
    module: "Motion Engine",
    title: "Curvature-aware comet beams",
    description:
      "Sample SVG path tangents so photon beams slow naturally through 90° bends.",
    status: "in-progress",
    priority: "urgent",
    labels: ["Motion", "Core"],
    dueDate: "Today",
    assignee: ASSIGNEES[0],
    collaborators: [ASSIGNEES[0], ASSIGNEES[1]],
    comments: 6,
    attachments: 2,
    subtasks: [
      { id: "st-1a", label: "Sample uniform arc-length LUT (110 steps)", done: true },
      { id: "st-1b", label: "Add needle tail compression in corners", done: true },
      { id: "st-1c", label: "Audit GPU paint cost on 7 workflow cards", done: false },
    ],
  },
  {
    id: "tsk-2",
    code: "FD-108",
    module: "Surface Tokens",
    title: "3-tone matte dark elevation",
    description:
      "Replace harsh dark-mode card borders with calibrated luminance surface tiers.",
    status: "in-progress",
    priority: "high",
    labels: ["Design"],
    dueDate: "Tomorrow",
    assignee: ASSIGNEES[2],
    collaborators: [ASSIGNEES[2], ASSIGNEES[0]],
    comments: 4,
    attachments: 1,
    subtasks: [
      { id: "st-2a", label: "Calibrate #0f0f12 → #141416 → #1c1c22 ramp", done: true },
      { id: "st-2b", label: "Verify contrast ratio on secondary text", done: false },
    ],
  },
  {
    id: "tsk-3",
    code: "FD-112",
    module: "Canvas Physics",
    title: "Area-adaptive pixel dispersion",
    description:
      "Scale shard density dynamically by card area with 3x DPR splinter geometry.",
    status: "review",
    priority: "high",
    labels: ["Motion", "Perf"],
    dueDate: "Dec 16",
    assignee: ASSIGNEES[0],
    collaborators: [ASSIGNEES[0], ASSIGNEES[3]],
    comments: 9,
    attachments: 3,
    subtasks: [
      { id: "st-3a", label: "Eliminate html2canvas oklch parser errors", done: true },
      { id: "st-3b", label: "Cap max particle count per viewport DPR", done: true },
    ],
  },
  {
    id: "tsk-4",
    code: "FD-115",
    module: "CLI Registry",
    title: "Zero-config shadcn registry",
    description:
      "Generate public/r/registry.json so any Fade UI block installs in one command.",
    status: "backlog",
    priority: "medium",
    labels: ["Core", "Docs"],
    dueDate: "Dec 18",
    assignee: ASSIGNEES[1],
    collaborators: [ASSIGNEES[1]],
    comments: 3,
    attachments: 1,
    subtasks: [
      { id: "st-4a", label: "Validate @fade/* namespace schema", done: false },
      { id: "st-4b", label: "Add dependency resolution for framer-motion", done: false },
    ],
  },
  {
    id: "tsk-5",
    code: "FD-119",
    module: "Navigation",
    title: "Command palette keyboard telemetry",
    description:
      "Wire arrow-key roving focus, recent searches, and 1-key CLI copy.",
    status: "backlog",
    priority: "low",
    labels: ["Design", "Blocks"],
    dueDate: "Dec 21",
    assignee: ASSIGNEES[3],
    collaborators: [ASSIGNEES[3], ASSIGNEES[2]],
    comments: 2,
    attachments: 0,
    subtasks: [
      { id: "st-5a", label: "Wire Up/Down roving focus state", done: false },
    ],
  },
  {
    id: "tsk-6",
    code: "FD-099",
    module: "AI Blocks",
    title: "AI Chat & Workspace blocks v2",
    description:
      "Ship distinct dev IDE Workspace and standalone conversational AI Chat UI.",
    status: "done",
    priority: "high",
    labels: ["Blocks"],
    dueDate: "Completed",
    assignee: ASSIGNEES[0],
    collaborators: [ASSIGNEES[0], ASSIGNEES[2]],
    comments: 11,
    attachments: 4,
    subtasks: [
      { id: "st-6a", label: "Double-boxed token telemetry + Pro badge", done: true },
      { id: "st-6b", label: "Hero-to-dock New Chat composer morph", done: true },
    ],
  },
];
