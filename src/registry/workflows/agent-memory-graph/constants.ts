import type { ContextPill, MistMote } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export interface WorkflowStepSpec {
  id: string;
  title: string;
  runningTitle: string;
  duration: string;
  detailSql: string;
  outputBySort: Record<(typeof SORT_MODES)[number], string>;
}

/** 72 ultra-fine dense microscopic mist grains — slow, subtle, organic vapor dissolve */
export const CHIP_MOTES: MistMote[] = Array.from({ length: 72 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 17.5) * 94)));
  const topPct = row === 0 ? 18 : row === 1 ? 42 : row === 2 ? 66 : 86;
  const dx = (i % 2 === 0 ? 1 : -1) * (2 + ((i * 7) % 11));
  const dy = -(14 + ((i * 11) % 26));
  const size = i % 6 === 0 ? 1.15 : i % 2 === 0 ? 0.85 : 0.65;
  const delay = Number(((i % 12) * 0.024).toFixed(3));
  const duration = Number((1.05 + ((i * 5) % 8) * 0.065).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

export const SHIMMER_PIXELS = Array.from({ length: 24 }, (_, i) => {
  const col = i % 12;
  const row = Math.floor(i / 12);
  const leftPct = Math.min(
    96,
    Math.max(3, Number((4 + (col / 11) * 92 + ((i * 5) % 4) - 2).toFixed(1)))
  );
  const topPct = row === 0 ? 25 + ((i * 9) % 24) : 55 + ((i * 11) % 24);
  const size = i % 4 === 0 ? 2.0 : 1.5;
  const delay = Number(((leftPct / 100) * 0.75 + (i % 4) * 0.05).toFixed(3));
  const driftY = i % 2 === 0 ? -1.4 : 1.4;
  return { i, leftPct, topPct, size, delay, driftY };
});

export const DITHER_3X3 = [0.0, 0.34, 0.14, 0.48, 0.18, 0.62, 0.26, 0.54, 0.08];

export const AVAILABLE_CONTEXTS: ContextPill[] = [
  { id: "bench", label: "Edge Benchmarks", kind: "table" },
  { id: "kv", label: "kv-edge.ts", kind: "file" },
  { id: "pops", label: "EU POP Metrics", kind: "table" },
  { id: "auth", label: "middleware.ts", kind: "file" },
];

export const METRIC_MODES = ["page load time", "cold-start p99", "origin error rate"] as const;

export const SORT_MODES = ["descending", "ascending", "p99 delta"] as const;

export const EXECUTION_STEPS: WorkflowStepSpec[] = [
  {
    id: "parse",
    title: "Parse attached context",
    runningTitle: "Parsing attached context...",
    duration: "140ms",
    detailSql: "SELECT route, region, p99_ms FROM edge_benchmarks WHERE env = 'prod'",
    outputBySort: {
      descending: "Indexed attached sources + 12 active production route definitions.",
      ascending: "Indexed attached sources + 12 active production route definitions.",
      "p99 delta": "Indexed attached sources + baseline v2.3 latency fixtures.",
    },
  },
  {
    id: "query",
    title: "Sample regional POP latency",
    runningTitle: "Sampling 34 regional POPs...",
    duration: "480ms",
    detailSql: "edge.telemetry.window({ pops: 34, quantile: 0.99, cacheState: 'all' })",
    outputBySort: {
      descending: "Measured cold KV fallback across 34 POPs — isolated 2 spikes.",
      ascending: "Measured warm KV hit ratios across 34 POPs — 99.4% peak.",
      "p99 delta": "Computed v2.4 vs v2.3 p99 delta across 34 edge regions.",
    },
  },
  {
    id: "rank",
    title: "Rank & synthesize findings",
    runningTitle: "Synthesizing ranked routes...",
    duration: "320ms",
    detailSql: "rank.output({ limit: 12, highlightThresholdMs: 40 })",
    outputBySort: {
      descending:
        "eu-central-1 leads at 418ms (+382ms over budget) · 12 routes sorted.",
      ascending:
        "us-east-1 fastest at 24ms with 0ms lock overhead · 12 routes sorted.",
      "p99 delta":
        "Flagged eu-central-1 (+382ms) and ap-south-1 (+114ms) above 40ms SLA.",
    },
  },
];
