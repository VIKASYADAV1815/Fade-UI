import type { AgentLane, MistMote } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

/** 48 deterministic ultra-fine mist motes for coalescing assembly & evaporative dissolve */
export const MIST_MOTES: MistMote[] = Array.from({ length: 48 }, (_, i) => {
  const row = i % 3;
  const col = Math.floor(i / 3);
  const spread = (col + row * 0.3) / 16.4;
  const leftPct = Math.min(96, Math.max(4, Math.round(4 + spread * 92)));
  const topPct = row === 0 ? 22 : row === 1 ? 50 : 78;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 14));
  const dy = (i % 3 === 0 ? 1 : -1) * (8 + ((i * 11) % 18));
  const size = i % 5 === 0 ? 1.45 : i % 2 === 0 ? 1.1 : 0.85;
  const delay = Number(((col / 16) * 0.14 + (i % 4) * 0.015).toFixed(3));
  const duration = Number((0.46 + ((i * 5) % 6) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

export const TOTAL_SEC = 120;

export const ROW_H = 42;

export const GRID_W = 500;

export const GRID_H = 6 * ROW_H;

export const LANES: AgentLane[] = [
  {
    id: "architect",
    name: "Architect",
    model: "S3.7",
    spanLabel: "plan spec",
    tokens: "1.1k tok",
    color: "#4f46e5",
    pillClass:
      "border-[#6366f1]/25 bg-[#6366f1]/[0.085] text-[#4338ca] dark:border-transparent dark:bg-[#6366f1]/18 dark:text-[#c7d2fe]",
    moteColor: "#6366f1",
  },
  {
    id: "indexer",
    name: "Indexer",
    model: "H3.5",
    spanLabel: "scan repo",
    tokens: "640 tok",
    color: "#0284c7",
    pillClass:
      "border-[#0ea5e9]/25 bg-[#0ea5e9]/[0.085] text-[#0369a1] dark:border-transparent dark:bg-[#0ea5e9]/18 dark:text-[#bae6fd]",
    moteColor: "#0ea5e9",
  },
  {
    id: "builder",
    name: "Builder",
    model: "S3.7",
    spanLabel: "patch routes",
    tokens: "2.8k tok",
    color: "#7c3aed",
    pillClass:
      "border-[#8b5cf6]/25 bg-[#8b5cf6]/[0.085] text-[#6d28d9] dark:border-transparent dark:bg-[#8b5cf6]/18 dark:text-[#ddd6fe]",
    moteColor: "#8b5cf6",
  },
  {
    id: "verifier",
    name: "Verifier",
    model: "H3.5",
    spanLabel: "run suite",
    tokens: "920 tok",
    color: "#059669",
    pillClass:
      "border-[#10b981]/25 bg-[#10b981]/[0.085] text-[#047857] dark:border-transparent dark:bg-[#10b981]/18 dark:text-[#a7f3d0]",
    moteColor: "#10b981",
  },
  {
    id: "auditor",
    name: "Auditor",
    model: "S3.7",
    spanLabel: "sec scan",
    tokens: "1.4k tok",
    color: "#d97706",
    pillClass:
      "border-[#f59e0b]/30 bg-[#f59e0b]/[0.095] text-[#b45309] dark:border-transparent dark:bg-[#f59e0b]/20 dark:text-[#fde68a]",
    moteColor: "#f59e0b",
  },
  {
    id: "publisher",
    name: "Publisher",
    model: "S3.7",
    spanLabel: "ship edge",
    tokens: "410 tok",
    color: "#e11d48",
    pillClass:
      "border-[#f43f5e]/25 bg-[#f43f5e]/[0.085] text-[#be123c] dark:border-transparent dark:bg-[#f43f5e]/18 dark:text-[#fecdd3]",
    moteColor: "#f43f5e",
  },
];
