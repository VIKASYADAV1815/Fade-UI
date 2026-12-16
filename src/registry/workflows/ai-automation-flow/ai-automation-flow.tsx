"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Play, RotateCcw } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playStagePass,
  playWorkflowDone,
  playWorkflowTick,
} from "./audio";

export type AutomationPresetId = "leads" | "pr";
export type StageStatus = "idle" | "running" | "done" | "skipped";

export interface AiAutomationFlowProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  interactive?: boolean;
  onRunComplete?: (payload: { preset: AutomationPresetId; passed: number }) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_TAB = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.78,
};

// Exact spatial coordinate geometry with generous horizontal padding (ZERO left/right edge clipping!)
const CANVAS_W = 720;
const CANVAS_H = 304;
const CENTER_Y = 152;
const ACTION_YS = [48, 152, 256] as const;

const TRIG_X = 6;
const TRIG_W = 192; // right port x = 198

const AGENT_X = 240;
const AGENT_W = 220; // left port x = 240, right port x = 460

const ACT_X = 502;
const ACT_W = 212; // left port x = 502, right edge = 714 (6px margin!)

/* ============================================================================
   CALIBRATED SHIMMER, BLUR-MORPH & WORD-BY-WORD STREAMING PRIMITIVES
   ============================================================================ */
function ShimmerLabel({
  text,
  active,
  isDark,
  className = "",
}: {
  text: string;
  active: boolean;
  isDark: boolean;
  className?: string;
}) {
  if (!active) {
    return <span className={className}>{text}</span>;
  }
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #71717a 26%, #ffffff 50%, #71717a 74%)"
          : "linear-gradient(100deg, #94a3b8 26%, #0f172a 50%, #94a3b8 74%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className={className}
    >
      {text}
    </motion.span>
  );
}

function MorphText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 4, filter: "blur(2.5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -4, filter: "blur(2.5px)" }}
          transition={{ duration: 0.22, ease: SILK_EASE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function StreamWords({
  id,
  text,
  animate = true,
  wordDelay = 0.032,
  className = "",
}: {
  id: string;
  text: string;
  animate?: boolean;
  wordDelay?: number;
  className?: string;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  if (!animate) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={className}>
      {words.map((w, i) => (
        <React.Fragment key={`${id}-${i}`}>
          <motion.span
            initial={{ opacity: 0, y: 2.5, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.28,
              delay: i * wordDelay,
              ease: SILK_EASE,
            }}
            className="inline-block"
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
}

/* ============================================================================
   AUTHENTIC COLORFUL BRAND & AI VECTOR LOGOS (ZERO BANNED AI STARS)
   ============================================================================ */
type AutoBrandId =
  | "stripe"
  | "claude"
  | "openai"
  | "slack"
  | "notion"
  | "gmail"
  | "github"
  | "linear"
  | "discord";

function AutoBrandIcon({
  id,
  isDark,
  className = "size-4",
}: {
  id: AutoBrandId;
  isDark: boolean;
  className?: string;
}) {
  if (id === "stripe") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#635BFF" />
        <path
          d="M11.6 9.8c0-.65.54-.95 1.42-.95 1.24 0 2.74.38 3.88 1.02V6.65C15.65 6.18 14.38 6 13.02 6 9.95 6 8 7.56 8 10.12c0 3.92 5.38 3.28 5.38 4.97 0 .77-.67 1.02-1.6 1.02-1.38 0-3.04-.55-4.26-1.26v3.26c1.38.58 2.86.88 4.26.88 3.16 0 5.22-1.5 5.22-4.12 0-4.22-5.4-3.48-5.4-5.07Z"
          fill="#ffffff"
        />
      </svg>
    );
  }
  if (id === "claude") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path
          d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
          fill="#D97757"
        />
      </svg>
    );
  }
  if (id === "openai") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill={isDark ? "#f4f4f5" : "#18181b"}
        className={`${className} shrink-0`}
        aria-hidden="true"
      >
        <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
      </svg>
    );
  }
  if (id === "slack") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M6.2 14.5a2.1 2.1 0 11-2.1-2.1h2.1v2.1zm1 0a2.1 2.1 0 114.2 0v5.3a2.1 2.1 0 11-4.2 0v-5.3z" fill="#E01E5A" />
        <path d="M9.5 6.2a2.1 2.1 0 112.1-2.1v2.1H9.5zm0 1a2.1 2.1 0 110 4.2H4.2a2.1 2.1 0 110-4.2h5.3z" fill="#36C5F0" />
        <path d="M17.8 9.5a2.1 2.1 0 112.1 2.1h-2.1V9.5zm-1 0a2.1 2.1 0 11-4.2 0V4.2a2.1 2.1 0 114.2 0v5.3z" fill="#2EB67D" />
        <path d="M14.5 17.8a2.1 2.1 0 11-2.1 2.1v-2.1h2.1zm0-1a2.1 2.1 0 110-4.2h5.3a2.1 2.1 0 110 4.2h-5.3z" fill="#ECB22E" />
      </svg>
    );
  }
  if (id === "notion") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill={isDark ? "#f4f4f5" : "#18181b"}
        className={`${className} shrink-0`}
        aria-hidden="true"
      >
        <path d="M4.46 4.18c.77.62 1.06.58 2.5.48l13.64-.82c.29 0 .05-.29-.05-.34L18.3 1.87c-.67-.53-1.58-.91-3.31-.77L1.82 2.06c-.48.05-.58.29-.39.48l3.03 1.64zm.82 3.17v13.87c0 .77.38 1.06 1.25 1.01l14.98-.86c.86-.05.96-.58.96-1.2V6.44c0-.62-.24-.96-.77-.91l-15.65.91c-.58.05-.77.34-.77.91zm14.79.72c.1.43 0 .86-.43.91l-.72.14v10.27c-.62.34-1.2.53-1.68.53-.77 0-.96-.24-1.54-.96l-4.7-7.39v7.15l1.49.34s0 .86-1.2.86l-3.31.19c-.1-.19 0-.67.34-.77l.86-.24V9.65l-1.2-.1c-.1-.43.14-1.06.82-1.1l3.55-.24 4.9 7.49V9.07l-1.25-.14c-.1-.53.29-.91.77-.96l3.3-.1z" />
      </svg>
    );
  }
  if (id === "gmail") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M2 6.8v11.4c0 .9.7 1.6 1.6 1.6h2.6v-8.9L2 7.7V6.8z" fill="#4285F4" />
        <path d="M22 6.8v11.4c0 .9-.7 1.6-1.6 1.6h-2.6v-8.9l4.2-3.2V6.8z" fill="#34A853" />
        <path d="M17.8 4.4L12 8.8 6.2 4.4v6.5L12 15.2l5.8-4.3V4.4z" fill="#EA4335" />
        <path d="M22 6.8c0-1.6-1.8-2.5-3.1-1.5l-1.1.8v4.8l4.2-3.2V6.8z" fill="#FBBC04" />
        <path d="M2 6.8c0-1.6 1.8-2.5 3.1-1.5l1.1.8v4.8L2 7.7V6.8z" fill="#C5221F" />
      </svg>
    );
  }
  if (id === "github") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill={isDark ? "#f4f4f5" : "#18181b"}
        className={`${className} shrink-0`}
        aria-hidden="true"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1-.02-1.96-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 015.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    );
  }
  if (id === "linear") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#5E6AD2" />
        <path
          d="M5.4 13.8l4.8 4.8M4.8 10.6l8.6 8.6M6.8 7.6l9.6 9.6"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z"
        fill="#5865F2"
      />
    </svg>
  );
}

/* ============================================================================
   WORKFLOW GRAPH PRESETS (RICH PER-NODE METADATA + STREAMING VERDICTS)
   ============================================================================ */
interface TriggerNodeData {
  id: string;
  brand: AutoBrandId;
  color: string;
  title: string;
  runningVerb: string;
  eventName: string;
  metaKey: string;
  metaVal: string;
  latency: string;
  payloadLabel: string;
  payloadText: string;
  tags: string[];
}

interface AgentNodeData {
  id: string;
  brand: AutoBrandId;
  color: string;
  title: string;
  runningVerb: string;
  doneLabel: string;
  scoreLabel: string;
  verdictStream: string;
  tokens: string;
  latency: string;
  payloadLabel: string;
  payloadText: string;
  tags: string[];
}

interface ActionNodeData {
  id: string;
  brand: AutoBrandId;
  color: string;
  title: string;
  targetBadge: string;
  idleSubtitle: string;
  runningVerb: string;
  doneVerb: string;
  latency: string;
  payloadLabel: string;
  payloadText: string;
  tags: string[];
}

interface AutomationWorkflowPreset {
  id: AutomationPresetId;
  label: string;
  tokensLabel: string;
  trigger: TriggerNodeData;
  agent: AgentNodeData;
  actions: [ActionNodeData, ActionNodeData, ActionNodeData];
}

const WORKFLOW_PRESETS: Record<AutomationPresetId, AutomationWorkflowPreset> = {
  leads: {
    id: "leads",
    label: "Lead Triage",
    tokensLabel: "340 tok",
    trigger: {
      id: "stripe",
      brand: "stripe",
      color: "#635BFF",
      title: "Stripe",
      runningVerb: "Verifying event...",
      eventName: "checkout.completed",
      metaKey: "Team Pro",
      metaVal: "$290/yr",
      latency: "0.1s",
      payloadLabel: "Stripe webhook · verified",
      payloadText:
        "arjun@linear-labs.io upgraded to Fade Pro Team (5 seats · annual invoice settled).",
      tags: ["webhook", "$290/yr"],
    },
    agent: {
      id: "claude",
      brand: "claude",
      color: "#d97757",
      title: "Claude 3.7",
      runningVerb: "Enriching & scoring...",
      doneLabel: "High Intent",
      scoreLabel: "94%",
      verdictStream:
        "Design systems team (5 seats) migrating to Next.js 15 — fan out to VIP channels.",
      tokens: "340 tok",
      latency: "0.7s",
      payloadLabel: "Claude 3.7 · structured routing",
      payloadText:
        'score: 94/100 · tier: "VIP Team" · actions: [Slack #vip-leads, Gmail draft, Notion CRM].',
      tags: ["94/100", "340 tok"],
    },
    actions: [
      {
        id: "slack",
        brand: "slack",
        color: "#6366f1",
        title: "Slack",
        targetBadge: "#vip-leads",
        idleSubtitle: "Post enriched brief",
        runningVerb: "Posting brief...",
        doneVerb: "Posted to #vip-leads",
        latency: "0.2s",
        payloadLabel: "Slack · #vip-leads",
        payloadText:
          "New Fade Pro Team (5 seats · $290/yr) — linear-labs.io scored 94/100 by Claude 3.7.",
        tags: ["#vip-leads", "0.2s"],
      },
      {
        id: "gmail",
        brand: "gmail",
        color: "#EA4335",
        title: "Gmail",
        targetBadge: "Drafts",
        idleSubtitle: "Personal founder note",
        runningVerb: "Drafting reply...",
        doneVerb: "Saved in Drafts",
        latency: "0.3s",
        payloadLabel: "Gmail · founder draft",
        payloadText:
          'Subject: "Welcome to Fade UI — Next.js 15 registry setup for Linear Labs"',
        tags: ["auto-draft", "0.3s"],
      },
      {
        id: "notion",
        brand: "notion",
        color: "#64748b",
        title: "Notion",
        targetBadge: "CRM DB",
        idleSubtitle: "Append customer row",
        runningVerb: "Syncing table...",
        doneVerb: "Row logged in CRM",
        latency: "0.2s",
        payloadLabel: "Notion · Customers DB",
        payloadText:
          "Linear Labs · 5 seats · Status: Onboarding · Priority: High · Owner: Vikas",
        tags: ["CRM DB", "0.2s"],
      },
    ],
  },
  pr: {
    id: "pr",
    label: "PR Autopilot",
    tokensLabel: "510 tok",
    trigger: {
      id: "github",
      brand: "github",
      color: "#38bdf8",
      title: "GitHub",
      runningVerb: "Reading diff...",
      eventName: "pull_request.opened",
      metaKey: "PR #184",
      metaVal: "+240/-38",
      latency: "0.1s",
      payloadLabel: "GitHub · fade-ui/main",
      payloadText:
        "PR #184 touched orb-shader.ts, ai-prompt-enhancer.tsx & manifest.ts — CI checks green.",
      tags: ["3 files", "CI green"],
    },
    agent: {
      id: "openai",
      brand: "openai",
      color: "#8b5cf6",
      title: "GPT-4o",
      runningVerb: "Auditing craft rules...",
      doneLabel: "12/12 Pass",
      scoreLabel: "100%",
      verdictStream:
        "Zero dark white-border leaks, GLSL clamps verified & strict TypeScript clean.",
      tokens: "510 tok",
      latency: "0.8s",
      payloadLabel: "GPT-4o · automated craft gate",
      payloadText:
        "Passed 12/12 Fade UI design checks · approved for Linear Review & team digest.",
      tags: ["12/12 pass", "510 tok"],
    },
    actions: [
      {
        id: "linear",
        brand: "linear",
        color: "#5E6AD2",
        title: "Linear",
        targetBadge: "FAD-112",
        idleSubtitle: "Move issue to Review",
        runningVerb: "Updating state...",
        doneVerb: "Moved to In Review",
        latency: "0.2s",
        payloadLabel: "Linear · FAD-112",
        payloadText:
          "Transitioned In Progress -> In Review and attached PR #184 craft audit badge.",
        tags: ["FAD-112", "0.2s"],
      },
      {
        id: "discord",
        brand: "discord",
        color: "#5865F2",
        title: "Discord",
        targetBadge: "#builds",
        idleSubtitle: "Post preview digest",
        runningVerb: "Sending embed...",
        doneVerb: "Posted in #builds",
        latency: "0.2s",
        payloadLabel: "Discord · #builds",
        payloadText:
          "PR #184 preview ready — 2 new AI flows verified with zero TypeScript warnings.",
        tags: ["#builds", "0.2s"],
      },
      {
        id: "slack-pr",
        brand: "slack",
        color: "#7c3aed",
        title: "Slack",
        targetBadge: "#frontend",
        idleSubtitle: "Request merge check",
        runningVerb: "Notifying team...",
        doneVerb: "Pinged #frontend",
        latency: "0.2s",
        payloadLabel: "Slack · #frontend",
        payloadText:
          "PR #184 passed automated Fade UI craft audit — ready for 1-click merge.",
        tags: ["#frontend", "0.2s"],
      },
    ],
  },
};

export default function AiAutomationFlow({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  interactive = true,
  onRunComplete,
  className = "",
}: AiAutomationFlowProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const actionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const timersRef = useRef<number[]>([]);

  const [isDark, setIsDark] = useState(false);
  const [presetId, setPresetId] = useState<AutomationPresetId>("leads");
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [enabledActions, setEnabledActions] = useState<Record<string, boolean>>({
    slack: true,
    gmail: true,
    notion: true,
    linear: true,
    discord: true,
    "slack-pr": true,
  });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>("claude");
  const [isRunning, setIsRunning] = useState(false);
  const [stageStates, setStageStates] = useState<Record<string, StageStatus>>({});
  const [ditherStamp, setDitherStamp] = useState(0);
  const [runSeq, setRunSeq] = useState(0);
  const [runSummary, setRunSummary] = useState<string>("");

  const enabledActionsRef = useRef(enabledActions);
  enabledActionsRef.current = enabledActions;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Detect nearest `.dark` ancestor
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      const dark =
        Boolean(el.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  const preset = WORKFLOW_PRESETS[presetId];
  const activeActionCount = preset.actions.filter(
    (a) => enabledActions[a.id] !== false
  ).length;

  const executeRun = useCallback(
    (targetPresetId: AutomationPresetId, withSound: boolean) => {
      const target = WORKFLOW_PRESETS[targetPresetId];
      clearTimers();
      setLiveEnabled(true);
      setIsRunning(true);
      setRunSummary("");
      setStageStates({});
      setDitherStamp((s) => s + 1);
      setRunSeq((n) => n + 1);

      const t1 = window.setTimeout(() => {
        setStageStates({ [target.trigger.id]: "running" });
        setSelectedId(target.trigger.id);
      }, 90);

      const t2 = window.setTimeout(() => {
        setStageStates({
          [target.trigger.id]: "done",
          [target.agent.id]: "running",
        });
        setSelectedId(target.agent.id);
        setDitherStamp((s) => s + 1);
        if (withSound) playStagePass(0);
      }, 520);

      const t3 = window.setTimeout(() => {
        const curEnabled = enabledActionsRef.current;
        const next: Record<string, StageStatus> = {
          [target.trigger.id]: "done",
          [target.agent.id]: "done",
        };
        target.actions.forEach((a) => {
          next[a.id] = curEnabled[a.id] !== false ? "running" : "skipped";
        });
        setStageStates(next);
        if (withSound) playStagePass(1);
      }, 1360);

      const curEnabled = enabledActionsRef.current;
      const activeIds = target.actions
        .filter((a) => curEnabled[a.id] !== false)
        .map((a) => a.id);

      activeIds.forEach((aid, idx) => {
        const tAct = window.setTimeout(() => {
          setStageStates((prev) => ({ ...prev, [aid]: "done" }));
          if (withSound) playStagePass(2 + idx);
        }, 1820 + idx * 190);
        timersRef.current.push(tAct);
      });

      const endMs = 1920 + activeIds.length * 190;
      const tEnd = window.setTimeout(() => {
        setIsRunning(false);
        setRunSummary(
          `${2 + activeIds.length} nodes · ${(endMs / 1000).toFixed(1)}s`
        );
        if (withSound) playWorkflowDone();
        onRunComplete?.({
          preset: targetPresetId,
          passed: 2 + activeIds.length,
        });
      }, endMs);

      timersRef.current.push(t1, t2, t3, tEnd);
    },
    [clearTimers, onRunComplete]
  );

  // Auto-boot living workflow sequence on mount (silently so it feels alive immediately!)
  useEffect(() => {
    if (!interactive) {
      // Static catalog preview shows settled completed state cleanly
      setStageStates({
        [WORKFLOW_PRESETS.leads.trigger.id]: "done",
        [WORKFLOW_PRESETS.leads.agent.id]: "done",
        slack: "done",
        gmail: "done",
        notion: "done",
      });
      return;
    }
    const boot = window.setTimeout(() => {
      executeRun("leads", false);
    }, 240);
    return () => {
      window.clearTimeout(boot);
      clearTimers();
    };
  }, [interactive, executeRun, clearTimers]);

  const handleSwitchPreset = useCallback(
    (next: AutomationPresetId) => {
      if (!interactive || next === presetId) return;
      if (soundEnabled) playWorkflowTick(860);
      setPresetId(next);
      executeRun(next, soundEnabled);
    },
    [interactive, presetId, soundEnabled, executeRun]
  );

  const handleToggleAction = useCallback(
    (action: ActionNodeData, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!interactive || isRunning) return;
      const curOn = enabledActions[action.id] !== false;
      if (curOn && activeActionCount <= 1) return;

      if (curOn && fadeEnabled && actionRefs.current[action.id]) {
        triggerPixelDispersion({
          element: actionRefs.current[action.id]!,
          label: action.title,
          direction: "up",
          durationScale: 0.65,
          intensity: "subtle",
        });
      }
      if (soundEnabled) playWorkflowTick(curOn ? 640 : 900);
      setEnabledActions((prev) => ({ ...prev, [action.id]: !curOn }));
      setStageStates((prev) => ({
        ...prev,
        [action.id]: curOn ? "skipped" : "done",
      }));
    },
    [interactive, isRunning, enabledActions, activeActionCount, fadeEnabled, soundEnabled]
  );

  const selectedPayload = useMemo(() => {
    if (selectedId === preset.trigger.id) {
      return {
        id: preset.trigger.id,
        brand: preset.trigger.brand,
        label: preset.trigger.payloadLabel,
        text: preset.trigger.payloadText,
        tags: preset.trigger.tags,
      };
    }
    const foundAct = preset.actions.find((a) => a.id === selectedId);
    if (foundAct) {
      return {
        id: foundAct.id,
        brand: foundAct.brand,
        label: foundAct.payloadLabel,
        text: foundAct.payloadText,
        tags: foundAct.tags,
      };
    }
    return {
      id: preset.agent.id,
      brand: preset.agent.brand,
      label: preset.agent.payloadLabel,
      text: preset.agent.payloadText,
      tags: preset.agent.tags,
    };
  }, [selectedId, preset]);

  const cardSurface = isDark
    ? "bg-[#17171f] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
    : "bg-white shadow-[0_6px_14px_-8px_rgba(15,23,42,0.11),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06]";

  const triggerState = stageStates[preset.trigger.id] ?? "idle";
  const agentState = stageStates[preset.agent.id] ?? "idle";

  return (
    <div
      ref={rootRef}
      className={`relative mx-auto flex w-full max-w-[720px] flex-col select-none ${className}`}
    >
      {/* MINIMAL FLOATING TOP CONTROL BAR */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-1.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!interactive) return;
              if (soundEnabled) playWorkflowTick(liveEnabled ? 660 : 900);
              setLiveEnabled((v) => !v);
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors ${
              liveEnabled
                ? isDark
                  ? "bg-blue-500/15 text-sky-300"
                  : "bg-blue-600/10 text-blue-700"
                : isDark
                  ? "bg-[#16161e] text-neutral-500"
                  : "bg-black/[0.045] text-neutral-500"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                liveEnabled ? "bg-blue-500" : "bg-neutral-400"
              }`}
            />
            <MorphText text={liveEnabled ? "Live" : "Paused"} />
          </button>

          {/* Squarish Preset Switcher */}
          <div
            className={`inline-flex items-center rounded-[7px] p-[2px] ${
              isDark ? "bg-[#13131a]" : "bg-black/[0.045]"
            }`}
          >
            {(["leads", "pr"] as AutomationPresetId[]).map((pid) => {
              const active = pid === presetId;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => handleSwitchPreset(pid)}
                  className={`relative cursor-pointer rounded-[5px] px-2.5 py-[3px] text-[11px] font-medium transition-colors ${
                    active
                      ? isDark
                        ? "text-white"
                        : "text-neutral-900"
                      : isDark
                        ? "text-neutral-400 hover:text-neutral-200"
                        : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-wf-tab`}
                      transition={SPRING_TAB}
                      className={`absolute inset-0 rounded-[5px] ${
                        isDark
                          ? "bg-[#23232e]"
                          : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                      }`}
                    />
                  )}
                  <span className="relative z-10">
                    {WORKFLOW_PRESETS[pid].label}
                  </span>
                </button>
              );
            })}
          </div>

          <span
            className={`hidden rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium tabular-nums sm:inline-flex ${
              isDark
                ? "bg-white/[0.05] text-neutral-400"
                : "bg-black/[0.045] text-neutral-500"
            }`}
          >
            <MorphText text={`${activeActionCount}/3 active`} />
          </span>
        </div>

        {/* Right: Run Telemetry + Replay/Run Workflow Button */}
        <div className="flex items-center gap-2">
          {runSummary && !isRunning && (
            <span
              className={`hidden text-[11px] font-medium tabular-nums sm:inline ${
                isDark ? "text-sky-300" : "text-blue-600"
              }`}
            >
              {runSummary}
            </span>
          )}
          <motion.button
            type="button"
            disabled={isRunning}
            whileTap={{ scale: 0.96 }}
            onClick={() => executeRun(presetId, soundEnabled)}
            className={`inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors ${
              isRunning
                ? isDark
                  ? "bg-[#20202b] text-neutral-300"
                  : "bg-black/[0.06] text-neutral-700"
                : isDark
                  ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                  : "bg-[#18191e] text-white hover:bg-[#101114]"
            }`}
          >
            {isRunning ? (
              <ShimmerLabel text="Running..." active isDark={isDark} />
            ) : (
              <>
                {runSummary ? (
                  <RotateCcw className="size-3" strokeWidth={2} />
                ) : (
                  <Play className="size-3 fill-current" />
                )}
                <span>{runSummary ? "Replay" : "Run"}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* SPATIAL 3-STAGE BRANCHING WORKFLOW CANVAS (PIXEL-EXACT PORT ALIGNMENT!) */}
      <div className="no-scrollbar w-full overflow-x-auto pb-1">
        <div
          className="relative mx-auto"
          style={{ width: CANVAS_W, height: CANVAS_H }}
        >
          {/* CUBIC BÉZIER CIRCUIT WIRES + SYNCHRONIZED TAPERED CURVATURE BEAMS */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            {/* Stage 1 (x=178) -> Stage 2 (x=226) */}
            {(() => {
              const d = `M ${TRIG_X + TRIG_W} ${CENTER_Y} L ${AGENT_X} ${CENTER_Y}`;
              const isHot =
                triggerState === "running" ||
                agentState === "running" ||
                hoveredId === preset.trigger.id ||
                hoveredId === preset.agent.id;
              return (
                <g>
                  <path
                    d={d}
                    stroke={isHot ? preset.trigger.color : isDark ? "#ffffff" : "#0f172a"}
                    strokeOpacity={isHot ? 0.45 : 0.14}
                    strokeWidth={isHot ? 1.35 : 1.05}
                    strokeLinecap="round"
                  />
                  {liveEnabled && (
                    <CurvatureBeam
                      key={`beam-in-${presetId}-${isHot ? "hot" : "calm"}`}
                      d={d}
                      color={preset.trigger.color}
                      duration={isHot ? 0.78 : 1.45}
                      repeatDelay={isHot ? 0.15 : 0.95}
                      emphasized={isHot}
                      curveSlowdown={10}
                    />
                  )}
                </g>
              );
            })()}

            {/* Stage 2 (x=438) -> Stage 3 Parallel Branches (x=492, y=44 / 143 / 242) */}
            {preset.actions.map((act, idx) => {
              const targetY = ACTION_YS[idx];
              const isOn = enabledActions[act.id] !== false;
              const actState = stageStates[act.id] ?? "idle";
              const isHot =
                hoveredId === act.id ||
                selectedId === act.id ||
                actState === "running";
              const d = `M ${AGENT_X + AGENT_W} ${CENTER_Y} C ${AGENT_X + AGENT_W + 28} ${CENTER_Y}, ${ACT_X - 28} ${targetY}, ${ACT_X} ${targetY}`;

              return (
                <g key={act.id}>
                  <path
                    d={d}
                    stroke={
                      !isOn
                        ? isDark
                          ? "#ffffff"
                          : "#0f172a"
                        : isHot
                          ? act.color
                          : isDark
                            ? "#ffffff"
                            : "#0f172a"
                    }
                    strokeOpacity={!isOn ? 0.08 : isHot ? 0.52 : 0.15}
                    strokeWidth={isHot && isOn ? 1.35 : 1.05}
                    strokeDasharray={isOn ? undefined : "3 3"}
                    strokeLinecap="round"
                  />
                  {liveEnabled && isOn && (
                    <CurvatureBeam
                      key={`beam-out-${act.id}-${isHot ? "hot" : "calm"}`}
                      d={d}
                      color={act.color}
                      duration={isHot ? 0.9 : 1.6}
                      delay={0.22 + idx * 0.28}
                      repeatDelay={isHot ? 0.18 : 0.9}
                      emphasized={isHot}
                      curveSlowdown={20}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* STAGE 1 (LEFT): RICH TRIGGER NODE — wrapped in plain div so translateY(-50%) NEVER breaks! */}
          <div
            style={{
              left: TRIG_X,
              top: CENTER_Y,
              width: TRIG_W,
              transform: "translateY(-50%)",
            }}
            className="absolute z-20"
          >
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playWorkflowTick(820);
                setSelectedId(preset.trigger.id);
              }}
              onMouseEnter={() => setHoveredId(preset.trigger.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={
                hoveredId === preset.trigger.id || triggerState === "running"
                  ? {
                      backgroundImage: `linear-gradient(135deg, ${preset.trigger.color}${isDark ? "1f" : "12"} 0%, transparent 68%)`,
                    }
                  : undefined
              }
              className={`relative w-full cursor-pointer rounded-[12px] p-3 text-left transition-all duration-200 hover:-translate-y-[1px] ${cardSurface} ${
                selectedId === preset.trigger.id
                  ? isDark
                    ? "!bg-[#1d1d27]"
                    : "ring-1 ring-black/[0.14]"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`grid size-[34px] shrink-0 place-items-center rounded-[9px] ${
                      isDark ? "bg-[#22222c]" : "bg-[#f3f4f6]"
                    }`}
                  >
                    <AutoBrandIcon
                      id={preset.trigger.brand}
                      isDark={isDark}
                      className="size-[20px]"
                    />
                  </span>
                  <span
                    className={`text-[13px] font-medium tracking-[-0.012em] ${
                      isDark ? "text-neutral-100" : "text-neutral-900"
                    }`}
                  >
                    {preset.trigger.title}
                  </span>
                </span>
                {triggerState === "done" ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-medium tabular-nums text-blue-500 dark:text-sky-400">
                    <Check className="size-2.5" strokeWidth={2.6} />
                    {preset.trigger.latency}
                  </span>
                ) : (
                  <span
                    className={`rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium uppercase tracking-[0.03em] ${
                      isDark
                        ? "bg-blue-500/15 text-sky-300"
                        : "bg-blue-600/10 text-blue-700"
                    }`}
                  >
                    Trigger
                  </span>
                )}
              </div>

              <div className="mt-2.5 space-y-1">
                <p
                  className={`truncate text-[11px] font-medium ${
                    isDark ? "text-neutral-300" : "text-neutral-700"
                  }`}
                >
                  <ShimmerLabel
                    text={
                      triggerState === "running"
                        ? preset.trigger.runningVerb
                        : preset.trigger.eventName
                    }
                    active={triggerState === "running"}
                    isDark={isDark}
                  />
                </p>
                <div
                  className={`flex items-center justify-between rounded-[6px] px-2 py-1 text-[10.5px] tabular-nums ${
                    isDark
                      ? "bg-[#111117] text-neutral-400"
                      : "bg-[#f6f7f9] text-neutral-500"
                  }`}
                >
                  <span>{preset.trigger.metaKey}</span>
                  <span
                    className={`font-medium ${
                      isDark ? "text-neutral-200" : "text-neutral-800"
                    }`}
                  >
                    {preset.trigger.metaVal}
                  </span>
                </div>
              </div>

              {/* Right connection port */}
              <span
                className={`absolute -right-[4px] top-1/2 size-[8px] -translate-y-1/2 rounded-full transition-colors ${
                  triggerState === "done"
                    ? "bg-blue-500"
                    : triggerState === "running"
                      ? "bg-violet-400"
                      : isDark
                        ? "bg-[#323242]"
                        : "bg-neutral-300"
                }`}
              />
            </button>
          </div>

          {/* STAGE 2 (CENTER): FLAGSHIP 2-LAYER DOUBLE-BEZEL AI AGENT ROUTER */}
          <div
            style={{
              left: AGENT_X,
              top: CENTER_Y,
              width: AGENT_W,
              transform: "translateY(-50%)",
            }}
            className="absolute z-20"
          >
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playWorkflowTick(880);
                setSelectedId(preset.agent.id);
              }}
              onMouseEnter={() => setHoveredId(preset.agent.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`relative w-full cursor-pointer rounded-[15px] p-[3.5px] text-left transition-all duration-200 hover:-translate-y-[1px] ${
                isDark
                  ? "bg-[#0e0e12] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.75)]"
                  : "bg-[#f1f3f6] shadow-[0_10px_24px_-12px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.06]"
              }`}
            >
              <div
                className={`relative overflow-hidden rounded-[11.5px] p-3 ${
                  isDark
                    ? "bg-[#191922] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "bg-white ring-1 ring-black/[0.05]"
                }`}
              >
                {/* 1.1px Bayer Micro-Pixel Wave on Execution */}
                <DitherTopAura
                  stamp={ditherStamp}
                  accentColor={preset.agent.color}
                  roundedClassName="rounded-t-[11.5px]"
                />

                {/* Agent Header */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`grid size-[34px] shrink-0 place-items-center rounded-[9px] ${
                        isDark ? "bg-[#232330]" : "bg-[#f3f4f6]"
                      }`}
                    >
                      <AutoBrandIcon
                        id={preset.agent.brand}
                        isDark={isDark}
                        className="size-[20px]"
                      />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-[13px] font-medium tracking-[-0.012em] ${
                          isDark ? "text-white" : "text-neutral-950"
                        }`}
                      >
                        {preset.agent.title}
                      </span>
                      <span
                        className={`block truncate text-[10.5px] ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        <ShimmerLabel
                          text={
                            agentState === "running"
                              ? preset.agent.runningVerb
                              : preset.agent.doneLabel
                          }
                          active={agentState === "running"}
                          isDark={isDark}
                        />
                      </span>
                    </span>
                  </span>

                  <span
                    className={`rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-semibold tabular-nums ${
                      agentState === "done"
                        ? isDark
                          ? "bg-violet-500/18 text-violet-300"
                          : "bg-violet-600/10 text-violet-700"
                        : isDark
                          ? "bg-[#242430] text-neutral-300"
                          : "bg-black/[0.05] text-neutral-700"
                    }`}
                  >
                    {preset.agent.scoreLabel}
                  </span>
                </div>

                {/* Word-by-Word Streamed Agent Decision Line */}
                <div
                  className={`relative z-10 mt-2.5 min-h-[46px] rounded-[8px] px-2.5 py-2 text-[11px] leading-[1.48] ${
                    isDark
                      ? "bg-[#111117] text-neutral-300"
                      : "bg-[#f6f7f9] text-neutral-600"
                  }`}
                >
                  {agentState === "done" ? (
                    <StreamWords
                      id={`${presetId}-${runSeq}`}
                      text={preset.agent.verdictStream}
                      animate={interactive}
                      wordDelay={0.028}
                    />
                  ) : (
                    <div className="space-y-1.5">
                      {agentState === "running" && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <motion.span
                              key={i}
                              animate={{ opacity: [0.16, 0.92, 0.16] }}
                              transition={{
                                duration: 0.85,
                                delay: i * 0.06,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              style={{ backgroundColor: preset.agent.color }}
                              className="size-[3px] rounded-full"
                            />
                          ))}
                        </div>
                      )}
                      <ShimmerLabel
                        text={
                          agentState === "running"
                            ? "Evaluating signal & routing branches..."
                            : "Waiting for incoming trigger..."
                        }
                        active={agentState === "running"}
                        isDark={isDark}
                        className={isDark ? "text-neutral-500" : "text-neutral-400"}
                      />
                    </div>
                  )}
                </div>

                {/* Bottom Micro-Telemetry Row */}
                <div
                  className={`relative z-10 mt-2 flex items-center justify-between text-[10px] font-medium tabular-nums ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  <span>{preset.agent.tokens}</span>
                  <span>·</span>
                  <span>{preset.agent.latency}</span>
                  <span>·</span>
                  <span
                    className={
                      agentState === "done"
                        ? isDark
                          ? "text-sky-400"
                          : "text-blue-600"
                        : undefined
                    }
                  >
                    {agentState === "done" ? "Routed ✓" : "AI Router"}
                  </span>
                </div>
              </div>

              {/* Left & Right Ports */}
              <span
                className={`absolute -left-[4px] top-1/2 size-[8px] -translate-y-1/2 rounded-full transition-colors ${
                  agentState === "done"
                    ? "bg-blue-500"
                    : agentState === "running"
                      ? "bg-violet-400"
                      : isDark
                        ? "bg-[#323242]"
                        : "bg-neutral-300"
                }`}
              />
              <span
                className={`absolute -right-[4px] top-1/2 size-[8px] -translate-y-1/2 rounded-full transition-colors ${
                  agentState === "done"
                    ? "bg-violet-500"
                    : isDark
                      ? "bg-[#323242]"
                      : "bg-neutral-300"
                }`}
              />
            </button>
          </div>

          {/* STAGE 3 (RIGHT): 3 PARALLEL INTERACTIVE BRAND ACTION CARDS */}
          {preset.actions.map((act, idx) => {
            const isOn = enabledActions[act.id] !== false;
            const actState = stageStates[act.id] ?? "idle";
            const isSelected = selectedId === act.id;
            const topY = ACTION_YS[idx];

            return (
              <div
                key={act.id}
                ref={(el) => {
                  actionRefs.current[act.id] = el;
                }}
                style={{
                  left: ACT_X,
                  top: topY,
                  width: ACT_W,
                  transform: "translateY(-50%)",
                  backgroundImage:
                    isOn && (hoveredId === act.id || actState === "running")
                      ? `linear-gradient(135deg, ${act.color}${isDark ? "22" : "12"} 0%, transparent 68%)`
                      : undefined,
                }}
                onMouseEnter={() => setHoveredId(act.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playWorkflowTick(860);
                  setSelectedId(act.id);
                }}
                className={`absolute z-20 cursor-pointer rounded-[11px] px-2.5 py-2.5 transition-all duration-200 hover:-translate-y-[1px] ${cardSurface} ${
                  !isOn ? "opacity-45" : ""
                } ${
                  isSelected && isOn
                    ? isDark
                      ? "!bg-[#1e1e29] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "ring-1 ring-black/[0.14]"
                    : ""
                }`}
              >
                {/* Left connection port */}
                <span
                  className={`absolute -left-[4px] top-1/2 size-[7px] -translate-y-1/2 rounded-full transition-colors ${
                    actState === "done" && isOn
                      ? "bg-blue-500"
                      : actState === "running" && isOn
                        ? "bg-violet-400"
                        : isOn
                          ? isDark
                            ? "bg-[#323242]"
                            : "bg-neutral-300"
                          : isDark
                            ? "bg-[#20202a]"
                            : "bg-neutral-200"
                  }`}
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`grid size-[34px] shrink-0 place-items-center rounded-[9px] ${
                        isDark ? "bg-[#22222c]" : "bg-[#f3f4f6]"
                      }`}
                    >
                      <AutoBrandIcon
                        id={act.brand}
                        isDark={isDark}
                        className="size-[19px]"
                      />
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`truncate text-[12.5px] font-medium tracking-[-0.01em] ${
                            isDark ? "text-neutral-100" : "text-neutral-900"
                          }`}
                        >
                          {act.title}
                        </span>
                        <span
                          className={`truncate rounded-[4px] px-1 py-[0.5px] text-[9.5px] font-medium ${
                            isDark
                              ? "bg-[#23232f] text-neutral-400"
                              : "bg-black/[0.045] text-neutral-500"
                          }`}
                        >
                          {act.targetBadge}
                        </span>
                      </div>

                      <p
                        className={`mt-0.5 truncate text-[10.5px] ${
                          actState === "done" && isOn
                            ? isDark
                              ? "text-sky-300"
                              : "text-blue-600"
                            : isDark
                              ? "text-neutral-400"
                              : "text-neutral-500"
                        }`}
                      >
                        {!isOn || actState === "skipped" ? (
                          "Paused · skipped"
                        ) : actState === "running" ? (
                          <ShimmerLabel
                            text={act.runningVerb}
                            active
                            isDark={isDark}
                          />
                        ) : actState === "done" ? (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Check className="size-2.5" strokeWidth={2.5} />
                            <span>
                              {act.doneVerb} · {act.latency}
                            </span>
                          </span>
                        ) : (
                          act.idleSubtitle
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Tactile Squarish Branch Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`Toggle ${act.title} branch`}
                    onClick={(e) => handleToggleAction(act, e)}
                    className={`relative inline-flex h-[15px] w-[26px] shrink-0 cursor-pointer items-center rounded-[4.5px] p-[2px] transition-colors ${
                      isOn
                        ? isDark
                          ? "bg-blue-500/85"
                          : "bg-blue-600"
                        : isDark
                          ? "bg-[#252532]"
                          : "bg-black/[0.14]"
                    }`}
                  >
                    <motion.span
                      layout
                      transition={SPRING_TAB}
                      className={`size-[11px] rounded-[3px] bg-white shadow-xs ${
                        isOn ? "ml-auto" : "mr-auto"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LIVE STREAMING NODE PAYLOAD INSPECTOR BAR */}
      <div
        className={`mt-2.5 flex items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-[11.5px] ${
          isDark
            ? "bg-[#13131a] text-neutral-300"
            : "bg-black/[0.035] text-neutral-700"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <AutoBrandIcon
            id={selectedPayload.brand}
            isDark={isDark}
            className="size-3.5"
          />
          <div className="min-w-0 truncate">
            <span
              className={`mr-1.5 font-medium ${
                isDark ? "text-neutral-100" : "text-neutral-900"
              }`}
            >
              <MorphText text={selectedPayload.label} />:
            </span>
            <StreamWords
              id={`pay-${selectedPayload.id}-${runSeq}`}
              text={selectedPayload.text}
              animate={interactive}
              wordDelay={0.022}
              className={isDark ? "text-neutral-400" : "text-neutral-600"}
            />
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-1 sm:flex">
          {selectedPayload.tags.map((t) => (
            <span
              key={t}
              className={`rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium tabular-nums ${
                isDark
                  ? "bg-[#1e1e28] text-neutral-300"
                  : "bg-white text-neutral-600 ring-1 ring-black/[0.06]"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
