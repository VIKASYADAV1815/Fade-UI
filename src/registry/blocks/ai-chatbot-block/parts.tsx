"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ChatbotModelId, ChatModeId, AttachedFile, ChatMessage } from "./types";
import { SILK_EASE, DITHER_3X3, MODE_META, INITIAL_DEMO_STEPS } from "./constants";

/* Lightweight editorial syntax coloring (no monospace font — crisp Inter + tabular-nums) */
export function HighlightedCodeLine({ line }: { line: string }) {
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

export function PixelDitherPulse({ color }: { color?: string }) {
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

export function ShimmerText({ text, className }: { text: string; className?: string }) {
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

export function MorphText({ text, className }: { text: string; className?: string }) {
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

export function StreamWords({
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

export function UserBubbleText({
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

export function buildReplyForPrompt(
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
