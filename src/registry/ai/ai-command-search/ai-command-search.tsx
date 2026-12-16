"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Command,
  Copy,
  FileCode2,
  KeyRound,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playSearchClear,
  playSearchConfirm,
  playSearchTick,
} from "./audio";

export type CommandSearchMode = "search" | "ask";

export interface SearchDocItem {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  shortcut?: string;
  icon: "doc" | "code" | "layers" | "key" | "sliders";
  aiAnswer: string;
  aiSnippet?: string;
  aiSources: string[];
}

export interface AiCommandSearchProps {
  accent?: string;
  defaultMode?: CommandSearchMode;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onSelectDoc?: (doc: SearchDocItem) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const STREAM_EASE = [0.16, 1, 0.3, 1] as const;

const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.8,
};

const DITHER_3X3 = [0, 0.14, 0.28, 0.42, 0.1, 0.56, 0.24, 0.48, 0.34];

function PixelDitherPulse({
  color,
  size = 10,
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

function StreamWords({ id, text }: { id: string; text: string }) {
  const words = useMemo(() => text.split(" "), [text]);
  return (
    <>
      {words.map((word, idx) => (
        <React.Fragment key={`${id}-${idx}`}>
          <motion.span
            initial={{ opacity: 0, y: 2.5, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.3,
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

function DocIcon({
  kind,
  className = "size-3.5",
}: {
  kind: SearchDocItem["icon"];
  className?: string;
}) {
  if (kind === "code") return <FileCode2 className={className} strokeWidth={1.8} />;
  if (kind === "layers") return <Layers className={className} strokeWidth={1.8} />;
  if (kind === "key") return <KeyRound className={className} strokeWidth={1.8} />;
  if (kind === "sliders") return <SlidersHorizontal className={className} strokeWidth={1.8} />;
  return <BookOpen className={className} strokeWidth={1.8} />;
}

function HighlightMatch({
  text,
  query,
  accent,
}: {
  text: string;
  query: string;
  accent: string;
}) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: accent }} className="font-semibold">
        {text.slice(idx, idx + q.length)}
      </span>
      {text.slice(idx + q.length)}
    </>
  );
}

const INDEXED_DOCS: SearchDocItem[] = [
  {
    id: "doc-webhooks",
    title: "Webhook retries & signature check",
    category: "Guides",
    excerpt: "Verify HMAC-SHA256 payloads and handle exponential backoff cleanly.",
    shortcut: "G W",
    icon: "key",
    aiAnswer:
      "Always verify the raw request body against your signing secret before parsing JSON, then return HTTP 200 immediately and process retries idempotently using the event ID.",
    aiSnippet: "verifySignature(rawBody, req.headers.get('x-signature'))",
    aiSources: ["Webhooks Guide", "Security Spec"],
  },
  {
    id: "doc-elevation",
    title: "Dark mode surface elevation tokens",
    category: "Design",
    excerpt: "3-tone matte dark layers (#0e0e12 -> #18181f -> #22222c) with zero harsh rings.",
    shortcut: "G D",
    icon: "layers",
    aiAnswer:
      "Stack matte dark surfaces by stepping luminance cleanly across outer tray, primary card, and active pill rather than painting bright white borders around every box.",
    aiSnippet: "bg-[#0e0e12] -> bg-[#18181f] -> bg-[#23232e]",
    aiSources: ["Surface Tokens", "Contrast Audit"],
  },
  {
    id: "doc-springs",
    title: "Interruptible spring physics presets",
    category: "Motion",
    excerpt: "Critically damped springs that preserve pointer velocity on rapid hover.",
    shortcut: "G M",
    icon: "sliders",
    aiAnswer:
      "Use stiffness 340–380 with damping 28–30 and mass 0.8 for interactive drawers and popovers so they settle smoothly without overshoot even when interrupted mid-flight.",
    aiSnippet: "{ type: 'spring', stiffness: 360, damping: 30, mass: 0.8 }",
    aiSources: ["Motion Guide", "Timing Curves"],
  },
  {
    id: "doc-cli",
    title: "Install components via CLI registry",
    category: "Setup",
    excerpt: "Drop self-contained React & Tailwind source straight into your repository.",
    shortcut: "G I",
    icon: "code",
    aiAnswer:
      "Run the shadcn registry command with the component slug to copy owned source files, audio helpers, and TypeScript types directly into your components folder.",
    aiSnippet: "npx shadcn@latest add @fade/ai-command-search",
    aiSources: ["Installation", "Registry Docs"],
  },
  {
    id: "doc-shortcuts",
    title: "Global keyboard navigation map",
    category: "Reference",
    excerpt: "Open search with Cmd+K, press Tab to ask AI, and use arrows to navigate.",
    shortcut: "⌘ K",
    icon: "doc",
    aiAnswer:
      "Bind Cmd/Ctrl+K to open the command bar, Tab to toggle seamlessly between instant document filtering and synthesized AI answers, and Escape to reset focus cleanly.",
    aiSnippet: "Tab -> Switch Search / Ask AI · Esc -> Close",
    aiSources: ["Keyboard UX", "Accessibility"],
  },
];

const QUICK_ASK_SUGGESTIONS = [
  "How do I verify webhook signatures?",
  "What spring values prevent overshoot?",
  "How do I install via CLI?",
];

interface AiAnswerState {
  id: string;
  question: string;
  phase: "scanning" | "ready";
  answer: string;
  snippet?: string;
  sources: string[];
}

function synthesizeAnswer(question: string): Omit<AiAnswerState, "id" | "phase"> {
  const q = question.toLowerCase();
  const matched =
    INDEXED_DOCS.find(
      (d) =>
        q.includes(d.title.split(" ")[0].toLowerCase()) ||
        (q.includes("webhook") && d.id === "doc-webhooks") ||
        ((q.includes("dark") || q.includes("surface") || q.includes("color")) &&
          d.id === "doc-elevation") ||
        ((q.includes("spring") || q.includes("motion") || q.includes("overshoot")) &&
          d.id === "doc-springs") ||
        ((q.includes("install") || q.includes("cli") || q.includes("shadcn")) &&
          d.id === "doc-cli") ||
        ((q.includes("shortcut") || q.includes("key")) && d.id === "doc-shortcuts")
    ) ?? INDEXED_DOCS[0];

  return {
    question,
    answer: matched.aiAnswer,
    snippet: matched.aiSnippet,
    sources: matched.aiSources,
  };
}

export default function AiCommandSearch({
  accent = "#2563eb",
  defaultMode = "search",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onSelectDoc,
  className = "",
}: AiCommandSearchProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [mode, setMode] = useState<CommandSearchMode>(defaultMode);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [auraStamp, setAuraStamp] = useState(0);
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [aiResult, setAiResult] = useState<AiAnswerState | null>(null);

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

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDEXED_DOCS;
    return INDEXED_DOCS.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, mode]);

  const switchMode = useCallback(
    (next: CommandSearchMode) => {
      if (next === mode) return;
      if (soundEnabled) playSearchTick(next === "ask" ? 800 : 700);
      setMode(next);
      setAuraStamp((n) => n + 1);
      setSelectedNotice(null);
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [mode, soundEnabled]
  );

  const runAskAi = useCallback(
    (rawQuestion?: string) => {
      const q = (rawQuestion ?? query).trim();
      if (!q) return;
      if (timerRef.current) window.clearTimeout(timerRef.current);

      if (soundEnabled) playSearchConfirm();
      setMode("ask");
      setQuery(q);
      setAuraStamp((n) => n + 1);
      setCopiedSnippet(false);

      const built = synthesizeAnswer(q);
      const nextId = `ans-${Date.now()}`;
      setAiResult({
        id: nextId,
        ...built,
        phase: "scanning",
      });

      timerRef.current = window.setTimeout(() => {
        setAiResult((prev) =>
          prev && prev.id === nextId ? { ...prev, phase: "ready" } : prev
        );
      }, 640);
    },
    [query, soundEnabled]
  );

  const clearAiAnswer = useCallback(() => {
    if (!aiResult) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playSearchClear();
    if (fadeEnabled && answerRef.current) {
      triggerPixelDispersion({
        element: answerRef.current,
        label: aiResult.answer.slice(0, 52),
        direction: "up",
        durationScale: 0.72,
        intensity: "subtle",
      });
    }
    setAiResult(null);
    setQuery("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [aiResult, soundEnabled, fadeEnabled]);

  const handleSelectDoc = useCallback(
    (doc: SearchDocItem) => {
      if (soundEnabled) playSearchConfirm();
      onSelectDoc?.(doc);
      setSelectedNotice(`Opened ${doc.title}`);
      window.setTimeout(() => setSelectedNotice(null), 2000);
    },
    [soundEnabled, onSelectDoc]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      switchMode(mode === "search" ? "ask" : "search");
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      if (aiResult) clearAiAnswer();
      else setQuery("");
      return;
    }

    if (mode === "search") {
      const hasAskRow = query.trim().length > 0;
      const total = filteredDocs.length + (hasAskRow ? 1 : 0);
      if (e.key === "ArrowDown" && total > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % total);
        return;
      }
      if (e.key === "ArrowUp" && total > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + total) % total);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (hasAskRow && activeIdx === 0) {
          runAskAi(query);
          return;
        }
        const docIndex = hasAskRow ? activeIdx - 1 : activeIdx;
        const chosen = filteredDocs[docIndex];
        if (chosen) handleSelectDoc(chosen);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAskAi();
    }
  };

  const modeColor = mode === "ask" ? accent : isDark ? "#94a3b8" : "#475569";
  const visibleDocs = compact ? filteredDocs.slice(0, 3) : filteredDocs;

  return (
    /* Top-pinned steady container so results & AI answers expand strictly downward */
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col justify-start select-none ${
        compact ? "" : "min-h-[348px]"
      } ${className}`}
    >
      {/* 2-Layer Soft-Dock Command Palette Shell */}
      <div
        className={`relative rounded-[18px] p-[4px] ${
          isDark
            ? "bg-[#0e0e12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]"
            : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_12px_28px_-14px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06]"
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-[14px] ${
            isDark
              ? "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]"
              : "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025)] ring-1 ring-black/[0.045]"
          }`}
        >
          {/* 1.1px HiDPI Bayer 4x4 Micro-Pixel Dither Aura on Search <-> Ask AI toggle */}
          <DitherTopAura
            stamp={auraStamp}
            accentColor={modeColor}
            roundedClassName="rounded-t-[14px]"
          />

          {/* Top Input Row */}
          <div className="relative z-10 flex items-center gap-2.5 px-3.5 py-2.5">
            <span className="grid size-5 shrink-0 place-items-center">
              {mode === "ask" ? (
                <PixelDitherPulse color={accent} size={10} />
              ) : (
                <Search
                  className={`size-4 ${
                    isDark ? "text-neutral-400" : "text-neutral-400"
                  }`}
                  strokeWidth={1.85}
                />
              )}
            </span>

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                mode === "ask"
                  ? "Ask AI anything about your workspace..."
                  : "Search docs, tokens, or press Tab to ask AI..."
              }
              className={`min-w-0 flex-1 bg-transparent text-[13.5px] font-normal tracking-[-0.01em] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${
                isDark ? "text-neutral-100" : "text-neutral-900"
              }`}
            />

            {query.length > 0 && !compact && (
              <button
                type="button"
                aria-label="Clear input"
                onClick={() => {
                  if (soundEnabled) playSearchTick(620);
                  setQuery("");
                  setAiResult(null);
                  inputRef.current?.focus();
                }}
                className={`grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] transition-colors ${
                  isDark
                    ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                    : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
                }`}
              >
                <X className="size-3" strokeWidth={2} />
              </button>
            )}

            {/* Compact Gliding Search <-> Ask AI Mode Switcher */}
            <LayoutGroup id={`${uid}-cmd-mode`}>
              <div
                className={`inline-flex shrink-0 items-center gap-0.5 rounded-[8px] p-[2px] ${
                  isDark ? "bg-white/[0.045]" : "bg-black/[0.045]"
                }`}
              >
                {(
                  [
                    { id: "search" as const, label: "Search" },
                    { id: "ask" as const, label: "Ask AI" },
                  ] as const
                ).map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchMode(tab.id)}
                      className={`relative cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors ${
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
                          layoutId={`${uid}-cmd-thumb`}
                          transition={SPRING_GLIDE}
                          className={`pointer-events-none absolute inset-0 rounded-[6px] ${
                            isDark
                              ? "bg-[#252531]"
                              : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                          }`}
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Hairline Divider */}
          <div
            className={`mx-3 h-px ${
              isDark ? "bg-white/[0.05]" : "bg-black/[0.055]"
            }`}
          />

          {/* Body Panel: Instant Search Results OR Synthesized AI Answer */}
          <div className="relative z-10 p-2">
            <AnimatePresence mode="wait" initial={false}>
              {mode === "search" ? (
                <motion.div
                  key="panel-search"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className="space-y-0.5"
                >
                  {/* Dynamic "Ask AI about..." shortcut row when user types */}
                  {query.trim().length > 0 && !compact && (
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(0)}
                      onClick={() => runAskAi(query)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-2.5 py-2 text-left transition-colors ${
                        activeIdx === 0
                          ? isDark
                            ? "bg-[#21212c] text-white"
                            : "bg-[#f3f5f9] text-neutral-900"
                          : isDark
                            ? "text-neutral-300 hover:bg-[#1e1e28]"
                            : "text-neutral-700 hover:bg-black/[0.03]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="grid size-6 shrink-0 place-items-center rounded-[7px]"
                          style={{ backgroundColor: `${accent}18` }}
                        >
                          <PixelDitherPulse color={accent} size={9} />
                        </span>
                        <span className="truncate text-[12px] font-medium">
                          Ask AI about{" "}
                          <span style={{ color: accent }}>
                            &ldquo;{query.trim()}&rdquo;
                          </span>
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] opacity-60">
                        <span>Ask</span>
                        <ArrowRight className="size-3" strokeWidth={1.9} />
                      </span>
                    </button>
                  )}

                  {visibleDocs.map((doc, idx) => {
                    const rowIndex =
                      query.trim().length > 0 && !compact ? idx + 1 : idx;
                    const focused = !compact && activeIdx === rowIndex;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(rowIndex)}
                        onClick={() => handleSelectDoc(doc)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 text-left transition-colors ${
                          focused
                            ? isDark
                              ? "bg-[#21212c] text-white"
                              : "bg-[#f4f5f8] text-neutral-900"
                            : isDark
                              ? "text-neutral-300 hover:bg-[#1e1e27]"
                              : "text-neutral-700 hover:bg-black/[0.028]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`grid size-6 shrink-0 place-items-center rounded-[7px] ${
                              isDark
                                ? "bg-[#23232e] text-neutral-300"
                                : "bg-black/[0.045] text-neutral-600"
                            }`}
                          >
                            <DocIcon kind={doc.icon} className="size-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[12px] font-medium tracking-[-0.01em]">
                              <HighlightMatch
                                text={doc.title}
                                query={query}
                                accent={accent}
                              />
                            </div>
                            {!compact && (
                              <div
                                className={`truncate text-[10.5px] ${
                                  isDark ? "text-neutral-400" : "text-neutral-500"
                                }`}
                              >
                                {doc.excerpt}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`text-[10px] font-medium ${
                              isDark ? "text-neutral-500" : "text-neutral-400"
                            }`}
                          >
                            {doc.category}
                          </span>
                          {doc.shortcut && !compact && (
                            <kbd
                              className={`hidden rounded-[4.5px] px-1.5 py-[1px] text-[9.5px] font-medium sm:inline-block ${
                                isDark
                                  ? "bg-white/[0.06] text-neutral-400"
                                  : "bg-black/[0.05] text-neutral-500"
                              }`}
                            >
                              {doc.shortcut}
                            </kbd>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {visibleDocs.length === 0 && (
                    <div className="px-3 py-4 text-center text-[12px] text-neutral-400">
                      No exact doc title match — press{" "}
                      <span className="font-medium text-neutral-600 dark:text-neutral-200">
                        Enter
                      </span>{" "}
                      to ask AI instead.
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="panel-ask"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="px-2 py-1.5"
                >
                  {!aiResult ? (
                    <div>
                      <p
                        className={`mb-2 text-[11px] font-medium ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        Suggested workspace questions
                      </p>
                      <div className="space-y-1">
                        {QUICK_ASK_SUGGESTIONS.map((qText) => (
                          <button
                            key={qText}
                            type="button"
                            onClick={() => runAskAi(qText)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12px] font-medium transition-colors ${
                              isDark
                                ? "bg-[#1e1e27] text-neutral-200 hover:bg-[#252531]"
                                : "bg-[#f6f7f9] text-neutral-700 hover:bg-[#eceff4] hover:text-neutral-950"
                            }`}
                          >
                            <span className="truncate">{qText}</span>
                            <ArrowRight
                              className="size-3.5 shrink-0 opacity-50"
                              strokeWidth={1.85}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div ref={answerRef}>
                      {/* Status & Source Chips */}
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {aiResult.phase === "scanning" ? (
                            <>
                              <PixelDitherPulse color={accent} size={9} />
                              <CalibratedShimmer
                                text="Scanning indexed docs..."
                                isDark={isDark}
                              />
                            </>
                          ) : (
                            <>
                              <span
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                                style={{
                                  backgroundColor: `${accent}18`,
                                  color: accent,
                                }}
                              >
                                Verified answer
                              </span>
                              {aiResult.sources.map((src) => (
                                <span
                                  key={src}
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                    isDark
                                      ? "bg-white/[0.05] text-neutral-400"
                                      : "bg-black/[0.045] text-neutral-500"
                                  }`}
                                >
                                  {src}
                                </span>
                              ))}
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label="Clear answer"
                          onClick={clearAiAnswer}
                          className={`grid size-5 cursor-pointer place-items-center rounded-[5px] transition-colors ${
                            isDark
                              ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                              : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-800"
                          }`}
                        >
                          <X className="size-3" strokeWidth={2} />
                        </button>
                      </div>

                      {/* Streamed Grounded Answer */}
                      {aiResult.phase === "ready" && (
                        <motion.div
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.24, ease: SILK_EASE }}
                        >
                          <p
                            className={`text-[13px] leading-[1.6] tracking-[-0.01em] ${
                              isDark ? "text-neutral-200" : "text-neutral-800"
                            }`}
                          >
                            <StreamWords id={aiResult.id} text={aiResult.answer} />
                          </p>

                          {aiResult.snippet && (
                            <div
                              className={`mt-2.5 flex items-center justify-between gap-2 rounded-[9px] px-2.5 py-2 text-[11.5px] font-medium ${
                                isDark
                                  ? "bg-[#121218] text-neutral-300"
                                  : "bg-[#f4f5f8] text-neutral-700"
                              }`}
                            >
                              <span className="truncate">{aiResult.snippet}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard
                                    ?.writeText(aiResult.snippet ?? "")
                                    .catch(() => {});
                                  if (soundEnabled) playSearchConfirm();
                                  setCopiedSnippet(true);
                                  window.setTimeout(
                                    () => setCopiedSnippet(false),
                                    1500
                                  );
                                }}
                                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] transition-colors ${
                                  isDark
                                    ? "bg-[#20202a] text-neutral-200 hover:bg-[#2a2a36]"
                                    : "bg-white text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:text-neutral-950"
                                }`}
                              >
                                {copiedSnippet ? (
                                  <>
                                    <Check
                                      className="size-3 text-emerald-500"
                                      strokeWidth={2.2}
                                    />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="size-3" strokeWidth={1.8} />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Subtle Tray Footer Strip */}
        {!compact && (
          <div
            className={`flex items-center justify-between gap-2 px-2.5 pb-1 pt-1.5 text-[10.5px] font-medium ${
              isDark ? "text-neutral-500" : "text-neutral-500"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1">
                <kbd
                  className={`rounded-[4px] px-1 py-[0.5px] text-[9.5px] ${
                    isDark
                      ? "bg-white/[0.06] text-neutral-300"
                      : "bg-black/[0.055] text-neutral-600"
                  }`}
                >
                  Tab
                </kbd>
                <span>Switch mode</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd
                  className={`rounded-[4px] px-1 py-[0.5px] text-[9.5px] ${
                    isDark
                      ? "bg-white/[0.06] text-neutral-300"
                      : "bg-black/[0.055] text-neutral-600"
                  }`}
                >
                  ↵
                </kbd>
                <span>{mode === "ask" ? "Ask AI" : "Open"}</span>
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {selectedNotice ? (
                <motion.span
                  key="notice"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16 }}
                  className="text-emerald-600 dark:text-emerald-400"
                >
                  {selectedNotice}
                </motion.span>
              ) : (
                <motion.span
                  key="cmd-badge"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1 opacity-75"
                >
                  <Command className="size-3" strokeWidth={1.8} />
                  <span>K</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
