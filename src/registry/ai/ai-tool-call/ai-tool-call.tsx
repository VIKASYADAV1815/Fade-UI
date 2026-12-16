"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Copy,
  FileCode2,
  FolderOutput,
  Globe,
  Layers,
  Play,
  RotateCcw,
  Terminal,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playToolComplete,
  playToolDecline,
  playToolTick,
} from "./audio";

export type ToolGateState = "awaiting" | "running" | "approved" | "skipped";

export interface AiToolCallProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onApprove?: (toolName: string) => void;
  onDecline?: (toolName: string) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const STREAM_EASE = [0.16, 1, 0.3, 1] as const;
const DITHER_3X3 = [0, 0.14, 0.28, 0.42, 0.1, 0.56, 0.24, 0.48, 0.34];

function ClaudeGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
        fill="#D97757"
      />
    </svg>
  );
}

function PixelDitherPulse({
  color,
  size = 9,
}: {
  color: string;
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
            duration: 1.0,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ backgroundColor: color }}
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
      transition={{ duration: 1.65, repeat: Infinity, ease: "linear" }}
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

function StreamLine({ id, text }: { id: string; text: string }) {
  const words = useMemo(() => text.split(" "), [text]);
  return (
    <>
      {words.map((word, idx) => (
        <React.Fragment key={`${id}-${idx}`}>
          <motion.span
            initial={{ opacity: 0, y: 2, filter: "blur(2.5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.28,
              delay: idx * 0.02,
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

interface CompletedToolRow {
  id: string;
  verb: string;
  target: string;
  latency: string;
  summary: string;
  icon: "globe" | "layers";
  details: { label: string; value: string }[];
}

const READ_TOOLS: CompletedToolRow[] = [
  {
    id: "t-fetch",
    verb: "Fetched",
    target: "@fade/ai-prompt-composer",
    latency: "118ms",
    summary: "3 files · 14.2 KB · React 19",
    icon: "globe",
    details: [
      { label: "Registry", value: "fadeui.com/r/ai-prompt-composer.json" },
      { label: "Dependencies", value: "framer-motion, lucide-react" },
      { label: "Bundle", value: "ai-prompt-composer.tsx, audio.ts, fade-dispersion.ts" },
    ],
  },
  {
    id: "t-tokens",
    verb: "Verified",
    target: "globals.css · dark tokens",
    latency: "46ms",
    summary: "Tailwind v4 · 3 surface tones matched",
    icon: "layers",
    details: [
      { label: "Dark stack", value: "#0e0e12 -> #18181f -> #23232e" },
      { label: "Dither", value: "DitherTopAura.tsx detected" },
      { label: "Contrast", value: "WCAG AA+ across light & dark" },
    ],
  },
];

const DIFF_LINES = [
  { line: 1, text: '+ import { DitherTopAura } from "@/components/ui/DitherTopAura";' },
  { line: 2, text: '+ import { triggerPixelDispersion } from "@/lib/fade-dispersion";' },
  { line: 3, text: '+ export { default as AiPromptComposer } from "./ai-prompt-composer";' },
];

export default function AiToolCall({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onApprove,
  onDecline,
  className = "",
}: AiToolCallProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const diffRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [openToolId, setOpenToolId] = useState<string | null>(null);
  const [gate, setGate] = useState<ToolGateState>(
    compact ? "approved" : "awaiting"
  );
  const [auraStamp, setAuraStamp] = useState(0);
  const [copiedCli, setCopiedCli] = useState(false);
  const [replyKey, setReplyKey] = useState(0);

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
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleApprove = useCallback(() => {
    if (gate !== "awaiting") return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playToolTick(840);
    setGate("running");
    setAuraStamp((n) => n + 1);
    onApprove?.("write_files");

    timerRef.current = window.setTimeout(() => {
      setGate("approved");
      setReplyKey((k) => k + 1);
      if (soundEnabled) playToolComplete();
    }, 760);
  }, [gate, soundEnabled, onApprove]);

  const handleSkip = useCallback(() => {
    if (gate !== "awaiting") return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playToolDecline();
    if (fadeEnabled && diffRef.current) {
      triggerPixelDispersion({
        element: diffRef.current,
        label: "src/components/fade-ui/ai-prompt-composer",
        subtitle: "+482 lines · 3 files",
        direction: "up-right",
        durationScale: 0.74,
        intensity: "subtle",
      });
    }
    setGate("skipped");
    setReplyKey((k) => k + 1);
    onDecline?.("write_files");
  }, [gate, soundEnabled, fadeEnabled, onDecline]);

  const handleReplay = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playToolTick(720);
    setGate("awaiting");
    setOpenToolId(null);
    setCopiedCli(false);
    setAuraStamp((n) => n + 1);
  }, [soundEnabled]);

  // Enter approves when awaiting
  useEffect(() => {
    if (compact || gate !== "awaiting") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        handleApprove();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, gate, handleApprove]);

  return (
    /* Frameless, top-pinned AI Agent transcript (ZERO heavy outer box!) */
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col justify-start select-none ${
        compact ? "" : "min-h-[364px]"
      } ${className}`}
    >
      {/* 1. Assistant Opening Intent Line */}
      <div className="mb-3 flex items-start gap-2.5">
        <span className="mt-[3px] shrink-0">
          <ClaudeGlyph className="size-4" />
        </span>
        <p
          className={`${
            compact ? "text-[12.5px] leading-[1.52]" : "text-[13.5px] leading-[1.6]"
          } font-normal tracking-[-0.012em] ${
            isDark ? "text-neutral-200" : "text-neutral-800"
          }`}
        >
          I&apos;ll install Fade UI&apos;s{" "}
          <span
            className={`font-medium ${
              isDark ? "text-white" : "text-neutral-950"
            }`}
          >
            AI Prompt Composer
          </span>
          , verify your dark surface tokens, and write the self-contained files into your workspace.
        </p>
      </div>

      {/* 2. Frameless Inline Agent Tool Execution Spine */}
      <div className="relative ml-[7px] space-y-1.5 pl-5">
        {/* Continuous quiet vertical thread line */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-0 top-1.5 w-px ${
            isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
          }`}
        />

        {/* Completed Read-Only Tool Rows (Collapsible Inspection) */}
        {READ_TOOLS.map((tool) => {
          const isOpen = openToolId === tool.id;
          return (
            <div key={tool.id} className="relative">
              {/* Node dot on spine */}
              <span
                className={`absolute -left-[23.5px] top-[7px] grid size-[8px] place-items-center rounded-full ${
                  isDark ? "bg-emerald-400/75" : "bg-emerald-500/80"
                }`}
              />

              <button
                type="button"
                onClick={() => {
                  if (compact) return;
                  if (soundEnabled) playToolTick(740);
                  setOpenToolId((cur) => (cur === tool.id ? null : tool.id));
                }}
                className={`group flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2 py-1 text-left transition-colors ${
                  isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.035]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`opacity-55 ${
                      isDark ? "text-neutral-300" : "text-neutral-600"
                    }`}
                  >
                    {tool.icon === "globe" ? (
                      <Globe className="size-3" strokeWidth={1.9} />
                    ) : (
                      <Layers className="size-3" strokeWidth={1.9} />
                    )}
                  </span>
                  <span
                    className={`text-[12px] font-medium ${
                      isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    {tool.verb}
                  </span>
                  <span
                    className={`truncate rounded-[5px] px-1.5 py-[1px] text-[11.5px] font-medium ${
                      isDark
                        ? "bg-white/[0.05] text-neutral-200"
                        : "bg-black/[0.045] text-neutral-800"
                    }`}
                  >
                    {tool.target}
                  </span>
                  {!compact && (
                    <ChevronRight
                      className={`size-3 shrink-0 opacity-35 transition-transform duration-150 group-hover:opacity-70 ${
                        isOpen ? "rotate-90 opacity-75" : ""
                      }`}
                      strokeWidth={2}
                    />
                  )}
                </div>

                <span
                  className={`shrink-0 text-[10.5px] tabular-nums ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  {compact ? tool.latency : `${tool.summary} · ${tool.latency}`}
                </span>
              </button>

              {/* Inline Expanded Tool Inspection Detail */}
              <AnimatePresence initial={false}>
                {isOpen && !compact && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: SILK_EASE }}
                    className="overflow-hidden"
                  >
                    <div
                      className={`my-1 ml-2 space-y-1 rounded-[8px] px-2.5 py-2 text-[11px] ${
                        isDark ? "bg-[#14141b]" : "bg-[#f4f5f7]"
                      }`}
                    >
                      {tool.details.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3"
                        >
                          <span
                            className={
                              isDark ? "text-neutral-500" : "text-neutral-400"
                            }
                          >
                            {row.label}
                          </span>
                          <span
                            className={`truncate font-medium ${
                              isDark ? "text-neutral-200" : "text-neutral-700"
                            }`}
                          >
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* 3. Hero Interactive Write-Gate Tool Call (Inline Diff + Approval Strip) */}
        <div className="relative pt-0.5">
          {/* Live Status Node on Spine */}
          <span
            className="absolute -left-[25px] top-[9px] grid size-[11px] place-items-center"
            aria-hidden="true"
          >
            {gate === "running" ? (
              <PixelDitherPulse color={accent} size={9} />
            ) : (
              <span
                className={`size-[8px] rounded-full transition-colors duration-200 ${
                  gate === "approved"
                    ? "bg-emerald-500"
                    : gate === "skipped"
                      ? "bg-rose-400"
                      : "bg-amber-500"
                }`}
              />
            )}
          </span>

          {/* Tool Heading Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1">
            <div className="flex min-w-0 items-center gap-2">
              <FolderOutput
                className={`size-3 shrink-0 opacity-60 ${
                  isDark ? "text-neutral-300" : "text-neutral-600"
                }`}
                strokeWidth={1.9}
              />
              {gate === "running" ? (
                <CalibratedShimmer
                  text="Writing 3 files to src/components/fade-ui/..."
                  isDark={isDark}
                />
              ) : (
                <>
                  <span
                    className={`text-[12px] font-medium ${
                      isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    {gate === "approved"
                      ? "Wrote"
                      : gate === "skipped"
                        ? "Skipped"
                        : "Write"}
                  </span>
                  <span
                    className={`truncate rounded-[5px] px-1.5 py-[1px] text-[11.5px] font-medium ${
                      isDark
                        ? "bg-white/[0.05] text-neutral-200"
                        : "bg-black/[0.045] text-neutral-800"
                    }`}
                  >
                    src/components/fade-ui/ai-prompt-composer/
                  </span>
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-[10.5px] font-medium tabular-nums">
              {gate === "approved" ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="size-3" strokeWidth={2.3} />
                  <span>+482 lines · 142ms</span>
                </span>
              ) : gate === "skipped" ? (
                <span className="text-rose-500 dark:text-rose-400">
                  No changes written
                </span>
              ) : gate === "awaiting" ? (
                <span className="text-amber-600 dark:text-amber-400">
                  +482 −0 · 3 files
                </span>
              ) : null}

              {!compact && (gate === "approved" || gate === "skipped") && (
                <button
                  type="button"
                  aria-label="Replay tool execution"
                  onClick={handleReplay}
                  className={`grid size-5 cursor-pointer place-items-center rounded-[5px] transition-colors ${
                    isDark
                      ? "text-neutral-400 hover:bg-white/[0.07] hover:text-neutral-100"
                      : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-800"
                  }`}
                >
                  <RotateCcw className="size-3" strokeWidth={1.9} />
                </button>
              )}
            </div>
          </div>

          {/* Slim Inline Code-Diff Preview + Approval Strip (NO Heavy Double-Bezel Box!) */}
          <AnimatePresence initial={false}>
            {gate !== "skipped" && (
              <motion.div
                ref={diffRef}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="overflow-hidden"
              >
                <div
                  className={`relative mt-1.5 overflow-hidden rounded-[11px] ${
                    isDark
                      ? "bg-[#14141b]"
                      : "border border-black/[0.06] bg-[#fafbfc]"
                  }`}
                >
                  {/* 1.1px Bayer Micro-Pixel Dither Aura ONLY on Approve / Replay */}
                  <DitherTopAura
                    stamp={auraStamp}
                    accentColor={gate === "approved" ? "#10b981" : accent}
                    roundedClassName="rounded-t-[11px]"
                  />

                  {/* Compact Real Diff Lines */}
                  <div className="relative z-10 space-y-0.5 px-3 py-2 text-[11px] leading-[1.55]">
                    {DIFF_LINES.map((row) => (
                      <div
                        key={row.line}
                        className={`flex items-baseline gap-2.5 rounded-[4px] px-1.5 py-[1px] ${
                          isDark
                            ? "bg-emerald-500/[0.08] text-emerald-300/90"
                            : "bg-emerald-500/[0.07] text-emerald-800"
                        }`}
                      >
                        <span className="w-3 shrink-0 text-[10px] opacity-40 tabular-nums">
                          {row.line}
                        </span>
                        <span className="truncate font-medium">{row.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Slim Inline Footer: Approval Controls OR Installed Files Bar */}
                  {!compact && (
                    <div
                      className={`relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 py-2 ${
                        isDark
                          ? "bg-[#101016]"
                          : "border-t border-black/[0.05] bg-white/80"
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {gate === "awaiting" ? (
                          <motion.div
                            key="gate-controls"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="flex w-full items-center justify-between gap-2"
                          >
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                isDark ? "text-neutral-400" : "text-neutral-500"
                              }`}
                            >
                              <Terminal className="size-3 opacity-70" strokeWidth={1.85} />
                              <span>Fade UI MCP · Workspace write</span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={handleSkip}
                                className={`inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors ${
                                  isDark
                                    ? "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-100"
                                    : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                                }`}
                              >
                                <X className="size-3" strokeWidth={2} />
                                <span>Skip</span>
                              </button>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={handleApprove}
                                className={`inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors ${
                                  isDark
                                    ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                                    : "bg-[#18191e] text-white hover:bg-[#101114]"
                                }`}
                              >
                                <Play className="size-2.5 fill-current" />
                                <span>Approve</span>
                                <kbd className="text-[9.5px] opacity-60">↵</kbd>
                              </motion.button>
                            </div>
                          </motion.div>
                        ) : gate === "running" ? (
                          <motion.div
                            key="gate-running"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2 text-[11px]"
                          >
                            <PixelDitherPulse color={accent} size={8} />
                            <span
                              className={
                                isDark ? "text-neutral-400" : "text-neutral-500"
                              }
                            >
                              Syncing registry files &amp; audio hooks...
                            </span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="gate-done"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex w-full flex-wrap items-center justify-between gap-2"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              {[
                                "ai-prompt-composer.tsx",
                                "audio.ts",
                                "fade-dispersion.ts",
                              ].map((file) => (
                                <span
                                  key={file}
                                  className={`inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium ${
                                    isDark
                                      ? "bg-white/[0.05] text-neutral-300"
                                      : "bg-black/[0.045] text-neutral-600"
                                  }`}
                                >
                                  <FileCode2
                                    className="size-2.5 opacity-60"
                                    strokeWidth={1.85}
                                  />
                                  <span>{file}</span>
                                </span>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard
                                  ?.writeText(
                                    "npx shadcn@latest add @fade/ai-prompt-composer"
                                  )
                                  .catch(() => {});
                                if (soundEnabled) playToolComplete();
                                setCopiedCli(true);
                                window.setTimeout(
                                  () => setCopiedCli(false),
                                  1500
                                );
                              }}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                isDark
                                  ? "bg-white/[0.06] text-neutral-200 hover:bg-white/[0.1]"
                                  : "bg-black/[0.05] text-neutral-700 hover:bg-black/[0.08]"
                              }`}
                            >
                              {copiedCli ? (
                                <>
                                  <Check
                                    className="size-2.5 text-emerald-500"
                                    strokeWidth={2.3}
                                  />
                                  <span>Copied CLI</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="size-2.5" strokeWidth={1.85} />
                                  <span>Copy CLI</span>
                                </>
                              )}
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 4. Frameless Streamed Assistant Follow-Up Once Approved or Skipped */}
      {!compact && (
        <AnimatePresence>
          {(gate === "approved" || gate === "skipped") && (
            <motion.p
              key={`${gate}-${replyKey}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease: SILK_EASE }}
              className={`mt-4 pl-[26px] text-[13.5px] font-normal leading-[1.6] tracking-[-0.012em] ${
                isDark ? "text-neutral-200" : "text-neutral-800"
              }`}
            >
              <StreamLine
                id={`${gate}-${replyKey}`}
                text={
                  gate === "approved"
                    ? "Installed AiPromptComposer into src/components/fade-ui/ with Fade FX and DitherTopAura wired. Ready to import straight into your page."
                    : "Skipped writing files to your workspace. Your existing Fade UI components remain untouched—click replay whenever you want to review again."
                }
              />
            </motion.p>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
