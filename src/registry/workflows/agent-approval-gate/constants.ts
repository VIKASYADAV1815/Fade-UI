import type { WorkflowStageId, StageSpec, MistMote } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

/** 48 ultra-fine microscopic mist motes for dissolving the unchosen branch on decision */
export const BRANCH_MOTES: MistMote[] = Array.from({ length: 48 }, (_, i) => {
  const row = i % 3;
  const col = Math.floor(i / 3);
  const leftPct = Math.min(96, Math.max(4, Math.round(4 + (col / 15.5) * 92)));
  const topPct = row === 0 ? 22 : row === 1 ? 50 : 78;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 13));
  const dy = -(10 + ((i * 9) % 20));
  const size = i % 5 === 0 ? 1.3 : i % 2 === 0 ? 1.0 : 0.75;
  const delay = Number(((i % 8) * 0.016).toFixed(3));
  const duration = Number((0.64 + ((i * 5) % 6) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

/* Compact 3x3 ordered-dither pulse sequence for active stage indicator */
export const DITHER_3X3 = [0.0, 0.34, 0.14, 0.48, 0.18, 0.62, 0.26, 0.54, 0.08];

export const CANVAS_W = 696;

export const CANVAS_H = 248;

export const NODE_H = 108;

export const STAGES: Record<WorkflowStageId, StageSpec> = {
  draft: {
    id: "draft",
    step: "01",
    title: "Agent Draft",
    activeVerb: "Synthesizing...",
    subtitle: "Sonnet 3.7 · 3 files",
    metaLeft: "sessions.sql",
    metaRight: "+18 −2",
    metaRightTone: "diff",
    latency: "420ms",
    commitSha: "9f3a2c",
    command: "ALTER TABLE sessions ADD COLUMN epoch INT NOT NULL DEFAULT 0;",
    note: "Generated additive zero-lock session epoch migration with backwards-compatible fallback.",
    x: 0,
    y: 70,
    w: 148,
  },
  audit: {
    id: "audit",
    step: "02",
    title: "Policy Audit",
    activeVerb: "Checking 18 rules...",
    subtitle: "18/18 rules passed",
    metaLeft: "0ms lock",
    metaRight: "26ms p99",
    metaRightTone: "emerald",
    latency: "310ms",
    commitSha: "9f3a2c",
    command: "policy.verify('prod-us-east', { ddlLock: 0, p99BudgetMs: 40 })",
    note: "Verified zero exclusive table locks across 2.4M rows and p99 edge latency at 26ms.",
    x: 180,
    y: 70,
    w: 148,
  },
  gate: {
    id: "gate",
    step: "03",
    title: "Human Gate",
    activeVerb: "Awaiting sign-off",
    subtitle: "Approval checkpoint",
    metaLeft: "@release-eng",
    metaRight: "2/2 ok",
    metaRightTone: "neutral",
    latency: "Paused",
    commitSha: "9f3a2c",
    command: "gate.pause('v2.4.3-rc1', { approvers: ['release-eng'] })",
    note: "Autonomous execution paused cleanly — choose Edge Release or Safe Rollback to resume.",
    x: 360,
    y: 70,
    w: 144,
  },
  release: {
    id: "release",
    step: "04",
    title: "Edge Release",
    activeVerb: "Promoting...",
    subtitle: "Canary · 34 POPs",
    metaLeft: "v2.4.3",
    metaRight: "0ms lock",
    metaRightTone: "emerald",
    latency: "180ms",
    commitSha: "e41b09",
    command: "edge.promote('v2.4.3', { regions: 'all', strategy: 'canary' })",
    note: "Human sign-off recorded — migration committed with 0ms lock and promoted across 34 POPs.",
    x: 548,
    y: 6,
    w: 148,
  },
  rollback: {
    id: "rollback",
    step: "04",
    title: "Safe Rollback",
    activeVerb: "Reverting...",
    subtitle: "Snapshot preserved",
    metaLeft: "snap #842",
    metaRight: "0 rows",
    metaRightTone: "rose",
    latency: "95ms",
    commitSha: "a10c7d",
    command: "tx.abort('v2.4.3-rc1', { restoreSnapshot: true })",
    note: "Cutover rejected by reviewer — staging diff archived and production schema untouched.",
    x: 548,
    y: 134,
    w: 148,
  },
};

export const WIRES = {
  draftToAudit: "M 148 124 L 180 124",
  auditToGate: "M 328 124 L 360 124",
  gateToRelease: "M 504 124 L 516 124 Q 526 124 526 114 L 526 70 Q 526 60 536 60 L 548 60",
  gateToRollback: "M 504 124 L 516 124 Q 526 124 526 134 L 526 178 Q 526 188 536 188 L 548 188",
} as const;

export const AUDIT_CHECKS = [
  { id: "ddl", label: "DDL additive" },
  { id: "p99", label: "p99 26ms" },
  { id: "rbac", label: "RBAC signed" },
] as const;

/* 32 deterministic organic micro-pixel particle motes for living dither shimmer */
export const SHIMMER_PIXELS = Array.from({ length: 32 }, (_, i) => {
  const col = i % 16;
  const row = Math.floor(i / 16);
  const leftPct = Math.min(97, Math.max(2, Number((3 + (col / 15) * 94 + ((i * 7) % 5) - 2).toFixed(1))));
  const topPct = row === 0 ? 22 + ((i * 11) % 28) : 54 + ((i * 13) % 28);
  const size = i % 5 === 0 ? 2.2 : i % 2 === 0 ? 1.7 : 1.3;
  const delay = Number(((leftPct / 100) * 0.85 + (i % 4) * 0.06).toFixed(3));
  const driftY = i % 2 === 0 ? -1.8 : 1.8;
  return { i, leftPct, topPct, size, delay, driftY };
});
