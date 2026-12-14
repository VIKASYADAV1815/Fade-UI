import { BarChart3, FileText, Layers, PenLine } from "lucide-react";
import type { ChatModelId, ChatToneId, ChatSession, MetallicAuraId } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

export const SPRING_LAYOUT = { type: "spring" as const, stiffness: 310, damping: 31, mass: 0.9 };

export const USER_AVATAR_URL =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const MODELS: {
  id: ChatModelId;
  name: string;
  short: string;
  tag: string;
  desc: string;
}[] = [
  { id: "claude", name: "Claude 3.7 Sonnet", short: "Claude 3.7", tag: "Writing", desc: "Nuanced reasoning & clear prose" },
  { id: "openai", name: "ChatGPT 4o", short: "ChatGPT 4o", tag: "Flagship", desc: "Multimodal everyday intelligence" },
  { id: "gemini", name: "Gemini 2.5 Pro", short: "Gemini 2.5", tag: "Long ctx", desc: "Deep analysis & structured tables" },
  { id: "grok", name: "Grok 3", short: "Grok 3", tag: "Live", desc: "Real-time synthesis & sharp takes" },
];

export const TONE_OPTIONS: { id: ChatToneId; label: string; desc: string }[] = [
  { id: "concise", label: "Concise", desc: "Direct, scannable takeaways" },
  { id: "balanced", label: "Balanced", desc: "Structured insight & clarity" },
  { id: "detailed", label: "Detailed", desc: "Full breakdown with tables" },
  { id: "creative", label: "Editorial", desc: "Warm founder & story voice" },
];

export const METALLIC_AURAS: Record<
  MetallicAuraId,
  { conic: string; innerGlow: string; sheen: string }
> = {
  concise: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(148,163,184,0.45) 14%, rgba(226,232,240,0.98) 28%, rgba(100,116,139,0.7) 44%, transparent 62%)",
    innerGlow: "rgba(148, 163, 184, 0.14)",
    sheen: "rgba(226, 232, 240, 0.28)",
  },
  balanced: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(59,130,246,0.5) 14%, rgba(165,180,252,0.95) 28%, rgba(37,99,235,0.75) 44%, transparent 64%)",
    innerGlow: "rgba(59, 130, 246, 0.11)",
    sheen: "rgba(147, 197, 253, 0.24)",
  },
  detailed: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(16,185,129,0.5) 14%, rgba(167,243,208,0.95) 28%, rgba(14,165,233,0.7) 45%, transparent 64%)",
    innerGlow: "rgba(16, 185, 129, 0.11)",
    sheen: "rgba(110, 231, 183, 0.24)",
  },
  creative: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(217,119,87,0.55) 14%, rgba(253,230,138,0.96) 28%, rgba(245,158,11,0.75) 44%, transparent 64%)",
    innerGlow: "rgba(245, 158, 11, 0.12)",
    sheen: "rgba(253, 224, 155, 0.26)",
  },
  web: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(16,185,129,0.48) 16%, rgba(209,250,229,0.92) 30%, rgba(5,150,105,0.68) 46%, transparent 64%)",
    innerGlow: "rgba(16, 185, 129, 0.10)",
    sheen: "rgba(167, 243, 208, 0.22)",
  },
  think: {
    conic:
      "conic-gradient(from 0deg, transparent 0%, rgba(245,158,11,0.5) 16%, rgba(254,243,199,0.95) 30%, rgba(217,119,6,0.72) 46%, transparent 64%)",
    innerGlow: "rgba(245, 158, 11, 0.11)",
    sheen: "rgba(253, 230, 138, 0.24)",
  },
};

export const QUICK_TEMPLATES: {
  id: string;
  title: string;
  tag: string;
  desc: string;
  prompt: string;
}[] = [
  {
    id: "tpl-brief",
    title: "Executive 1-pager",
    tag: "Summary",
    desc: "Distill a decision into problem, options & recommendation",
    prompt: "Turn our Q4 mobile checkout drop into a crisp 3-part executive brief with next steps.",
  },
  {
    id: "tpl-compare",
    title: "Side-by-side table",
    tag: "Table",
    desc: "Compare 3 tiers with trade-offs and clear signal",
    prompt: "Compare Free, Pro, and Studio pricing tiers and highlight positioning gaps.",
  },
  {
    id: "tpl-critique",
    title: "Sharpen launch copy",
    tag: "Writing",
    desc: "Cut fluff and tighten positioning for a founder note",
    prompt: "Draft a calm, zero-fluff founder launch email announcing Fade UI v2.",
  },
  {
    id: "tpl-plan",
    title: "2-week sprint plan",
    tag: "Checklist",
    desc: "Generate a checkable milestone list with timelines",
    prompt: "Build a checkable 2-week onboarding activation plan focused on Day-7 retention.",
  },
];

/* Ultra-clean minimal 4-chip New Chat starters (ZERO heavy 3-row box, ZERO capsule slop!) */
export const HERO_CHIPS: {
  label: string;
  icon: typeof BarChart3;
  prompt: string;
}[] = [
  {
    label: "Mobile checkout drop",
    icon: BarChart3,
    prompt: "Compare Q4 Pro upgrade conversion on Mobile vs Desktop and give me a 3-step recovery plan.",
  },
  {
    label: "Founder launch note",
    icon: PenLine,
    prompt: "Draft a calm, zero-fluff founder launch email announcing Fade UI v2.",
  },
  {
    label: "Pricing tier audit",
    icon: Layers,
    prompt: "Compare Free, Pro, and Studio pricing tiers and highlight positioning gaps.",
  },
  {
    label: "2-week activation plan",
    icon: FileText,
    prompt: "Build a checkable 2-week onboarding activation plan focused on Day-7 retention.",
  },
];

export const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: "s-q4",
    title: "Q4 Pro conversion recovery",
    preview: "Desktop 4.8% vs Mobile 2.1% · 3 steps",
    icon: "chart",
    group: "Today",
    updatedAt: "2m",
    pinned: true,
    pairs: [
      {
        id: "p-q4-1",
        timestamp: "Just now",
        userText:
          "Compare Q4 Pro upgrade conversion on Mobile vs Desktop and give me a 3-step recovery plan.",
        attachments: [{ id: "att-q4", name: "q4-funnel.csv", size: "24 KB" }],
        toneUsed: "balanced",
        usedWeb: true,
        usedThink: true,
        activeVersionIdx: 0,
        stream: true,
        versions: [
          {
            id: "v-q4-1",
            model: "claude",
            thoughtTime: "0.8s",
            steps: [
              { label: "Parsed 14,280 checkout sessions from q4-funnel.csv", meta: "120ms" },
              { label: "Segmented drop-off by viewport & payment method", meta: "185ms" },
              { label: "Cross-checked Stripe mobile Express Pay benchmarks", meta: "160ms" },
            ],
            reply:
              "Desktop Pro conversion held steady at 4.8% (+0.3% QoQ), while Mobile Safari slipped to 2.1% right at manual card entry. Because Apple Pay renders below the fold on 390px viewports, hoisting Express Checkout and collapsing optional billing fields recovers most of the gap.",
            shorterReply:
              "Desktop held at 4.8%, while Mobile dropped to 2.1% during manual card entry. Moving Apple Pay above the fold and collapsing optional fields recovers ~65% of lost upgrades.",
            bulletReply: [
              "Desktop stayed resilient at 4.8% (+0.3% QoQ); Mobile Safari fell to 2.1% (−1.4%).",
              "68% of mobile exits happen before tapping the card number field.",
              "Pinning Apple Pay & Link at the top + hiding optional VAT lifts mobile checkout by ~1.1%.",
            ],
            table: {
              title: "Q4 Checkout Funnel Breakdown",
              headers: ["Surface", "Conversion", "QoQ Delta"],
              rows: [
                { segment: "Desktop Web", metric: "4.8%", delta: "+0.3%", positive: true },
                { segment: "Mobile Safari", metric: "2.1%", delta: "−1.4%", positive: false },
                { segment: "Tablet / iPad", metric: "3.9%", delta: "+0.1%", positive: true },
              ],
            },
            checklist: [
              { id: "c1", label: "Pin Apple Pay & Link above card fields on mobile", eta: "Day 1", done: true },
              { id: "c2", label: "Collapse optional VAT & company line behind toggle", eta: "Day 2", done: false },
              { id: "c3", label: "Run 7-day 50/50 split tracking checkout-to-paid", eta: "Day 3", done: false },
            ],
            sources: [
              {
                id: "src-1",
                domain: "q4-funnel.csv",
                title: "Uploaded Funnel Cohort Export",
                excerpt: "Mobile Safari abandonment peaked at step 2 (billing details) with 68.4% drop-off.",
              },
              {
                id: "src-2",
                domain: "stripe.com",
                title: "Express Checkout Conversion Benchmark",
                excerpt: "Placing 1-tap wallets above manual card inputs increases mobile completion by 18–31%.",
              },
            ],
            followUps: [
              "Outline an A/B experiment for this",
              "Draft the launch email once shipped",
              "Compare Free, Pro & Studio tiers",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "s-launch",
    title: "Founder launch note draft",
    preview: "Subject: Fade UI v2 is live · calm voice",
    icon: "pen",
    group: "Today",
    updatedAt: "1h",
    pairs: [
      {
        id: "p-launch-1",
        timestamp: "1h ago",
        userText: "Draft a calm, zero-fluff founder launch email announcing Fade UI v2.",
        toneUsed: "creative",
        usedThink: false,
        activeVersionIdx: 0,
        versions: [
          {
            id: "v-launch-1",
            model: "claude",
            reply:
              "Subject: Fade UI v2 is live.\n\nOver the past six weeks we rebuilt how every component enters, glides, and dissolves. Version 2 ships curvature-aware workflow beams, HiDPI pixel-dissolve exits, and 28 copy-owned React 19 primitives with zero lock-in. Pick a block, paste one command, and ship.",
            shorterReply:
              "Subject: Fade UI v2.\n\n28 copy-owned React 19 blocks, curvature-aware workflow beams, and calibrated dissolve physics—ready to drop straight into your codebase.",
            bulletReply: [
              "Subject: Fade UI v2 is live — calm motion, zero runtime lock-in.",
              "What changed: 28 copy-owned primitives, curvature-aware beams, real-pixel dissolve.",
              "Try live interactive stages at fadeui.com/library.",
            ],
            followUps: [
              "Turn this into a 3-line changelog",
              "Draft a Studio team pricing reply",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "s-pricing",
    title: "Pricing tier positioning",
    preview: "Free vs Pro crisp · anchor Studio seats",
    icon: "layers",
    group: "Yesterday",
    updatedAt: "1d",
    pairs: [
      {
        id: "p-price-1",
        timestamp: "Yesterday",
        userText: "Compare Free, Pro, and Studio pricing tiers and highlight positioning gaps.",
        toneUsed: "detailed",
        usedThink: true,
        activeVersionIdx: 0,
        versions: [
          {
            id: "v-price-1",
            model: "gemini",
            thoughtTime: "0.7s",
            steps: [
              { label: "Audited feature split across Free, Pro & Studio", meta: "110ms" },
              { label: "Flagged team-seat positioning gap on Studio", meta: "140ms" },
            ],
            reply:
              "The Free → Pro boundary is crisp (core primitives vs full workflows & page blocks), whereas Pro → Studio converts significantly better when anchored on unlimited team seats, shared Figma tokens, and priority private blocks rather than locking individual components.",
            shorterReply:
              "Keep Free vs Pro focused on blocks & workflows; differentiate Studio cleanly around unlimited team seats and priority support.",
            bulletReply: [
              "Free: Core interactive primitives that prove design craft immediately.",
              "Pro: Full AI workflows, page blocks, and lifetime updates for solo builders.",
              "Studio: Unlimited team seats, shared license, and priority component requests.",
            ],
            table: {
              title: "Tier Positioning Audit",
              headers: ["Tier", "Core Anchor", "Signal"],
              rows: [
                { segment: "Free", metric: "Core primitives", delta: "Clear", positive: true },
                { segment: "Pro", metric: "Workflows & blocks", delta: "Strong", positive: true },
                { segment: "Studio", metric: "Team seats + SLA", delta: "Sharpen", positive: false },
              ],
            },
          },
        ],
      },
    ],
  },
];
