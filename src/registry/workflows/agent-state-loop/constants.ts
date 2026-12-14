import type { StateSpec, MistMote, RunFrame } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

/** 52 ultra-fine microscopic mist motes for evaporating caught assertion failures */
export const HEAL_MOTES: MistMote[] = Array.from({ length: 52 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 12.5) * 94)));
  const topPct = row === 0 ? 20 : row === 1 ? 44 : row === 2 ? 68 : 88;
  const dx = (i % 2 === 0 ? 1 : -1) * (3 + ((i * 7) % 14));
  const dy = -(14 + ((i * 11) % 24));
  const size = i % 5 === 0 ? 1.35 : i % 2 === 0 ? 1.05 : 0.8;
  const delay = Number(((i % 10) * 0.017).toFixed(3));
  const duration = Number((0.72 + ((i * 5) % 7) * 0.04).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

export const STATES: StateSpec[] = [
  {
    id: "index",
    title: "Context Index",
    activeTitle: "Indexing workspace...",
    subtitle: "14 files · AST graph",
    color: "#6366f1",
    model: "Haiku 3.5",
    duration: "420ms",
    tokens: "640 tok",
    files: ["src/middleware.ts", "lib/session.ts"],
    subSteps: [
      { label: "Loaded route graph & middleware chain", meta: "14 files" },
      { label: "Retrieved prior incident #418 invariants", meta: "0.96 match" },
      { label: "Locked strict TypeScript target scope", meta: "TS 5.8" },
    ],
  },
  {
    id: "plan",
    title: "Synthesize Plan",
    activeTitle: "Synthesizing edit plan...",
    subtitle: "3 targeted patches",
    color: "#7c3aed",
    model: "Sonnet 3.7",
    duration: "980ms",
    tokens: "1.1k tok",
    files: ["src/middleware.ts", "tests/auth.spec.ts"],
    subSteps: [
      { label: "Isolated loose inline script CSP directive", meta: "Ln 42" },
      { label: "Planned per-request cryptographic nonce", meta: "edge-safe" },
      { label: "Queued 48 regression specs for validation", meta: "3 suites" },
    ],
  },
  {
    id: "patch",
    title: "Apply Tool Edits",
    activeTitle: "Applying AST edits...",
    subtitle: "middleware.ts +2",
    color: "#0284c7",
    model: "Sonnet 3.7",
    duration: "1.4s",
    tokens: "1.9k tok",
    files: ["src/middleware.ts", "lib/nonce.ts", "tests/auth.spec.ts"],
    diff: { added: 34, removed: 11 },
    subSteps: [
      { label: "Generated Web Crypto nonce helper", meta: "+18 −0" },
      { label: "Patched Content-Security-Policy header", meta: "+16 −11" },
      { label: "Formatted & verified zero lint drift", meta: "0 err" },
    ],
    healSubSteps: [
      { label: "Evaporated flaky clock mock in auth.spec.ts", meta: "healed" },
      { label: "Injected deterministic fake timers (t=0)", meta: "+9 −4" },
      { label: "Re-synced snapshot checksum cleanly", meta: "retry 2×" },
    ],
  },
  {
    id: "verify",
    title: "Run Verification",
    activeTitle: "Running 48 assertions...",
    subtitle: "48 specs · strict",
    color: "#059669",
    model: "Haiku 3.5",
    duration: "1.3s",
    tokens: "820 tok",
    files: ["tests/auth.spec.ts", "tsconfig.json"],
    subSteps: [
      { label: "TypeScript strict check (tsc --noEmit)", meta: "0 errors" },
      { label: "CSP nonce propagation across 3 routes", meta: "passed" },
      { label: "Session clock-skew boundary assertion", meta: "48/48 ok" },
    ],
  },
  {
    id: "promote",
    title: "Edge Promote",
    activeTitle: "Promoting preview...",
    subtitle: "v2.4.2 · 34 POPs",
    color: "#10b981",
    model: "Orchestrator",
    duration: "510ms",
    tokens: "210 tok",
    files: ["edge/manifest.json"],
    diff: { added: 43, removed: 15 },
    subSteps: [
      { label: "Bundled zero-warning edge middleware", meta: "−1.2 kB" },
      { label: "Verified cold-start p99 latency budget", meta: "28ms" },
      { label: "Promoted immutable release v2.4.2-rc1", meta: "live" },
    ],
  },
];

export const SELF_HEAL_FRAMES: RunFrame[] = [
  { node: "index", delayMs: 520 },
  { node: "plan", delayMs: 1680 },
  { node: "patch", delayMs: 2880 },
  { node: "verify", delayMs: 4120, isError: true },
  { node: "patch", delayMs: 5620, isHealingReturn: true, isRetryPass: true },
  { node: "verify", delayMs: 6960, isRetryPass: true },
  { node: "promote", delayMs: 8160 },
];

export const DIRECT_FRAMES: RunFrame[] = [
  { node: "index", delayMs: 520 },
  { node: "plan", delayMs: 1620 },
  { node: "patch", delayMs: 2760 },
  { node: "verify", delayMs: 3920 },
  { node: "promote", delayMs: 5080 },
];
