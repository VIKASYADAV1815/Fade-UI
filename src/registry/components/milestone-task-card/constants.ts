import type { Checkpoint, Collaborator, PriorityId, StageId } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

export const VIKAS_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const INITIAL_ITEMS: Checkpoint[] = [
  { id: "webhook", label: "Stripe webhook idempotency", scope: "API", done: true, ownerId: "vikas" },
  { id: "modal", label: "3DS challenge fallback sheet", scope: "UI", done: true, ownerId: "rohan" },
  { id: "receipt", label: "Edge receipt PDF renderer", scope: "Edge", done: true, ownerId: "kabir" },
  { id: "load", label: "Load test 2k checkouts/min", scope: "QA", done: false, ownerId: "neha" },
];

export const TEAM: Collaborator[] = [
  {
    id: "vikas",
    name: "Vikas",
    role: "Lead",
    initials: "V",
    photo: VIKAS_AVATAR,
    bg: "bg-neutral-900 dark:bg-white",
    fg: "text-white dark:text-neutral-900",
  },
  {
    id: "rohan",
    name: "Rohan",
    role: "Frontend",
    initials: "R",
    bg: "bg-[#e0e7ff] dark:bg-indigo-500/25",
    fg: "text-[#3730a3] dark:text-indigo-200",
  },
  {
    id: "kabir",
    name: "Kabir",
    role: "Infra",
    initials: "K",
    bg: "bg-[#dcfce7] dark:bg-emerald-500/25",
    fg: "text-[#166534] dark:text-emerald-200",
  },
  {
    id: "neha",
    name: "Neha",
    role: "QA",
    initials: "N",
    bg: "bg-[#fef3c7] dark:bg-amber-500/25",
    fg: "text-[#92400e] dark:text-amber-200",
  },
];

export const PRIORITIES: Record<PriorityId, { label: string; dot: string; cls: string }> = {
  p0: {
    label: "P0 Critical",
    dot: "bg-rose-500",
    cls: "bg-rose-500/[0.09] text-rose-700 dark:bg-rose-500/18 dark:text-rose-300",
  },
  p1: {
    label: "P1 High",
    dot: "bg-amber-500",
    cls: "bg-amber-500/[0.11] text-amber-800 dark:bg-amber-500/18 dark:text-amber-300",
  },
  p2: {
    label: "P2 Normal",
    dot: "bg-slate-400",
    cls: "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.07]",
  },
};

export const STAGES: Record<StageId, { label: string; dot: string; cls: string }> = {
  active: {
    label: "In Progress",
    dot: "bg-amber-500",
    cls: "bg-amber-500/[0.1] text-amber-800 dark:bg-amber-500/18 dark:text-amber-300",
  },
  qa: {
    label: "QA Review",
    dot: "bg-sky-500",
    cls: "bg-sky-500/[0.1] text-sky-700 dark:bg-sky-500/18 dark:text-sky-300",
  },
  shipped: {
    label: "Ready to Ship",
    dot: "bg-emerald-500",
    cls: "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300",
  },
};
