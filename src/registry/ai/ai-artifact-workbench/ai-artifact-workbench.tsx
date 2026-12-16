"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  Eye,
  RotateCcw,
  Send,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playArtifactDissolve,
  playVersionReady,
  playWorkbenchTick,
} from "./audio";

export type ArtifactVersionId = "v1" | "v2" | "v3";
export type ArtifactTabId = "preview" | "code";

export interface AiArtifactWorkbenchProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onVersionChange?: (version: ArtifactVersionId) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_TAB = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.78,
};

/* ============================================================================
   CRISP AUTHENTIC BRAND & AI MODEL VECTOR MARKS (ZERO BANNED AI STARS)
   ============================================================================ */
type BrandId =
  | "claude"
  | "openai"
  | "github"
  | "slack"
  | "linear"
  | "notion"
  | "youtube"
  | "wikipedia";

function BrandMark({
  id,
  isDark,
  className = "size-3.5",
}: {
  id: BrandId;
  isDark: boolean;
  className?: string;
}) {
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
  if (id === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="4.2" fill="#FF0033" />
        <path d="M10 9.2l5.2 2.8-5.2 2.8V9.2Z" fill="#ffffff" />
      </svg>
    );
  }
  // Wikipedia serif W
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill={isDark ? "#23232d" : "#f1f5f9"}
        stroke={isDark ? "#52525b" : "#cbd5e1"}
        strokeWidth="1.2"
      />
      <path
        d="M6.5 8.5l2.4 7.3 2.3-5.6 2.3 5.6 2.4-7.3"
        fill="none"
        stroke={isDark ? "#f4f4f5" : "#0f172a"}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================================
   WORKSPACE CONNECTORS, AGENT PIPELINE & CODE DEFINITIONS
   ============================================================================ */
interface ConnectorItem {
  id: BrandId;
  name: string;
  meta: string;
  records: string;
}

const CONNECTORS: ConnectorItem[] = [
  { id: "github", name: "GitHub", meta: "fade-ui/registry", records: "PR #42" },
  { id: "slack", name: "Slack", meta: "#design-eng", records: "14 msgs" },
  { id: "linear", name: "Linear", meta: "FAD-108", records: "In review" },
  { id: "youtube", name: "YouTube", meta: "Motion talk", records: "14:22" },
  { id: "wikipedia", name: "Wikipedia", meta: "Spring physics", records: "3 refs" },
];

interface AgentWorker {
  id: string;
  brand: BrandId;
  name: string;
  role: string;
  latency: string;
  sources: BrandId[];
  finding: string;
}

const AGENT_WORKERS: AgentWorker[] = [
  {
    id: "synth",
    brand: "claude",
    name: "Claude 3.7",
    role: "Synthesizer",
    latency: "0.4s",
    sources: ["slack", "wikipedia", "youtube"],
    finding:
      "Distilled 14 #design-eng threads & motion notes into 3 crisp registry patches.",
  },
  {
    id: "audit",
    brand: "openai",
    name: "GPT-4o",
    role: "Code Auditor",
    latency: "0.6s",
    sources: ["github", "linear"],
    finding:
      "Verified zero dark-mode border leaks across ai-voice-orb & FAD-108 checks.",
  },
  {
    id: "docs",
    brand: "notion",
    name: "Notion Sync",
    role: "Spec Writer",
    latency: "0.3s",
    sources: ["github", "slack"],
    finding:
      "Updated CLI install snippet & changelog metadata for Fade UI v2.4.",
  },
];

interface DispatchTarget {
  id: BrandId;
  label: string;
  channel: string;
}

const DISPATCH_TARGETS: DispatchTarget[] = [
  { id: "slack", label: "Slack", channel: "#ship-log" },
  { id: "linear", label: "Linear", channel: "FAD-108" },
  { id: "github", label: "GitHub", channel: "PR #42" },
];

interface CodeLine {
  no: number;
  added?: boolean;
  tokens: Array<{ kind: "kw" | "tag" | "attr" | "str" | "plain"; text: string }>;
}

interface ArtifactVersionMeta {
  id: ArtifactVersionId;
  fileName: string;
  deltaBadge: string;
  nextChip: string;
  nextVersion: ArtifactVersionId;
  refineStatus: string;
  rawCode: string;
  lines: CodeLine[];
}

const ARTIFACT_VERSIONS: Record<ArtifactVersionId, ArtifactVersionMeta> = {
  v1: {
    id: "v1",
    fileName: "AgentSyncCard.tsx",
    deltaBadge: "Base",
    nextChip: "+ Agent routing",
    nextVersion: "v2",
    refineStatus: "Refining v1 -> v2 · wiring Claude, GPT-4o & Notion agents...",
    rawCode: `export function AgentSyncCard() {
  const [active, setActive] = useState(["github", "slack", "linear", "youtube", "wikipedia"]);

  return (
    <ConnectorDeck>
      <SourcePillGrid
        sources={["github", "slack", "linear", "youtube", "wikipedia"]}
        selected={active}
        onToggle={setActive}
      />
      <SyncStatusBar count={active.length} total={5} />
    </ConnectorDeck>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "AgentSyncCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[active, setActive] = " },
          { kind: "attr", text: "useConnectors" },
          { kind: "plain", text: "();" },
        ],
      },
      {
        no: 3,
        tokens: [
          { kind: "kw", text: "  return " },
          { kind: "plain", text: "(" },
        ],
      },
      {
        no: 4,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "SourcePillGrid " },
          { kind: "attr", text: "connectors" },
          { kind: "plain", text: "={[" },
          { kind: "str", text: '"github"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"slack"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"linear"' },
          { kind: "plain", text: "]} />" },
        ],
      },
      {
        no: 5,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "MediaSources " },
          { kind: "attr", text: "feeds" },
          { kind: "plain", text: "={[" },
          { kind: "str", text: '"youtube"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"wikipedia"' },
          { kind: "plain", text: "]} />" },
        ],
      },
      {
        no: 6,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "SyncStatusBar " },
          { kind: "attr", text: "synced" },
          { kind: "plain", text: "={active.length} />" },
        ],
      },
      {
        no: 7,
        tokens: [{ kind: "plain", text: "  );" }],
      },
    ],
  },
  v2: {
    id: "v2",
    fileName: "AgentSyncCard.tsx",
    deltaBadge: "+12 lines",
    nextChip: "+ Slack & Linear dispatch",
    nextVersion: "v3",
    refineStatus: "Refining v2 -> v3 · adding Slack, Linear & GitHub dispatch bar...",
    rawCode: `export function AgentSyncCard() {
  const [active, setActive] = useState(["github", "slack", "linear", "youtube", "wikipedia"]);
  const [agent, setAgent] = useState("claude");

  return (
    <ConnectorDeck>
      <SourcePillGrid selected={active} onToggle={setActive} />
      <AgentPipeline
        workers={["claude-3.7", "gpt-4o", "notion-sync"]}
        activeWorker={agent}
        onInspect={setAgent}
      />
      <LiveFindingBanner worker={agent} grounded />
    </ConnectorDeck>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "AgentSyncCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[active, setActive] = " },
          { kind: "attr", text: "useConnectors" },
          { kind: "plain", text: "();" },
        ],
      },
      {
        no: 3,
        added: true,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[agent, setAgent] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(" },
          { kind: "str", text: '"claude-3.7"' },
          { kind: "plain", text: ");" },
        ],
      },
      {
        no: 4,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "SourcePillGrid " },
          { kind: "attr", text: "selected" },
          { kind: "plain", text: "={active} />" },
        ],
      },
      {
        no: 5,
        added: true,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "AgentPipeline " },
          { kind: "attr", text: "models" },
          { kind: "plain", text: "={[" },
          { kind: "str", text: '"claude"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"openai"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"notion"' },
          { kind: "plain", text: "]} />" },
        ],
      },
      {
        no: 6,
        added: true,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "LiveFindingBanner " },
          { kind: "attr", text: "worker" },
          { kind: "plain", text: "={agent} " },
          { kind: "attr", text: "grounded" },
          { kind: "plain", text: " />" },
        ],
      },
      {
        no: 7,
        tokens: [{ kind: "plain", text: "}" }],
      },
    ],
  },
  v3: {
    id: "v3",
    fileName: "AgentSyncCard.tsx",
    deltaBadge: "+18 lines",
    nextChip: "Inspect v1",
    nextVersion: "v1",
    refineStatus: "Restoring v1 · base connector deck...",
    rawCode: `export function AgentSyncCard() {
  const [active, setActive] = useState(["github", "slack", "linear", "youtube", "wikipedia"]);
  const [agent, setAgent] = useState("claude");
  const [targets, setTargets] = useState(["slack", "linear", "github"]);

  return (
    <ConnectorDeck>
      <SourcePillGrid selected={active} onToggle={setActive} />
      <AgentPipeline activeWorker={agent} onInspect={setAgent} />
      <DispatchActionBar
        targets={targets}
        channels={{ slack: "#ship-log", linear: "FAD-108", github: "PR #42" }}
        onDispatch={() => sendBrief(targets)}
      />
    </ConnectorDeck>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "AgentSyncCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[agent, setAgent] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(" },
          { kind: "str", text: '"claude-3.7"' },
          { kind: "plain", text: ");" },
        ],
      },
      {
        no: 3,
        added: true,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[targets] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "([" },
          { kind: "str", text: '"slack"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"linear"' },
          { kind: "plain", text: ", " },
          { kind: "str", text: '"github"' },
          { kind: "plain", text: "]);" },
        ],
      },
      {
        no: 4,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "SourcePillGrid " },
          { kind: "attr", text: "connectors" },
          { kind: "plain", text: "={5} />" },
        ],
      },
      {
        no: 5,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "AgentPipeline " },
          { kind: "attr", text: "active" },
          { kind: "plain", text: "={agent} />" },
        ],
      },
      {
        no: 6,
        added: true,
        tokens: [
          { kind: "plain", text: "  <" },
          { kind: "tag", text: "DispatchActionBar " },
          { kind: "attr", text: "targets" },
          { kind: "plain", text: "={targets} " },
          { kind: "attr", text: "fadeFx" },
          { kind: "plain", text: " />" },
        ],
      },
      {
        no: 7,
        tokens: [{ kind: "plain", text: "}" }],
      },
    ],
  },
};

const VERSION_ORDER: ArtifactVersionId[] = ["v1", "v2", "v3"];

function CalibratedShimmer({
  text,
  isDark,
}: {
  text: string;
  isDark: boolean;
}) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #71717a 28%, #f8fafc 50%, #71717a 72%)"
          : "linear-gradient(100deg, #94a3b8 28%, #0f172a 50%, #94a3b8 72%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className="text-[12px] font-medium tracking-[-0.01em]"
    >
      {text}
    </motion.span>
  );
}

export default function AiArtifactWorkbench({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onVersionChange,
  className = "",
}: AiArtifactWorkbenchProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const refineTimerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [version, setVersion] = useState<ArtifactVersionId>("v3");
  const [tab, setTab] = useState<ArtifactTabId>("preview");
  const [ditherStamp, setDitherStamp] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineLabel, setRefineLabel] = useState("");
  const [refineInput, setRefineInput] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  // Rich interactive state INSIDE the live generated Agent Artifact
  const [enabledSources, setEnabledSources] = useState<BrandId[]>([
    "github",
    "slack",
    "linear",
    "youtube",
    "wikipedia",
  ]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>("synth");
  const [selectedTargets, setSelectedTargets] = useState<BrandId[]>([
    "slack",
    "linear",
    "github",
  ]);
  const [dispatched, setDispatched] = useState(false);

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

  useEffect(() => {
    return () => {
      if (refineTimerRef.current) window.clearTimeout(refineTimerRef.current);
    };
  }, []);

  const activeMeta = useMemo(() => ARTIFACT_VERSIONS[version], [version]);
  const activeWorker = useMemo(
    () => AGENT_WORKERS.find((w) => w.id === selectedAgentId) ?? AGENT_WORKERS[0],
    [selectedAgentId]
  );

  const triggerVersionSwitch = useCallback(
    (next: ArtifactVersionId, withRefinePass = false, customStatus?: string) => {
      if (refineTimerRef.current) window.clearTimeout(refineTimerRef.current);
      if (soundEnabled) playWorkbenchTick(withRefinePass ? 880 : 780);
      setDitherStamp((s) => s + 1);

      if (!withRefinePass) {
        setIsRefining(false);
        setVersion(next);
        onVersionChange?.(next);
        return;
      }

      setRefineLabel(customStatus || ARTIFACT_VERSIONS[version].refineStatus);
      setIsRefining(true);
      refineTimerRef.current = window.setTimeout(() => {
        setVersion(next);
        setIsRefining(false);
        onVersionChange?.(next);
        if (soundEnabled) playVersionReady();
      }, 740);
    },
    [soundEnabled, version, onVersionChange]
  );

  const handleRefineSubmit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const q = refineInput.trim();
      if (!q && isRefining) return;

      const lower = q.toLowerCase();
      let target: ArtifactVersionId = activeMeta.nextVersion;
      if (
        lower.includes("dispatch") ||
        lower.includes("slack") ||
        lower.includes("linear") ||
        lower.includes("v3")
      ) {
        target = "v3";
      } else if (
        lower.includes("agent") ||
        lower.includes("claude") ||
        lower.includes("gpt") ||
        lower.includes("v2")
      ) {
        target = "v2";
      } else if (lower.includes("minimal") || lower.includes("v1") || lower.includes("base")) {
        target = "v1";
      }

      const status = q
        ? `Applying "${q.slice(0, 34)}" -> ${target}...`
        : activeMeta.refineStatus;
      setRefineInput("");
      triggerVersionSwitch(target, true, status);
    },
    [refineInput, isRefining, activeMeta, triggerVersionSwitch]
  );

  const handleDiscardToV1 = useCallback(() => {
    if (refineTimerRef.current) window.clearTimeout(refineTimerRef.current);
    if (soundEnabled) playArtifactDissolve();
    if (fadeEnabled && stageRef.current) {
      triggerPixelDispersion({
        element: stageRef.current,
        label: `${activeMeta.fileName} (${version})`,
        direction: "up",
        durationScale: 0.72,
        intensity: "subtle",
      });
    }
    setIsRefining(false);
    setDispatched(false);
    setVersion("v1");
    setDitherStamp((s) => s + 1);
    onVersionChange?.("v1");
  }, [soundEnabled, fadeEnabled, activeMeta.fileName, version, onVersionChange]);

  const handleCopyCode = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(activeMeta.rawCode).catch(() => {});
    }
    if (soundEnabled) playWorkbenchTick(960);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1600);
  }, [activeMeta.rawCode, soundEnabled]);

  const toggleSource = useCallback(
    (id: BrandId) => {
      if (soundEnabled) playWorkbenchTick(860);
      setDispatched(false);
      setEnabledSources((prev) =>
        prev.includes(id)
          ? prev.length > 1
            ? prev.filter((x) => x !== id)
            : prev
          : [...prev, id]
      );
    },
    [soundEnabled]
  );

  const toggleTarget = useCallback(
    (id: BrandId) => {
      if (soundEnabled) playWorkbenchTick(820);
      setDispatched(false);
      setSelectedTargets((prev) =>
        prev.includes(id)
          ? prev.length > 1
            ? prev.filter((x) => x !== id)
            : prev
          : [...prev, id]
      );
    },
    [soundEnabled]
  );

  const tokenColor = (kind: CodeLine["tokens"][number]["kind"]) => {
    if (kind === "kw") return isDark ? "text-violet-400" : "text-violet-600";
    if (kind === "tag") return isDark ? "text-sky-300" : "text-blue-600";
    if (kind === "attr") return isDark ? "text-amber-300" : "text-amber-700";
    if (kind === "str") return isDark ? "text-emerald-300" : "text-emerald-700";
    return isDark ? "text-neutral-300" : "text-neutral-700";
  };

  return (
    /* Top-pinned 2-Layer Soft-Dock Double-Box AI Artifact Workbench */
    <div
      ref={rootRef}
      className={`relative flex w-full max-w-[548px] flex-col justify-start select-none ${
        compact ? "" : "min-h-[388px]"
      } ${className}`}
    >
      {/* =====================================================================
          LAYER 1 (OUTER): SOFT-DOCK DOUBLE-BEZEL TRAY
         ===================================================================== */}
      <div
        className={`relative rounded-[18px] p-[4px] transition-shadow duration-300 ease-out ${
          isDark
            ? "bg-[#0e0e12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]"
            : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_10px_26px_-14px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06]"
        }`}
      >
        {/* ===================================================================
            LAYER 2 (INNER): ELEVATED CRISP ARTIFACT SHEET
           =================================================================== */}
        <div
          className={`relative overflow-hidden rounded-[14px] transition-shadow duration-300 ease-out ${
            isDark
              ? "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]"
              : "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025),0_4px_12px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045]"
          }`}
        >
          {/* 1.1px Bayer 4x4 HiDPI Canvas Dither Wave on Version / Tab / Refine */}
          <DitherTopAura
            stamp={ditherStamp}
            accentColor={accent}
            roundedClassName="rounded-t-[14px]"
          />

          {/* Top Workbench Control Bar */}
          <div
            className={`relative z-10 flex items-center justify-between gap-2 px-3.5 py-2.5 ${
              isDark
                ? "border-b border-[#22222c]"
                : "border-b border-black/[0.055]"
            }`}
          >
            {/* Left: Claude emblem + File Name + Version Pills + Delta Badge */}
            <div className="flex min-w-0 items-center gap-2">
              <BrandMark id="claude" isDark={isDark} className="size-3.5" />
              <span
                className={`truncate text-[12px] font-medium tracking-[-0.01em] ${
                  isDark ? "text-neutral-200" : "text-neutral-800"
                }`}
              >
                {activeMeta.fileName}
              </span>

              <div
                className={`inline-flex items-center rounded-full p-[2px] ${
                  isDark ? "bg-[#111117]" : "bg-black/[0.045]"
                }`}
              >
                {VERSION_ORDER.map((vid) => {
                  const active = vid === version;
                  return (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => triggerVersionSwitch(vid, false)}
                      className={`relative cursor-pointer rounded-full px-2 py-[2px] text-[10.5px] font-medium tabular-nums transition-colors ${
                        active
                          ? isDark
                            ? "text-white"
                            : "text-neutral-900"
                          : isDark
                            ? "text-neutral-500 hover:text-neutral-300"
                            : "text-neutral-500 hover:text-neutral-800"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-ver-pill`}
                          transition={SPRING_TAB}
                          className={`absolute inset-0 rounded-full ${
                            isDark
                              ? "bg-[#24242f]"
                              : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                          }`}
                        />
                      )}
                      <span className="relative z-10">{vid}</span>
                    </button>
                  );
                })}
              </div>

              {!compact && version !== "v1" && (
                <span
                  className={`hidden rounded-full px-1.5 py-[1px] text-[10px] font-medium tabular-nums sm:inline-flex ${
                    isDark
                      ? "bg-emerald-500/12 text-emerald-300"
                      : "bg-emerald-500/10 text-emerald-700"
                  }`}
                >
                  {activeMeta.deltaBadge}
                </span>
              )}
            </div>

            {/* Right: Preview <-> Code toggle + Copy + Fade Reset */}
            <div className="flex shrink-0 items-center gap-1">
              <div
                className={`inline-flex items-center rounded-[8px] p-[2px] ${
                  isDark ? "bg-[#111117]" : "bg-black/[0.045]"
                }`}
              >
                {(
                  [
                    { id: "preview" as const, label: "Preview", icon: Eye },
                    { id: "code" as const, label: "Code", icon: Code2 },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (tab === t.id) return;
                        if (soundEnabled) playWorkbenchTick(820);
                        setDitherStamp((s) => s + 1);
                        setTab(t.id);
                      }}
                      className={`relative inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors ${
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
                          layoutId={`${uid}-tab-pill`}
                          transition={SPRING_TAB}
                          className={`absolute inset-0 rounded-[6px] ${
                            isDark
                              ? "bg-[#24242f]"
                              : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                          }`}
                        />
                      )}
                      <Icon className="relative z-10 size-3" strokeWidth={1.9} />
                      {!compact && <span className="relative z-10">{t.label}</span>}
                    </button>
                  );
                })}
              </div>

              {!compact && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    aria-label="Copy artifact code"
                    className={`grid size-[26px] cursor-pointer place-items-center rounded-[7px] transition-colors ${
                      copiedCode
                        ? "text-emerald-500"
                        : isDark
                          ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                          : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                    }`}
                  >
                    {copiedCode ? (
                      <Check className="size-3.5" strokeWidth={2.2} />
                    ) : (
                      <Copy className="size-3.5" strokeWidth={1.9} />
                    )}
                  </button>

                  {version !== "v1" && (
                    <button
                      type="button"
                      onClick={handleDiscardToV1}
                      title="Dissolve iteration & reset to v1"
                      aria-label="Reset artifact to v1"
                      className={`grid size-[26px] cursor-pointer place-items-center rounded-[7px] transition-colors ${
                        isDark
                          ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                          : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                      }`}
                    >
                      <RotateCcw className="size-3.5" strokeWidth={1.9} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Live Stage (Rich Interactive Multi-Agent Artifact <-> Diff Code) */}
          <div
            ref={stageRef}
            className={`relative z-10 flex items-center justify-center overflow-hidden px-3.5 ${
              compact ? "h-[186px] py-2.5" : "min-h-[264px] py-3.5"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isRefining ? (
                <motion.div
                  key="refining"
                  initial={{ opacity: 0, filter: "blur(3px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(3px)" }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="flex flex-col items-center justify-center gap-3 py-10 text-center"
                >
                  <div className="flex items-center gap-2">
                    {(["claude", "openai", "github", "slack", "linear"] as BrandId[]).map(
                      (bid, idx) => (
                        <motion.span
                          key={bid}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                          transition={{
                            duration: 1.0,
                            delay: idx * 0.1,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className={`grid size-7 place-items-center rounded-[8px] ${
                            isDark ? "bg-[#121218]" : "bg-black/[0.04]"
                          }`}
                        >
                          <BrandMark id={bid} isDark={isDark} className="size-3.5" />
                        </motion.span>
                      )
                    )}
                  </div>
                  <CalibratedShimmer text={refineLabel} isDark={isDark} />
                </motion.div>
              ) : tab === "preview" ? (
                /* RICH MULTI-AGENT & CONNECTOR LIVE PREVIEW */
                <motion.div
                  key={`preview-${version}`}
                  initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  className="w-full space-y-2.5"
                >
                  {/* Row 1: Grounded Workspace & Media Connectors (GitHub, Slack, Linear, YouTube, Wikipedia) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span
                        className={`text-[11px] font-medium ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        Connected context
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        {enabledSources.length} of {CONNECTORS.length} live
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {CONNECTORS.map((conn) => {
                        const on = enabledSources.includes(conn.id);
                        return (
                          <button
                            key={conn.id}
                            type="button"
                            onClick={() => toggleSource(conn.id)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[11.5px] font-medium transition-all active:scale-[0.97] ${
                              on
                                ? isDark
                                  ? "bg-[#121218] text-neutral-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:bg-[#15151d]"
                                  : "bg-[#f8f9fb] text-neutral-900 ring-1 ring-black/[0.07] hover:bg-[#f1f3f6]"
                                : isDark
                                  ? "bg-[#14141a]/50 text-neutral-500 opacity-50 hover:opacity-80"
                                  : "bg-black/[0.025] text-neutral-400 opacity-55 hover:opacity-85"
                            }`}
                          >
                            <BrandMark id={conn.id} isDark={isDark} className="size-3.5" />
                            <span>{conn.name}</span>
                            {!compact && (
                              <span
                                className={`text-[10.5px] font-normal ${
                                  isDark ? "text-neutral-500" : "text-neutral-400"
                                }`}
                              >
                                {conn.records}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* v1 Summary Strip */}
                  {version === "v1" && (
                    <div
                      className={`rounded-[11px] px-3 py-2.5 text-[12px] leading-[1.55] ${
                        isDark
                          ? "bg-[#121218] text-neutral-400"
                          : "bg-[#f8f9fb] text-neutral-600 ring-1 ring-black/[0.045]"
                      }`}
                    >
                      Synced <span className={isDark ? "text-neutral-200 font-medium" : "text-neutral-900 font-medium"}>{enabledSources.length} live sources</span> across GitHub, Slack, Linear, YouTube, and Wikipedia. Click <span className={isDark ? "text-sky-300 font-medium" : "text-blue-600 font-medium"}>+ Agent routing</span> below to wire Claude & GPT-4o workers.
                    </div>
                  )}

                  {/* Row 2 (v2 & v3): Interactive Multi-Agent Pipeline (Claude 3.7 · GPT-4o · Notion) */}
                  {(version === "v2" || version === "v3") && !compact && (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-3 gap-1.5">
                        {AGENT_WORKERS.map((worker) => {
                          const selected = worker.id === selectedAgentId;
                          return (
                            <button
                              key={worker.id}
                              type="button"
                              onClick={() => {
                                if (soundEnabled) playWorkbenchTick(900);
                                setSelectedAgentId(worker.id);
                              }}
                              className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-[11px] p-2.5 text-left transition-all active:scale-[0.98] ${
                                selected
                                  ? isDark
                                    ? "bg-[#121218] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                                    : "bg-[#f8f9fb] shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.09]"
                                  : isDark
                                    ? "bg-[#13131a]/65 opacity-75 hover:bg-[#13131a] hover:opacity-100"
                                    : "bg-black/[0.025] opacity-80 hover:bg-black/[0.04] hover:opacity-100"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1.5">
                                  <BrandMark
                                    id={worker.brand}
                                    isDark={isDark}
                                    className="size-3.5"
                                  />
                                  <span
                                    className={`truncate text-[11.5px] font-medium ${
                                      isDark ? "text-neutral-100" : "text-neutral-900"
                                    }`}
                                  >
                                    {worker.name}
                                  </span>
                                </span>
                                <span
                                  className={`text-[10px] tabular-nums ${
                                    isDark ? "text-neutral-500" : "text-neutral-400"
                                  }`}
                                >
                                  {worker.latency}
                                </span>
                              </div>

                              <div className="flex w-full items-center justify-between gap-1">
                                <span
                                  className={`text-[10.5px] ${
                                    isDark ? "text-neutral-400" : "text-neutral-500"
                                  }`}
                                >
                                  {worker.role}
                                </span>
                                <span className="flex items-center -space-x-1">
                                  {worker.sources.map((src) => (
                                    <span
                                      key={src}
                                      className={`grid size-[18px] place-items-center rounded-full ${
                                        isDark
                                          ? "bg-[#1b1b24] ring-1 ring-[#121218]"
                                          : "bg-white ring-1 ring-black/[0.07]"
                                      }`}
                                    >
                                      <BrandMark
                                        id={src}
                                        isDark={isDark}
                                        className="size-2.5"
                                      />
                                    </span>
                                  ))}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Live Grounded Output Line for Selected Agent */}
                      <div
                        className={`flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[11.5px] ${
                          isDark
                            ? "bg-[#121218] text-neutral-300"
                            : "bg-[#f8f9fb] text-neutral-700 ring-1 ring-black/[0.05]"
                        }`}
                      >
                        <BrandMark
                          id={activeWorker.brand}
                          isDark={isDark}
                          className="size-3.5"
                        />
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={activeWorker.id}
                            initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                            transition={{ duration: 0.2, ease: SILK_EASE }}
                            className="truncate"
                          >
                            {activeWorker.finding}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                    </div>
                  )}

                  {/* Compact summary badge when rendered in catalog card */}
                  {compact && (
                    <div
                      className={`flex items-center justify-between rounded-[10px] px-2.5 py-2 text-[11px] ${
                        isDark
                          ? "bg-[#121218] text-neutral-300"
                          : "bg-[#f8f9fb] text-neutral-700 ring-1 ring-black/[0.05]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <BrandMark id="claude" isDark={isDark} className="size-3.5" />
                        <BrandMark id="openai" isDark={isDark} className="size-3.5" />
                        <BrandMark id="notion" isDark={isDark} className="size-3.5" />
                        <span className="ml-0.5 font-medium">3 agents synced</span>
                      </span>
                      <span className="text-emerald-500 font-medium">Ready</span>
                    </div>
                  )}

                  {/* Row 3 (v3): Multi-Destination Dispatch Action Bar (Slack, Linear, GitHub) */}
                  {version === "v3" && !compact && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: SILK_EASE }}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-[11px] px-2.5 py-2 ${
                        isDark
                          ? "bg-[#121218]"
                          : "bg-[#f8f9fb] ring-1 ring-black/[0.05]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1">
                        {DISPATCH_TARGETS.map((tgt) => {
                          const on = selectedTargets.includes(tgt.id);
                          return (
                            <button
                              key={tgt.id}
                              type="button"
                              onClick={() => toggleTarget(tgt.id)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11px] font-medium transition-all ${
                                on
                                  ? isDark
                                    ? "bg-[#1d1d27] text-neutral-100"
                                    : "bg-white text-neutral-800 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.06]"
                                  : isDark
                                    ? "text-neutral-500 opacity-55 hover:opacity-90"
                                    : "text-neutral-400 opacity-60 hover:opacity-90"
                              }`}
                            >
                              <BrandMark id={tgt.id} isDark={isDark} className="size-3" />
                              <span>{tgt.channel}</span>
                              {dispatched && on && (
                                <Check
                                  className="size-2.5 text-emerald-500"
                                  strokeWidth={2.5}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          if (soundEnabled)
                            dispatched
                              ? playWorkbenchTick(740)
                              : playVersionReady();
                          setDispatched((d) => !d);
                        }}
                        className={`inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[11.5px] font-medium transition-colors ${
                          dispatched
                            ? isDark
                              ? "bg-emerald-500/16 text-emerald-300"
                              : "bg-emerald-500/12 text-emerald-700"
                            : isDark
                              ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                              : "bg-[#18191e] text-white hover:bg-[#101114]"
                        }`}
                      >
                        {dispatched ? (
                          <>
                            <Check className="size-3" strokeWidth={2.3} />
                            <span>Posted to {selectedTargets.length}</span>
                          </>
                        ) : (
                          <>
                            <Send className="size-3" strokeWidth={2} />
                            <span>Dispatch</span>
                          </>
                        )}
                      </motion.button>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                /* CLEAN SYNTAX-HIGHLIGHTED CODE VIEW WITH VERSION DIFF TINT */
                <motion.div
                  key={`code-${version}`}
                  initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.24, ease: SILK_EASE }}
                  className="w-full overflow-x-auto"
                >
                  <div className="space-y-[3px] text-[11.5px] leading-[1.68] tracking-[-0.01em]">
                    {activeMeta.lines.map((line) => (
                      <div
                        key={`${version}-${line.no}`}
                        className={`flex items-baseline gap-2.5 rounded-[6px] px-2 py-[1px] ${
                          line.added
                            ? isDark
                              ? "bg-emerald-500/[0.09]"
                              : "bg-emerald-500/[0.08]"
                            : ""
                        }`}
                      >
                        <span
                          className={`w-4 shrink-0 text-right text-[10.5px] tabular-nums ${
                            line.added
                              ? isDark
                                ? "text-emerald-400"
                                : "text-emerald-600"
                              : isDark
                                ? "text-neutral-600"
                                : "text-neutral-400"
                          }`}
                        >
                          {line.added ? "+" : line.no}
                        </span>
                        <span className="whitespace-pre">
                          {line.tokens.map((tk, i) => (
                            <span key={i} className={tokenColor(tk.kind)}>
                              {tk.text}
                            </span>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ===================================================================
            RECESSED OUTER-TRAY UTILITY BAR (DOUBLE-BOX SECOND LAYER!)
           =================================================================== */}
        {!compact && (
          <form
            onSubmit={handleRefineSubmit}
            className="flex items-center justify-between gap-2 px-2 pb-1 pt-1.5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-1.5 pl-1">
              <BrandMark id="claude" isDark={isDark} className="size-3.5" />
              <input
                type="text"
                value={refineInput}
                onChange={(e) => setRefineInput(e.target.value)}
                placeholder={`Ask Claude to refine ${version} (e.g. "add Slack dispatch")...`}
                className={`min-w-0 flex-1 bg-transparent px-1 text-[12px] font-normal tracking-[-0.01em] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${
                  isDark ? "text-neutral-200" : "text-neutral-800"
                }`}
              />
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={isRefining}
                onClick={() =>
                  triggerVersionSwitch(
                    activeMeta.nextVersion,
                    true,
                    activeMeta.refineStatus
                  )
                }
                className={`inline-flex h-[26px] cursor-pointer items-center rounded-full px-2.5 text-[11px] font-medium transition-colors active:scale-[0.97] ${
                  isDark
                    ? "bg-[#1a1a22] text-neutral-300 hover:bg-[#24242f] hover:text-white"
                    : "bg-white text-neutral-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.05] hover:text-neutral-900"
                }`}
              >
                {activeMeta.nextChip}
              </button>

              <button
                type="submit"
                disabled={isRefining}
                aria-label="Apply refinement"
                className={`grid size-[26px] cursor-pointer place-items-center rounded-full transition-all active:scale-90 ${
                  refineInput.trim().length > 0
                    ? isDark
                      ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                      : "bg-[#18191e] text-white hover:bg-[#101114]"
                    : isDark
                      ? "bg-[#1c1c25] text-neutral-400 hover:bg-[#262632] hover:text-neutral-200"
                      : "bg-black/[0.06] text-neutral-500 hover:bg-black/[0.1] hover:text-neutral-900"
                }`}
              >
                <ArrowUp className="size-3.5" strokeWidth={2.2} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
