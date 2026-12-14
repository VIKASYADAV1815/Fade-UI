import type { ContextSource, MistMote, BulletSpec } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SOURCE_MOTES: MistMote[] = Array.from({ length: 44 }, (_, i) => {
  const row = i % 3;
  const col = Math.floor(i / 3);
  const leftPct = Math.round(5 + (col / 14) * 90);
  const topPct = row === 0 ? 22 : row === 1 ? 50 : 78;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 12));
  const dy = -(12 + ((i * 9) % 22));
  const size = i % 5 === 0 ? 1.3 : i % 2 === 0 ? 1.0 : 0.75;
  const delay = Number(((i % 8) * 0.016).toFixed(3));
  const duration = Number((0.68 + ((i * 5) % 6) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

export const CANVAS_W = 696;

export const CANVAS_H = 286;

export const SOURCES: ContextSource[] = [
  {
    id: "github",
    citeNum: 1,
    label: "GitHub AST",
    sub: "src/ · 412 symbols",
    tokens: 3400,
    score: 0.96,
    color: "#6366f1",
    y: 38,
  },
  {
    id: "notion",
    citeNum: 2,
    label: "Notion RFCs",
    sub: "RFC-18 · 14 chunks",
    tokens: 2800,
    score: 0.92,
    color: "#0284c7",
    y: 108,
  },
  {
    id: "linear",
    citeNum: 3,
    label: "Linear Traces",
    sub: "ENG-418 · 3 issues",
    tokens: 2100,
    score: 0.89,
    color: "#5e6ad2",
    y: 178,
  },
  {
    id: "slack",
    citeNum: 4,
    label: "Slack Threads",
    sub: "#edge-ops · 9 msgs",
    tokens: 1900,
    score: 0.81,
    color: "#e01e5a",
    y: 248,
  },
];

export const SYNTHESIS_BULLETS: BulletSpec[] = [
  {
    id: "b1",
    lead: "Per-request CSP nonce",
    body: "Inject Web Crypto nonce inside middleware while enforcing RFC-18 strict script-src.",
    cites: [
      { id: "github", num: 1 },
      { id: "notion", num: 2 },
    ],
  },
  {
    id: "b2",
    lead: "Edge p99 under 28ms",
    body: "Keep PR #842 shard prefix intact so warm KV reads skip origin fallback.",
    cites: [
      { id: "linear", num: 3 },
      { id: "slack", num: 4 },
    ],
  },
];
