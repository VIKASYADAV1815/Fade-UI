import { Code2, SlidersHorizontal, Terminal, Zap } from "lucide-react";
import type { ChatbotModelId, ChatModeId, TraceStep, ChatThread, SlashSkill } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

export const USER_AVATAR_URL =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const DITHER_3X3 = [0.0, 0.34, 0.14, 0.48, 0.18, 0.62, 0.26, 0.54, 0.08];

export const MODELS: {
  id: ChatbotModelId;
  name: string;
  short: string;
  tag: string;
}[] = [
  { id: "antigravity", name: "Antigravity", short: "Antigravity v2", tag: "Agentic" },
  { id: "claude", name: "Claude", short: "Claude 3.7", tag: "Reasoning" },
  { id: "gemini", name: "Gemini", short: "Gemini 2.5", tag: "Fast" },
  { id: "cursor", name: "Cursor", short: "Composer", tag: "Diffs" },
];

export const SPACES = [
  { id: "s1", label: "Edge Infra", shortcut: "⌘1", dot: "#2563eb" },
  { id: "s2", label: "Design Systems", shortcut: "⌘2", dot: "#e11d48" },
  { id: "s3", label: "Release Ops", shortcut: "⌘3", dot: "#10b981" },
];

export const SLASH_SKILLS: SlashSkill[] = [
  {
    id: "audit",
    cmd: "Audit latency",
    description: "Inspect regional POP p99 spikes & KV TTL writes",
    prompt: "Audit why p99 jumped in Frankfurt after v2.4",
    mention: { handle: "@EdgeKV", color: "#2563eb" },
  },
  {
    id: "tldr",
    cmd: "Write tldr",
    description: "Two-bullet release summary for sharing with the team",
    prompt: "Write a crisp two-bullet tldr for PR #842",
    mention: { handle: "@PR842", color: "#10b981" },
  },
  {
    id: "sql",
    cmd: "Zero-lock SQL",
    description: "Generate additive Postgres migration with 0ms table lock",
    prompt: "Draft a zero-lock migration adding session epoch",
    mention: { handle: "@Postgres", color: "#6366f1" },
  },
];

export const SPACE_STARTERS: Record<
  string,
  { title: string; sub: string; prompt: string; icon: typeof Zap }[]
> = {
  "Edge Infra": [
    {
      title: "Audit edge latency",
      sub: "Frankfurt POP p99 spike",
      prompt: "Audit why p99 jumped in Frankfurt after v2.4",
      icon: Zap,
    },
    {
      title: "Zero-lock migration",
      sub: "Additive Postgres DDL",
      prompt: "Draft a zero-lock migration adding session epoch",
      icon: Terminal,
    },
    {
      title: "CSP nonce middleware",
      sub: "Strict dynamic headers",
      prompt: "Replace unsafe-inline in middleware with a per-request Web Crypto nonce",
      icon: Code2,
    },
  ],
  "Design Systems": [
    {
      title: "Fade motion tokens",
      sub: "Blur-fade & vapor presets",
      prompt: "What blur-fade & spring physics values feel best for Fade UI?",
      icon: Code2,
    },
    {
      title: "Double-bezel tray",
      sub: "Soft dock surface ratios",
      prompt: "Draft a double-bezel CSS & Tailwind surface recipe for Light and Dark mode",
      icon: SlidersHorizontal,
    },
    {
      title: "Optical type scale",
      sub: "Inter medium tracking",
      prompt: "Recommend heading and body tracking values for optical clarity in Inter",
      icon: Zap,
    },
  ],
  "Release Ops": [
    {
      title: "PR #842 tldr",
      sub: "Two-bullet release brief",
      prompt: "Write a crisp two-bullet tldr for PR #842",
      icon: Terminal,
    },
    {
      title: "Canary rollout plan",
      sub: "5% -> 25% -> 100% gate",
      prompt: "Outline a staged canary rollout with automatic p99 rollback thresholds",
      icon: Zap,
    },
    {
      title: "Zero-lock migration",
      sub: "Safe deploy checklist",
      prompt: "Draft a zero-lock migration adding session epoch",
      icon: Code2,
    },
  ],
};

export const MENTIONS = [
  { handle: "@EdgeKV", color: "#2563eb" },
  { handle: "@AuthMiddleware", color: "#059669" },
  { handle: "@DesignTokens", color: "#d97706" },
];

export const MODE_META: Record<
  ChatModeId,
  { label: string; placeholder: string; hint: string }
> = {
  search: {
    label: "Deep Search",
    placeholder: "Search live docs, traces & 34 edge POPs...",
    hint: "Web + 34 POPs",
  },
  think: {
    label: "Think",
    placeholder: "Reason step-by-step with",
    hint: "Chain trace",
  },
  canvas: {
    label: "Canvas",
    placeholder: "Instruct live code changes in Canvas...",
    hint: "Split editor",
  },
};

export const INITIAL_DEMO_STEPS: TraceStep[] = [
  {
    label: "Inspected 34 regional POP telemetry traces",
    runningLabel: "Inspecting 34 regional POP traces...",
    meta: "140ms",
  },
  {
    label: "Isolated ttl: 0 overwrite in edge/kv-edge.ts",
    runningLabel: "Scanning edge/kv-edge.ts write path...",
    meta: "210ms",
  },
  {
    label: "Verified 300s fallback restores 24ms p99",
    runningLabel: "Verifying 300s fallback budget...",
    meta: "180ms",
  },
];

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: "t-edge",
    title: "EdgeKV p99 spike audit",
    messages: [
      {
        id: "m-u1",
        role: "user",
        text: "Why did {mention} p99 jump to 418ms in Frankfurt right after v2.4 shipped?",
        mention: { handle: "@EdgeKV", color: "#2563eb" },
      },
      {
        id: "m-a1",
        role: "assistant",
        model: "antigravity",
        modeUsed: "think",
        thoughtTime: "1.1s",
        steps: INITIAL_DEMO_STEPS,
        text: "In v2.4, env.CACHE_WINDOW was omitted in fra1 and ams1 worker secrets, coercing Number(undefined) to NaN → 0 and evicting hot session keys on every write. Clamping a 300s fallback restores p99 to 24ms with zero schema change.",
        highlights: [
          { label: "Frankfurt p99", value: "418ms → 24ms", accent: "emerald" },
          { label: "Cache hit ratio", value: "99.4%", accent: "emerald" },
          { label: "Affected POPs", value: "fra1, ams1", accent: "amber" },
        ],
        codeBlock: {
          file: "edge/kv-edge.ts",
          lang: "TypeScript",
          lines: [
            "const raw = Number(env.CACHE_WINDOW);",
            "const ttl = Number.isFinite(raw) && raw >= 60 ? raw : 300;",
            "await kv.put(key, payload, {",
            "  expirationTtl: ttl,",
            "  metadata: { region: env.POP_ID ?? 'fra1' },",
            "});",
          ],
          diffBefore: [
            "const ttl = Number(env.CACHE_WINDOW);",
            "await kv.put(key, payload, { expirationTtl: ttl });",
          ],
        },
        stream: true,
      },
    ],
  },
  {
    id: "t-csp",
    title: "CSP nonce middleware",
    messages: [
      {
        id: "m-u2",
        role: "user",
        text: "Replace unsafe-inline in {mention} with a per-request Web Crypto nonce.",
        mention: { handle: "@AuthMiddleware", color: "#059669" },
      },
      {
        id: "m-a2",
        role: "assistant",
        model: "claude",
        modeUsed: "canvas",
        thoughtTime: "0.9s",
        steps: [
          {
            label: "Audited middleware.ts response header chain",
            runningLabel: "Auditing middleware.ts...",
            meta: "120ms",
          },
          {
            label: "Validated Web Crypto nonce on Edge Runtime",
            runningLabel: "Validating Web Crypto...",
            meta: "190ms",
          },
        ],
        text: "Generate a 16-byte Web Crypto nonce per request, forward it via x-nonce into Server Components, and enforce strict-dynamic on Content-Security-Policy so inline script injection is blocked at the edge.",
        highlights: [
          { label: "Inline XSS", value: "Blocked", accent: "emerald" },
          { label: "Edge overhead", value: "+0.3ms" },
          { label: "Header size", value: "+48 B" },
        ],
        codeBlock: {
          file: "src/middleware.ts",
          lang: "TypeScript",
          lines: [
            "const nonce = btoa(crypto.randomUUID());",
            "res.headers.set('x-nonce', nonce);",
            "res.headers.set(",
            "  'Content-Security-Policy',",
            "  `script-src 'nonce-${nonce}' 'strict-dynamic'`",
            ");",
          ],
          diffBefore: [
            "res.headers.set('Content-Security-Policy', \"script-src 'unsafe-inline'\");",
          ],
        },
      },
    ],
  },
  {
    id: "t-tldr",
    title: "PR #842 release summary",
    messages: [
      {
        id: "m-u3",
        role: "user",
        text: "Write a crisp engineering summary for {mention} before we cut v2.4.2.",
        mention: { handle: "@PR842", color: "#10b981" },
      },
      {
        id: "m-a3",
        role: "assistant",
        model: "gemini",
        modeUsed: "search",
        sources: ["github.com/pr/842", "edge-status.fra1"],
        thoughtTime: "0.7s",
        steps: [
          {
            label: "Summarized 4 changed files (+135 −29)",
            runningLabel: "Summarizing diff...",
            meta: "110ms",
          },
        ],
        highlights: [
          { label: "Unit suite", value: "48 / 48", accent: "emerald" },
          { label: "Cold start", value: "24ms", accent: "emerald" },
          { label: "Diff scope", value: "+135 −29" },
        ],
        text: "• Fixed SSR hydration skew in HeaderNav.tsx and migrated edge middleware to per-request CSP nonces. • Verified 48/48 unit checks green and sub-28ms cold-start p99 across EU & US POPs prior to v2.4.2 promotion.",
      },
    ],
  },
];
