"use client";

import React from "react";
import { motion } from "framer-motion";
import type { ChatModelId, ChatToneId, AttachedFile, CitationSource, ReplyVersion } from "./types";
import { SILK_EASE } from "./constants";

export function ShimmerStatus({ text }: { text: string }) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["160% 0%", "-60% 0%"] }}
      transition={{ duration: 1.45, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 35%, color-mix(in srgb, currentColor 24%, transparent) 50%, currentColor 65%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className="text-[12px] font-medium text-foreground"
    >
      {text}
    </motion.span>
  );
}

export function StreamParagraph({
  text,
  animate = true,
}: {
  text: string;
  animate?: boolean;
}) {
  const words = text.split(" ");
  if (!animate) return <span className="whitespace-pre-line">{text}</span>;

  return (
    <span className="whitespace-pre-line">
      {words.map((w, idx) => (
        <React.Fragment key={`${idx}-${w}`}>
          <motion.span
            initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.2, delay: idx * 0.018, ease: SILK_EASE }}
            className="inline-block"
          >
            {w}
          </motion.span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
}

export function buildReplyVersion(
  prompt: string,
  model: ChatModelId,
  tone: ChatToneId,
  useWeb: boolean,
  useThink: boolean,
  attachments: AttachedFile[],
  variantIdx: number
): ReplyVersion {
  const q = prompt.trim().toLowerCase();
  const attPrefix =
    attachments.length > 0
      ? `Based on ${attachments.map((a) => a.name).join(", ")}, `
      : "";

  const webSources: CitationSource[] | undefined = useWeb
    ? [
        {
          id: `ws-${Date.now()}-1`,
          domain: "baymard.com",
          title: "Checkout Usability Research 2026",
          excerpt: "Reducing visible checkout form fields from 11 to 6 improves mobile completion by 24%.",
        },
        {
          id: `ws-${Date.now()}-2`,
          domain: "fadeui.com",
          title: "Interaction Craft Benchmarks",
          excerpt: "Sub-220ms blur transitions preserve spatial continuity during stateful UI updates.",
        },
      ]
    : undefined;

  if (/^(hey|heyy|hi|hello|yo|hola|namaste|bhai)\b/.test(q) && q.length < 32) {
    return {
      id: `v-${Date.now()}`,
      model,
      reply:
        "Hey! Ready whenever you are — drop a funnel CSV, pick a template with /, or ask me to break down strategy, copy, or product specs.",
      shorterReply: "Hey — ready to help with product strategy, copywriting, or funnel analysis.",
      followUps: [
        "Compare Q4 Mobile vs Desktop checkout",
        "Draft a calm founder launch email",
        "Compare Free, Pro & Studio tiers",
      ],
    };
  }

  if (q.includes("launch") || q.includes("email") || q.includes("changelog")) {
    return {
      id: `v-${Date.now()}`,
      model,
      thoughtTime: useThink ? "0.7s" : undefined,
      steps: useThink
        ? [
            { label: "Matched calm founder editorial voice", meta: "110ms" },
            { label: "Tightened opening hook under 22 words", meta: "145ms" },
          ]
        : undefined,
      reply:
        variantIdx % 2 === 1
          ? `${attPrefix}Subject: Fade UI v2 — calmer motion, zero lock-in.\n\nWe rebuilt our motion primitives from the ground up: curvature-aware workflow beams, crisp HiDPI pixel-dissolve exits, and 28 TypeScript blocks you own directly in your codebase.`
          : `${attPrefix}Subject: Fade UI v2 is live.\n\nWe spent six weeks refining how every component enters, glides, and fades. Version 2 brings curvature-aware beams, pixel-dissolve exits, and 28 copy-owned React 19 primitives. Install any block in one command.`,
      shorterReply:
        "Subject: Fade UI v2.\n\nCurvature-aware beams, real-pixel dissolve exits, and 28 copy-owned React 19 blocks—live now.",
      bulletReply: [
        "Lead with the concrete upgrade: curvature-aware beams & pixel-dissolve exits.",
        "Emphasize direct source ownership across all 28 React 19 primitives.",
        "Close with a single calm link to live interactive demos.",
      ],
      sources: webSources,
      followUps: ["Make it even shorter for X/Twitter", "Draft a Studio team reply"],
    };
  }

  if (q.includes("pricing") || q.includes("tier") || q.includes("paywall") || q.includes("experiment") || q.includes("a/b")) {
    return {
      id: `v-${Date.now()}`,
      model,
      thoughtTime: useThink ? "0.9s" : undefined,
      steps: useThink
        ? [
            { label: "Structured cohort split & minimum sample size", meta: "130ms" },
            { label: "Defined primary upgrade & activation guardrails", meta: "165ms" },
          ]
        : undefined,
      reply:
        variantIdx % 2 === 1
          ? `${attPrefix}keep every Pro block live and interactive so builders experience the craft firsthand, then gate one-click multi-file export. Running a 14-day 50/50 split gives clean significance with zero activation penalty.`
          : `${attPrefix}run a 14-day cohort test where every Pro block stays fully interactive in the preview stage while full source export prompts upgrade. Watch Day-1 copy completion as your strict guardrail.`,
      shorterReply:
        "Keep Pro previews fully interactive, gate source export cleanly, and monitor Day-1 activation as the guardrail.",
      bulletReply: [
        "Variant: Full live interactivity on Pro previews; source export gated cleanly.",
        "Primary KPI: 7-day Free → Pro upgrade rate (+0.8% target lift).",
        "Guardrail: Day-1 first-component copy stays ≥ 60%.",
      ],
      table: {
        title: "Paywall Experiment Scorecard",
        headers: ["Metric", "Baseline", "Target"],
        rows: [
          { segment: "Pro Upgrade Rate", metric: "3.4%", delta: "+0.8%", positive: true },
          { segment: "Day-1 Copy Action", metric: "62%", delta: "≥ 60%", positive: true },
          { segment: "Support Tickets", metric: "0.6%", delta: "Flat", positive: true },
        ],
      },
      sources: webSources,
      followUps: ["Build a 2-week rollout checklist", "Draft the upgrade modal copy"],
    };
  }

  if (q.includes("checklist") || q.includes("plan") || q.includes("onboarding") || q.includes("retention") || q.includes("activation")) {
    return {
      id: `v-${Date.now()}`,
      model,
      thoughtTime: useThink ? "0.8s" : undefined,
      steps: useThink
        ? [
            { label: "Ranked retention levers by impact vs effort", meta: "140ms" },
            { label: "Sequenced deliverables into a 2-week sprint", meta: "155ms" },
          ]
        : undefined,
      reply:
        variantIdx % 2 === 1
          ? `${attPrefix}the fastest Day-7 retention win is removing setup friction after the first copy: ship a 1-command CLI starter, live dark-mode token preview, and a bookmark drawer so builders return naturally.`
          : `${attPrefix}focus the next two weeks strictly on time-to-first-ship: make CLI install zero-config, surface saved components in one click, and follow up on Day 3 with newly added workflow blocks.`,
      shorterReply:
        "Cut setup friction with 1-command CLI install, persistent saved bookmarks, and a Day-3 new-block digest.",
      bulletReply: [
        "Day 1–3: Zero-config CLI command with automatic Tailwind v4 token setup.",
        "Day 4–7: Persistent Saved drawer + instant live theme toggle in every preview.",
        "Week 2: Measure Day-7 return rate across first-copy cohorts.",
      ],
      checklist: [
        { id: `ck-${Date.now()}-1`, label: "Ship zero-config npx CLI installer with auto-tokens", eta: "Day 2", done: false },
        { id: `ck-${Date.now()}-2`, label: "Highlight Saved bookmarks in top command bar", eta: "Day 5", done: false },
        { id: `ck-${Date.now()}-3`, label: "Review Day-7 cohort return rate after 14 days", eta: "Day 14", done: false },
      ],
      sources: webSources,
      followUps: ["Summarize this as an executive brief", "Estimate engineering effort"],
    };
  }

  return {
    id: `v-${Date.now()}`,
    model,
    thoughtTime: useThink ? "0.8s" : undefined,
    steps: useThink
      ? [
          { label: `Analyzed prompt intent (${tone} style)`, meta: "115ms" },
          { label: useWeb ? "Cross-checked live benchmark sources" : "Structured concise recommendation", meta: "150ms" },
        ]
      : undefined,
    reply:
      variantIdx % 2 === 1
        ? `${attPrefix}the sharpest angle on "${prompt.trim()}" is narrowing to one measurable outcome first, removing secondary friction points, and shipping a tight interactive test before expanding scope.`
        : `${attPrefix}here is a structured ${tone} breakdown for "${prompt.trim()}": prioritize the highest-leverage bottleneck first, validate with a fast cohort check, and keep the user flow calm and predictable.`,
    shorterReply: `Prioritize the single highest-impact lever for "${prompt.trim()}", trim friction, and validate on a focused cohort.`,
    bulletReply: [
      `Target outcome: isolate the primary driver behind "${prompt.trim()}".`,
      "Remove optional steps that stall first-session completion.",
      "Track Day-1 and Day-7 lift before scaling across all surfaces.",
    ],
    checklist: [
      { id: `ck-${Date.now()}-a`, label: "Lock baseline metric & target lift", eta: "Today", done: false },
      { id: `ck-${Date.now()}-b`, label: "Ship minimal interactive variant to 20% cohort", eta: "Day 3", done: false },
    ],
    sources: webSources,
    followUps: ["Compare trade-offs in a table", "Draft a concise launch note"],
  };
}
