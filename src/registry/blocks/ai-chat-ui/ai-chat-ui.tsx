"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Globe,
  Layers,
  Lightbulb,
  MessageSquare,
  Mic,
  Menu as MenuIcon,
  PanelLeft,
  Paperclip,
  Pencil,
  PenLine,
  Pin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;
const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };
const SPRING_LAYOUT = { type: "spring" as const, stiffness: 310, damping: 31, mass: 0.9 };

const USER_AVATAR_URL =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export type ChatModelId = "claude" | "openai" | "gemini" | "grok";
export type ChatToneId = "concise" | "balanced" | "detailed" | "creative";
export type RefineVariantId = "default" | "shorter" | "bullets";
export type SessionIconKind = "chart" | "pen" | "layers" | "chat";

export interface AiChatUiProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface AttachedFile {
  id: string;
  name: string;
  size: string;
}

interface TraceStep {
  label: string;
  meta: string;
}

interface CitationSource {
  id: string;
  domain: string;
  title: string;
  excerpt: string;
}

interface TableRow {
  segment: string;
  metric: string;
  delta: string;
  positive?: boolean;
}

interface ActionCheckItem {
  id: string;
  label: string;
  eta: string;
  done?: boolean;
}

interface ReplyVersion {
  id: string;
  model: ChatModelId;
  reply: string;
  shorterReply?: string;
  bulletReply?: string[];
  thoughtTime?: string;
  steps?: TraceStep[];
  sources?: CitationSource[];
  table?: {
    title: string;
    headers: [string, string, string];
    rows: TableRow[];
  };
  checklist?: ActionCheckItem[];
  followUps?: string[];
}

interface ChatPair {
  id: string;
  timestamp: string;
  userText: string;
  attachments?: AttachedFile[];
  toneUsed: ChatToneId;
  usedWeb?: boolean;
  usedThink?: boolean;
  versions: ReplyVersion[];
  activeVersionIdx: number;
  activeRefine?: RefineVariantId;
  stream?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  preview: string;
  icon: SessionIconKind;
  group: "Today" | "Yesterday";
  updatedAt: string;
  pinned?: boolean;
  pairs: ChatPair[];
}

const MODELS: {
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

const TONE_OPTIONS: { id: ChatToneId; label: string; desc: string }[] = [
  { id: "concise", label: "Concise", desc: "Direct, scannable takeaways" },
  { id: "balanced", label: "Balanced", desc: "Structured insight & clarity" },
  { id: "detailed", label: "Detailed", desc: "Full breakdown with tables" },
  { id: "creative", label: "Editorial", desc: "Warm founder & story voice" },
];

type MetallicAuraId = "concise" | "balanced" | "detailed" | "creative" | "web" | "think";

const METALLIC_AURAS: Record<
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

const QUICK_TEMPLATES: {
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
const HERO_CHIPS: {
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

const INITIAL_SESSIONS: ChatSession[] = [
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

/* Official Brand Model SVGs */
function ModelGlyph({
  id,
  className = "size-3.5",
}: {
  id: ChatModelId;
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
  if (id === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-gemini`} cx="22%" cy="20%" r="88%">
            <stop offset="0%" stopColor="#1BA1E3" />
            <stop offset="44%" stopColor="#5489D6" />
            <stop offset="76%" stopColor="#9B72CB" />
            <stop offset="100%" stopColor="#D96570" />
          </radialGradient>
        </defs>
        <path
          d="M12 0.8C12.35 6.85 17.15 11.65 23.2 12C17.15 12.35 12.35 17.15 12 23.2C11.65 17.15 6.85 12.35 0.8 12C6.85 11.65 11.65 6.85 12 0.8Z"
          fill={`url(#${uid}-gemini)`}
        />
      </svg>
    );
  }
  if (id === "openai") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn(className, "text-foreground")} aria-hidden="true">
        <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn(className, "text-foreground")} aria-hidden="true">
      <path d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815" />
    </svg>
  );
}

function SessionGlyph({ kind }: { kind: SessionIconKind }) {
  if (kind === "chart") return <BarChart3 className="size-3" strokeWidth={1.8} />;
  if (kind === "pen") return <PenLine className="size-3" strokeWidth={1.8} />;
  if (kind === "layers") return <Layers className="size-3" strokeWidth={1.8} />;
  return <MessageSquare className="size-3" strokeWidth={1.8} />;
}

function FadeWordmarkGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="3.6" rx="1.6" fill="currentColor" fillOpacity="0.92" />
      <rect x="3" y="10.2" width="13.5" height="3.6" rx="1.6" fill="currentColor" fillOpacity="0.5" />
      <rect x="3" y="15.9" width="8.5" height="3.6" rx="1.6" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

function ShimmerStatus({ text }: { text: string }) {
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

function StreamParagraph({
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

function buildReplyVersion(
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

/**
 * Fade UI — Dedicated Conversational AI Chat UI Block:
 * Refined monochrome-architectural craft (zero blue capsule pills, zero harsh pitch black):
 * - Detailed collapsible History Sidebar: search + All/Pinned filter, 2-line preview thread cards with category icons, Memory toggle, & compact profile footer
 * - Top bar Model Switcher (Claude 3.7 / ChatGPT 4o / Gemini 2.5 / Grok 3) with official vector glyphs, inline chat rename, & Markdown export
 * - Minimal Hero-to-Dock New Chat experience with 4 crisp single-line prompt chips (no heavy 3-row box)
 * - Sculpted 20px floating composer with crisp rounded-[7px] Web/Think/Tone/Templates controls + tactile mechanical keycap `Send ↵` / orbital-ring `Stop` button
 * - Inline prompt editing, versioned regenerate (`< 1/2 >`), checkable action plans (`+ Add`), CSV table export, and expandable citations
 */
export default function AiChatUi({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AiChatUiProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const sidebarNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const attachNodesRef = useRef<Map<string, HTMLElement>>(new Map());

  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_SESSIONS[0].id);
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [historyQuery, setHistoryQuery] = useState<string>("");
  const [sidebarFilter, setSidebarFilter] = useState<"all" | "pinned">("all");
  const [memoryOn, setMemoryOn] = useState<boolean>(true);

  // Model & Composer Options
  const [modelId, setModelId] = useState<ChatModelId>("claude");
  const [tone, setTone] = useState<ChatToneId>("balanced");
  const [webSearchOn, setWebSearchOn] = useState<boolean>(true);
  const [deepThinkOn, setDeepThinkOn] = useState<boolean>(false);
  const [openMenu, setOpenMenu] = useState<"model" | "tone" | "templates" | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);

  // Live Generation & Interaction State
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<AttachedFile[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down">>({});
  const [expandedTrace, setExpandedTrace] = useState<Record<string, boolean>>({});
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [pausedToast, setPausedToast] = useState<boolean>(false);

  // Inline Editing & Checklist Add
  const [editingPairId, setEditingPairId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>("");
  const [renamingTitle, setRenamingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>("");
  const [addingStepPairId, setAddingStepPairId] = useState<string | null>(null);
  const [newStepText, setNewStepText] = useState<string>("");

  // Transient brushed-metallic composer border + soft inner glow aura (auto-fades after ~2.4s)
  const [composerAura, setComposerAura] = useState<{
    id: number;
    kind: MetallicAuraId;
  } | null>(null);
  const auraTimerRef = useRef<number | null>(null);

  const triggerComposerAura = useCallback((kind: MetallicAuraId) => {
    if (auraTimerRef.current) window.clearTimeout(auraTimerRef.current);
    setComposerAura({ id: Date.now(), kind });
    auraTimerRef.current = window.setTimeout(() => {
      setComposerAura(null);
    }, 2400);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (auraTimerRef.current) {
      window.clearTimeout(auraTimerRef.current);
      auraTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inHeader = headerRef.current?.contains(target);
      const inComposer = composerRef.current?.contains(target);
      if (!inHeader && !inComposer) setOpenMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const activeModel = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  const activeToneSpec = TONE_OPTIONS.find((t) => t.id === tone) ?? TONE_OPTIONS[1];
  const isEmptyChat = activeSession.pairs.length === 0 && !pendingUserText;
  const isGenerating = Boolean(pendingUserText);

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (sidebarFilter === "pinned" && !s.pinned) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) || s.preview.toLowerCase().includes(q)
      );
    });
  }, [sessions, historyQuery, sidebarFilter]);

  const groupedSessions = useMemo(() => {
    const pinned = filteredSessions.filter((s) => s.pinned);
    const today = filteredSessions.filter((s) => !s.pinned && s.group === "Today");
    const yesterday = filteredSessions.filter((s) => !s.pinned && s.group === "Yesterday");
    return [
      { label: "Pinned", items: pinned },
      { label: "Today", items: today },
      { label: "Yesterday", items: yesterday },
    ].filter((g) => g.items.length > 0);
  }, [filteredSessions]);

  const scrollToBottom = () => {
    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 50);
  };

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!interactive || isGenerating || (!clean && attachments.length === 0)) return;

    const finalPrompt = clean || `Summarize attached ${attachments[0].name}`;
    const filesNow = [...attachments];
    const targetSessionId = activeSessionId;

    clearTimers();
    setOpenMenu(null);
    setIsRecording(false);
    setPausedToast(false);
    setEditingPairId(null);
    if (soundEnabled) playSound("tick");

    setDraft("");
    setAttachments([]);
    setPendingUserText(finalPrompt);
    setPendingAttachments(filesNow);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId && s.pairs.length === 0
          ? {
              ...s,
              title: finalPrompt.slice(0, 30),
              preview: `Drafting with ${activeModel.short}...`,
              updatedAt: "Now",
            }
          : s
      )
    );
    scrollToBottom();

    const tDone = window.setTimeout(() => {
      const version = buildReplyVersion(
        finalPrompt,
        modelId,
        tone,
        webSearchOn,
        deepThinkOn,
        filesNow,
        0
      );
      const newPair: ChatPair = {
        id: `p-${Date.now()}`,
        timestamp: "Just now",
        userText: finalPrompt,
        attachments: filesNow.length > 0 ? filesNow : undefined,
        toneUsed: tone,
        usedWeb: webSearchOn,
        usedThink: deepThinkOn,
        versions: [version],
        activeVersionIdx: 0,
        stream: true,
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                updatedAt: "Now",
                preview: version.reply.replace(/\n+/g, " ").slice(0, 42),
                pairs: [...s.pairs, newPair],
              }
            : s
        )
      );
      setPendingUserText(null);
      setPendingAttachments([]);
      if (soundEnabled) playSound("copy");
      scrollToBottom();
    }, deepThinkOn ? 1100 : 760);

    timersRef.current.push(tDone);
  };

  const handleStopGenerating = () => {
    if (!isGenerating) return;
    clearTimers();
    setPendingUserText(null);
    setPendingAttachments([]);
    if (soundEnabled) playSound("tick");
    setPausedToast(true);
    const t = window.setTimeout(() => setPausedToast(false), 1800);
    timersRef.current.push(t);
  };

  const handleNewChat = () => {
    if (!interactive) return;
    clearTimers();
    setPendingUserText(null);
    setPendingAttachments([]);
    setOpenMenu(null);
    setIsRecording(false);
    setEditingPairId(null);
    setRenamingTitle(false);
    setDraft("");
    setAttachments([]);
    if (soundEnabled) playSound("tick");

    const existingBlank = sessions.find((s) => s.pairs.length === 0);
    if (existingBlank) {
      setActiveSessionId(existingBlank.id);
      window.setTimeout(() => inputRef.current?.focus(), 60);
      return;
    }

    const newSession: ChatSession = {
      id: `s-${Date.now()}`,
      title: "New conversation",
      preview: "Start a fresh prompt...",
      icon: "chat",
      group: "Today",
      updatedAt: "Now",
      pairs: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const handleDeleteSession = (
    session: ChatSession,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (!interactive) return;
    const node = sidebarNodesRef.current.get(session.id);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label: session.title,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.8,
        maxParticles: 400,
      });
    }
    if (soundEnabled) playSound("morph");

    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== session.id);
      if (remaining.length === 0) {
        const fresh: ChatSession = {
          id: `s-${Date.now()}`,
          title: "New conversation",
          preview: "Start a fresh prompt...",
          icon: "chat",
          group: "Today",
          updatedAt: "Now",
          pairs: [],
        };
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === session.id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleRemovePair = (pairId: string) => {
    if (!interactive || isGenerating) return;
    if (soundEnabled) playSound("morph");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, pairs: s.pairs.filter((p) => p.id !== pairId) }
          : s
      )
    );
  };

  const handleRegeneratePair = (pairId: string) => {
    if (!interactive || isGenerating) return;
    const pair = activeSession.pairs.find((p) => p.id === pairId);
    if (!pair) return;

    if (soundEnabled) playSound("morph");
    const nextVersion = buildReplyVersion(
      pair.userText,
      modelId,
      tone,
      webSearchOn,
      deepThinkOn,
      pair.attachments ?? [],
      pair.versions.length
    );

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: [...p.versions, nextVersion],
                      activeVersionIdx: p.versions.length,
                      activeRefine: "default",
                      stream: true,
                    }
                  : p
              ),
            }
          : s
      )
    );
  };

  const handleSaveEditedPrompt = (pairId: string) => {
    const clean = editingDraft.trim();
    if (!clean) return;
    if (soundEnabled) playSound("tick");

    const pair = activeSession.pairs.find((p) => p.id === pairId);
    if (!pair) return;
    const updatedVersion = buildReplyVersion(
      clean,
      modelId,
      tone,
      webSearchOn,
      deepThinkOn,
      pair.attachments ?? [],
      pair.versions.length
    );

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      userText: clean,
                      versions: [...p.versions, updatedVersion],
                      activeVersionIdx: p.versions.length,
                      activeRefine: "default",
                      stream: true,
                    }
                  : p
              ),
            }
          : s
      )
    );
    setEditingPairId(null);
    setEditingDraft("");
  };

  const handleCycleVersion = (pairId: string, delta: -1 | 1) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) => {
                if (p.id !== pairId) return p;
                const next = Math.max(
                  0,
                  Math.min(p.versions.length - 1, p.activeVersionIdx + delta)
                );
                return { ...p, activeVersionIdx: next, activeRefine: "default" };
              }),
            }
          : s
      )
    );
  };

  const handleToggleChecklist = (pairId: string, versionId: string, itemId: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: p.versions.map((v) =>
                        v.id === versionId && v.checklist
                          ? {
                              ...v,
                              checklist: v.checklist.map((item) =>
                                item.id === itemId ? { ...item, done: !item.done } : item
                              ),
                            }
                          : v
                      ),
                    }
                  : p
              ),
            }
          : s
      )
    );
  };

  const handleAddChecklistStep = (pairId: string, versionId: string) => {
    const label = newStepText.trim();
    if (!label) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: p.versions.map((v) =>
                        v.id === versionId
                          ? {
                              ...v,
                              checklist: [
                                ...(v.checklist ?? []),
                                { id: `ck-${Date.now()}`, label, eta: "Custom", done: false },
                              ],
                            }
                          : v
                      ),
                    }
                  : p
              ),
            }
          : s
      )
    );
    setNewStepText("");
    setAddingStepPairId(null);
  };

  const handleSetRefine = (pairId: string, variant: RefineVariantId) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId ? { ...p, activeRefine: variant } : p
              ),
            }
          : s
      )
    );
  };

  const handleExportMarkdown = () => {
    if (!interactive || activeSession.pairs.length === 0) return;
    const md = activeSession.pairs
      .map((p) => {
        const v = p.versions[p.activeVersionIdx] ?? p.versions[0];
        return `### User\n${p.userText}\n\n### Assistant\n${v.reply}`;
      })
      .join("\n\n---\n\n");
    handleCopy("export-md", `# ${activeSession.title}\n\n${md}`);
  };

  const handleCommitRename = () => {
    const trimmed = titleDraft.trim();
    if (trimmed) {
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? { ...s, title: trimmed } : s))
      );
      if (soundEnabled) playSound("tick");
    }
    setRenamingTitle(false);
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
        durationScale: 0.78,
        maxParticles: 340,
      });
    }
    if (soundEnabled) playSound("morph");
    setAttachments((prev) => prev.filter((item) => item.id !== att.id));
  };

  const handleToggleVoice = () => {
    if (!interactive) return;
    if (isRecording) {
      setIsRecording(false);
      if (soundEnabled) playSound("tick");
      return;
    }
    setOpenMenu(null);
    setIsRecording(true);
    if (soundEnabled) playSound("tick");

    const t = window.setTimeout(() => {
      setIsRecording(false);
      setDraft("Outline an A/B experiment to improve Free to Pro conversion without hurting activation.");
      if (soundEnabled) playSound("copy");
      inputRef.current?.focus();
    }, 1400);
    timersRef.current.push(t);
  };

  const handleCopy = (id: string, text: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    const t = window.setTimeout(() => setCopiedId(null), 1400);
    timersRef.current.push(t);
  };

  const canSubmit = draft.trim().length > 0 || attachments.length > 0;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  /* Sculpted Floating Composer — Crisp Architectural Controls + Mechanical Keycap Send/Stop */
  const renderComposer = (centered: boolean) => (
    <motion.div
      layout="position"
      transition={SPRING_LAYOUT}
      ref={composerRef}
      className={cn(
        "relative mx-auto w-full",
        centered ? "max-w-[548px]" : "max-w-[608px] px-4 pb-3.5 @min-[640px]:px-6"
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleAttachFile}
      />

      {/* Popovers: Tone Style & Prompt Templates */}
      <AnimatePresence>
        {openMenu === "tone" && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.97 }}
            transition={{ duration: 0.14, ease: SILK_EASE }}
            className={cn(
              "absolute bottom-[calc(100%+8px)] z-30 w-54 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.16)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none",
              centered ? "left-0" : "left-4 @min-[640px]:left-6"
            )}
          >
            <div className="px-2 pt-1 pb-1 text-[9.5px] font-medium text-muted-foreground/75">
              Response style
            </div>
            {TONE_OPTIONS.map((opt) => {
              const selected = tone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playSound("tick");
                    setTone(opt.id);
                    setOpenMenu(null);
                    triggerComposerAura(opt.id);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left transition-colors",
                    selected
                      ? "bg-[#f3f4f6] text-foreground dark:bg-white/[0.08]"
                      : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.05]"
                  )}
                >
                  <div>
                    <span className="block text-[11.5px] font-medium text-foreground">
                      {opt.label}
                    </span>
                    <span className="block text-[9.5px] text-muted-foreground">
                      {opt.desc}
                    </span>
                  </div>
                  {selected && (
                    <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}

        {openMenu === "templates" && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.98 }}
            transition={{ duration: 0.15, ease: SILK_EASE }}
            className={cn(
              "absolute bottom-[calc(100%+8px)] z-30 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_14px_32px_-14px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none",
              centered ? "inset-x-0" : "inset-x-4 @min-[640px]:inset-x-6"
            )}
          >
            <div className="flex items-center justify-between px-2 pt-1 pb-1.5 text-[9.5px] font-medium text-muted-foreground/75">
              <span>Prompt templates</span>
              <span>Click to run</span>
            </div>
            <div className="grid grid-cols-1 gap-1 @min-[640px]:grid-cols-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSend(tpl.prompt)}
                  className="group flex cursor-pointer flex-col items-start rounded-[8.5px] bg-[#f7f7f9] px-2.5 py-2 text-left transition-colors hover:bg-[#eff0f4] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-foreground">
                      {tpl.title}
                    </span>
                    <span className="rounded-[5px] bg-white px-1.5 py-[1px] text-[8.5px] font-medium text-muted-foreground ring-1 ring-black/[0.06] dark:bg-white/[0.07] dark:ring-0">
                      {tpl.tag}
                    </span>
                  </div>
                  <span className="mt-0.5 line-clamp-1 text-[9.5px] text-muted-foreground">
                    {tpl.desc}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sculpted Single-Surface Floating Card + Transient Brushed-Metallic Moving Rim */}
      <div className="relative rounded-[17.5px] p-[1.5px]">
        {/* Transient Traveling Metallic Border Gradient (Auto-fades cleanly after ~2.4s) */}
        <AnimatePresence>
          {composerAura && (
            <motion.div
              key={composerAura.id}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[17.5px]"
            >
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2.35, ease: "linear", repeat: Infinity }}
                style={{
                  backgroundImage: METALLIC_AURAS[composerAura.kind].conic,
                }}
                className="absolute -inset-[120%] opacity-95"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isGenerating) {
              handleStopGenerating();
              return;
            }
            handleSend(draft);
          }}
          className={cn(
            "relative overflow-hidden rounded-[16px] border bg-white px-3.5 pt-3 pb-2.5 transition-all dark:border-transparent dark:bg-[#1b1b21]",
            composerAura
              ? "border-transparent"
              : "border-black/[0.085] focus-within:border-black/[0.16] dark:focus-within:bg-[#1f1f26]",
            centered
              ? "shadow-[0_12px_28px_-16px_rgba(15,23,42,0.12),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-none"
              : "shadow-[0_4px_16px_-10px_rgba(15,23,42,0.08),0_1px_2px_rgba(0,0,0,0.025)] dark:shadow-none"
          )}
        >
          {/* Subtle Inward Metallic Wash + Single Specular Sweep (Auto-fades with border) */}
          <AnimatePresence>
            {composerAura && (
              <motion.div
                key={`inner-${composerAura.id}`}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-0 rounded-[16px]"
                style={{
                  background: `radial-gradient(110% 78% at 50% 0%, ${METALLIC_AURAS[composerAura.kind].innerGlow} 0%, transparent 74%)`,
                }}
              >
                <motion.div
                  initial={{ x: "-60%", opacity: 0 }}
                  animate={{ x: "140%", opacity: [0, 0.85, 0] }}
                  transition={{ duration: 1.45, ease: SILK_EASE }}
                  style={{
                    background: `linear-gradient(105deg, transparent 20%, ${METALLIC_AURAS[composerAura.kind].sheen} 50%, transparent 80%)`,
                  }}
                  className="absolute inset-y-0 w-1/2"
                />
              </motion.div>
            )}
          </AnimatePresence>
        {/* Attached File Chips */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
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
                  className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#f4f5f7] px-2 py-0.5 text-[10px] font-medium text-foreground/85 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-0"
                >
                  <Paperclip className="size-2.5 text-muted-foreground" />
                  <span className="max-w-[140px] truncate">{att.name}</span>
                  <span className="text-[9px] text-muted-foreground/65 tabular-nums">
                    {att.size}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${att.name}`}
                    onClick={() => handleRemoveAttachment(att)}
                    className="grid size-3.5 cursor-pointer place-items-center rounded-[4px] text-muted-foreground transition-colors hover:bg-black/[0.08] hover:text-foreground dark:hover:bg-white/[0.14]"
                  >
                    <X className="size-2.5" strokeWidth={2.2} />
                  </button>
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Prompt Textarea or Voice Capture Waveform */}
        {isRecording ? (
          <div className="flex h-[38px] items-center justify-between px-1 pb-2">
            <div className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-rose-500" />
              <ShimmerStatus text="Listening to your voice..." />
            </div>
            <div className="flex items-center gap-[3px]">
              {[0.35, 0.85, 0.5, 1, 0.65, 0.9, 0.4].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ scaleY: [0.3, h, 0.3] }}
                  transition={{
                    duration: 0.65,
                    delay: i * 0.08,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="h-3.5 w-[2px] origin-center rounded-full bg-foreground/55"
                />
              ))}
            </div>
          </div>
        ) : (
          <textarea
            ref={inputRef}
            rows={centered ? 2 : 1}
            value={draft}
            onChange={(e) => {
              const v = e.target.value;
              setDraft(v);
              if (v === "/") setOpenMenu("templates");
              else if (openMenu === "templates" && !v.startsWith("/")) {
                setOpenMenu(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!isGenerating) handleSend(draft);
              }
            }}
            placeholder={
              centered
                ? `Ask ${activeModel.short} anything, or type / for templates...`
                : `Message ${activeModel.short}...`
            }
            className="no-scrollbar max-h-24 w-full resize-none bg-transparent px-0.5 pb-2 text-[12.5px] leading-[1.52] tracking-[-0.008em] text-foreground placeholder:text-muted-foreground/55 outline-none"
          />
        )}

        {/* Crisp Architectural Toolbar (ZERO Blue Capsules!) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {/* Left Quiet Controls: Attach | Web | Think | Style | Templates */}
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu(null);
                fileInputRef.current?.click();
              }}
              title="Attach file"
              className="grid size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
            >
              <Plus className="size-3.5" strokeWidth={2} />
            </button>

            {/* Architectural Web Toggle (Crisp 7.5px rounded tile + emerald micro-indicator dot) */}
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setWebSearchOn((w) => {
                  const next = !w;
                  if (next) triggerComposerAura("web");
                  return next;
                });
              }}
              title="Toggle web citations"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium transition-all",
                webSearchOn
                  ? "bg-[#f4f5f7] text-foreground ring-1 ring-black/[0.07] dark:bg-white/[0.09] dark:ring-0"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Globe className="size-3 opacity-75" strokeWidth={1.85} />
              <span>Web</span>
              {webSearchOn && (
                <span className="size-1.5 rounded-full bg-emerald-500" />
              )}
            </button>

            {/* Architectural Think Toggle (Crisp 7.5px rounded tile + warm amber dot) */}
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setDeepThinkOn((t) => {
                  const next = !t;
                  if (next) triggerComposerAura("think");
                  return next;
                });
              }}
              title="Toggle step-by-step reasoning"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium transition-all",
                deepThinkOn
                  ? "bg-[#f4f5f7] text-foreground ring-1 ring-black/[0.07] dark:bg-white/[0.09] dark:ring-0"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Lightbulb className="size-3 opacity-75" strokeWidth={1.85} />
              <span>Think</span>
              {deepThinkOn && (
                <span className="size-1.5 rounded-full bg-amber-500" />
              )}
            </button>

            <span className="mx-0.5 hidden h-3.5 w-px bg-black/[0.08] @min-[640px]:inline-block dark:bg-white/[0.09]" />

            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu((m) => (m === "tone" ? null : "tone"));
              }}
              title="Response style"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7.5px] px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                openMenu === "tone" && "bg-black/[0.05] text-foreground dark:bg-white/[0.08]"
              )}
            >
              <SlidersHorizontal className="size-3 opacity-70" strokeWidth={1.85} />
              <span className="hidden @min-[640px]:inline">{activeToneSpec.label}</span>
              <ChevronDown
                className={cn(
                  "size-2.5 opacity-55 transition-transform",
                  openMenu === "tone" && "rotate-180"
                )}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu((m) => (m === "templates" ? null : "templates"));
              }}
              title="Prompt templates (/)"
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                openMenu === "templates" && "bg-black/[0.055] text-foreground dark:bg-white/[0.08]"
              )}
            >
              <BookOpen className="size-3" strokeWidth={1.85} />
            </button>
          </div>

          {/* Right Controls: Word Count | Paused | Voice | Machined Tactile Keycap Send / Stop */}
          <div className="flex items-center gap-1.5">
            {wordCount > 0 && !isGenerating && (
              <span className="hidden text-[9.5px] text-muted-foreground/60 tabular-nums @min-[640px]:inline">
                {wordCount}w
              </span>
            )}

            <AnimatePresence>
              {pausedToast && !isGenerating && (
                <motion.span
                  initial={{ opacity: 0, x: 4, filter: "blur(2px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 3, filter: "blur(2px)" }}
                  transition={{ duration: 0.16 }}
                  className="text-[10px] font-medium text-muted-foreground"
                >
                  Paused
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleToggleVoice}
              title={isRecording ? "Stop voice input" : "Voice input"}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[7.5px] transition-colors",
                isRecording
                  ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Mic className="size-3.5" strokeWidth={1.85} />
            </button>

            {/* Minimal Compact Icon-Only Send / Orbital-Ring Stop Button */}
            <motion.button
              type="submit"
              whileTap={{ scale: 0.93 }}
              transition={SPRING_SNAPPY}
              disabled={!isGenerating && !canSubmit}
              aria-label={isGenerating ? "Stop response" : "Send message"}
              className={cn(
                "group/send relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-full transition-all disabled:cursor-not-allowed",
                isGenerating
                  ? "bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/25 hover:bg-amber-500/18 dark:text-amber-300 dark:ring-0"
                  : canSubmit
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
                      className="size-3.5 transition-transform group-hover/send:-translate-y-[0.5px]"
                      strokeWidth={2.2}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
        </form>
      </div>
    </motion.div>
  );

  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative flex h-[580px] w-full overflow-hidden bg-white font-sans select-none dark:bg-[#141416]",
          className
        )}
      >
        {/* DETAILED COLLAPSIBLE HISTORY SIDEBAR (SEARCH + ALL/PINNED + 2-LINE PREVIEW CARDS + MEMORY + PROFILE) */}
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
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 236, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              className="hidden h-full shrink-0 flex-col overflow-hidden border-r border-black/[0.055] bg-[#f8f9fa] @min-[700px]:flex dark:border-transparent dark:bg-[#0f0f12]"
            >
              {/* Sidebar Top Brand & New Keycap */}
              <div className="flex w-[236px] shrink-0 items-center justify-between px-3 pt-3 pb-2">
                <span className="flex items-center gap-2 text-[12px] font-medium tracking-[-0.022em] text-foreground">
                  <FadeWordmarkGlyph className="size-3.5 text-foreground/85" />
                  <span>Fade Chat</span>
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={handleNewChat}
                  title="Start new chat"
                  className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] border border-black/[0.08] bg-white px-2 text-[10px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-black/[0.14] hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:shadow-none dark:hover:border-transparent dark:hover:bg-[#222229]"
                >
                  <PenLine className="size-2.5" strokeWidth={1.9} />
                  <span>New</span>
                </motion.button>
              </div>

              {/* Search Input + All / Pinned Filter */}
              <div className="w-[236px] space-y-1.5 px-2.5 pb-2">
                <div className="flex h-7 items-center gap-1.5 rounded-[8px] border border-black/[0.06] bg-white px-2 text-muted-foreground transition-colors focus-within:border-black/[0.15] dark:border-transparent dark:bg-[#18181d] dark:focus-within:border-transparent dark:focus-within:bg-[#1e1e25]">
                  <Search className="size-3 shrink-0 opacity-60" strokeWidth={1.9} />
                  <input
                    type="text"
                    value={historyQuery}
                    onChange={(e) => setHistoryQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full bg-transparent text-[10.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
                  />
                  {historyQuery ? (
                    <button
                      type="button"
                      onClick={() => setHistoryQuery("")}
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-2.5" />
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 text-[8.5px] text-muted-foreground/65 dark:bg-white/[0.06]">
                      ⌘K
                    </span>
                  )}
                </div>

                <LayoutGroup id={`${uid}-sb-filter`}>
                  <div className="grid grid-cols-2 gap-0.5 rounded-[7.5px] bg-black/[0.04] p-[2px] dark:bg-white/[0.045]">
                    {(
                      [
                        { id: "all" as const, label: `All (${sessions.length})` },
                        {
                          id: "pinned" as const,
                          label: `Pinned (${sessions.filter((s) => s.pinned).length})`,
                        },
                      ] as const
                    ).map((f) => {
                      const active = sidebarFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) playSound("tick");
                            setSidebarFilter(f.id);
                          }}
                          className={cn(
                            "relative h-5.5 cursor-pointer rounded-[5.5px] text-[9.5px] font-medium tabular-nums transition-colors",
                            active
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${uid}-sb-pill`}
                              transition={SPRING_SNAPPY}
                              className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.05] dark:bg-[#23232b] dark:ring-0"
                            />
                          )}
                          <span className="relative z-10">{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Detailed 2-Line Preview Thread Cards (Pinned / Today / Yesterday) */}
              <div className="no-scrollbar w-[236px] flex-1 overflow-y-auto px-2 pb-3">
                {groupedSessions.length === 0 ? (
                  <p className="px-2 py-8 text-center text-[10.5px] text-muted-foreground/70">
                    No conversations match
                  </p>
                ) : (
                  <div className="space-y-3">
                    {groupedSessions.map((grp) => (
                      <div key={grp.label}>
                        <div className="mb-1 flex items-center justify-between px-2 text-[9px] font-medium text-muted-foreground/65">
                          <span>{grp.label}</span>
                          <span className="tabular-nums opacity-65">{grp.items.length}</span>
                        </div>
                        <div className="space-y-1">
                          <AnimatePresence initial={false}>
                            {grp.items.map((sess) => {
                              const active = sess.id === activeSessionId;
                              return (
                                <motion.div
                                  key={sess.id}
                                  ref={(el) => {
                                    if (el) sidebarNodesRef.current.set(sess.id, el);
                                    else sidebarNodesRef.current.delete(sess.id);
                                  }}
                                  layout
                                  initial={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                  exit={{
                                    opacity: 0,
                                    height: 0,
                                    overflow: "hidden",
                                    transition: {
                                      opacity: { duration: 0.04 },
                                      height: { duration: 0.24, delay: 0.16, ease: SILK_EASE },
                                    },
                                  }}
                                  transition={{ duration: 0.2, ease: SILK_EASE }}
                                  className={cn(
                                    "group relative flex w-full items-start gap-2 rounded-[9px] px-2 py-1.5 transition-all",
                                    active
                                      ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.045)] ring-1 ring-black/[0.065] dark:bg-[#1b1b22] dark:shadow-none dark:ring-0"
                                      : "hover:bg-black/[0.035] dark:hover:bg-white/[0.045]"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5.5px] transition-colors",
                                      active
                                        ? "bg-[#f2f3f6] text-foreground dark:bg-white/[0.09]"
                                        : "bg-black/[0.035] text-muted-foreground/75 dark:bg-white/[0.05]"
                                    )}
                                  >
                                    <SessionGlyph kind={sess.icon} />
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!interactive) return;
                                      if (soundEnabled) playSound("tick");
                                      clearTimers();
                                      setPendingUserText(null);
                                      setPendingAttachments([]);
                                      setEditingPairId(null);
                                      setRenamingTitle(false);
                                      setActiveSessionId(sess.id);
                                    }}
                                    className="min-w-0 flex-1 cursor-pointer text-left"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={cn(
                                          "truncate text-[11px] tracking-[-0.012em]",
                                          active
                                            ? "font-medium text-foreground"
                                            : "text-foreground/80 group-hover:text-foreground"
                                        )}
                                      >
                                        {sess.title}
                                      </span>
                                    </div>
                                    <span className="mt-[1px] block truncate text-[9.5px] text-muted-foreground/70">
                                      {sess.preview}
                                    </span>
                                  </button>

                                  {/* Clean Right Slot: Persistent Pinned Indicator + Timestamp (Swaps Inline to Pin / Cross on Hover — Zero Overlap!) */}
                                  <div className="mt-0.5 flex shrink-0 items-center">
                                    <div className="flex items-center gap-1 group-hover:hidden">
                                      {sess.pinned && (
                                        <Pin
                                          className="size-2.5 fill-amber-500/80 text-amber-500"
                                          strokeWidth={2}
                                        />
                                      )}
                                      <span className="text-[9px] text-muted-foreground/50 tabular-nums">
                                        {sess.updatedAt}
                                      </span>
                                    </div>
                                    <div className="hidden items-center gap-0.5 group-hover:flex">
                                      <button
                                        type="button"
                                        aria-label={sess.pinned ? "Unpin chat" : "Pin chat"}
                                        title={sess.pinned ? "Unpin chat" : "Pin chat"}
                                        onClick={(e) => handleTogglePin(sess.id, e)}
                                        className={cn(
                                          "grid size-5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.09]",
                                          sess.pinned
                                            ? "text-amber-500"
                                            : "text-muted-foreground hover:text-foreground"
                                        )}
                                      >
                                        <Pin
                                          className={cn(
                                            "size-2.5",
                                            sess.pinned && "fill-amber-500/80"
                                          )}
                                          strokeWidth={2}
                                        />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Delete ${sess.title}`}
                                        title="Delete chat"
                                        onClick={(e) => handleDeleteSession(sess, e)}
                                        className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                                      >
                                        <X className="size-2.5" strokeWidth={2.1} />
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Detailed Bottom Sidebar Section: Memory Toggle + Compact Profile Row */}
              <div className="w-[236px] shrink-0 space-y-2 border-t border-black/[0.055] px-2.5 py-2.5 dark:border-white/[0.04]">
                {/* Interactive Chat Memory Switch */}
                <button
                  type="button"
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setMemoryOn((m) => !m);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2 py-1.5 text-[10.5px] transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.045]"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground/80">
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors",
                        memoryOn ? "bg-emerald-500" : "bg-muted-foreground/35"
                      )}
                    />
                    <span>Chat memory</span>
                  </span>
                  <span
                    className={cn(
                      "relative inline-flex h-4 w-7 items-center rounded-full p-[2px] transition-colors",
                      memoryOn
                        ? "bg-emerald-500/85"
                        : "bg-black/[0.12] dark:bg-white/[0.14]"
                    )}
                  >
                    <motion.span
                      layout
                      transition={SPRING_SNAPPY}
                      className={cn(
                        "size-3 rounded-full bg-white shadow-xs",
                        memoryOn ? "ml-auto" : "mr-auto"
                      )}
                    />
                  </span>
                </button>

                {/* Clean Compact Profile Row (Distinct from AI Workspace's Double-Box Token Card) */}
                <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <img
                      src={USER_AVATAR_URL}
                      alt="Vikas"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://github.com/shadcn.png";
                      }}
                      className="size-6 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-0"
                    />
                    <div className="min-w-0 leading-[1.2]">
                      <span className="block truncate text-[11px] font-medium tracking-[-0.014em] text-foreground">
                        Vikas
                      </span>
                      <span className="block truncate text-[9px] text-muted-foreground/70">
                        Personal workspace
                      </span>
                    </div>
                  </div>
                  <span className="badge-pro shrink-0 !rounded-[5px] !px-1.5 !py-[1px] !text-[8.5px]">
                    Pro
                  </span>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        </div>

        {/* MAIN CONVERSATION STAGE */}
        <div className="flex h-full min-w-0 flex-1 flex-col bg-white dark:bg-[#141416]">
          {/* TOP HEADER: Sidebar Toggle + MODEL SELECTOR + Inline Rename + Export */}
          <header
            ref={headerRef}
            className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-black/[0.045] px-3.5 py-2 @min-[640px]:px-5 dark:border-white/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => {
                setSidebarOpen(true);
                setMobileNav(true);
              }}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground @min-[700px]:hidden dark:hover:bg-white/[0.07]"
              >
                <MenuIcon className="size-3.5" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setSidebarOpen((o) => !o);
                }}
                title={sidebarOpen ? "Hide history sidebar" : "Show history sidebar"}
                className={cn(
                  "hidden size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground @min-[700px]:grid dark:hover:bg-white/[0.06]",
                  sidebarOpen && "text-foreground"
                )}
              >
                <PanelLeft className="size-3.5" strokeWidth={1.8} />
              </button>

              {/* MODEL SELECTOR IN TOP BAR (Authentic Brand SVGs!) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setOpenMenu((m) => (m === "model" ? null : "model"));
                  }}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[11.5px] font-medium tracking-[-0.015em] text-foreground transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
                    openMenu === "model" && "bg-black/[0.05] dark:bg-white/[0.08]"
                  )}
                >
                  <ModelGlyph id={modelId} className="size-3.5" />
                  <span>{activeModel.short}</span>
                  <ChevronDown
                    className={cn(
                      "size-3 text-muted-foreground/65 transition-transform",
                      openMenu === "model" && "rotate-180"
                    )}
                    strokeWidth={2}
                  />
                </button>

                <AnimatePresence>
                  {openMenu === "model" && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.14, ease: SILK_EASE }}
                      className="absolute top-8.5 left-0 z-40 w-60 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none"
                    >
                      <div className="px-2 pt-0.5 pb-1 text-[9.5px] font-medium text-muted-foreground/70">
                        Select model
                      </div>
                      {MODELS.map((m) => {
                        const sel = modelId === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              if (soundEnabled) playSound("tick");
                              setModelId(m.id);
                              setOpenMenu(null);
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-start justify-between gap-2 rounded-[8.5px] px-2 py-1.5 text-left transition-colors",
                              sel
                                ? "bg-[#f3f4f6] text-foreground dark:bg-white/[0.08]"
                                : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.05]"
                            )}
                          >
                            <div className="flex min-w-0 items-start gap-2">
                              <span className="mt-0.5 shrink-0">
                                <ModelGlyph id={m.id} className="size-3.5" />
                              </span>
                              <div className="min-w-0">
                                <span className="block truncate text-[11px] font-medium text-foreground">
                                  {m.name}
                                </span>
                                <span className="block truncate text-[9.5px] text-muted-foreground/80">
                                  {m.desc}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-[4.5px] bg-black/[0.045] px-1.5 py-[1px] text-[8.5px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                              {m.tag}
                            </span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!isEmptyChat && (
                <>
                  <span className="hidden text-muted-foreground/30 @min-[640px]:inline">/</span>
                  {renamingTitle ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCommitRename();
                      }}
                      className="hidden @min-[640px]:block"
                    >
                      <input
                        autoFocus
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        onBlur={handleCommitRename}
                        className="h-6 w-40 rounded-[6px] border border-black/[0.15] bg-white px-2 text-[11px] font-medium text-foreground outline-none dark:border-transparent dark:bg-[#1f1f27]"
                      />
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        setTitleDraft(activeSession.title);
                        setRenamingTitle(true);
                      }}
                      title="Click to rename conversation"
                      className="group hidden min-w-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-black/[0.035] hover:text-foreground @min-[640px]:inline-flex dark:hover:bg-white/[0.05]"
                    >
                      <span className="max-w-[160px] truncate">{activeSession.title}</span>
                      <Pencil className="size-2.5 opacity-0 transition-opacity group-hover:opacity-70" />
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {!isEmptyChat && (
                <>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    title="Copy full chat as Markdown"
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
                  >
                    {copiedId === "export-md" ? (
                      <>
                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                        <span className="text-emerald-700 dark:text-emerald-400">Copied MD</span>
                      </>
                    ) : (
                      <>
                        <Download className="size-3" strokeWidth={1.85} />
                        <span className="hidden @min-[640px]:inline">Export</span>
                      </>
                    )}
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={handleNewChat}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7.5px] border border-black/[0.08] bg-white px-2.5 text-[10.5px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#f6f7f9] hover:text-foreground dark:border-transparent dark:bg-[#1c1c22] dark:shadow-none dark:hover:bg-[#24242c]"
                  >
                    <Plus className="size-3" strokeWidth={2.1} />
                    <span>New chat</span>
                  </motion.button>
                </>
              )}
            </div>
          </header>

          {/* HERO-TO-DOCK CONVERSATION BODY */}
          <LayoutGroup id={`${uid}-chat-stage`}>
            {isEmptyChat ? (
              /* CLEAN MINIMAL CENTERED HERO NEW-CHAT (NO BIG BOXES, NO CLUTTER!) */
              <div className="flex flex-1 flex-col items-center justify-center px-4 pb-8 @min-[640px]:px-6">
                <motion.div
                  key="hero-heading"
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.25, ease: SILK_EASE }}
                  className="mb-5 text-center"
                >
                  <div className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-medium text-muted-foreground/80">
                    <ModelGlyph id={modelId} className="size-3.5" />
                    <span>{activeModel.name}</span>
                    <span className="opacity-35">·</span>
                    <span>{memoryOn ? "Memory on" : "Incognito"}</span>
                  </div>
                  <h3 className="text-[22px] font-medium tracking-[-0.034em] text-foreground">
                    What are we exploring?
                  </h3>
                </motion.div>

                {renderComposer(true)}

                {/* 4 Ultra-Minimal Single-Line Architectural Prompt Chips (ZERO Heavy 3-Row Box!) */}
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.26, delay: 0.05, ease: SILK_EASE }}
                  className="mt-4 flex w-full max-w-[548px] flex-wrap items-center justify-center gap-1.5"
                >
                  {HERO_CHIPS.map((chip) => {
                    const Icon = chip.icon;
                    return (
                      <motion.button
                        key={chip.label}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSend(chip.prompt)}
                        className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border border-black/[0.065] bg-[#fafafa] px-2.5 text-[11px] font-medium tracking-[-0.01em] text-foreground/80 transition-all hover:border-black/[0.13] hover:bg-white hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:hover:border-transparent dark:hover:bg-[#22222a]"
                      >
                        <Icon
                          className="size-3 text-muted-foreground/75 transition-colors group-hover:text-foreground"
                          strokeWidth={1.8}
                        />
                        <span>{chip.label}</span>
                        <ArrowUpRight
                          className="size-2.5 text-muted-foreground/45 transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:text-foreground"
                          strokeWidth={2}
                        />
                      </motion.button>
                    );
                  })}
                </motion.div>
              </div>
            ) : (
              /* ACTIVE CONVERSATION STREAM + FLOATING BOTTOM COMPOSER */
              <>
                <div
                  ref={scrollRef}
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 92%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 92%, transparent 100%)",
                  }}
                  className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 @min-[640px]:px-6"
                >
                  <div className="mx-auto max-w-[584px] space-y-6">
                    <AnimatePresence initial={false}>
                      {activeSession.pairs.map((pair, pairIdx) => {
                        const activeVersion =
                          pair.versions[pair.activeVersionIdx] ?? pair.versions[0];
                        const activeRefine = pair.activeRefine ?? "default";
                        const isEditing = editingPairId === pair.id;
                        const isLatestPair = pairIdx === activeSession.pairs.length - 1;
                        const traceKey = `${pair.id}-${activeVersion.id}`;

                        return (
                          <motion.div
                            key={pair.id}
                            layout="position"
                            initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{
                              opacity: 0,
                              scale: 0.985,
                              filter: "blur(6px)",
                              height: 0,
                              overflow: "hidden",
                              transition: { duration: 0.25, ease: SILK_EASE },
                            }}
                            transition={{ duration: 0.24, ease: SILK_EASE }}
                            className="group/pair space-y-4"
                          >
                            {/* USER TURN — WARM NEUTRAL ARCHITECTURAL BUBBLE + INLINE EDIT */}
                            <div className="flex items-start justify-end gap-1.5">
                              {!isEditing && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!interactive || isGenerating) return;
                                    if (soundEnabled) playSound("tick");
                                    setEditingPairId(pair.id);
                                    setEditingDraft(pair.userText);
                                  }}
                                  title="Edit prompt & re-run"
                                  className="mt-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground/60 opacity-0 transition-all hover:bg-black/[0.045] hover:text-foreground group-hover/pair:opacity-100 dark:hover:bg-white/[0.07]"
                                >
                                  <Pencil className="size-2.5" strokeWidth={1.9} />
                                </button>
                              )}

                              {isEditing ? (
                                <div className="w-full max-w-[86%] rounded-[14px] border border-black/[0.14] bg-white p-2.5 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.14)] dark:border-transparent dark:bg-[#1e1e25] dark:shadow-none">
                                  <textarea
                                    autoFocus
                                    rows={2}
                                    value={editingDraft}
                                    onChange={(e) => setEditingDraft(e.target.value)}
                                    className="w-full resize-none bg-transparent text-[12px] leading-[1.5] text-foreground outline-none"
                                  />
                                  <div className="mt-2 flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingPairId(null)}
                                      className="cursor-pointer rounded-[7px] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEditedPrompt(pair.id)}
                                      className="cursor-pointer rounded-[7px] border border-black/[0.12] bg-gradient-to-b from-white to-[#f1f2f5] px-2.5 py-1 text-[10.5px] font-medium text-foreground shadow-[0_1px_0_rgba(15,23,42,0.08)] dark:border-transparent dark:from-[#2a2b34] dark:to-[#22232b] dark:shadow-none"
                                    >
                                      Update & run
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#f3f4f6] px-3.5 py-2 text-[12px] leading-[1.52] tracking-[-0.008em] text-foreground ring-1 ring-black/[0.045] dark:bg-[#202028] dark:ring-0">
                                  {pair.attachments && pair.attachments.length > 0 && (
                                    <div className="mb-1.5 flex flex-wrap gap-1">
                                      {pair.attachments.map((att) => (
                                        <span
                                          key={att.id}
                                          className="inline-flex items-center gap-1 rounded-[6px] bg-white/85 px-2 py-0.5 text-[9.5px] font-medium text-foreground/80 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-0"
                                        >
                                          <Paperclip className="size-2.5 opacity-65" />
                                          <span className="max-w-[130px] truncate">{att.name}</span>
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <span>{pair.userText}</span>
                                </div>
                              )}
                            </div>

                            {/* ASSISTANT TURN — DETAILED STRUCTURED RESPONSE (Unboxed Clean Model Glyph!) */}
                            <div className="flex items-start gap-2.5">
                              <span className="mt-1 shrink-0">
                                <ModelGlyph id={activeVersion.model} className="size-4" />
                              </span>

                              <div className="min-w-0 flex-1">
                                {/* Optional Collapsible Reasoning Trace */}
                                {activeVersion.steps && activeVersion.steps.length > 0 && (
                                  <div className="mb-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setExpandedTrace((prev) => ({
                                          ...prev,
                                          [traceKey]: !prev[traceKey],
                                        }));
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-medium text-muted-foreground/85 transition-colors hover:text-foreground"
                                    >
                                      <span>
                                        Reasoned for {activeVersion.thoughtTime ?? "0.8s"} ·{" "}
                                        {activeVersion.steps.length} checks
                                      </span>
                                      <ChevronRight
                                        className={cn(
                                          "size-2.5 transition-transform",
                                          expandedTrace[traceKey] && "rotate-90"
                                        )}
                                        strokeWidth={2.1}
                                      />
                                    </button>

                                    <AnimatePresence initial={false}>
                                      {expandedTrace[traceKey] && (
                                        <motion.div
                                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                          animate={{ opacity: 1, height: "auto", marginTop: 5 }}
                                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                          transition={{ duration: 0.16, ease: SILK_EASE }}
                                          className="overflow-hidden"
                                        >
                                          <div className="space-y-1 border-l border-black/[0.08] pl-2.5 text-[10.5px] text-muted-foreground dark:border-white/[0.09]">
                                            {activeVersion.steps.map((st) => (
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
                                                <span className="shrink-0 text-[9.5px] opacity-60 tabular-nums">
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

                                {/* Refinable Response Body */}
                                <AnimatePresence mode="wait" initial={false}>
                                  {activeRefine === "bullets" && activeVersion.bulletReply ? (
                                    <motion.ul
                                      key={`${activeVersion.id}-bullets`}
                                      initial={{ opacity: 0, filter: "blur(3px)" }}
                                      animate={{ opacity: 1, filter: "blur(0px)" }}
                                      exit={{ opacity: 0, filter: "blur(3px)" }}
                                      transition={{ duration: 0.18, ease: SILK_EASE }}
                                      className="space-y-1.5 text-[12.5px] leading-[1.56] tracking-[-0.008em] text-foreground/90"
                                    >
                                      {activeVersion.bulletReply.map((b, bIdx) => (
                                        <li key={bIdx} className="flex items-start gap-2">
                                          <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-foreground/45" />
                                          <span>{b}</span>
                                        </li>
                                      ))}
                                    </motion.ul>
                                  ) : (
                                    <motion.p
                                      key={`${activeVersion.id}-${activeRefine}`}
                                      initial={{ opacity: 0, filter: "blur(3px)" }}
                                      animate={{ opacity: 1, filter: "blur(0px)" }}
                                      exit={{ opacity: 0, filter: "blur(3px)" }}
                                      transition={{ duration: 0.18, ease: SILK_EASE }}
                                      className="text-[12.5px] leading-[1.6] tracking-[-0.008em] text-foreground/92"
                                    >
                                      <StreamParagraph
                                        text={
                                          activeRefine === "shorter" && activeVersion.shorterReply
                                            ? activeVersion.shorterReply
                                            : activeVersion.reply
                                        }
                                        animate={Boolean(
                                          pair.stream && activeRefine === "default" && interactive
                                        )}
                                      />
                                    </motion.p>
                                  )}
                                </AnimatePresence>

                                {/* Clickable Citation Sources (Architectural 7px tags, zero blue capsules!) */}
                                {activeVersion.sources && activeVersion.sources.length > 0 && (
                                  <div className="mt-2.5 space-y-1.5">
                                    <div className="flex flex-wrap gap-1.5">
                                      {activeVersion.sources.map((src) => {
                                        const expanded = activeSourceId === src.id;
                                        return (
                                          <button
                                            key={src.id}
                                            type="button"
                                            onClick={() => {
                                              if (soundEnabled) playSound("tick");
                                              setActiveSourceId(expanded ? null : src.id);
                                            }}
                                            className={cn(
                                              "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                                              expanded
                                                ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.11] dark:bg-white/[0.12] dark:ring-0"
                                                : "bg-[#f7f7f9] text-muted-foreground ring-1 ring-black/[0.05] hover:text-foreground dark:bg-white/[0.06] dark:ring-0"
                                            )}
                                          >
                                            <Globe className="size-2.5 opacity-65" />
                                            <span>{src.domain}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <AnimatePresence initial={false}>
                                      {activeVersion.sources.map((src) =>
                                        activeSourceId === src.id ? (
                                          <motion.div
                                            key={`ex-${src.id}`}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.16, ease: SILK_EASE }}
                                            className="overflow-hidden"
                                          >
                                            <div className="rounded-[9px] bg-[#f7f8fa] px-3 py-2 text-[10.5px] leading-[1.5] text-muted-foreground ring-1 ring-black/[0.06] dark:bg-[#1c1c23] dark:ring-0">
                                              <span className="block font-medium text-foreground/90">
                                                {src.title}
                                              </span>
                                              <span className="mt-0.5 block">{src.excerpt}</span>
                                            </div>
                                          </motion.div>
                                        ) : null
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}

                                {/* Structured Comparison Table + Copy CSV */}
                                {activeVersion.table && (
                                  <div className="mt-3 overflow-hidden rounded-[10px] border border-black/[0.06] bg-[#fafafa] dark:border-transparent dark:bg-[#1b1b21]">
                                    <div className="flex items-center justify-between border-b border-black/[0.05] px-3 py-1.5 text-[10px] font-medium text-muted-foreground dark:border-white/[0.04]">
                                      <span>{activeVersion.table.title}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const csv = [
                                            activeVersion.table!.headers.join(","),
                                            ...activeVersion.table!.rows.map(
                                              (r) => `${r.segment},${r.metric},${r.delta}`
                                            ),
                                          ].join("\n");
                                          handleCopy(`tbl-${activeVersion.id}`, csv);
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[9.5px] transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                                      >
                                        {copiedId === `tbl-${activeVersion.id}` ? (
                                          <>
                                            <Check className="size-2.5 text-emerald-600" strokeWidth={2.5} />
                                            <span>Copied CSV</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="size-2.5" strokeWidth={1.85} />
                                            <span>Copy CSV</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                    <div className="divide-y divide-black/[0.045] text-[11px] dark:divide-white/[0.05]">
                                      <div className="grid grid-cols-3 px-3 py-1.5 text-[9.5px] font-medium text-muted-foreground/75">
                                        <span>{activeVersion.table.headers[0]}</span>
                                        <span className="text-right">{activeVersion.table.headers[1]}</span>
                                        <span className="text-right">{activeVersion.table.headers[2]}</span>
                                      </div>
                                      {activeVersion.table.rows.map((r) => (
                                        <div
                                          key={r.segment}
                                          className="grid grid-cols-3 items-center px-3 py-1.5 tabular-nums"
                                        >
                                          <span className="font-medium text-foreground/90">
                                            {r.segment}
                                          </span>
                                          <span className="text-right text-foreground/85">
                                            {r.metric}
                                          </span>
                                          <span
                                            className={cn(
                                              "text-right font-medium",
                                              r.positive
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-rose-600 dark:text-rose-400"
                                            )}
                                          >
                                            {r.delta}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Interactive Checkable Action Plan + Inline Add Step */}
                                {activeVersion.checklist && activeVersion.checklist.length > 0 && (
                                  <div className="mt-3 rounded-[10px] border border-black/[0.06] bg-white p-2 dark:border-transparent dark:bg-[#1b1b21]">
                                    <div className="mb-1.5 flex items-center justify-between px-1.5 text-[10px] font-medium text-muted-foreground">
                                      <span>Action plan</span>
                                      <div className="flex items-center gap-2 tabular-nums">
                                        <span>
                                          {activeVersion.checklist.filter((c) => c.done).length}/
                                          {activeVersion.checklist.length} done
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setAddingStepPairId(
                                              addingStepPairId === pair.id ? null : pair.id
                                            )
                                          }
                                          className="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium text-foreground/75 transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                                        >
                                          <Plus className="size-2.5" strokeWidth={2.2} />
                                          <span>Add</span>
                                        </button>
                                      </div>
                                    </div>
                                    <div className="space-y-1">
                                      {activeVersion.checklist.map((item) => (
                                        <button
                                          key={item.id}
                                          type="button"
                                          onClick={() =>
                                            handleToggleChecklist(pair.id, activeVersion.id, item.id)
                                          }
                                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-1.5 py-1 text-left text-[11px] transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                                        >
                                          <span className="flex min-w-0 items-center gap-2">
                                            <span
                                              className={cn(
                                                "grid size-3.5 shrink-0 place-items-center rounded-[4px] border transition-colors",
                                                item.done
                                                  ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500"
                                                  : "border-black/[0.18] dark:border-white/[0.22]"
                                              )}
                                            >
                                              {item.done && <Check className="size-2.5" strokeWidth={2.8} />}
                                            </span>
                                            <span
                                              className={cn(
                                                "truncate transition-colors",
                                                item.done
                                                  ? "text-muted-foreground line-through"
                                                  : "text-foreground/90"
                                              )}
                                            >
                                              {item.label}
                                            </span>
                                          </span>
                                          <span className="shrink-0 rounded-[4px] bg-black/[0.04] px-1.5 py-[1px] text-[9px] text-muted-foreground tabular-nums dark:bg-white/[0.06]">
                                            {item.eta}
                                          </span>
                                        </button>
                                      ))}
                                    </div>

                                    <AnimatePresence initial={false}>
                                      {addingStepPairId === pair.id && (
                                        <motion.form
                                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                          animate={{ opacity: 1, height: "auto", marginTop: 6 }}
                                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                          onSubmit={(e) => {
                                            e.preventDefault();
                                            handleAddChecklistStep(pair.id, activeVersion.id);
                                          }}
                                          className="flex items-center gap-1.5 overflow-hidden px-1"
                                        >
                                          <input
                                            autoFocus
                                            value={newStepText}
                                            onChange={(e) => setNewStepText(e.target.value)}
                                            placeholder="Add custom action item..."
                                            className="h-6.5 flex-1 rounded-[6px] border border-black/[0.09] bg-[#fafafa] px-2 text-[10.5px] text-foreground outline-none focus:border-black/[0.2] dark:border-transparent dark:bg-[#141418]"
                                          />
                                          <button
                                            type="submit"
                                            className="h-6.5 cursor-pointer rounded-[6px] border border-black/[0.12] bg-gradient-to-b from-white to-[#f1f2f5] px-2.5 text-[10px] font-medium text-foreground dark:border-transparent dark:from-[#2a2b34] dark:to-[#22232b]"
                                          >
                                            Add
                                          </button>
                                        </motion.form>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}

                                {/* Recessed Gliding Refine Switcher + Version Pager + Quiet Actions */}
                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    {(activeVersion.shorterReply || activeVersion.bulletReply) && (
                                      <LayoutGroup id={`${uid}-refine-${pair.id}`}>
                                        <div className="inline-flex items-center gap-0.5 rounded-[7.5px] bg-[#f2f3f6] p-[2px] dark:bg-white/[0.055]">
                                          {(
                                            [
                                              { id: "default" as const, label: "Full" },
                                              { id: "shorter" as const, label: "Shorter" },
                                              { id: "bullets" as const, label: "Bullets" },
                                            ] as const
                                          ).map((rf) => {
                                            const sel = activeRefine === rf.id;
                                            return (
                                              <button
                                                key={rf.id}
                                                type="button"
                                                onClick={() => handleSetRefine(pair.id, rf.id)}
                                                className={cn(
                                                  "relative cursor-pointer rounded-[5.5px] px-2 py-[2px] text-[10px] font-medium transition-colors",
                                                  sel
                                                    ? "text-foreground"
                                                    : "text-muted-foreground hover:text-foreground"
                                                )}
                                              >
                                                {sel && (
                                                  <motion.span
                                                    layoutId={`${uid}-refine-pill-${pair.id}`}
                                                    transition={SPRING_SNAPPY}
                                                    className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05] dark:bg-[#262630] dark:ring-0"
                                                  />
                                                )}
                                                <span className="relative z-10">{rf.label}</span>
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </LayoutGroup>
                                    )}

                                    {pair.versions.length > 1 && (
                                      <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-[#f4f5f7] px-1.5 py-[2px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
                                        <button
                                          type="button"
                                          disabled={pair.activeVersionIdx === 0}
                                          onClick={() => handleCycleVersion(pair.id, -1)}
                                          className="grid size-4 cursor-pointer place-items-center rounded-[4px] hover:text-foreground disabled:opacity-30"
                                        >
                                          <ChevronLeft className="size-2.5" />
                                        </button>
                                        <span>
                                          {pair.activeVersionIdx + 1}/{pair.versions.length}
                                        </span>
                                        <button
                                          type="button"
                                          disabled={pair.activeVersionIdx === pair.versions.length - 1}
                                          onClick={() => handleCycleVersion(pair.id, 1)}
                                          className="grid size-4 cursor-pointer place-items-center rounded-[4px] hover:text-foreground disabled:opacity-30"
                                        >
                                          <ChevronRight className="size-2.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {/* Subtle Utility Actions */}
                                  <div className="flex items-center gap-0.5 text-muted-foreground/55">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(`cp-${pair.id}`, activeVersion.reply)}
                                      title="Copy reply"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                                    >
                                      {copiedId === `cp-${pair.id}` ? (
                                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                                      ) : (
                                        <Copy className="size-3" strokeWidth={1.8} />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRegeneratePair(pair.id)}
                                      title="Regenerate new version"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                                    >
                                      <RotateCcw className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setFeedback((p) => ({
                                          ...p,
                                          [pair.id]: p[pair.id] === "up" ? undefined! : "up",
                                        }));
                                      }}
                                      title="Helpful"
                                      className={cn(
                                        "grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                        feedback[pair.id] === "up" && "text-emerald-600 dark:text-emerald-400"
                                      )}
                                    >
                                      <ThumbsUp className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setFeedback((p) => ({
                                          ...p,
                                          [pair.id]: p[pair.id] === "down" ? undefined! : "down",
                                        }));
                                      }}
                                      title="Not helpful"
                                      className={cn(
                                        "grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                        feedback[pair.id] === "down" && "text-rose-600 dark:text-rose-400"
                                      )}
                                    >
                                      <ThumbsDown className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemovePair(pair.id)}
                                      title="Remove exchange"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover/pair:opacity-100 dark:hover:text-rose-400"
                                    >
                                      <Trash2 className="size-3" strokeWidth={1.75} />
                                    </button>
                                  </div>
                                </div>

                                {/* 1-Click Architectural Follow-Up Chips (ZERO Blue Capsules!) */}
                                {isLatestPair &&
                                  !isGenerating &&
                                  activeVersion.followUps &&
                                  activeVersion.followUps.length > 0 && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                      transition={{ duration: 0.24, delay: 0.12, ease: SILK_EASE }}
                                      className="mt-3 flex flex-wrap gap-1.5"
                                    >
                                      {activeVersion.followUps.map((sug) => (
                                        <button
                                          key={sug}
                                          type="button"
                                          onClick={() => handleSend(sug)}
                                          className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-black/[0.06] bg-[#fafafa] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:border-black/[0.12] hover:bg-white hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:hover:border-transparent dark:hover:bg-[#23232b]"
                                        >
                                          <span>{sug}</span>
                                          <ArrowUpRight className="size-2.5 opacity-55" />
                                        </button>
                                      ))}
                                    </motion.div>
                                  )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {/* PENDING LIVE EXCHANGE */}
                    {pendingUserText && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                      >
                        <div className="flex justify-end">
                          <div className="max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#f3f4f6] px-3.5 py-2 text-[12px] leading-[1.52] text-foreground ring-1 ring-black/[0.045] dark:bg-[#202028] dark:ring-0">
                            {pendingAttachments.length > 0 && (
                              <div className="mb-1.5 flex flex-wrap gap-1">
                                {pendingAttachments.map((att) => (
                                  <span
                                    key={att.id}
                                    className="inline-flex items-center gap-1 rounded-[6px] bg-white/85 px-2 py-0.5 text-[9.5px] font-medium text-foreground/80 ring-1 ring-black/[0.06] dark:bg-white/[0.08]"
                                  >
                                    <Paperclip className="size-2.5 opacity-65" />
                                    <span>{att.name}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                            <span>{pendingUserText}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="shrink-0">
                            <motion.span
                              animate={{ opacity: [0.35, 1, 0.35] }}
                              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                            >
                              <ModelGlyph id={modelId} className="size-4" />
                            </motion.span>
                          </span>
                          <ShimmerStatus
                            text={
                              webSearchOn && deepThinkOn
                                ? `${activeModel.short} is searching & reasoning...`
                                : deepThinkOn
                                  ? `${activeModel.short} is reasoning...`
                                  : `${activeModel.short} is drafting...`
                            }
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {renderComposer(false)}
              </>
            )}
          </LayoutGroup>
        </div>
      </div>
    </div>
  );
}
