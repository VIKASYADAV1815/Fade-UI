"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Globe,
  Lightbulb,
  Mic,
  Paperclip,
  RotateCcw,
  Square,
  X,
  Zap,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playChipDissolve,
  playComposerTick,
  playPromptSend,
} from "./audio";

export type ComposerModelId = "claude" | "openai" | "gemini" | "grok";
export type ComposerModeId = "search" | "think" | "fast";

export interface ComposerAttachment {
  id: string;
  name: string;
  sizeLabel: string;
  kind: "pdf" | "image" | "doc";
  previewUrl?: string;
}

export interface AiPromptComposerPayload {
  prompt: string;
  modelId: ComposerModelId;
  mode: ComposerModeId;
  attachments: string[];
}

export interface AiPromptComposerProps {
  accent?: string;
  placeholder?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onSubmit?: (payload: AiPromptComposerPayload) => void;
  className?: string;
}

interface SourceRef {
  id: "wikipedia" | "youtube" | "github";
  name: string;
  meta: string;
  snippet: string;
}

interface AnswerTurn {
  id: string;
  prompt: string;
  attachments: ComposerAttachment[];
  modelId: ComposerModelId;
  mode: ComposerModeId;
  phase: "searching" | "thinking" | "streaming" | "done";
  visibleSources: number;
  sources: SourceRef[];
  answer: string;
  elapsedLabel: string;
}

/* ============================================================================
   PHYSICS & EASING CURVES — SILKY, ORGANIC, ZERO JITTER
   ============================================================================ */
const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const STREAM_EASE = [0.16, 1, 0.3, 1] as const;

const SPRING_STACK = {
  type: "spring" as const,
  stiffness: 245,
  damping: 22,
  mass: 0.85,
};

const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 340,
  damping: 29,
  mass: 0.82,
};

const SPRING_POP = {
  type: "spring" as const,
  stiffness: 320,
  damping: 24,
  mass: 0.75,
};

/* ============================================================================
   OFFICIAL MODEL BRAND SVGs (Claude · ChatGPT · Gemini · Grok)
   ============================================================================ */
function ModelLogo({
  id,
  className = "size-3.5",
}: {
  id: ComposerModelId;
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
    const g0 = `${uid}-g0`;
    const g1 = `${uid}-g1`;
    const g2 = `${uid}-g2`;
    const d =
      "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d={d} fill="#3186FF" />
        <path d={d} fill={`url(#${g0})`} />
        <path d={d} fill={`url(#${g1})`} />
        <path d={d} fill={`url(#${g2})`} />
        <defs>
          <linearGradient id={g0} gradientUnits="userSpaceOnUse" x1="7" x2="11" y1="15.5" y2="12">
            <stop stopColor="#08B962" />
            <stop offset="1" stopColor="#08B962" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g1} gradientUnits="userSpaceOnUse" x1="8" x2="11.5" y1="5.5" y2="11">
            <stop stopColor="#F94543" />
            <stop offset="1" stopColor="#F94543" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g2} gradientUnits="userSpaceOnUse" x1="3.5" x2="17.5" y1="13.5" y2="12">
            <stop stopColor="#FABC12" />
            <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (id === "openai") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815" />
    </svg>
  );
}

/* ============================================================================
   WEB SOURCE BRAND LOGOS (Wikipedia · YouTube · GitHub)
   ============================================================================ */
function SourceLogo({
  id,
  isDark,
}: {
  id: SourceRef["id"];
  isDark: boolean;
}) {
  if (id === "youtube") {
    return (
      <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#FF0000] text-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]">
        <svg viewBox="0 0 16 16" fill="currentColor" className="size-2.5" aria-hidden="true">
          <path d="M6.2 4.7v6.6L11.7 8 6.2 4.7z" />
        </svg>
      </span>
    );
  }
  if (id === "wikipedia") {
    return (
      <span
        className={`grid size-[18px] shrink-0 place-items-center rounded-full text-[9.5px] font-semibold tracking-[-0.04em] shadow-[0_1px_2px_rgba(0,0,0,0.08)] ${
          isDark
            ? "bg-[#24242d] text-neutral-100"
            : "border border-black/[0.08] bg-white text-neutral-900"
        }`}
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        W
      </span>
    );
  }
  return (
    <span
      className={`grid size-[18px] shrink-0 place-items-center rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.1)] ${
        isDark ? "bg-[#24242d] text-white" : "bg-[#18181b] text-white"
      }`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-2.5" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.374 6.839 9.73.5.095.682-.222.682-.493 0-.243-.009-.887-.014-1.741-2.782.619-3.369-1.375-3.369-1.375-.455-1.184-1.11-1.5-1.11-1.5-.908-.637.069-.624.069-.624 1.004.072 1.532 1.057 1.532 1.057.892 1.568 2.341 1.115 2.91.852.092-.663.35-1.115.636-1.371-2.221-.259-4.555-1.138-4.555-5.066 0-1.119.39-2.034 1.029-2.75-.103-.26-.446-1.304.098-2.718 0 0 .84-.276 2.75 1.051a9.38 9.38 0 012.503-.346c.85.004 1.706.118 2.504.346 1.909-1.327 2.748-1.051 2.748-1.051.545 1.414.202 2.458.1 2.718.64.716 1.028 1.631 1.028 2.75 0 3.938-2.338 4.804-4.566 5.058.359.317.678.943.678 1.9 0 1.371-.012 2.478-.012 2.815 0 .273.18.592.688.492C19.138 20.623 22 16.78 22 12.253 22 6.59 17.523 2 12 2z" />
      </svg>
    </span>
  );
}

/* ============================================================================
   3x3 PIXEL DITHER PULSE, MODE WAVE & CALIBRATED SHIMMER
   ============================================================================ */
const DITHER_3X3 = [0, 0.14, 0.28, 0.42, 0.1, 0.56, 0.24, 0.48, 0.34];

function PixelDitherPulse({
  color,
  size = 10,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid shrink-0 grid-cols-3 gap-[1.2px]"
    >
      {DITHER_3X3.map((delay, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.16, 0.96, 0.16] }}
          transition={{
            duration: 1.05,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ backgroundColor: color ?? "currentColor" }}
          className="rounded-[0.6px]"
        />
      ))}
    </span>
  );
}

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
      transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #6b7280 28%, #f8fafc 50%, #6b7280 72%)"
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

/** Stable-DOM blur-fade word stream (NEVER swaps nodes when streaming finishes -> 0 flicker!) */
function StreamedAnswer({
  turnId,
  text,
}: {
  turnId: string;
  text: string;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  return (
    <>
      {words.map((word, idx) => (
        <React.Fragment key={`${turnId}-${idx}`}>
          <motion.span
            initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.34,
              delay: idx * 0.022,
              ease: STREAM_EASE,
            }}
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

/* ============================================================================
   DATA CONSTANTS
   ============================================================================ */
const MODELS: {
  id: ComposerModelId;
  name: string;
  short: string;
  tag: string;
}[] = [
  { id: "claude", name: "Claude 3.7 Sonnet", short: "Claude 3.7", tag: "Writing" },
  { id: "openai", name: "ChatGPT 4o", short: "ChatGPT 4o", tag: "Flagship" },
  { id: "gemini", name: "Gemini 2.5 Pro", short: "Gemini 2.5", tag: "Long ctx" },
  { id: "grok", name: "Grok 3", short: "Grok 3", tag: "Live" },
];

const MODES: {
  id: ComposerModeId;
  label: string;
  hint: string;
  placeholder: string;
  tintLight: string;
  tintDark: string;
  icon: typeof Globe;
}[] = [
  {
    id: "search",
    label: "Web Search",
    hint: "Live web sources",
    placeholder: "Search the web, type / for commands or @ for files...",
    tintLight: "#0284c7",
    tintDark: "#38bdf8",
    icon: Globe,
  },
  {
    id: "think",
    label: "Think",
    hint: "Stepwise reasoning",
    placeholder: "Reason step-by-step, type / for commands or @ for files...",
    tintLight: "#d97706",
    tintDark: "#fbbf24",
    icon: Lightbulb,
  },
  {
    id: "fast",
    label: "Fast",
    hint: "Instant response",
    placeholder: "Ask anything quickly, type / for commands...",
    tintLight: "#475569",
    tintDark: "#cbd5e1",
    icon: Zap,
  },
];

const SLASH_COMMANDS = [
  {
    id: "summarize",
    cmd: "/summarize",
    label: "Summarize brief",
    prompt: "Summarize how functional minimalism shaped modern software interfaces.",
  },
  {
    id: "compare",
    cmd: "/compare",
    label: "Compare motion",
    prompt: "Compare optical spring physics vs cubic-bezier easing across desktop interfaces.",
  },
  {
    id: "outline",
    cmd: "/outline",
    label: "Draft rollout plan",
    prompt: "Outline a crisp 3-step launch plan based on Editorial-Brief.pdf.",
  },
];

const MENTION_FILES: ComposerAttachment[] = [
  {
    id: "m-cover",
    name: "Portrait-Cover.webp",
    sizeLabel: "640 KB",
    kind: "image",
    previewUrl: "/images/vikas-portrait.webp",
  },
  {
    id: "m-brief",
    name: "Editorial-Brief.pdf",
    sizeLabel: "1.8 MB",
    kind: "pdf",
  },
  {
    id: "m-tokens",
    name: "Design-Tokens.json",
    sizeLabel: "42 KB",
    kind: "doc",
  },
  {
    id: "m-notes",
    name: "Release-Notes.md",
    sizeLabel: "18 KB",
    kind: "doc",
  },
];

const DEFAULT_SOURCES: SourceRef[] = [
  {
    id: "wikipedia",
    name: "Wikipedia",
    meta: "Encyclopedia",
    snippet: "Optical hierarchy & spring ergonomics",
  },
  {
    id: "youtube",
    name: "YouTube",
    meta: "8:42 · Talk",
    snippet: "Fluid interruptible motion in UI",
  },
  {
    id: "github",
    name: "GitHub",
    meta: "Docs",
    snippet: "Reference physics & damping tables",
  },
];

const DICTATION_WORDS = [
  "Compare",
  "spring",
  "motion",
  "and",
  "optical",
  "spacing",
  "across",
  "modern",
  "AI",
  "interfaces.",
];

function buildAnswerForPrompt(
  prompt: string,
  modelId: ComposerModelId,
  mode: ComposerModeId,
  attachments: ComposerAttachment[]
): { answer: string; sources: SourceRef[]; elapsedLabel: string } {
  const q = prompt.toLowerCase();
  const fileNote =
    attachments.length > 0
      ? ` Cross-referenced ${attachments.map((a) => a.name).join(" and ")}.`
      : "";

  if (q.includes("minimal") || q.includes("rams")) {
    return {
      sources: DEFAULT_SOURCES,
      elapsedLabel: mode === "think" ? "1.2s" : "0.8s",
      answer: `Functional minimalism strips away ornamental chrome so spatial hierarchy, typography, and tactile feedback carry the entire interface. Every surface earns its place through quiet contrast rather than heavy borders.${fileNote}`,
    };
  }
  if (q.includes("spring") || q.includes("bezier") || q.includes("motion")) {
    return {
      sources: [DEFAULT_SOURCES[0], DEFAULT_SOURCES[1], DEFAULT_SOURCES[2]],
      elapsedLabel: mode === "think" ? "1.1s" : "0.8s",
      answer: `Underdamped springs preserve pointer velocity when interrupted, making stacked sheets and drawers feel physical rather than pre-recorded. Reserve subtle opacity curves for dissolves and surface fades.${fileNote}`,
    };
  }
  if (q.includes("launch") || q.includes("plan") || q.includes("brief")) {
    return {
      sources: [DEFAULT_SOURCES[2], DEFAULT_SOURCES[0], DEFAULT_SOURCES[1]],
      elapsedLabel: mode === "think" ? "1.3s" : "0.9s",
      answer: `Lead with the core interactive preview above the fold, ship concise copy with real live examples, and keep secondary controls recessed until needed so first-time visitors immediately feel the craft.${fileNote}`,
    };
  }

  const modelLabel = MODELS.find((m) => m.id === modelId)?.short ?? "Claude 3.7";
  return {
    sources: DEFAULT_SOURCES,
    elapsedLabel: mode === "fast" ? "0.4s" : mode === "think" ? "1.1s" : "0.8s",
    answer: `${modelLabel} synthesized your request across verified references: keep the primary action unobstructed, pair subtle optical depth with responsive micro-feedback, and surface citations only where they reinforce trust.${fileNote}`,
  };
}

function getMentionStyle(
  token: string,
  isDark: boolean
): { color: string; bg: string } {
  const lower = token.toLowerCase();
  if (/\.(webp|png|jpg|jpeg|svg)$/.test(lower)) {
    return isDark
      ? { color: "#60a5fa", bg: "rgba(59, 130, 246, 0.2)" }
      : { color: "#2563eb", bg: "rgba(37, 99, 235, 0.11)" };
  }
  if (/\.pdf$/.test(lower)) {
    return isDark
      ? { color: "#fb7185", bg: "rgba(244, 63, 94, 0.2)" }
      : { color: "#e11d48", bg: "rgba(225, 29, 72, 0.11)" };
  }
  if (/\.(json|ts|tsx|js|css)$/.test(lower)) {
    return isDark
      ? { color: "#34d399", bg: "rgba(16, 185, 129, 0.2)" }
      : { color: "#059669", bg: "rgba(5, 150, 105, 0.11)" };
  }
  return isDark
    ? { color: "#a78bfa", bg: "rgba(139, 92, 246, 0.2)" }
    : { color: "#7c3aed", bg: "rgba(124, 58, 237, 0.11)" };
}

function renderHighlightedPrompt(text: string, isDark: boolean) {
  const parts = text.split(/(@[\w.-]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("@") && part.length > 1) {
      const style = getMentionStyle(part, isDark);
      return (
        <span
          key={idx}
          style={{
            color: style.color,
            backgroundColor: style.bg,
            boxShadow: `0 0 0 2px ${style.bg}`,
            borderRadius: "4px",
          }}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DictationBars({
  active,
  isDark,
  accent,
}: {
  active: boolean;
  isDark: boolean;
  accent: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const t0 = performance.now();
    const bars = 12;

    const frame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 74;
      const h = 20;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const t = (now - t0) * 0.0068;
      const bw = 2.4;
      const gap = 3.2;
      const ox = (w - (bars * bw + (bars - 1) * gap)) / 2;

      for (let i = 0; i < bars; i++) {
        const env = Math.sin(((i + 0.5) / bars) * Math.PI);
        const val =
          0.32 +
          0.44 * Math.abs(Math.sin(t + i * 0.62)) +
          0.24 * Math.abs(Math.cos(t * 1.4 - i * 0.35));
        const bh = Math.max(3, Math.min(h - 4, env * val * (h - 2)));
        ctx.fillStyle =
          i >= bars - 3
            ? accent
            : isDark
              ? "rgba(255,255,255,0.72)"
              : "rgba(15,23,42,0.58)";
        ctx.beginPath();
        ctx.roundRect(ox + i * (bw + gap), (h - bh) / 2, bw, bh, 1.2);
        ctx.fill();
      }
      ctx.restore();
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, isDark, accent]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 74, height: 20 }}
      className="block shrink-0"
    />
  );
}

/* ============================================================================
   MAIN COMPONENT — MINIMAL 2-LAYER SOFT-DOCK COMPOSER + FRAMELESS ANSWER
   ============================================================================ */
export default function AiPromptComposer({
  accent = "#2563eb",
  placeholder = "Ask anything, type / for commands...",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onSubmit,
  className = "",
}: AiPromptComposerProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cardNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const answerBlockRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const [isDark, setIsDark] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [modelId, setModelId] = useState<ComposerModelId>("claude");
  const [mode, setMode] = useState<ComposerModeId>("search");
  const [openMenu, setOpenMenu] = useState<"model" | "slash" | "mention" | null>(null);
  const [activePopoverIdx, setActivePopoverIdx] = useState(0);
  const [modePulseKey, setModePulseKey] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [stackHovered, setStackHovered] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  const [attachments, setAttachments] = useState<ComposerAttachment[]>([
    {
      id: "att-cover",
      name: "Portrait-Cover.webp",
      sizeLabel: "640 KB",
      kind: "image",
      previewUrl: "/images/vikas-portrait.webp",
    },
    {
      id: "att-brief",
      name: "Editorial-Brief.pdf",
      sizeLabel: "1.8 MB",
      kind: "pdf",
    },
    {
      id: "att-tokens",
      name: "Design-Tokens.json",
      sizeLabel: "42 KB",
      kind: "doc",
    },
  ]);

  const [turn, setTurn] = useState<AnswerTurn | null>(() =>
    compact
      ? null
      : {
          id: "demo-init",
          prompt: "How does optical spring motion improve modern interfaces?",
          attachments: [],
          modelId: "claude",
          mode: "search",
          phase: "searching",
          visibleSources: 0,
          sources: DEFAULT_SOURCES,
          answer:
            "Underdamped springs preserve pointer velocity when interrupted, making stacked sheets and drawers feel physical rather than pre-recorded. Reserve subtle opacity curves for dissolves and surface fades.",
          elapsedLabel: "0.8s",
        }
  );

  const activeModel = useMemo(
    () => MODELS.find((m) => m.id === modelId) ?? MODELS[0],
    [modelId]
  );
  const activeMode = useMemo(
    () => MODES.find((m) => m.id === mode) ?? MODES[0],
    [mode]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Detect nearest `.dark` ancestor (supports local stage theme toggle)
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

  // Run silky initial Wikipedia -> YouTube -> GitHub logo pop-in + word stream on full stage mount
  useEffect(() => {
    if (compact) return;
    clearTimers();
    const t1 = window.setTimeout(
      () => setTurn((prev) => (prev ? { ...prev, visibleSources: 1 } : prev)),
      260
    );
    const t2 = window.setTimeout(
      () => setTurn((prev) => (prev ? { ...prev, visibleSources: 2 } : prev)),
      580
    );
    const t3 = window.setTimeout(
      () => setTurn((prev) => (prev ? { ...prev, visibleSources: 3 } : prev)),
      900
    );
    const t4 = window.setTimeout(
      () =>
        setTurn((prev) =>
          prev
            ? { ...prev, visibleSources: prev.sources.length, phase: "streaming" }
            : prev
        ),
      1320
    );
    const t5 = window.setTimeout(
      () =>
        setTurn((prev) =>
          prev
            ? { ...prev, visibleSources: prev.sources.length, phase: "done" }
            : prev
        ),
      2350
    );
    timersRef.current.push(t1, t2, t3, t4, t5);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  // Close menus on outside click / Escape
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  // Auto-size textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    const minH = compact ? 34 : 42;
    const maxH = compact ? 64 : 112;
    ta.style.height = `${Math.max(minH, Math.min(ta.scrollHeight, maxH))}px`;
  }, [prompt, compact]);

  // Dictation word stream
  useEffect(() => {
    if (!dictating) return;
    let i = 0;
    const iv = window.setInterval(() => {
      if (i >= DICTATION_WORDS.length) {
        setDictating(false);
        window.clearInterval(iv);
        return;
      }
      const w = DICTATION_WORDS[i++];
      setPrompt((p) => (p.trim() ? `${p.trimEnd()} ${w}` : w));
    }, 170);
    return () => window.clearInterval(iv);
  }, [dictating]);

  const addFiles = useCallback(
    (list: FileList | File[]) => {
      const files = Array.from(list);
      if (!files.length) return;
      if (soundEnabled) playComposerTick(820);
      setAttachments((prev) => {
        const next = [...prev];
        for (const f of files) {
          if (next.length >= 4) break;
          const isImg = f.type.startsWith("image/");
          const isPdf = f.name.toLowerCase().endsWith(".pdf");
          next.push({
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: f.name,
            sizeLabel: formatFileSize(f.size),
            kind: isImg ? "image" : isPdf ? "pdf" : "doc",
            previewUrl: isImg ? URL.createObjectURL(f) : undefined,
          });
        }
        return next;
      });
    },
    [soundEnabled]
  );

  const removeAttachment = useCallback(
    (item: ComposerAttachment) => {
      if (soundEnabled) playChipDissolve();
      const node = cardNodesRef.current.get(item.id);
      if (fadeEnabled && node) {
        triggerPixelDispersion({
          element: node,
          label: item.name,
          subtitle: item.sizeLabel,
          direction: "up-right",
          durationScale: 0.78,
          intensity: "normal",
        });
      }
      setAttachments((prev) => prev.filter((a) => a.id !== item.id));
    },
    [fadeEnabled, soundEnabled]
  );

  const runPrompt = useCallback(
    (rawText?: string, overrideAttachments?: ComposerAttachment[]) => {
      const sentAttachments = overrideAttachments ?? [...attachments];
      const typed = (rawText ?? prompt).trim();
      const clean =
        typed ||
        (sentAttachments.length > 0
          ? `Analyze ${sentAttachments.map((a) => `@${a.name}`).join(" ")}`
          : "");
      if (!clean) return;

      clearTimers();
      setOpenMenu(null);
      setDictating(false);
      setSourcesExpanded(false);
      setCopiedAnswer(false);
      if (soundEnabled) playPromptSend();

      onSubmit?.({
        prompt: clean,
        modelId,
        mode,
        attachments: sentAttachments.map((a) => a.name),
      });

      const built = buildAnswerForPrompt(clean, modelId, mode, sentAttachments);
      const startPhase =
        mode === "search"
          ? "searching"
          : mode === "think"
            ? "thinking"
            : "streaming";

      setPrompt("");
      if (!overrideAttachments && sentAttachments.length > 0) {
        setAttachments([]);
      }
      setTurn({
        id: `turn-${Date.now()}`,
        prompt: clean,
        attachments: sentAttachments,
        modelId,
        mode,
        phase: startPhase,
        visibleSources: mode === "search" ? 0 : built.sources.length,
        sources: built.sources,
        answer: built.answer,
        elapsedLabel: built.elapsedLabel,
      });

      if (mode === "search") {
        const t1 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, visibleSources: 1 } : prev)),
          240
        );
        const t2 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, visibleSources: 2 } : prev)),
          540
        );
        const t3 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, visibleSources: 3 } : prev)),
          840
        );
        const t4 = window.setTimeout(
          () =>
            setTurn((prev) =>
              prev
                ? { ...prev, visibleSources: prev.sources.length, phase: "streaming" }
                : prev
            ),
          1240
        );
        const t5 = window.setTimeout(
          () =>
            setTurn((prev) =>
              prev
                ? { ...prev, visibleSources: prev.sources.length, phase: "done" }
                : prev
            ),
          2280
        );
        timersRef.current.push(t1, t2, t3, t4, t5);
      } else if (mode === "think") {
        const t1 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, phase: "streaming" } : prev)),
          960
        );
        const t2 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, phase: "done" } : prev)),
          1980
        );
        timersRef.current.push(t1, t2);
      } else {
        const t1 = window.setTimeout(
          () => setTurn((prev) => (prev ? { ...prev, phase: "done" } : prev)),
          980
        );
        timersRef.current.push(t1);
      }
    },
    [prompt, clearTimers, soundEnabled, onSubmit, modelId, mode, attachments]
  );

  const clearAnswer = useCallback(() => {
    if (!turn) return;
    clearTimers();
    if (soundEnabled) playChipDissolve();
    if (fadeEnabled && answerBlockRef.current) {
      triggerPixelDispersion({
        element: answerBlockRef.current,
        label: turn.answer.slice(0, 56),
        direction: "up",
        durationScale: 0.72,
        intensity: "subtle",
      });
    }
    setTurn(null);
  }, [turn, clearTimers, soundEnabled, fadeEnabled]);

  const handleStop = () => {
    clearTimers();
    if (soundEnabled) playComposerTick(560);
    setTurn((prev) =>
      prev
        ? {
            ...prev,
            visibleSources: Math.max(prev.visibleSources, prev.sources.length),
            phase: "done",
          }
        : prev
    );
  };

  const isWorking =
    turn !== null &&
    (turn.phase === "searching" || turn.phase === "thinking");

  const selectMention = useCallback(
    (file: ComposerAttachment) => {
      if (soundEnabled) playComposerTick(800);
      setOpenMenu(null);
      setPrompt((prev) => {
        if (/(?:^|\s)@[^\s]*$/.test(prev)) {
          return prev.replace(/(?:^|\s)@[^\s]*$/, (m) =>
            `${m.startsWith(" ") ? " " : ""}@${file.name} `
          );
        }
        return `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${file.name} `;
      });
      setAttachments((prev) => {
        if (prev.some((a) => a.name === file.name)) return prev;
        return [...prev.slice(0, 3), { ...file, id: `att-${Date.now()}` }];
      });
      requestAnimationFrame(() => textareaRef.current?.focus());
    },
    [soundEnabled]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (openMenu === "slash" || openMenu === "mention") {
      const len = openMenu === "slash" ? SLASH_COMMANDS.length : MENTION_FILES.length;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActivePopoverIdx((i) => (i + 1) % len);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActivePopoverIdx((i) => (i - 1 + len) % len);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        if (openMenu === "slash") {
          const chosen = SLASH_COMMANDS[activePopoverIdx];
          if (chosen) runPrompt(chosen.prompt);
        } else {
          const chosen = MENTION_FILES[activePopoverIdx];
          if (chosen) selectMention(chosen);
        }
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenMenu(null);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      runPrompt();
    }
  };

  const canSend = prompt.trim().length > 0 || attachments.length > 0;

  return (
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col select-none ${className}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
      }}
    >
      {/* =====================================================================
          UNBOXED / FRAMELESS ANIMATED ANSWER SURFACE ABOVE COMPOSER
         ===================================================================== */}
      {!compact && (
        <AnimatePresence mode="wait">
          {turn && (
            <motion.div
              key={turn.id}
              ref={answerBlockRef}
              initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
              transition={{ duration: 0.34, ease: SILK_EASE }}
              className="mb-7 px-1.5"
            >
              {/* Sent User Turn: Sent Images/Files + Prompt Echo + Micro Actions */}
              <div className="mb-3">
                {turn.attachments.length > 0 && (
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {turn.attachments.map((file, idx) => (
                      <motion.div
                        key={`${turn.id}-${file.id}`}
                        initial={{ opacity: 0, y: 8, scale: 0.88 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          ...SPRING_POP,
                          delay: idx * 0.045,
                        }}
                        className={`inline-flex items-center gap-2 rounded-[10px] p-1 pr-2.5 text-[11px] font-medium ${
                          isDark
                            ? "bg-[#1a1a22] text-neutral-200"
                            : "border border-black/[0.06] bg-white text-neutral-700 shadow-[0_2px_6px_-2px_rgba(15,23,42,0.08)]"
                        }`}
                      >
                        {file.previewUrl ? (
                          <img
                            src={file.previewUrl}
                            alt={file.name}
                            className="size-7 rounded-[7px] object-cover object-top"
                          />
                        ) : file.kind === "pdf" ? (
                          <span className="grid size-7 place-items-center rounded-[7px] bg-rose-500/12 text-[9px] font-semibold text-rose-600 dark:text-rose-400">
                            PDF
                          </span>
                        ) : (
                          <span
                            className={`grid size-7 place-items-center rounded-[7px] ${
                              isDark
                                ? "bg-white/[0.07] text-neutral-300"
                                : "bg-black/[0.05] text-neutral-600"
                            }`}
                          >
                            <FileText className="size-3.5" strokeWidth={1.8} />
                          </span>
                        )}
                        <div className="min-w-0 leading-tight">
                          <div className="max-w-[130px] truncate">{file.name}</div>
                          <div className="text-[9.5px] opacity-55 tabular-nums">
                            {file.sizeLabel}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <p
                    className={`text-[12.5px] font-medium leading-[1.45] tracking-[-0.01em] ${
                      isDark ? "text-neutral-300" : "text-neutral-600"
                    }`}
                  >
                    {renderHighlightedPrompt(turn.prompt, isDark)}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <AnimatePresence initial={false}>
                      {turn.phase === "done" && (
                        <motion.div
                          initial={{ opacity: 0, x: 4 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 4 }}
                          transition={{ duration: 0.22, ease: SILK_EASE }}
                          className="flex items-center gap-0.5"
                        >
                          <button
                            type="button"
                            aria-label="Copy answer"
                            onClick={() => {
                              navigator.clipboard?.writeText(turn.answer).catch(() => {});
                              if (soundEnabled) playComposerTick(840);
                              setCopiedAnswer(true);
                              window.setTimeout(() => setCopiedAnswer(false), 1500);
                            }}
                            className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                              isDark
                                ? "text-neutral-500 hover:bg-white/[0.06] hover:text-neutral-200"
                                : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
                            }`}
                          >
                            {copiedAnswer ? (
                              <Check className="size-3 text-emerald-500" strokeWidth={2.2} />
                            ) : (
                              <Copy className="size-3" strokeWidth={1.75} />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Regenerate answer"
                            onClick={() => runPrompt(turn.prompt, turn.attachments)}
                            className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                              isDark
                                ? "text-neutral-500 hover:bg-white/[0.06] hover:text-neutral-200"
                                : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
                            }`}
                          >
                            <RotateCcw className="size-3" strokeWidth={1.75} />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button
                      type="button"
                      aria-label="Clear answer"
                      onClick={clearAnswer}
                      className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                        isDark
                          ? "text-neutral-500 hover:bg-white/[0.06] hover:text-neutral-200"
                          : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
                      }`}
                    >
                      <X className="size-3" strokeWidth={1.85} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Status + Live Wikipedia / YouTube / GitHub Source Logos Row */}
              <div className="mb-2.5 flex min-h-[24px] flex-wrap items-center gap-2.5">
                <AnimatePresence mode="wait" initial={false}>
                  {turn.phase === "searching" || turn.phase === "thinking" ? (
                    <motion.span
                      key="working-status"
                      initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                      transition={{ duration: 0.22, ease: SILK_EASE }}
                      className="inline-flex items-center gap-2"
                    >
                      <PixelDitherPulse
                        color={isDark ? "#e2e8f0" : "#0f172a"}
                        size={10}
                      />
                      <CalibratedShimmer
                        text={
                          turn.phase === "searching"
                            ? "Searching Wikipedia, YouTube & GitHub..."
                            : "Reasoning through context..."
                        }
                        isDark={isDark}
                      />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="settled-status"
                      initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                      transition={{ duration: 0.24, ease: SILK_EASE }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <ModelLogo id={turn.modelId} className="size-3.5" />
                      <span
                        className={`text-[11.5px] font-medium ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        {MODELS.find((m) => m.id === turn.modelId)?.short} ·{" "}
                        <span className="tabular-nums">{turn.elapsedLabel}</span>
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Live Source Logos: Individual chips during Search -> Compact stacked pill once streaming */}
                {turn.mode === "search" && turn.visibleSources > 0 && (
                  <AnimatePresence mode="wait" initial={false}>
                    {turn.phase === "searching" ? (
                      <motion.div
                        key="live-source-chips"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.96, filter: "blur(2px)" }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        {turn.sources
                          .slice(0, turn.visibleSources)
                          .map((src) => (
                            <motion.span
                              key={src.id}
                              initial={{
                                opacity: 0,
                                scale: 0.72,
                                x: -6,
                                filter: "blur(3px)",
                              }}
                              animate={{
                                opacity: 1,
                                scale: 1,
                                x: 0,
                                filter: "blur(0px)",
                              }}
                              transition={SPRING_POP}
                              className={`inline-flex items-center gap-1.5 rounded-full py-0.5 pl-1 pr-2 text-[10.5px] font-medium ${
                                isDark
                                  ? "bg-white/[0.06] text-neutral-300"
                                  : "bg-black/[0.045] text-neutral-600"
                              }`}
                            >
                              <SourceLogo id={src.id} isDark={isDark} />
                              <span>{src.name}</span>
                            </motion.span>
                          ))}
                      </motion.div>
                    ) : (
                      <motion.button
                        key="stacked-source-pill"
                        type="button"
                        initial={{ opacity: 0, scale: 0.9, filter: "blur(2px)" }}
                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                        transition={SPRING_GLIDE}
                        onClick={() => {
                          if (soundEnabled) playComposerTick(720);
                          setSourcesExpanded((v) => !v);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full py-0.5 pl-1 pr-2.5 text-[11px] font-medium transition-colors ${
                          isDark
                            ? "bg-white/[0.055] text-neutral-300 hover:bg-white/[0.09]"
                            : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.075]"
                        }`}
                      >
                        <span className="flex items-center -space-x-1.5">
                          {turn.sources.map((src, idx) => (
                            <motion.span
                              key={src.id}
                              initial={{ opacity: 0, scale: 0.65, x: -4 }}
                              animate={{ opacity: 1, scale: 1, x: 0 }}
                              transition={{
                                ...SPRING_POP,
                                delay: idx * 0.045,
                              }}
                              className="inline-flex rounded-full ring-[1.5px] ring-background"
                            >
                              <SourceLogo id={src.id} isDark={isDark} />
                            </motion.span>
                          ))}
                        </span>
                        <span className="tabular-nums">
                          {turn.sources.length} sources
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* Optional Expanded Frameless Source List */}
              <AnimatePresence initial={false}>
                {sourcesExpanded && turn.mode === "search" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 10 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.24, ease: SILK_EASE }}
                    className="flex flex-wrap gap-2 overflow-hidden"
                  >
                    {turn.sources.map((src, idx) => (
                      <motion.span
                        key={src.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: idx * 0.04,
                          ease: SILK_EASE,
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[11px] ${
                          isDark
                            ? "bg-white/[0.05] text-neutral-300"
                            : "bg-black/[0.04] text-neutral-600"
                        }`}
                      >
                        <SourceLogo id={src.id} isDark={isDark} />
                        <span className="font-medium">{src.name}</span>
                        <span className="opacity-60">· {src.meta}</span>
                      </motion.span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Frameless Streamed Answer Copy (Zero Box, Zero Flicker!) */}
              <AnimatePresence mode="wait">
                {turn.phase === "streaming" || turn.phase === "done" ? (
                  <motion.p
                    key={`copy-${turn.id}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.26, ease: SILK_EASE }}
                    className={`text-[14px] font-normal leading-[1.64] tracking-[-0.012em] ${
                      isDark ? "text-neutral-200" : "text-neutral-800"
                    }`}
                  >
                    <StreamedAnswer turnId={turn.id} text={turn.answer} />
                  </motion.p>
                ) : (
                  <motion.div
                    key={`wait-${turn.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className="flex items-center gap-1.5 py-1.5"
                  >
                    {Array.from({ length: 14 }).map((_, i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.14, 0.55, 0.14] }}
                        transition={{
                          duration: 1.15,
                          delay: i * 0.055,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className={`size-[3px] rounded-full ${
                          isDark ? "bg-neutral-300" : "bg-neutral-500"
                        }`}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* =====================================================================
          COMPOSER ANCHOR WITH UN-CLIPPED TOP-PEEKING STACKED SQUARISH ASSETS
         ===================================================================== */}
      <motion.div
        animate={{ paddingTop: attachments.length > 0 ? 40 : 0 }}
        transition={{ duration: 0.28, ease: SILK_EASE }}
        className="relative w-full"
      >
        {/* STACKED SQUARISH TILTED UPLOADED ASSETS PEEKING CLEANLY ABOVE TOP BEZEL */}
        {attachments.length > 0 && (
          <div
            onMouseEnter={() => setStackHovered(true)}
            onMouseLeave={() => setStackHovered(false)}
            className="absolute left-4 top-0 z-10 flex items-end"
          >
            <AnimatePresence initial={false}>
              {attachments.map((file, idx) => {
                const count = attachments.length;
                const center = (count - 1) / 2;
                const offset = idx - center;

                // Cleanly visible ~38px above the top bezel (zero harsh slicing!), bottom ~12px tucked inside slot
                const restRotate = offset * 6.5 - 2.5;
                const hoverRotate = offset * 8.5;
                const restX = idx * -8;
                const hoverX = idx * 10;
                const restY = Math.abs(offset) * 2 + 2;
                const hoverY = -10 + Math.abs(offset) * 1.5;

                return (
                  <motion.div
                    key={file.id}
                    ref={(el) => {
                      if (el) cardNodesRef.current.set(file.id, el);
                      else cardNodesRef.current.delete(file.id);
                    }}
                    initial={{ opacity: 0, y: 24, scale: 0.82, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      x: stackHovered ? hoverX : restX,
                      y: stackHovered ? hoverY : restY,
                      rotate: stackHovered ? hoverRotate : restRotate,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      y: 14,
                      scale: 0.8,
                      transition: { duration: 0.2, ease: SILK_EASE },
                    }}
                    transition={SPRING_STACK}
                    style={{ zIndex: idx + 1 }}
                    className={`group/card relative size-[50px] shrink-0 overflow-visible rounded-[11px] transition-shadow duration-200 ${
                      isDark
                        ? "bg-[#20202a] shadow-[0_8px_18px_-5px_rgba(0,0,0,0.65)]"
                        : "border border-black/[0.08] bg-white shadow-[0_6px_16px_-4px_rgba(15,23,42,0.14)]"
                    }`}
                    title={`${file.name} (${file.sizeLabel})`}
                  >
                    {/* Inner Squarish Asset Thumbnail */}
                    <div className="size-full overflow-hidden rounded-[10px]">
                      {file.previewUrl ? (
                        <img
                          src={file.previewUrl}
                          alt={file.name}
                          className="size-full object-cover object-top"
                        />
                      ) : file.kind === "pdf" ? (
                        <div
                          className={`flex size-full flex-col justify-between p-1.5 pb-2.5 ${
                            isDark ? "bg-[#22222c]" : "bg-[#fbfbfc]"
                          }`}
                        >
                          <span className="w-fit rounded-[4px] bg-rose-500/15 px-1.5 py-[1.5px] text-[7.5px] font-semibold tracking-tight text-rose-600 dark:text-rose-400">
                            PDF
                          </span>
                          <div className="space-y-[3px]">
                            <div
                              className={`h-[2px] w-full rounded-full ${
                                isDark ? "bg-white/28" : "bg-black/20"
                              }`}
                            />
                            <div
                              className={`h-[2px] w-3/4 rounded-full ${
                                isDark ? "bg-white/16" : "bg-black/12"
                              }`}
                            />
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`flex size-full flex-col justify-between p-1.5 pb-2.5 ${
                            isDark ? "bg-[#1e1e27]" : "bg-[#f8f9fb]"
                          }`}
                        >
                          <FileText
                            className={`size-3.5 ${
                              isDark ? "text-neutral-400" : "text-neutral-500"
                            }`}
                            strokeWidth={1.8}
                          />
                          <span
                            className={`truncate text-[7.5px] font-semibold tracking-tight ${
                              isDark ? "text-neutral-400" : "text-neutral-500"
                            }`}
                          >
                            {file.name.split(".").pop()?.toUpperCase() || "DOC"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Hover Remove Button (triggers Fade FX pixel dispersion) */}
                    {!compact && (
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAttachment(file);
                        }}
                        className={`absolute -right-1.5 -top-1.5 grid size-[17px] cursor-pointer place-items-center rounded-full opacity-0 shadow-sm transition-opacity duration-150 group-hover/card:opacity-100 ${
                          isDark
                            ? "bg-[#2d2d38] text-neutral-200 hover:bg-neutral-100 hover:text-neutral-900"
                            : "bg-neutral-900 text-white hover:bg-neutral-700"
                        }`}
                      >
                        <X className="size-2.5" strokeWidth={2.3} />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Slash Command & Context Mention Floating Popover */}
        <AnimatePresence>
          {(openMenu === "slash" || openMenu === "mention") && !compact && (
            <motion.div
              key={openMenu}
              initial={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 4, scale: 0.97, filter: "blur(2px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className={`absolute inset-x-1 bottom-[calc(100%+8px)] z-40 rounded-[13px] p-[3px] ${
                isDark
                  ? "bg-[#101014] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)]"
                  : "bg-[#f3f4f6] shadow-[0_14px_30px_-10px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.06]"
              }`}
            >
              <div
                className={`rounded-[10px] p-1 ${
                  isDark ? "bg-[#191920]" : "bg-white"
                }`}
              >
                <div
                  className={`flex items-center justify-between px-2.5 pb-1 pt-0.5 text-[10px] font-medium ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  <span>
                    {openMenu === "slash" ? "Commands" : "Reference workspace file"}
                  </span>
                  <span>↑↓ · ↵</span>
                </div>

                {openMenu === "slash"
                  ? SLASH_COMMANDS.map((cmd, idx) => {
                      const active = idx === activePopoverIdx;
                      return (
                        <button
                          key={cmd.id}
                          type="button"
                          onMouseEnter={() => setActivePopoverIdx(idx)}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            runPrompt(cmd.prompt);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[11.5px] transition-colors ${
                            active
                              ? isDark
                                ? "bg-[#24242f] text-white"
                                : "bg-[#f3f4f6] text-neutral-900"
                              : isDark
                                ? "text-neutral-300 hover:bg-[#20202a]"
                                : "text-neutral-600 hover:bg-black/[0.03]"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={`rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium ${
                                isDark
                                  ? "bg-white/[0.07] text-neutral-200"
                                  : "bg-black/[0.05] text-neutral-800"
                              }`}
                            >
                              {cmd.cmd}
                            </span>
                            <span className="font-medium">{cmd.label}</span>
                          </span>
                          <span className="text-[10px] opacity-55">↵</span>
                        </button>
                      );
                    })
                  : MENTION_FILES.map((file, idx) => {
                      const active = idx === activePopoverIdx;
                      const alreadyAttached = attachments.some(
                        (a) => a.name === file.name
                      );
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onMouseEnter={() => setActivePopoverIdx(idx)}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            selectMention(file);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[11.5px] transition-colors ${
                            active
                              ? isDark
                                ? "bg-[#24242f] text-white"
                                : "bg-[#f3f4f6] text-neutral-900"
                              : isDark
                                ? "text-neutral-300 hover:bg-[#20202a]"
                                : "text-neutral-600 hover:bg-black/[0.03]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {file.previewUrl ? (
                              <img
                                src={file.previewUrl}
                                alt=""
                                className="size-4 shrink-0 rounded-[4px] object-cover object-top"
                              />
                            ) : (
                              <FileText
                                className="size-3.5 shrink-0 opacity-65"
                                strokeWidth={1.8}
                              />
                            )}
                            <span className="truncate font-medium">
                              @{file.name}
                            </span>
                          </span>
                          <span className="shrink-0 text-[10px] opacity-55 tabular-nums">
                            {alreadyAttached ? "Attached" : file.sizeLabel}
                          </span>
                        </button>
                      );
                    })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================================================================
            LAYER 1 (OUTER): MINIMAL SOFT-DOCK DOUBLE-BEZEL TRAY
           =================================================================== */}
        <div
          className={`relative z-20 rounded-[18px] p-[4px] transition-shadow duration-300 ease-out ${
            isDark
              ? "bg-[#0e0e12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]"
              : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_10px_26px_-14px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06]"
          }`}
        >
          {/* =================================================================
              LAYER 2 (INNER): ELEVATED CRISP PROMPT SHEET
             ================================================================= */}
          <div
            className={`relative rounded-[14px] px-3.5 pb-2.5 pt-3 transition-shadow duration-300 ease-out ${
              isDark
                ? isFocused
                  ? "bg-[#191921] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_20px_-8px_rgba(0,0,0,0.65)]"
                  : "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]"
                : isFocused
                  ? "bg-white shadow-[0_2px_6px_rgba(15,23,42,0.04),0_8px_20px_-10px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.1]"
                  : "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025),0_4px_12px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045]"
            }`}
          >
            {/* 1.1px Bayer 4x4 HiDPI Canvas Dither Wave — ONLY fires on Web Search / Think / Fast toggle! */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]">
              <DitherTopAura
                stamp={modePulseKey}
                accentColor={isDark ? activeMode.tintDark : activeMode.tintLight}
                roundedClassName="rounded-t-[14px]"
              />
            </div>

            {/* Drag-over Drop Overlay */}
            <AnimatePresence>
              {isDragging && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[14px] backdrop-blur-[3px] ${
                    isDark ? "bg-[#18181f]/92" : "bg-white/92"
                  }`}
                >
                  <span
                    className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    <Paperclip className="size-3.5" strokeWidth={1.85} />
                    Drop to stack on top
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Prompt Input with 1:1 Pixel-Aligned Colorful @Mention Highlight Overlay */}
            <div className="relative w-full">
              {prompt.length > 0 && (
                <div
                  ref={backdropRef}
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words pb-2 text-[13.5px] font-normal leading-[1.52] tracking-[-0.01em] ${
                    isDark ? "text-neutral-100" : "text-neutral-900"
                  }`}
                >
                  {renderHighlightedPrompt(prompt, isDark)}
                  {prompt.endsWith("\n") ? "\u200b" : ""}
                </div>
              )}
              <textarea
                ref={textareaRef}
                value={prompt}
                rows={compact ? 1 : 2}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onScroll={(e) => {
                  if (backdropRef.current) {
                    backdropRef.current.scrollTop = e.currentTarget.scrollTop;
                  }
                }}
                onChange={(e) => {
                  const v = e.target.value;
                  setPrompt(v);
                  if (v === "/") {
                    setActivePopoverIdx(0);
                    setOpenMenu("slash");
                  } else if (/(?:^|\s)@[^\s]*$/.test(v)) {
                    setActivePopoverIdx(0);
                    setOpenMenu("mention");
                  } else if (
                    (openMenu === "slash" && !v.startsWith("/")) ||
                    openMenu === "mention"
                  ) {
                    setOpenMenu(null);
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder={
                  placeholder === "Ask anything, type / for commands..."
                    ? activeMode.placeholder
                    : placeholder
                }
                style={
                  prompt.length > 0
                    ? {
                        color: "transparent",
                        caretColor: isDark ? "#f8fafc" : "#0f172a",
                      }
                    : undefined
                }
                className={`relative z-10 block w-full resize-none bg-transparent pb-2 text-[13.5px] font-normal leading-[1.52] tracking-[-0.01em] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${
                  isDark ? "text-neutral-100" : "text-neutral-900"
                }`}
              />
            </div>

            {/* Inner Action Row */}
            <div className="flex items-center justify-between gap-2">
              {/* Left: Real Model Switcher + /, @, Attach */}
              <div className="flex items-center gap-0.5">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playComposerTick(700);
                      setOpenMenu((m) => (m === "model" ? null : "model"));
                    }}
                    className={`inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[11.5px] font-medium transition-colors duration-150 ${
                      openMenu === "model"
                        ? isDark
                          ? "bg-[#24242f] text-white"
                          : "bg-black/[0.06] text-neutral-900"
                        : isDark
                          ? "text-neutral-200 hover:bg-[#22222c]"
                          : "text-neutral-800 hover:bg-black/[0.045]"
                    }`}
                  >
                    <ModelLogo id={modelId} className="size-3.5 shrink-0" />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activeModel.id}
                        initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                        transition={{ duration: 0.16, ease: SILK_EASE }}
                      >
                        {activeModel.short}
                      </motion.span>
                    </AnimatePresence>
                    <ChevronDown
                      className={`size-3 opacity-55 transition-transform duration-200 ease-out ${
                        openMenu === "model" ? "rotate-180" : ""
                      }`}
                      strokeWidth={1.9}
                    />
                  </button>

                  <AnimatePresence>
                    {openMenu === "model" && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(2px)" }}
                        transition={{ duration: 0.18, ease: SILK_EASE }}
                        className={`absolute bottom-[calc(100%+8px)] left-0 z-40 w-[198px] rounded-[12px] p-[3px] ${
                          isDark
                            ? "bg-[#101015] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.78)]"
                            : "bg-[#f3f4f6] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]"
                        }`}
                      >
                        <div
                          className={`rounded-[9px] p-1 ${
                            isDark ? "bg-[#1a1a22]" : "bg-white"
                          }`}
                        >
                          {MODELS.map((m) => {
                            const selected = m.id === modelId;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  if (soundEnabled) playComposerTick(780);
                                  setModelId(m.id);
                                  setOpenMenu(null);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[11.5px] transition-colors ${
                                  selected
                                    ? isDark
                                      ? "bg-[#262632] font-medium text-white"
                                      : "bg-black/[0.05] font-medium text-neutral-900"
                                    : isDark
                                      ? "text-neutral-300 hover:bg-[#22222c]"
                                      : "text-neutral-600 hover:bg-black/[0.03] hover:text-neutral-900"
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <ModelLogo id={m.id} className="size-3.5" />
                                  <span>{m.name}</span>
                                </span>
                                <span className="text-[9.5px] opacity-55">
                                  {m.tag}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <span
                  className={`mx-1 h-3 w-px ${
                    isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
                  }`}
                />

                <button
                  type="button"
                  title="Commands (/)"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (soundEnabled) playComposerTick(720);
                    setActivePopoverIdx(0);
                    setOpenMenu((m) => (m === "slash" ? null : "slash"));
                  }}
                  className={`grid size-[26px] cursor-pointer place-items-center rounded-[7px] text-[11px] font-semibold transition-colors ${
                    openMenu === "slash"
                      ? isDark
                        ? "bg-white text-neutral-900"
                        : "bg-neutral-900 text-white"
                      : isDark
                        ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                        : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"
                  }`}
                >
                  /
                </button>

                <button
                  type="button"
                  title="Mention context (@)"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (soundEnabled) playComposerTick(760);
                    setActivePopoverIdx(0);
                    setOpenMenu((m) => (m === "mention" ? null : "mention"));
                  }}
                  className={`grid size-[26px] cursor-pointer place-items-center rounded-[7px] transition-colors ${
                    openMenu === "mention"
                      ? isDark
                        ? "bg-white text-neutral-900"
                        : "bg-neutral-900 text-white"
                      : isDark
                        ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                        : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"
                  }`}
                >
                  <AtSign className="size-3.5" strokeWidth={1.8} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  aria-label="Attach files"
                  onClick={() => {
                    if (soundEnabled) playComposerTick(740);
                    fileInputRef.current?.click();
                  }}
                  className={`grid size-[26px] cursor-pointer place-items-center rounded-[7px] transition-colors ${
                    isDark
                      ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                      : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"
                  }`}
                >
                  <Paperclip className="size-3.5" strokeWidth={1.8} />
                </button>
              </div>

              {/* Right: Dictation Mic + Send / Orbital Stop */}
              <div className="flex items-center gap-1.5">
                <AnimatePresence mode="wait" initial={false}>
                  {dictating ? (
                    <motion.button
                      key="dict-on"
                      type="button"
                      initial={{ opacity: 0, width: 28 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 28 }}
                      transition={SPRING_GLIDE}
                      onClick={() => {
                        if (soundEnabled) playComposerTick(580);
                        setDictating(false);
                      }}
                      className={`inline-flex h-[28px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-[8px] px-2 ${
                        isDark ? "bg-[#22222c]" : "bg-[#f2f3f6]"
                      }`}
                    >
                      <DictationBars
                        active={dictating}
                        isDark={isDark}
                        accent={accent}
                      />
                      <span className="grid size-4 place-items-center rounded-[5px] bg-rose-500/15 text-rose-500">
                        <Square className="size-2 fill-current" />
                      </span>
                    </motion.button>
                  ) : (
                    <motion.button
                      key="dict-off"
                      type="button"
                      aria-label="Voice input"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16, ease: SILK_EASE }}
                      onClick={() => {
                        if (soundEnabled) playComposerTick(780);
                        setDictating(true);
                        textareaRef.current?.focus();
                      }}
                      className={`grid size-[28px] cursor-pointer place-items-center rounded-[8px] transition-colors ${
                        isDark
                          ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                          : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"
                      }`}
                    >
                      <Mic className="size-3.5" strokeWidth={1.8} />
                    </motion.button>
                  )}
                </AnimatePresence>

                <motion.button
                  type="button"
                  whileTap={canSend || isWorking ? { scale: 0.92 } : undefined}
                  transition={SPRING_GLIDE}
                  onClick={() => (isWorking ? handleStop() : runPrompt())}
                  disabled={!isWorking && !canSend}
                  aria-label={isWorking ? "Stop response" : "Send prompt"}
                  className={`grid size-[28px] shrink-0 place-items-center rounded-[8px] transition-all duration-200 ${
                    isWorking
                      ? "cursor-pointer bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : canSend
                        ? isDark
                          ? "cursor-pointer bg-[#eceef2] text-[#111114] hover:bg-white"
                          : "cursor-pointer bg-[#1c1d22] text-white hover:bg-[#111216]"
                        : isDark
                          ? "cursor-default bg-[#22222b] text-neutral-600"
                          : "cursor-default bg-black/[0.05] text-neutral-400"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isWorking ? (
                      <motion.span
                        key="stop"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.16, ease: SILK_EASE }}
                        className="relative grid size-4 place-items-center"
                      >
                        <motion.svg
                          viewBox="0 0 16 16"
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1.0,
                            repeat: Infinity,
                            ease: "linear",
                          }}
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
                        transition={{ duration: 0.16, ease: SILK_EASE }}
                        className="grid place-items-center"
                      >
                        <ArrowUp className="size-3.5" strokeWidth={2.2} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </div>

          {/* BOTTOM DOCKED GLIDING MODE STRIP (PART OF OUTER TRAY — EXACT 2-LAYER ARCHITECTURE) */}
          <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-1.5">
            <LayoutGroup id={`${uid}-composer-modes`}>
              <div
                className={`inline-flex items-center gap-0.5 rounded-[8px] p-[2px] ${
                  isDark ? "bg-white/[0.04]" : "bg-black/[0.04]"
                }`}
              >
                {MODES.map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (mode === opt.id) return;
                        if (soundEnabled) playComposerTick(opt.id === "search" ? 780 : 690);
                        setMode(opt.id);
                        setModePulseKey((k) => k + 1);
                      }}
                      className={`relative inline-flex h-[24px] cursor-pointer items-center gap-1.5 rounded-[6.5px] px-2 text-[11px] font-medium transition-colors duration-150 ${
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
                          layoutId={`${uid}-mode-thumb`}
                          transition={SPRING_GLIDE}
                          className={`pointer-events-none absolute inset-0 rounded-[6.5px] ${
                            isDark
                              ? "bg-[#22222c]"
                              : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                          }`}
                        />
                      )}
                      <motion.span
                        key={active ? `${opt.id}-on-${modePulseKey}` : opt.id}
                        initial={active ? { scale: 0.82 } : false}
                        animate={{ scale: 1 }}
                        transition={SPRING_POP}
                        className="relative z-10 grid place-items-center"
                        style={
                          active
                            ? { color: isDark ? opt.tintDark : opt.tintLight }
                            : undefined
                        }
                      >
                        <Icon className="size-3 shrink-0" strokeWidth={1.85} />
                      </motion.span>
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* Right Quiet Mode Status Indicator (Settles Calmly — Single Soft Pulse on Switch) */}
            <div
              className={`hidden items-center gap-1.5 pr-1.5 text-[10.5px] font-medium sm:inline-flex ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              <span className="relative grid size-2 place-items-center">
                {modePulseKey > 0 && (
                  <motion.span
                    key={`ring-${modePulseKey}`}
                    initial={{ scale: 0.7, opacity: 0.65 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.62, ease: SILK_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      backgroundColor: isDark
                        ? activeMode.tintDark
                        : activeMode.tintLight,
                    }}
                  />
                )}
                <span
                  className="size-[5px] rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: isDark
                      ? activeMode.tintDark
                      : activeMode.tintLight,
                  }}
                />
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeMode.id}
                  initial={{ opacity: 0, y: 2.5, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -2.5, filter: "blur(2px)" }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                >
                  {activeMode.hint}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
