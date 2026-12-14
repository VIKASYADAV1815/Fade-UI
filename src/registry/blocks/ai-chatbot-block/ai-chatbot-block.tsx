"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  FileCode2,
  Flame,
  GitCompare,
  Globe,
  Lightbulb,
  Paperclip,
  Plus,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  X,
  Zap,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;
const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

const USER_AVATAR_URL =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export type ChatbotModelId = "antigravity" | "claude" | "gemini" | "cursor";
export type ChatModeId = "search" | "think" | "canvas";

export interface AiChatbotBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface TraceStep {
  label: string;
  runningLabel: string;
  meta: string;
}

interface CodeArtifact {
  file: string;
  lang: string;
  lines: string[];
  diffBefore?: string[];
}

interface AttachedFile {
  id: string;
  name: string;
  size: string;
}

interface ChatHighlight {
  label: string;
  value: string;
  accent?: "emerald" | "amber";
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mention?: { handle: string; color: string };
  attachments?: AttachedFile[];
  highlights?: ChatHighlight[];
  model?: ChatbotModelId;
  modeUsed?: ChatModeId;
  sources?: string[];
  thoughtTime?: string;
  steps?: TraceStep[];
  codeBlock?: CodeArtifact;
  stream?: boolean;
}

interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
}

interface SlashSkill {
  id: string;
  cmd: string;
  description: string;
  prompt: string;
  mention: { handle: string; color: string };
}

const DITHER_3X3 = [0.0, 0.34, 0.14, 0.48, 0.18, 0.62, 0.26, 0.54, 0.08];

const MODELS: {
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

const SPACES = [
  { id: "s1", label: "Edge Infra", shortcut: "⌘1", dot: "#2563eb" },
  { id: "s2", label: "Design Systems", shortcut: "⌘2", dot: "#e11d48" },
  { id: "s3", label: "Release Ops", shortcut: "⌘3", dot: "#10b981" },
];

const SLASH_SKILLS: SlashSkill[] = [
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

const SPACE_STARTERS: Record<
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

const MENTIONS = [
  { handle: "@EdgeKV", color: "#2563eb" },
  { handle: "@AuthMiddleware", color: "#059669" },
  { handle: "@DesignTokens", color: "#d97706" },
];

const MODE_META: Record<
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

const INITIAL_DEMO_STEPS: TraceStep[] = [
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

const INITIAL_THREADS: ChatThread[] = [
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

/* Lightweight editorial syntax coloring (no monospace font — crisp Inter + tabular-nums) */
function HighlightedCodeLine({ line }: { line: string }) {
  const tokens = line.split(/(\b(?:const|await|export|return|ALTER|TABLE|ADD|COLUMN|IF|NOT|EXISTS|DEFAULT|INT|NULL|Number|Math)\b|'[^']*'|`[^`]*`|"[^"]*"|\b\d+\b)/g);
  return (
    <>
      {tokens.map((tok, i) => {
        if (
          /^(const|await|export|return|ALTER|TABLE|ADD|COLUMN|IF|NOT|EXISTS|DEFAULT|INT|NULL)$/.test(
            tok
          )
        ) {
          return (
            <span key={i} className="font-medium text-[#2563eb] dark:text-[#60a5fa]">
              {tok}
            </span>
          );
        }
        if (/^(['"`]).*\1$/.test(tok)) {
          return (
            <span key={i} className="text-emerald-700 dark:text-emerald-400">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} className="text-amber-700 dark:text-amber-400">
              {tok}
            </span>
          );
        }
        if (/^(Number|Math)$/.test(tok)) {
          return (
            <span key={i} className="text-indigo-700 dark:text-indigo-300">
              {tok}
            </span>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </>
  );
}

/* Official Brand SVGs */
function BrandModelGlyph({
  id,
  className = "size-3.5",
}: {
  id: ChatbotModelId;
  className?: string;
}) {
  const uid = useId();
  if (id === "claude") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
          fill="#D97757"
        />
      </svg>
    );
  }
  if (id === "cursor") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        fillRule="evenodd"
        className={cn(className, "text-foreground")}
        aria-hidden="true"
      >
        <path d="M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z" />
      </svg>
    );
  }
  if (id === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-gem`} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3186FF" />
            <stop offset="50%" stopColor="#08B962" />
            <stop offset="100%" stopColor="#FBBC04" />
          </linearGradient>
        </defs>
        <path
          d="M12 2C12.7 7.6 16.4 11.3 22 12C16.4 12.7 12.7 16.4 12 22C11.3 16.4 7.6 12.7 2 12C7.6 11.3 11.3 7.6 12 2Z"
          fill={`url(#${uid}-gem)`}
        />
      </svg>
    );
  }
  const maskId = `${uid}-ag`;
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <path
          d="M19.8 20.6C21.1 21.6 23.0 20.9 21.2 18.3C17.2 12.4 16.3 2.5 12.0 2.5C7.7 2.5 6.8 12.4 2.8 18.3C1.0 20.9 2.9 21.6 4.2 20.6C8.0 18.1 7.8 13.7 12.0 13.7C16.2 13.7 16.0 18.1 19.8 20.6Z"
          fill="#ffffff"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <rect x="0" y="0" width="24" height="24" fill="#3186FF" />
        <circle cx="4" cy="10" r="8" fill="#00B95C" opacity="0.85" />
        <circle cx="9" cy="3" r="6.5" fill="#FBBC04" opacity="0.9" />
        <circle cx="19" cy="6" r="7" fill="#FC413D" opacity="0.88" />
      </g>
    </svg>
  );
}

function PixelDitherPulse({ color }: { color?: string }) {
  return (
    <span aria-hidden="true" className="grid size-[10px] shrink-0 grid-cols-3 gap-[1px]">
      {DITHER_3X3.map((d, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.16, 0.92, 0.16] }}
          transition={{ duration: 1.0, delay: d, repeat: Infinity, ease: "easeInOut" }}
          style={color ? { backgroundColor: color } : undefined}
          className={cn("rounded-[0.5px]", !color && "bg-foreground")}
        />
      ))}
    </span>
  );
}

function ShimmerText({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
      transition={{ duration: 1.55, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 35%, color-mix(in srgb, currentColor 25%, transparent) 50%, currentColor 65%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className={cn("font-medium text-foreground", className)}
    >
      {text}
    </motion.span>
  );
}

function MorphText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
          transition={{ duration: 0.16, ease: SILK_EASE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function StreamWords({
  text,
  animate = true,
}: {
  text: string;
  animate?: boolean;
}) {
  const words = text.split(" ");
  if (!animate) return <>{text}</>;

  return (
    <>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <motion.span
            initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.22, delay: idx * 0.028, ease: SILK_EASE }}
            className="inline-block"
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </>
  );
}

function UserBubbleText({
  text,
  mention,
}: {
  text: string;
  mention?: { handle: string; color: string };
}) {
  if (!mention || !text.includes("{mention}")) {
    return <span>{text}</span>;
  }
  const [before, after] = text.split("{mention}");
  return (
    <span>
      {before}
      <span className="inline-flex items-center gap-1 font-medium text-foreground">
        <span className="underline decoration-foreground/30 underline-offset-[2.5px]">
          {mention.handle}
        </span>
        <span
          style={{ backgroundColor: mention.color }}
          className="inline-block size-2 rounded-full align-middle opacity-90"
        />
      </span>
      {after}
    </span>
  );
}

function buildReplyForPrompt(
  prompt: string,
  model: ChatbotModelId,
  mode: ChatModeId,
  space: string = "Edge Infra",
  attachments: AttachedFile[] = [],
  variantIndex: number = 0
): Omit<ChatMessage, "id"> {
  const q = prompt.replace("{mention}", "").trim().toLowerCase();
  const attachmentNote =
    attachments.length > 0
      ? ` Indexed ${attachments.map((f) => f.name).join(", ")}.`
      : "";

  if (/^(hey|hi|hello|yo|sup|hola|namaste|kaise ho|bhai)\b/.test(q) && q.length < 28) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      thoughtTime: "0.4s",
      steps: [
        { label: `Loaded ${space} space context`, runningLabel: `Loading ${space}...`, meta: "85ms" },
      ],
      text: `Hey! Connected to ${space} — ask me to audit edge latency, draft a zero-lock migration, or press / to invoke a workspace skill.`,
      stream: true,
    };
  }

  if (q.includes("sql") || q.includes("migration") || q.includes("postgres")) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      sources: mode === "search" ? ["postgresql.org/docs/16", "migrations/0042"] : undefined,
      thoughtTime: "1.0s",
      steps: [
        { label: "Checked Postgres 15+ metadata DDL rules", runningLabel: "Checking DDL rules...", meta: "150ms" },
        { label: "Verified 0ms AccessExclusive rewrite lock", runningLabel: "Verifying lock risk...", meta: "210ms" },
        { label: "Formatted additive migration script", runningLabel: "Formatting SQL...", meta: "120ms" },
      ],
      text:
        variantIndex % 2 === 1
          ? `Postgres 15+ stores constant defaults in pg_attribute without touching existing heap pages, keeping p99 writes completely unblocked during deploy.${attachmentNote}`
          : `Adding a constant-default column in Postgres 15+ updates catalog metadata instantly with zero table rewrite and 0ms write blocking.${attachmentNote}`,
      highlights: [
        { label: "Table lock", value: "0ms", accent: "emerald" },
        { label: "Rewrite cost", value: "Metadata only" },
        { label: "Safety", value: "Idempotent", accent: "emerald" },
      ],
      codeBlock: {
        file: "migrations/0042_epoch.sql",
        lang: "SQL",
        lines: [
          "ALTER TABLE sessions",
          "  ADD COLUMN IF NOT EXISTS epoch INT",
          "  NOT NULL DEFAULT 0;",
        ],
        diffBefore: ["ALTER TABLE sessions ADD COLUMN epoch INT;"],
      },
      stream: true,
    };
  }

  if (q.includes("tldr") || q.includes("842") || q.includes("summary")) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      thoughtTime: "0.8s",
      steps: [
        { label: "Parsed 4 modified files (+135 −29)", runningLabel: "Parsing PR diff...", meta: "130ms" },
        { label: "Distilled release notes into 2 bullets", runningLabel: "Drafting summary...", meta: "170ms" },
      ],
      highlights: [
        { label: "Checks", value: "48 / 48", accent: "emerald" },
        { label: "Cold start", value: "24ms", accent: "emerald" },
        { label: "Scope", value: "+135 −29" },
      ],
      text:
        variantIndex % 2 === 1
          ? `• Resolved HeaderNav.tsx hydration skew and switched edge middleware to per-request CSP nonces. • Verified 48/48 tests green with 24ms cold-start p99 prior to v2.4.2 promotion.${attachmentNote}`
          : `• Eliminated SSR hydration drift in HeaderNav.tsx and enforced per-request CSP nonces. • Passed 48/48 unit checks with sub-28ms edge cold-start p99.${attachmentNote}`,
      stream: true,
    };
  }

  if (q.includes("csp") || q.includes("nonce") || q.includes("middleware")) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      thoughtTime: "0.9s",
      steps: [
        { label: "Audited middleware.ts header response chain", runningLabel: "Auditing middleware.ts...", meta: "120ms" },
        { label: "Verified Web Crypto edge compatibility", runningLabel: "Checking Web Crypto...", meta: "175ms" },
      ],
      text: `Mint a 16-byte Web Crypto nonce per request, propagate it via x-nonce to Server Components, and enforce strict-dynamic on Content-Security-Policy.${attachmentNote}`,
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
      stream: true,
    };
  }

  if (q.includes("canary") || q.includes("rollout") || q.includes("rollback")) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      thoughtTime: "0.9s",
      steps: [
        { label: "Checked Release Ops canary SLO budgets", runningLabel: "Checking SLO budgets...", meta: "145ms" },
        { label: "Configured automatic p99 abort trigger", runningLabel: "Building rollout gates...", meta: "165ms" },
      ],
      text: `Promote traffic across 5% → 25% → 100% windows over 18 minutes, holding an automatic rollback wire whenever Frankfurt p99 exceeds 45ms for 60s.${attachmentNote}`,
      codeBlock: {
        file: "ops/canary-gate.ts",
        lang: "TypeScript",
        lines: [
          "export const CANARY_POLICY = {",
          "  stages: [5, 25, 100],",
          "  maxP99Ms: 45,",
          "  abortWindowSec: 60,",
          "};",
        ],
        diffBefore: ["export const CANARY_POLICY = { stages: [100] };"],
      },
      stream: true,
    };
  }

  if (
    q.includes("ui") ||
    q.includes("react") ||
    q.includes("spring") ||
    q.includes("css") ||
    q.includes("bezel") ||
    q.includes("tracking") ||
    q.includes("token")
  ) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      sources: mode === "search" ? ["motion.dev/spring", "fadeui.com/tokens"] : undefined,
      thoughtTime: "0.9s",
      steps: [
        { label: "Checked Fade UI surface & motion tokens", runningLabel: "Checking motion tokens...", meta: "140ms" },
        { label: "Tuned blur-fade & spring damping ratio", runningLabel: "Tuning motion physics...", meta: "180ms" },
      ],
      text:
        variantIndex % 2 === 1
          ? `Use a 3px recessed outer tray around a crisp inner white card (dark #141416), pairing blur(2px) fades with stiffness 420 / damping 32 for effortless glide.${attachmentNote}`
          : `Pair blur(2px) opacity fades with stiffness 420, damping 32, and a 2px vertical settle for crisp hardware-grade response.${attachmentNote}`,
      codeBlock: {
        file: "src/lib/tokens.ts",
        lang: "TypeScript",
        lines: [
          "export const FADE_SPRING = {",
          "  type: 'spring',",
          "  stiffness: 420,",
          "  damping: 32,",
          "  mass: 0.9,",
          "};",
        ],
        diffBefore: ["export const FADE_SPRING = { duration: 0.25 };"],
      },
      stream: true,
    };
  }

  if (q.includes("p99") || q.includes("frankfurt") || q.includes("latency") || q.includes("kv")) {
    return {
      role: "assistant",
      model,
      modeUsed: mode,
      sources: mode === "search" ? ["edge.status/fra1", "edge/kv-edge.ts"] : undefined,
      thoughtTime: "1.1s",
      steps: INITIAL_DEMO_STEPS,
      text:
        variantIndex % 2 === 1
          ? `Unset env.CACHE_WINDOW coerced expirationTtl to 0 across Frankfurt edge workers, forcing cache misses on every request. Clamping a 300s fallback restores 24ms p99.${attachmentNote}`
          : `kv.put() received ttl: 0 whenever env.CACHE_WINDOW was unset in Frankfurt POPs, evicting hot keys on every write. Enforcing a 300s fallback restores p99 to 24ms.${attachmentNote}`,
      codeBlock: {
        file: "edge/kv-edge.ts",
        lang: "TypeScript",
        lines: [
          "const ttl = Number(env.CACHE_WINDOW) || 300;",
          "await kv.put(key, payload, {",
          "  expirationTtl: Math.max(ttl, 60),",
          "});",
        ],
        diffBefore: [
          "const ttl = Number(env.CACHE_WINDOW);",
          "await kv.put(key, payload, { expirationTtl: ttl });",
        ],
      },
      stream: true,
    };
  }

  if (mode === "search") {
    return {
      role: "assistant",
      model,
      modeUsed: "search",
      sources: ["edge.status/fra1", "docs.fadeui.com/kv", "github.com/issues/418"],
      thoughtTime: "1.1s",
      steps: [
        { label: `Searched 3 ${space} documentation & trace indexes`, runningLabel: "Searching web & POP traces...", meta: "240ms" },
        { label: "Ranked relevant citations & synthesized answer", runningLabel: "Synthesizing citations...", meta: "190ms" },
      ],
      text: `Deep Search scanned 3 ${space} sources for "${prompt.replace("{mention}", "").trim()}" — telemetry looks nominal with 24ms p99 across all 34 edge POPs.${attachmentNote}`,
      stream: true,
    };
  }

  return {
    role: "assistant",
    model,
    modeUsed: mode,
    thoughtTime: mode === "think" ? "1.1s" : "0.8s",
    steps: [
      { label: `Indexed ${space} context (${MODE_META[mode].label})`, runningLabel: `Running ${MODE_META[mode].label}...`, meta: "150ms" },
      { label: "Synthesized grounded response", runningLabel: "Synthesizing response...", meta: "180ms" },
    ],
    text: `Analyzed "${prompt.replace("{mention}", "").trim()}" inside ${space} using ${MODE_META[mode].label} — active workspace state is synced and verified.${attachmentNote} Want a code patch or benchmark breakdown?`,
    codeBlock:
      mode === "canvas"
        ? {
            file: "edge/config.ts",
            lang: "TypeScript",
            lines: [
              "export const edgeConfig = {",
              "  region: 'fra1',",
              "  fallbackTtlSec: 300,",
              "  strictNonce: true,",
              "};",
            ],
            diffBefore: ["export const edgeConfig = { region: 'fra1', fallbackTtlSec: 0 };"],
          }
        : undefined,
    stream: true,
  };
}

/**
 * Fade UI AI Workspace Block:
 * - Signature CLI-style double-bordered Soft Dock composer with integrated bottom gliding mode rail
 * - Tight architectural right-sheet corners (rounded-[10px], 6px margin, subtle ring-1 hairline)
 * - Category-style double-boxed Token Burn & Profile unit in the left sidebar rail
 * - Studio-grade Canvas split pane (276px wide, line numbers, live Code / Diff toggle, Reset & Copy)
 * - In-place regeneration, real file attachments with Fade pixel dispersion, and Space-aware context
 */
export default function AiChatbotBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AiChatbotBlockProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const threadNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const attachNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const regenCountRef = useRef<number>(0);
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0].id);
  const [modelId, setModelId] = useState<ChatbotModelId>("antigravity");
  const [mode, setMode] = useState<ChatModeId>("think");
  const [openOverlay, setOpenOverlay] = useState<"model" | "skills" | null>(null);
  const [hoveredSkillIdx, setHoveredSkillIdx] = useState<number>(1);
  const [activeSpace, setActiveSpace] = useState<string>("Edge Infra");
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [pendingSteps, setPendingSteps] = useState<TraceStep[] | null>(null);
  const [pendingStepIdx, setPendingStepIdx] = useState<number>(0);
  const [initialBootStage, setInitialBootStage] = useState<
    "step0" | "step1" | "step2" | "settled"
  >(interactive ? "step0" : "settled");
  const [expandedThought, setExpandedThought] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down">>({});
  const [mobileNav, setMobileNav] = useState(false);
  const [tokensUsed, setTokensUsed] = useState<number>(1420);
  const [burnRate, setBurnRate] = useState<number>(0);
  const [canvasTab, setCanvasTab] = useState<"code" | "diff">("code");
  const [canvasDraft, setCanvasDraft] = useState<string | null>(null);
  const [pausedNotice, setPausedNotice] = useState<boolean>(false);

  useEffect(() => {
    if (!openOverlay) return;
    const onPointerDown = (e: MouseEvent) => {
      if (composerRef.current && !composerRef.current.contains(e.target as Node)) {
        setOpenOverlay(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOverlay(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openOverlay]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const isGenerating =
    Boolean(pendingSteps) ||
    (activeThreadId === "t-edge" && initialBootStage !== "settled");

  useEffect(() => {
    if (!interactive || !isGenerating) {
      setBurnRate(0);
      return;
    }
    setBurnRate(52);
    const iv = window.setInterval(() => {
      setTokensUsed((t) => t + Math.floor(14 + Math.random() * 18));
      setBurnRate(46 + Math.floor(Math.random() * 18));
    }, 180);
    return () => window.clearInterval(iv);
  }, [interactive, isGenerating]);

  useEffect(() => {
    if (!interactive) return;
    clearTimers();
    setInitialBootStage("step0");

    const t1 = window.setTimeout(() => setInitialBootStage("step1"), 760);
    const t2 = window.setTimeout(() => setInitialBootStage("step2"), 1500);
    const t3 = window.setTimeout(() => {
      setInitialBootStage("settled");
      if (soundEnabled) playSound("copy");
    }, 2240);

    timersRef.current.push(t1, t2, t3);
    return clearTimers;
  }, [interactive, clearTimers, soundEnabled]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const activeModel = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  const activeSpaceSpec = SPACES.find((s) => s.label === activeSpace) ?? SPACES[0];
  const isInitialDemoRunning =
    activeThreadId === "t-edge" && initialBootStage !== "settled";

  const latestArtifact: CodeArtifact = [...activeThread.messages]
    .reverse()
    .find((m) => m.codeBlock)?.codeBlock ?? {
    file: "edge/kv-edge.ts",
    lang: "TypeScript",
    lines: [
      "const ttl = Number(env.CACHE_WINDOW) || 300;",
      "await kv.put(key, payload, {",
      "  expirationTtl: Math.max(ttl, 60),",
      "});",
    ],
    diffBefore: [
      "const ttl = Number(env.CACHE_WINDOW);",
      "await kv.put(key, payload, { expirationTtl: ttl });",
    ],
  };

  const artifactText = canvasDraft ?? latestArtifact.lines.join("\n");
  const artifactLines = artifactText.split("\n");

  const scrollToBottom = () => {
    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 45);
  };

  const runLiveReply = (
    promptText: string,
    mention?: { handle: string; color: string }
  ) => {
    if (!interactive || pendingSteps) return;
    clearTimers();
    setInitialBootStage("settled");
    setOpenOverlay(null);
    if (soundEnabled) playSound("tick");

    const activeFiles = [...attachments];
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: mention ? `${promptText} {mention}` : promptText,
      mention,
      attachments: activeFiles.length > 0 ? activeFiles : undefined,
    };

    const replySpec = buildReplyForPrompt(
      promptText,
      modelId,
      mode,
      activeSpace,
      activeFiles,
      0
    );
    const steps = replySpec.steps ?? INITIAL_DEMO_STEPS;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId
          ? {
              ...t,
              title: t.messages.length === 0 ? promptText.slice(0, 24) : t.title,
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );
    setDraft("");
    setAttachments([]);
    setPendingSteps(steps);
    setPendingStepIdx(0);
    scrollToBottom();

    steps.forEach((_, idx) => {
      if (idx === 0) return;
      const t = window.setTimeout(() => {
        setPendingStepIdx(idx);
        if (soundEnabled) playSound("tick");
        scrollToBottom();
      }, idx * 640);
      timersRef.current.push(t);
    });

    const tDone = window.setTimeout(() => {
      const msg: ChatMessage = {
        id: `a-${Date.now()}`,
        ...replySpec,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, messages: [...t.messages, msg] }
            : t
        )
      );
      if (replySpec.codeBlock) setCanvasDraft(null);
      setPendingSteps(null);
      if (soundEnabled) playSound("copy");
      scrollToBottom();
    }, steps.length * 640 + 200);

    timersRef.current.push(tDone);
  };

  /** In-place regenerate: replaces the clicked assistant turn cleanly without duplicating the user bubble */
  const handleRegenerate = (assistantMsgId: string) => {
    if (!interactive || pendingSteps) return;
    const msgIdx = activeThread.messages.findIndex((m) => m.id === assistantMsgId);
    if (msgIdx < 0) return;

    let promptMsg: ChatMessage | undefined;
    for (let i = msgIdx - 1; i >= 0; i--) {
      if (activeThread.messages[i].role === "user") {
        promptMsg = activeThread.messages[i];
        break;
      }
    }
    if (!promptMsg) return;

    clearTimers();
    setInitialBootStage("settled");
    setOpenOverlay(null);
    if (soundEnabled) playSound("morph");

    regenCountRef.current += 1;
    const cleanPrompt = promptMsg.text.replace("{mention}", "").trim();
    const replySpec = buildReplyForPrompt(
      cleanPrompt,
      modelId,
      mode,
      activeSpace,
      promptMsg.attachments ?? [],
      regenCountRef.current
    );
    const steps = replySpec.steps ?? INITIAL_DEMO_STEPS;
    const targetThreadId = activeThreadId;

    // Remove the old assistant reply (and anything after it) cleanly while streaming the fresh turn
    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetThreadId
          ? { ...t, messages: t.messages.slice(0, msgIdx) }
          : t
      )
    );
    setPendingSteps(steps);
    setPendingStepIdx(0);
    scrollToBottom();

    steps.forEach((_, idx) => {
      if (idx === 0) return;
      const t = window.setTimeout(() => {
        setPendingStepIdx(idx);
        if (soundEnabled) playSound("tick");
        scrollToBottom();
      }, idx * 580);
      timersRef.current.push(t);
    });

    const tDone = window.setTimeout(() => {
      const freshMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        ...replySpec,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? { ...t, messages: [...t.messages, freshMsg] }
            : t
        )
      );
      if (replySpec.codeBlock) setCanvasDraft(null);
      setPendingSteps(null);
      if (soundEnabled) playSound("copy");
      scrollToBottom();
    }, steps.length * 580 + 180);

    timersRef.current.push(tDone);
  };

  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    setAttachments((prev) => [
      ...prev.slice(-2),
      { id: `att-${Date.now()}`, name: file.name, size: `${kb} KB` },
    ]);
    if (soundEnabled) playSound("tick");
    e.target.value = "";
    inputRef.current?.focus();
  };

  const handleRemoveAttachment = (att: AttachedFile) => {
    const node = attachNodesRef.current.get(att.id);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label: att.name,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.85,
        maxParticles: 420,
      });
    }
    if (soundEnabled) playSound("morph");
    setAttachments((prev) => prev.filter((item) => item.id !== att.id));
  };

  const handleNewChat = () => {
    if (!interactive) return;
    clearTimers();
    setPendingSteps(null);
    setInitialBootStage("settled");
    setOpenOverlay(null);
    setCanvasDraft(null);
    setAttachments([]);
    if (soundEnabled) playSound("tick");

    const newId = `t-${Date.now()}`;
    setThreads((prev) => [
      { id: newId, title: "New conversation", messages: [] },
      ...prev.slice(0, 3),
    ]);
    setActiveThreadId(newId);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleDeleteThread = (
    id: string,
    title: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (!interactive || threads.length <= 1) return;
    const node = threadNodesRef.current.get(id);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label: title,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.9,
        maxParticles: 540,
      });
    }
    if (soundEnabled) playSound("morph");
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (activeThreadId === id && remaining.length > 0) {
        setActiveThreadId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleCopy = (id: string, text: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  const visibleMessages = isInitialDemoRunning
    ? activeThread.messages.slice(0, 1)
    : activeThread.messages;

  const bootStepIndex =
    initialBootStage === "step0" ? 0 : initialBootStage === "step1" ? 1 : 2;

  const tokenBudgetPct = Math.min(100, Math.max(5, (tokensUsed / 16000) * 100));

  return (
    /* FULL-BLEED WORKSPACE SHELL: RECESSED SIDEBAR RAIL + CRISP RIGHT SHEET */
    <div className="@container w-full">
      <div
        className={cn(
          "relative grid h-[580px] w-full grid-cols-1 overflow-hidden bg-[#f2f3f5] font-sans select-none @min-[700px]:grid-cols-[204px_1fr] dark:bg-[#0d0d10]",
          className
        )}
      >
        {/* LEFT REFINED WORKSPACE SIDEBAR — COMPACT, ZERO OVERFLOW, ZERO BULKY CARDS */}
        {mobileNav && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 z-40 bg-black/30 @min-[700px]:hidden"
          />
        )}
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) setMobileNav(false);
          }}
          className={mobileNav ? "absolute inset-y-0 left-0 z-50 flex w-[240px] flex-col bg-[#f2f3f5] shadow-[12px_0_32px_-12px_rgba(0,0,0,0.3)] dark:bg-[#0d0d10] [&>aside]:flex [&>aside]:min-h-0 [&>aside]:flex-1 @min-[700px]:contents" : "contents"}
        >
        <aside className="hidden h-full flex-col justify-between overflow-hidden px-2.5 py-2.5 @min-[700px]:flex">
          <div className="min-h-0">
            {/* Top Brand + Subtle New Chat Action */}
            <div className="flex items-center justify-between px-1.5 py-1">
              <span className="flex items-center gap-1.5 text-[12px] font-medium tracking-[-0.024em] text-foreground">
                <BrandModelGlyph id={modelId} className="size-3.5" />
                <span>fade ai</span>
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleNewChat}
                title="New conversation (⌘N)"
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[10px] font-medium text-foreground/85 ring-1 ring-black/[0.06] transition-colors hover:text-foreground dark:bg-[#19191f] dark:ring-white/[0.07]"
              >
                <Plus className="size-2.5" strokeWidth={2.2} />
                <span>New</span>
              </motion.button>
            </div>

            {/* Conversations — Tactile Monochrome Active Pill */}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between px-2 text-[9.5px] font-medium text-muted-foreground/65">
                <span>Threads</span>
                <span className="tabular-nums opacity-70">{threads.length}</span>
              </div>
              <div className="space-y-[2px]">
                <AnimatePresence initial={false}>
                  {threads.map((th) => {
                    const active = th.id === activeThreadId;
                    return (
                      <motion.div
                        key={th.id}
                        ref={(el) => {
                          if (el) threadNodesRef.current.set(th.id, el);
                          else threadNodesRef.current.delete(th.id);
                        }}
                        layout
                        initial={{ opacity: 0, filter: "blur(3px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          overflow: "hidden",
                          transition: {
                            opacity: { duration: 0.03 },
                            height: { duration: 0.28, delay: 0.2, ease: SILK_EASE },
                          },
                        }}
                        transition={{ duration: 0.22, ease: SILK_EASE }}
                        className={cn(
                          "group flex h-7 w-full items-center justify-between gap-1 rounded-[7px] px-2 text-[11px] tracking-[-0.01em] transition-colors",
                          active
                            ? "bg-black/[0.065] font-medium text-foreground dark:bg-white/[0.09]"
                            : "text-muted-foreground hover:bg-black/[0.035] hover:text-foreground dark:hover:bg-white/[0.045]"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!interactive) return;
                            if (soundEnabled) playSound("tick");
                            clearTimers();
                            setPendingSteps(null);
                            setInitialBootStage("settled");
                            setCanvasDraft(null);
                            setOpenOverlay(null);
                            setActiveThreadId(th.id);
                          }}
                          className="min-w-0 flex-1 cursor-pointer truncate text-left"
                        >
                          {th.title}
                        </button>
                        {threads.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove ${th.title}`}
                            onClick={(e) => handleDeleteThread(th.id, th.title, e)}
                            className="grid size-4 shrink-0 cursor-pointer place-items-center rounded-[4px] text-muted-foreground/50 opacity-0 transition-all hover:bg-black/[0.07] hover:text-foreground group-hover:opacity-100 dark:hover:bg-white/[0.1]"
                          >
                            <X className="size-2.5" strokeWidth={2.1} />
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Spaces */}
            <div className="mt-3.5">
              <div className="mb-1 flex items-center justify-between px-2 text-[9.5px] font-medium text-muted-foreground/65">
                <span>Spaces</span>
                <span className="tabular-nums opacity-70">3</span>
              </div>
              <div className="space-y-[2px]">
                {SPACES.map((sp) => {
                  const active = activeSpace === sp.label;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setActiveSpace(sp.label);
                      }}
                      className={cn(
                        "flex h-6.5 w-full cursor-pointer items-center justify-between rounded-[7px] px-2 text-[11px] tracking-[-0.01em] transition-colors",
                        active
                          ? "bg-black/[0.045] font-medium text-foreground dark:bg-white/[0.065]"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          style={{ backgroundColor: sp.dot }}
                          className="size-1.5 shrink-0 rounded-full"
                        />
                        <span className="truncate">{sp.label}</span>
                      </span>
                      <span className="text-[9px] text-muted-foreground/50 tabular-nums">
                        {sp.shortcut}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* BOTTOM FOOTER: CATEGORY-STYLE DOUBLE-BOXED TOKEN BURN + PROFILE UNIT */}
          <div className="shrink-0 pt-2">
            <div className="flex flex-col rounded-[12.5px] border border-black/[0.08] bg-[#e6e7ec]/75 p-[3px] transition-colors hover:border-black/[0.12] dark:border-white/[0.065] dark:bg-[#08080a] dark:hover:border-white/[0.1]">
              {/* Top Recessed Precision 16-Cell Segmented Token Burn Meter */}
              <div className="px-2 pt-1.5 pb-2">
                <div className="flex items-center justify-between text-[9.5px] tabular-nums">
                  <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                    <Flame
                      className={cn(
                        "size-2.5 transition-colors",
                        isGenerating
                          ? "text-amber-500 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]"
                          : "text-muted-foreground/75"
                      )}
                      strokeWidth={2.2}
                    />
                    <span>{isGenerating ? `${burnRate} tok/s` : "Token burn"}</span>
                  </span>
                  <span className="font-medium text-foreground/85">
                    {tokensUsed.toLocaleString()}
                    <span className="text-muted-foreground/55"> / 16k</span>
                  </span>
                </div>

                {/* 16-Segment Calibrated Hardware Micro-Gauge */}
                <div
                  aria-hidden="true"
                  className="mt-1.5 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px] rounded-[4px] bg-black/[0.045] p-[2px] dark:bg-white/[0.04]"
                >
                  {Array.from({ length: 16 }).map((_, segIdx) => {
                    const filledCount = Math.max(
                      2,
                      Math.min(16, Math.round((tokenBudgetPct / 100) * 16))
                    );
                    const isFilled = segIdx < filledCount;
                    const isLeading = segIdx === filledCount - 1;
                    return (
                      <motion.span
                        key={segIdx}
                        animate={{
                          opacity: isFilled
                            ? isGenerating && isLeading
                              ? [0.55, 1, 0.55]
                              : 0.72 + (segIdx / 16) * 0.28
                            : 0.16,
                        }}
                        transition={
                          isGenerating && isLeading
                            ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                            : { duration: 0.28, ease: SILK_EASE }
                        }
                        style={
                          isFilled
                            ? {
                                backgroundColor: isGenerating
                                  ? segIdx >= filledCount - 2
                                    ? "#f97316"
                                    : "#f59e0b"
                                  : primaryColor,
                              }
                            : undefined
                        }
                        className={cn(
                          "h-[4.5px] rounded-[1.5px]",
                          !isFilled && "bg-foreground/45 dark:bg-white/35"
                        )}
                      />
                    );
                  })}
                </div>

                <div className="mt-1 flex items-center justify-between text-[8.5px] text-muted-foreground/65 tabular-nums">
                  <span>{Math.round(tokenBudgetPct)}% context</span>
                  <span>{Math.max(0, 16 - tokensUsed / 1000).toFixed(1)}k free</span>
                </div>
              </div>

              {/* Bottom Inner Crisp White Bordered Profile Card with Obsidian-Champagne Pro Badge */}
              <div className="flex items-center justify-between gap-2 rounded-[9.5px] border border-black/[0.055] bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.025)] dark:border-white/[0.05] dark:bg-[#15151a] dark:shadow-none">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="relative shrink-0">
                    <img
                      src={USER_AVATAR_URL}
                      alt="Vikas"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://github.com/shadcn.png";
                      }}
                      className="size-6.5 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-[1.5px] ring-white dark:ring-[#15151a]" />
                  </div>
                  <div className="min-w-0 leading-[1.2]">
                    <span className="block truncate text-[11px] font-medium tracking-[-0.014em] text-foreground">
                      Vikas
                    </span>
                    <span className="block truncate text-[9px] text-muted-foreground/75">
                      vikas@fadeui.com
                    </span>
                  </div>
                </div>
                <span className="badge-pro shrink-0 !rounded-[5px] !px-1.5 !py-[1px] !text-[8.5px] !leading-[1.35]">
                  Pro
                </span>
              </div>
            </div>
          </div>
        </aside>
        </div>

        {/* RIGHT FLOATING PURE-WHITE SHEET: TIGHT 6PX MARGIN + SUBTLE 10PX RADIUS + ZERO HEAVY BORDER */}
        <div className="relative flex h-full min-w-0 overflow-hidden bg-white @min-[700px]:my-1.5 @min-[700px]:mr-1.5 @min-[700px]:ml-0 @min-[700px]:h-[calc(100%-12px)] @min-[700px]:rounded-[10px] @min-[700px]:shadow-[0_1px_2px_rgba(15,23,42,0.035)] @min-[700px]:ring-1 @min-[700px]:ring-black/[0.045] dark:bg-[#16161b] dark:shadow-none dark:ring-white/[0.05]">
          {/* MAIN CONVERSATION COLUMN */}
          <div className="flex h-full min-w-0 flex-1 flex-col">
            {/* Crisp Minimal Top Bar */}
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-2.5 pb-1 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => setMobileNav(true)}
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground @min-[700px]:hidden dark:hover:bg-white/[0.07]"
                >
                  <Menu className="size-3.5" strokeWidth={1.8} />
                </button>
                <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                  <span
                    style={{ backgroundColor: activeSpaceSpec.dot }}
                    className="size-1.5 rounded-full"
                  />
                  <span>{activeSpace}</span>
                </span>
                <span className="text-muted-foreground/30">/</span>
                <MorphText
                  text={activeThread.title}
                  className="truncate font-medium tracking-[-0.014em] text-foreground"
                />
              </div>

              <div className="flex shrink-0 items-center gap-2 text-[10px] text-muted-foreground tabular-nums">
                <span className="hidden items-center gap-1 rounded-[5px] bg-black/[0.035] px-1.5 py-[1px] @min-[640px]:inline-flex dark:bg-white/[0.06]">
                  <MorphText text={MODE_META[mode].hint} />
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-foreground/70">
                  {isGenerating && (
                    <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                  )}
                  <span>{tokensUsed.toLocaleString()} tok</span>
                </span>
              </div>
            </div>

            {/* SCROLLABLE MESSAGE STREAM WITH SILKY TOP/BOTTOM FADE */}
            <div
              ref={scrollRef}
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 6%, black 90%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 6%, black 90%, transparent 100%)",
              }}
              className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 @min-[640px]:px-6"
            >
              {activeThread.messages.length === 0 ? (
                /* ARCHITECTURAL NEW CHAT STAGE — NAKED FLOATING LOGO + RECESSED STARTER TILES */
                <div className="mx-auto flex h-full max-w-[460px] flex-col items-center justify-center text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, ease: SILK_EASE }}
                  >
                    <BrandModelGlyph id={modelId} className="size-6.5" />
                  </motion.div>

                  <h3 className="mt-3 text-[16.5px] font-medium tracking-[-0.028em] text-foreground">
                    How can I help today?
                  </h3>
                  <p className="mt-1 text-[11px] tracking-[-0.006em] text-muted-foreground">
                    {activeModel.short} · {MODE_META[mode].label} · Press{" "}
                    <span className="font-medium text-foreground">/</span> for workspace skills
                  </p>

                  {/* Space-Aware Soft-Recessed Action Tiles */}
                  <div className="mt-5 grid w-full grid-cols-1 gap-2 @min-[640px]:grid-cols-3">
                    {(SPACE_STARTERS[activeSpace] ?? SPACE_STARTERS["Edge Infra"]).map((st) => {
                      const Icon = st.icon;
                      return (
                        <motion.button
                          key={`${activeSpace}-${st.title}`}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => runLiveReply(st.prompt)}
                          className="group flex cursor-pointer flex-col items-start rounded-[10px] bg-[#f5f6f8] p-2.5 text-left ring-1 ring-black/[0.04] transition-all hover:bg-[#eceef2] dark:bg-[#1c1c23] dark:ring-white/[0.05] dark:hover:bg-[#22222b]"
                        >
                          <Icon
                            className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground"
                            strokeWidth={1.75}
                          />
                          <span className="mt-2 block text-[11px] font-medium tracking-[-0.014em] text-foreground">
                            {st.title}
                          </span>
                          <span className="mt-0.5 block text-[9.5px] text-muted-foreground">
                            {st.sub}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[530px] space-y-4">
                  {visibleMessages.map((msg) =>
                    msg.role === "user" ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        className="flex justify-end"
                      >
                        <div className="max-w-[80%] rounded-[12px] rounded-br-[3px] bg-[#f2f3f5] px-3 py-1.5 text-[12px] leading-[1.48] tracking-[-0.008em] text-foreground dark:bg-[#22222b]">
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mb-1.5 flex flex-wrap gap-1">
                              {msg.attachments.map((att) => (
                                <span
                                  key={att.id}
                                  className="inline-flex items-center gap-1 rounded-[5px] bg-white/80 px-1.5 py-[1px] text-[9.5px] font-medium text-foreground/75 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-white/[0.08]"
                                >
                                  <Paperclip className="size-2.5 opacity-60" />
                                  <span className="max-w-[120px] truncate">{att.name}</span>
                                </span>
                              ))}
                            </div>
                          )}
                          <UserBubbleText text={msg.text} mention={msg.mention} />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: SILK_EASE }}
                        className="flex items-start gap-2.5"
                      >
                        <span className="mt-0.5 shrink-0">
                          <BrandModelGlyph id={msg.model ?? modelId} className="size-3.5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          {msg.steps && (
                            <div className="mb-1">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!interactive) return;
                                  if (soundEnabled) playSound("tick");
                                  setExpandedThought((prev) => ({
                                    ...prev,
                                    [msg.id]: !prev[msg.id],
                                  }));
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 py-[1px] text-[10px] font-medium text-muted-foreground/85 transition-colors hover:text-foreground"
                              >
                                <span>
                                  Thought for {msg.thoughtTime} · {msg.steps.length}{" "}
                                  {msg.steps.length === 1 ? "step" : "steps"}
                                </span>
                                <ChevronRight
                                  className={cn(
                                    "size-2.5 transition-transform",
                                    expandedThought[msg.id] && "rotate-90"
                                  )}
                                  strokeWidth={2}
                                />
                              </button>

                              <AnimatePresence initial={false}>
                                {expandedThought[msg.id] && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                    animate={{ opacity: 1, height: "auto", marginTop: 4 }}
                                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                    transition={{ duration: 0.16, ease: SILK_EASE }}
                                    className="overflow-hidden"
                                  >
                                    <div className="space-y-1 border-l border-black/[0.08] pl-2.5 text-[10px] text-muted-foreground dark:border-white/[0.09]">
                                      {msg.steps.map((st) => (
                                        <div
                                          key={st.label}
                                          className="flex items-center justify-between gap-2"
                                        >
                                          <span className="flex items-center gap-1.5 truncate">
                                            <Check
                                              className="size-2.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                              strokeWidth={2.5}
                                            />
                                            <span className="truncate">{st.label}</span>
                                          </span>
                                          <span className="shrink-0 text-[9px] opacity-60 tabular-nums">
                                            {st.meta}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          <p className="text-[12px] leading-[1.56] tracking-[-0.008em] text-foreground/90">
                            <StreamWords
                              text={msg.text}
                              animate={Boolean(msg.stream && interactive)}
                            />
                          </p>

                          {/* Compact Telemetry Highlights Row */}
                          {msg.highlights && msg.highlights.length > 0 && (
                            <div className="mt-2 grid grid-cols-3 gap-1.5">
                              {msg.highlights.map((hl) => (
                                <div
                                  key={hl.label}
                                  className="rounded-[7.5px] bg-[#f6f7f9] px-2 py-1.5 ring-1 ring-black/[0.04] dark:bg-[#1c1c23] dark:ring-white/[0.055]"
                                >
                                  <span className="block text-[8.5px] text-muted-foreground/80">
                                    {hl.label}
                                  </span>
                                  <span
                                    className={cn(
                                      "mt-0.5 block truncate text-[11px] font-medium tracking-[-0.014em] tabular-nums",
                                      hl.accent === "emerald"
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : hl.accent === "amber"
                                          ? "text-amber-700 dark:text-amber-400"
                                          : "text-foreground"
                                    )}
                                  >
                                    {hl.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1">
                              {msg.sources.map((src) => (
                                <span
                                  key={src}
                                  className="inline-flex items-center gap-1 rounded-[5px] bg-black/[0.04] px-1.5 py-[1.5px] text-[9.5px] font-medium text-muted-foreground dark:bg-white/[0.06]"
                                >
                                  <Globe className="size-2.5 opacity-60" />
                                  <span>{src}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Refined Recessed Syntax-Tinted Code Well (Zero Cheap Gray Outline!) */}
                          {msg.codeBlock && (
                            <div className="mt-2.5 overflow-hidden rounded-[9px] bg-[#f6f7f9] ring-1 ring-black/[0.045] dark:bg-[#111116] dark:ring-white/[0.06]">
                              <div className="flex items-center justify-between border-b border-black/[0.045] px-2.5 py-1.5 text-[10px] text-muted-foreground dark:border-white/[0.05]">
                                <span className="flex items-center gap-1.5 font-medium text-foreground/80">
                                  <FileCode2 className="size-3 opacity-65" />
                                  <span>{msg.codeBlock.file}</span>
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!interactive) return;
                                      if (soundEnabled) playSound("tick");
                                      setMode("canvas");
                                    }}
                                    className="cursor-pointer rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                                  >
                                    Open in Canvas
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(
                                        `code-${msg.id}`,
                                        msg.codeBlock!.lines.join("\n")
                                      )
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                                  >
                                    {copiedId === `code-${msg.id}` ? (
                                      <>
                                        <Check
                                          className="size-2.5 text-emerald-600 dark:text-emerald-400"
                                          strokeWidth={2.5}
                                        />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="size-2.5" strokeWidth={1.85} />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                              <div className="overflow-x-auto px-2.5 py-2 text-[11px] leading-[1.6] tabular-nums">
                                {msg.codeBlock.lines.map((line, idx) => (
                                  <div key={idx} className="flex gap-3 whitespace-pre">
                                    <span className="w-3.5 shrink-0 select-none text-right text-[9.5px] text-muted-foreground/45">
                                      {idx + 1}
                                    </span>
                                    <span className="text-foreground/85">
                                      <HighlightedCodeLine line={line} />
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="mt-1.5 flex items-center gap-0.5 text-muted-foreground/50">
                            <button
                              type="button"
                              onClick={() => handleCopy(`m-${msg.id}`, msg.text)}
                              title="Copy"
                              className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                            >
                              {copiedId === `m-${msg.id}` ? (
                                <Check className="size-2.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                              ) : (
                                <Copy className="size-2.5" strokeWidth={1.85} />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRegenerate(msg.id)}
                              title="Regenerate in place"
                              className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                            >
                              <RotateCcw className="size-2.5" strokeWidth={1.85} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!interactive) return;
                                if (soundEnabled) playSound("tick");
                                setFeedback((p) => ({ ...p, [msg.id]: "up" }));
                              }}
                              className={cn(
                                "grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                feedback[msg.id] === "up" && "text-emerald-600 dark:text-emerald-400"
                              )}
                            >
                              <ThumbsUp className="size-2.5" strokeWidth={1.85} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!interactive) return;
                                if (soundEnabled) playSound("tick");
                                setFeedback((p) => ({ ...p, [msg.id]: "down" }));
                              }}
                              className={cn(
                                "grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                feedback[msg.id] === "down" && "text-rose-600 dark:text-rose-400"
                              )}
                            >
                              <ThumbsDown className="size-2.5" strokeWidth={1.85} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )
                  )}

                  {/* LIVE STEP-BY-STEP SHIMMERING TRACE */}
                  {(isInitialDemoRunning || pendingSteps) && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="mt-1 shrink-0">
                        <PixelDitherPulse color={primaryColor} />
                      </span>
                      <div className="min-w-0 flex-1 space-y-1 border-l border-black/[0.08] pl-2.5 dark:border-white/[0.09]">
                        {(pendingSteps ?? INITIAL_DEMO_STEPS).map((st, idx) => {
                          const activeIdx = pendingSteps ? pendingStepIdx : bootStepIndex;
                          if (idx > activeIdx) return null;
                          const isCurrent = idx === activeIdx;
                          return (
                            <motion.div
                              key={st.label}
                              initial={{ opacity: 0, y: 2.5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.18, ease: SILK_EASE }}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                {isCurrent ? (
                                  <ShimmerText text={st.runningLabel} className="truncate" />
                                ) : (
                                  <>
                                    <Check
                                      className="size-2.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                      strokeWidth={2.5}
                                    />
                                    <span className="truncate text-muted-foreground">
                                      {st.label}
                                    </span>
                                  </>
                                )}
                              </span>
                              {!isCurrent && (
                                <span className="shrink-0 text-[9.5px] text-muted-foreground/55 tabular-nums">
                                  {st.meta}
                                </span>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* ================================================================
                SIGNATURE DOUBLE-BORDERED CLI-STYLE SOFT DOCK COMPOSER
                Outer recessed tray + Elevated inner prompt card + Docked Mode Switcher
                ================================================================ */}
            <div ref={composerRef} className="relative mx-auto w-full max-w-[540px] shrink-0 px-4 pb-3">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleAttachFile}
              />
              {/* MUTUALLY EXCLUSIVE FLOATING SLASH SKILLS OVERLAY (NEVER SHIFTS COMPOSER OR COLLIDES!) */}
              <AnimatePresence>
                {openOverlay === "skills" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.985 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="absolute inset-x-4 bottom-[calc(100%+6px)] z-30 rounded-[12px] bg-[#f4f4f6]/95 p-[3px] shadow-[0_10px_28px_-12px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06] backdrop-blur-md dark:bg-[#121216]/95 dark:shadow-none dark:ring-white/[0.07]"
                  >
                    <div className="rounded-[9px] bg-white p-1 dark:bg-[#1b1b22]">
                      {SLASH_SKILLS.map((sk, idx) => {
                        const focused = hoveredSkillIdx === idx;
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            onMouseEnter={() => setHoveredSkillIdx(idx)}
                            onClick={() => runLiveReply(sk.prompt, sk.mention)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left transition-colors",
                              focused
                                ? "bg-[#f4f5f7] text-foreground dark:bg-white/[0.07]"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="grid size-4 shrink-0 place-items-center rounded-[4px] bg-black/[0.05] text-[9.5px] font-semibold text-foreground/75 dark:bg-white/[0.09]">
                                /
                              </span>
                              <div className="min-w-0">
                                <span className="block text-[11px] font-medium tracking-[-0.01em] text-foreground">
                                  {sk.cmd}
                                </span>
                                <span className="block truncate text-[9.5px] text-muted-foreground">
                                  {sk.description}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 text-[9px] font-medium text-muted-foreground/60">
                              Enter ↵
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* OUTER SOFT DOCK DOUBLE-BEZEL TRAY (EXACT CLI COMPOSER LANGUAGE!) */}
              <div className="relative rounded-[15px] bg-[#f4f4f6] p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_8px_20px_-14px_rgba(0,0,0,0.1)] ring-1 ring-black/[0.055] dark:bg-[#0e0e11] dark:shadow-none dark:ring-white/[0.06]">
                {/* INNER ELEVATED WHITE PROMPT SURFACE */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) {
                      runLiveReply(draft);
                    } else if (attachments.length > 0) {
                      runLiveReply(`Inspect attached ${attachments[0].name}`);
                    }
                  }}
                  className="relative rounded-[11px] bg-white px-3 pt-2.5 pb-2 shadow-[0_1px_3px_rgba(0,0,0,0.025),0_4px_12px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045] transition-shadow focus-within:ring-black/[0.11] dark:bg-[#1b1b21] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-white/[0.075] dark:focus-within:ring-white/[0.14]"
                >
                  <AnimatePresence initial={false}>
                    {attachments.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: "auto", marginBottom: 6 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.16, ease: SILK_EASE }}
                        className="flex flex-wrap gap-1.5 overflow-hidden"
                      >
                        {attachments.map((att) => (
                          <span
                            key={att.id}
                            ref={(el) => {
                              if (el) attachNodesRef.current.set(att.id, el);
                              else attachNodesRef.current.delete(att.id);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-foreground/85 ring-1 ring-black/[0.06] dark:bg-white/[0.07] dark:ring-white/[0.08]"
                          >
                            <Paperclip className="size-2.5 text-muted-foreground" />
                            <span className="max-w-[130px] truncate">{att.name}</span>
                            <span className="text-[9px] text-muted-foreground/65 tabular-nums">
                              {att.size}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${att.name}`}
                              onClick={() => handleRemoveAttachment(att)}
                              className="ml-0.5 grid size-3.5 cursor-pointer place-items-center rounded-[3px] text-muted-foreground transition-colors hover:bg-black/[0.08] hover:text-foreground dark:hover:bg-white/[0.12]"
                            >
                              <X className="size-2.5" strokeWidth={2.2} />
                            </button>
                          </span>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <input
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft(v);
                      if (v === "/") setOpenOverlay("skills");
                      else if (openOverlay === "skills" && !v.startsWith("/")) {
                        setOpenOverlay(null);
                      }
                    }}
                    placeholder={
                      mode === "think"
                        ? `${MODE_META.think.placeholder} ${activeModel.name}...`
                        : MODE_META[mode].placeholder
                    }
                    className="w-full bg-transparent px-0.5 pb-2 text-[12px] tracking-[-0.008em] text-foreground placeholder:text-muted-foreground/55 outline-none"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="relative flex items-center gap-0.5">
                      {/* Model Selector (Mutually Exclusive with Slash Skills!) */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => {
                            if (!interactive) return;
                            if (soundEnabled) playSound("tick");
                            setOpenOverlay((cur) => (cur === "model" ? null : "model"));
                          }}
                          className={cn(
                            "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-1.5 text-[11px] font-medium tracking-[-0.012em] text-foreground/85 transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.07]",
                            openOverlay === "model" && "bg-black/[0.055] dark:bg-white/[0.08]"
                          )}
                        >
                          <BrandModelGlyph id={modelId} className="size-3.5" />
                          <MorphText text={activeModel.short} />
                          <ChevronDown
                            className={cn(
                              "size-2.5 opacity-55 transition-transform",
                              openOverlay === "model" && "rotate-180"
                            )}
                            strokeWidth={2}
                          />
                        </button>

                        <AnimatePresence>
                          {openOverlay === "model" && (
                            <motion.div
                              initial={{ opacity: 0, y: 6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 6, scale: 0.96 }}
                              transition={{ duration: 0.14, ease: SILK_EASE }}
                              className="absolute bottom-8.5 left-0 z-40 w-44 rounded-[11px] bg-[#f4f4f6] p-[3px] shadow-[0_10px_26px_-10px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06] dark:bg-[#121216] dark:shadow-none dark:ring-white/[0.07]"
                            >
                              <div className="rounded-[8px] bg-white p-1 dark:bg-[#1d1d24]">
                                {MODELS.map((m) => {
                                  const sel = modelId === m.id;
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => {
                                        if (soundEnabled) playSound("tick");
                                        setModelId(m.id);
                                        setOpenOverlay(null);
                                      }}
                                      className={cn(
                                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2 py-1.5 text-left text-[11px] transition-colors",
                                        sel
                                          ? "bg-black/[0.05] font-medium text-foreground dark:bg-white/[0.08]"
                                          : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.05]"
                                      )}
                                    >
                                      <span className="flex items-center gap-2">
                                        <BrandModelGlyph id={m.id} className="size-3" />
                                        <span>{m.name}</span>
                                      </span>
                                      <span className="text-[9px] opacity-60">{m.tag}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <span className="mx-1 h-3 w-px bg-black/[0.08] dark:bg-white/[0.09]" />

                      <button
                        type="button"
                        onClick={() => {
                          if (!interactive) return;
                          if (soundEnabled) playSound("tick");
                          setOpenOverlay((cur) => (cur === "skills" ? null : "skills"));
                        }}
                        title="Slash skills (/)"
                        className={cn(
                          "grid size-6 cursor-pointer place-items-center rounded-[6px] text-[10.5px] font-semibold transition-colors",
                          openOverlay === "skills"
                            ? "bg-foreground text-background"
                            : "text-muted-foreground hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                        )}
                      >
                        /
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!interactive) return;
                          if (soundEnabled) playSound("tick");
                          setOpenOverlay(null);
                          const pick = MENTIONS[Math.floor(Math.random() * MENTIONS.length)];
                          setDraft((d) => `${d}${d ? " " : ""}${pick.handle} `);
                          inputRef.current?.focus();
                        }}
                        title="Mention context"
                        className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                      >
                        <AtSign className="size-3" strokeWidth={1.85} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!interactive) return;
                          if (soundEnabled) playSound("tick");
                          setOpenOverlay(null);
                          fileInputRef.current?.click();
                        }}
                        title="Attach file"
                        className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                      >
                        <Paperclip className="size-3" strokeWidth={1.85} />
                      </button>
                    </div>

                    {/* Morphing Hardware Send / Live Orbital-Ring Stop Control */}
                    <div className="flex shrink-0 items-center gap-1.5">
                      <AnimatePresence>
                        {pausedNotice && !isGenerating && (
                          <motion.span
                            initial={{ opacity: 0, x: 4, filter: "blur(2px)" }}
                            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, x: 3, filter: "blur(2px)" }}
                            transition={{ duration: 0.18, ease: SILK_EASE }}
                            className="text-[9.5px] font-medium text-muted-foreground"
                          >
                            Paused
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.93 }}
                        transition={SPRING_SNAPPY}
                        onClick={(e) => {
                          if (isGenerating) {
                            e.preventDefault();
                            clearTimers();
                            setPendingSteps(null);
                            setInitialBootStage("settled");
                            if (soundEnabled) playSound("tick");
                            setPausedNotice(true);
                            window.setTimeout(() => setPausedNotice(false), 1800);
                          }
                        }}
                        disabled={!isGenerating && !draft.trim() && attachments.length === 0}
                        aria-label={isGenerating ? "Pause response" : "Send message"}
                        className={cn(
                          "group/ws-send relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7.5px] transition-all disabled:cursor-not-allowed",
                          isGenerating
                            ? "bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/25 hover:bg-amber-500/18 dark:text-amber-300 dark:ring-amber-400/25"
                            : draft.trim() || attachments.length > 0
                              ? "bg-[#31343d] text-white shadow-[0_1px_2px_rgba(0,0,0,0.1)] hover:bg-[#23262e] dark:bg-[#e7e9ee] dark:text-[#141416] dark:hover:bg-white"
                              : "bg-black/[0.045] text-muted-foreground/40 dark:bg-white/[0.06]"
                        )}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isGenerating ? (
                            <motion.span
                              key="stop"
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.85 }}
                              transition={{ duration: 0.14 }}
                              className="relative grid size-4 place-items-center"
                            >
                              <motion.svg
                                viewBox="0 0 16 16"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1.05, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 size-4"
                              >
                                <circle
                                  cx="8"
                                  cy="8"
                                  r="6.25"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeOpacity="0.22"
                                  strokeWidth="1.4"
                                />
                                <circle
                                  cx="8"
                                  cy="8"
                                  r="6.25"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.4"
                                  strokeLinecap="round"
                                  strokeDasharray="12 28"
                                />
                              </motion.svg>
                              <Square className="size-[5px] fill-current" />
                            </motion.span>
                          ) : (
                            <motion.span
                              key="send"
                              initial={{ opacity: 0, y: 2 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -2 }}
                              transition={{ duration: 0.14 }}
                              className="grid place-items-center"
                            >
                              <ArrowUp
                                className="size-3.5 transition-transform group-hover/ws-send:-translate-y-[0.5px]"
                                strokeWidth={2.2}
                              />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </div>
                </form>

                {/* BOTTOM DOCKED TRAY STRIP — EXACT CLI SWITCHER LANGUAGE (ZERO CLIPPING!) */}
                <div className="flex items-center justify-between gap-2 px-1.5 pt-1.5 pb-1">
                  <LayoutGroup id={`${uid}-dock-modes`}>
                    <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.04] p-[2px] dark:bg-white/[0.045]">
                      {(
                        [
                          { id: "search" as const, label: "Deep Search", icon: Globe },
                          { id: "think" as const, label: "Think", icon: Lightbulb },
                          { id: "canvas" as const, label: "Canvas", icon: SlidersHorizontal },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = mode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (!interactive) return;
                              if (soundEnabled) playSound("tick");
                              setOpenOverlay(null);
                              setMode(opt.id);
                            }}
                            className={cn(
                              "relative inline-flex h-5.5 cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2 text-[10px] font-medium tracking-[-0.01em] transition-colors",
                              active
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId={`${uid}-mode-pill`}
                                transition={SPRING_SNAPPY}
                                className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05] dark:bg-[#272730] dark:ring-white/[0.08]"
                              />
                            )}
                            <Icon className="relative z-10 size-2.5 opacity-75" strokeWidth={1.9} />
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>

                  {/* Live Right Context Readout Inside the Dock */}
                  <span className="hidden items-center gap-1.5 pr-1 text-[9.5px] font-medium text-muted-foreground/75 @min-[640px]:inline-flex">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        mode === "search"
                          ? "bg-sky-500"
                          : mode === "canvas"
                            ? "bg-emerald-500"
                            : "bg-foreground/45"
                      )}
                    />
                    <MorphText
                      text={
                        mode === "search"
                          ? "Citations on"
                          : mode === "canvas"
                            ? latestArtifact.file
                            : "Step traces on"
                      }
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* STUDIO-GRADE SLIDE-OUT CANVAS ARTIFACT PANE (WIDE 276PX, LINE NUMBERS, CODE / DIFF TOGGLE!) */}
          <AnimatePresence initial={false}>
            {mode === "canvas" && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 276, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="hidden shrink-0 flex-col overflow-hidden border-l border-black/[0.055] bg-[#f9fafb] @min-[640px]:flex dark:border-white/[0.06] dark:bg-[#121216]"
              >
                {/* Studio Artifact Top Bar */}
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/[0.055] px-3 py-2 dark:border-white/[0.06]">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <FileCode2 className="size-3 shrink-0 text-muted-foreground" strokeWidth={1.85} />
                    <span className="truncate text-[11px] font-medium tracking-[-0.012em] text-foreground">
                      {latestArtifact.file}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy("canvas-copy", artifactText)}
                      title="Copy artifact"
                      className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                    >
                      {copiedId === "canvas-copy" ? (
                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                      ) : (
                        <Copy className="size-3" strokeWidth={1.85} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) playSound("tick");
                        setMode("think");
                      }}
                      aria-label="Close canvas"
                      className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                    >
                      <X className="size-3" strokeWidth={1.9} />
                    </button>
                  </div>
                </div>

                {/* Sub-bar: Code | Diff Segmented Switcher */}
                <div className="flex shrink-0 items-center justify-between border-b border-black/[0.045] px-3 py-1.5 dark:border-white/[0.05]">
                  <div className="inline-flex items-center gap-0.5 rounded-[6px] bg-black/[0.04] p-[2px] dark:bg-white/[0.05]">
                    {(
                      [
                        { id: "code" as const, label: "Code", icon: Code2 },
                        { id: "diff" as const, label: "Diff", icon: GitCompare },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      const active = canvasTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) playSound("tick");
                            setCanvasTab(t.id);
                          }}
                          className={cn(
                            "inline-flex h-5 cursor-pointer items-center gap-1 rounded-[4.5px] px-2 text-[9.5px] font-medium transition-colors",
                            active
                              ? "bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#24242d]"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Icon className="size-2.5 opacity-75" strokeWidth={1.85} />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    {canvasDraft !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          if (soundEnabled) playSound("tick");
                          setCanvasDraft(null);
                        }}
                        className="cursor-pointer rounded-[4px] bg-black/[0.05] px-1.5 py-[1px] text-[9px] font-medium text-foreground/80 transition-colors hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
                      >
                        Reset
                      </button>
                    )}
                    <span className="text-[9.5px] text-muted-foreground/70">
                      {latestArtifact.lang}
                    </span>
                  </div>
                </div>

                {/* Edge-to-Edge Studio Code / Diff Surface (NO Nested Box Inside Box!) */}
                <div className="flex-1 overflow-auto bg-white dark:bg-[#15151b]">
                  {canvasTab === "code" ? (
                    <div className="flex h-full min-w-0 py-3">
                      {/* Line Number Gutter */}
                      <div
                        aria-hidden="true"
                        className="w-8 shrink-0 select-none border-r border-black/[0.045] pr-2 text-right text-[10px] leading-[1.7] text-muted-foreground/40 tabular-nums dark:border-white/[0.05]"
                      >
                        {artifactLines.map((_, idx) => (
                          <div key={idx}>{idx + 1}</div>
                        ))}
                      </div>
                      <textarea
                        value={artifactText}
                        onChange={(e) => setCanvasDraft(e.target.value)}
                        spellCheck={false}
                        wrap="off"
                        className="no-scrollbar h-full w-full flex-1 resize-none overflow-x-auto bg-transparent px-3 font-sans text-[11px] leading-[1.7] tracking-[-0.008em] text-foreground/90 outline-none"
                      />
                    </div>
                  ) : (
                    <div className="py-2.5 text-[10.5px] leading-[1.68] tabular-nums">
                      {(latestArtifact.diffBefore ?? []).map((line, i) => (
                        <div
                          key={`del-${i}`}
                          className="flex gap-2 bg-rose-500/[0.07] px-3 text-rose-700 dark:bg-rose-500/12 dark:text-rose-300"
                        >
                          <span className="w-3 shrink-0 select-none opacity-60">−</span>
                          <span className="truncate">{line}</span>
                        </div>
                      ))}
                      {artifactLines.map((line, i) => (
                        <div
                          key={`add-${i}`}
                          className="flex gap-2 bg-emerald-500/[0.07] px-3 text-emerald-800 dark:bg-emerald-500/12 dark:text-emerald-300"
                        >
                          <span className="w-3 shrink-0 select-none opacity-60">+</span>
                          <span className="truncate">{line}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quiet Studio Footer */}
                <div className="flex shrink-0 items-center justify-between border-t border-black/[0.05] px-3 py-1.5 text-[9.5px] text-muted-foreground/70 tabular-nums dark:border-white/[0.05]">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        canvasDraft !== null ? "bg-amber-500" : "bg-emerald-500"
                      )}
                    />
                    <span>{canvasDraft !== null ? "Modified" : "Live synced"}</span>
                  </span>
                  <span>{artifactLines.length} lines · UTF-8</span>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
