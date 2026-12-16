"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileCode2,
  Lock,
  MessageSquare,
  Minimize2,
  Plus,
  RotateCcw,
  Shield,
  Wrench,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playCompactComplete,
  playContextTick,
  playPruneDissolve,
} from "./audio";

export type ContextCategory = "files" | "history" | "tools" | "system";

export interface ContextItem {
  id: string;
  label: string;
  detail: string;
  category: ContextCategory;
  tokens: number;
  pinned?: boolean;
  compactable?: {
    label: string;
    detail: string;
    tokens: number;
  };
}

export interface AiContextWindowProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onTokensChange?: (payload: { used: number; limit: number }) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
  mass: 0.8,
};

interface WindowPreset {
  id: string;
  label: string;
  model: string;
  limit: number;
}

const WINDOW_PRESETS: WindowPreset[] = [
  { id: "128k", label: "128k", model: "GPT-4o", limit: 128000 },
  { id: "200k", label: "200k", model: "Claude 3.7", limit: 200000 },
  { id: "1m", label: "1M", model: "Gemini 2.5", limit: 1000000 },
];

const INITIAL_ITEMS: ContextItem[] = [
  {
    id: "orb-shader",
    label: "orb-shader.ts",
    detail: "src/registry/ai/ai-voice-orb",
    category: "files",
    tokens: 4800,
  },
  {
    id: "prompt-composer",
    label: "ai-prompt-composer.tsx",
    detail: "src/registry/ai/ai-prompt-composer",
    category: "files",
    tokens: 6400,
  },
  {
    id: "chat-turns",
    label: "Conversation (14 turns)",
    detail: "Active session thread",
    category: "history",
    tokens: 28600,
    compactable: {
      label: "Session summary (compacted)",
      detail: "14 turns distilled into key decisions",
      tokens: 3400,
    },
  },
  {
    id: "mcp-tools",
    label: "Fade Registry MCP tools",
    detail: "8 tool schemas + last outputs",
    category: "tools",
    tokens: 12400,
    compactable: {
      label: "Fade Registry MCP tools",
      detail: "Active schemas only (outputs cleared)",
      tokens: 2800,
    },
  },
  {
    id: "system-prompt",
    label: "Fade UI craft rules",
    detail: "Pinned system instructions",
    category: "system",
    tokens: 4200,
    pinned: true,
  },
];

const ATTACHABLE_FILES: ContextItem[] = [
  {
    id: "fade-dispersion",
    label: "fade-dispersion.ts",
    detail: "src/lib/fade-dispersion.ts",
    category: "files",
    tokens: 5400,
  },
  {
    id: "craft-skill",
    label: "ui-craft-system.md",
    detail: ".agents/skills/ui-craft-system",
    category: "files",
    tokens: 9200,
  },
  {
    id: "registry-manifest",
    label: "manifest.ts",
    detail: "src/registry/manifest.ts",
    category: "files",
    tokens: 34800,
  },
];

const CATEGORY_ORDER: ContextCategory[] = ["files", "history", "tools", "system"];

const CATEGORY_META: Record<
  ContextCategory,
  {
    label: string;
    colorLight: string;
    colorDark: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  files: {
    label: "Files",
    colorLight: "#2563eb",
    colorDark: "#38bdf8",
    icon: FileCode2,
  },
  history: {
    label: "History",
    colorLight: "#7c3aed",
    colorDark: "#a78bfa",
    icon: MessageSquare,
  },
  tools: {
    label: "Tools",
    colorLight: "#d97706",
    colorDark: "#fbbf24",
    icon: Wrench,
  },
  system: {
    label: "System",
    colorLight: "#64748b",
    colorDark: "#71717a",
    icon: Shield,
  },
};

function formatTokens(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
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
      className="text-[11.5px] font-medium tracking-[-0.01em]"
    >
      {text}
    </motion.span>
  );
}

/** Multi-segment animated SVG optical context ring */
function ContextOpticalRing({
  segments,
  totalPct,
  isDark,
  hoveredCategory,
  size = 46,
}: {
  segments: Array<{ category: ContextCategory; fraction: number; color: string }>;
  totalPct: number;
  isDark: boolean;
  hoveredCategory: ContextCategory | null;
  size?: number;
}) {
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = 2.6;

  // Build cumulative offsets around the ring
  const arcs = useMemo(() => {
    const visible = segments.filter((s) => s.fraction > 0.002);
    let offset = 0;
    return visible.map((seg) => {
      const rawLen = Math.min(1, seg.fraction) * circumference;
      const drawLen = Math.max(0, rawLen - (visible.length > 1 ? gapPx : 0));
      const item = {
        ...seg,
        drawLen,
        offset,
      };
      offset += rawLen;
      return item;
    });
  }, [segments, circumference]);

  const isHigh = totalPct >= 70;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative grid shrink-0 place-items-center"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Subtle track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}
          strokeWidth={stroke}
        />

        {/* Animated color-coded category arcs */}
        {arcs.map((arc) => {
          const dimmed =
            hoveredCategory !== null && hoveredCategory !== arc.category;
          return (
            <motion.circle
              key={arc.category}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={
                hoveredCategory === arc.category ? stroke + 0.9 : stroke
              }
              strokeLinecap="round"
              initial={false}
              animate={{
                strokeDasharray: `${arc.drawLen} ${circumference}`,
                strokeDashoffset: -arc.offset,
                opacity: dimmed ? 0.22 : 1,
              }}
              transition={{ duration: 0.48, ease: SILK_EASE }}
            />
          );
        })}
      </svg>

      <span
        className={`pointer-events-none absolute text-[10.5px] font-semibold tabular-nums tracking-[-0.02em] transition-colors ${
          isHigh
            ? isDark
              ? "text-amber-300"
              : "text-amber-600"
            : isDark
              ? "text-neutral-100"
              : "text-neutral-800"
        }`}
      >
        {totalPct < 1 && totalPct > 0 ? "<1" : Math.round(totalPct)}%
      </span>
    </div>
  );
}

export default function AiContextWindow({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onTokensChange,
  className = "",
}: AiContextWindowProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const compactTimerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [windowId, setWindowId] = useState<string>("200k");
  const [items, setItems] = useState<ContextItem[]>(INITIAL_ITEMS);
  const [hoveredCategory, setHoveredCategory] =
    useState<ContextCategory | null>(null);
  const [isCompacting, setIsCompacting] = useState(false);
  const [compacted, setCompacted] = useState(false);
  const [savedTokens, setSavedTokens] = useState<number>(0);
  const [ditherStamp, setDitherStamp] = useState(0);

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
      if (compactTimerRef.current) window.clearTimeout(compactTimerRef.current);
    };
  }, []);

  const activeWindow = useMemo(
    () => WINDOW_PRESETS.find((w) => w.id === windowId) ?? WINDOW_PRESETS[1],
    [windowId]
  );

  const usedTokens = useMemo(
    () => items.reduce((acc, item) => acc + item.tokens, 0),
    [items]
  );

  const totalPct = Math.min(100, (usedTokens / activeWindow.limit) * 100);

  useEffect(() => {
    onTokensChange?.({ used: usedTokens, limit: activeWindow.limit });
  }, [usedTokens, activeWindow.limit, onTokensChange]);

  const categoryTotals = useMemo(() => {
    const map: Record<ContextCategory, number> = {
      files: 0,
      history: 0,
      tools: 0,
      system: 0,
    };
    for (const item of items) {
      map[item.category] += item.tokens;
    }
    return map;
  }, [items]);

  const ringSegments = useMemo(
    () =>
      CATEGORY_ORDER.map((cat) => ({
        category: cat,
        tokens: categoryTotals[cat],
        fraction: Math.min(1, categoryTotals[cat] / activeWindow.limit),
        color:
          cat === "files"
            ? isDark
              ? CATEGORY_META[cat].colorDark
              : accent
            : isDark
              ? CATEGORY_META[cat].colorDark
              : CATEGORY_META[cat].colorLight,
      })),
    [categoryTotals, activeWindow.limit, isDark, accent]
  );

  const canCompact = useMemo(
    () => items.some((it) => Boolean(it.compactable)),
    [items]
  );

  const remainingAttachable = useMemo(
    () =>
      ATTACHABLE_FILES.filter(
        (candidate) => !items.some((it) => it.id === candidate.id)
      ),
    [items]
  );

  const isModified = useMemo(() => {
    if (compacted || items.length !== INITIAL_ITEMS.length) return true;
    return items.some((it, i) => it.id !== INITIAL_ITEMS[i]?.id);
  }, [compacted, items]);

  const handlePrune = useCallback(
    (item: ContextItem) => {
      if (item.pinned || isCompacting) return;
      const node = rowRefs.current[item.id];
      if (fadeEnabled && node) {
        triggerPixelDispersion({
          element: node,
          label: item.label,
          direction: "up",
          durationScale: 0.72,
          intensity: "subtle",
        });
      }
      if (soundEnabled) playPruneDissolve();
      setItems((prev) => prev.filter((it) => it.id !== item.id));
    },
    [fadeEnabled, soundEnabled, isCompacting]
  );

  const handleAttach = useCallback(
    (file: ContextItem) => {
      if (isCompacting) return;
      if (soundEnabled) playContextTick(960);
      setItems((prev) => [file, ...prev]);
    },
    [soundEnabled, isCompacting]
  );

  const handleCompact = useCallback(() => {
    if (!canCompact || isCompacting) return;
    if (soundEnabled) playContextTick(820);
    setIsCompacting(true);
    setDitherStamp((s) => s + 1);

    compactTimerRef.current = window.setTimeout(() => {
      let freed = 0;
      setItems((prev) =>
        prev.map((it) => {
          if (!it.compactable) return it;
          freed += it.tokens - it.compactable.tokens;
          return {
            ...it,
            label: it.compactable.label,
            detail: it.compactable.detail,
            tokens: it.compactable.tokens,
            compactable: undefined,
          };
        })
      );
      setSavedTokens(freed);
      setCompacted(true);
      setIsCompacting(false);
      if (soundEnabled) playCompactComplete();
    }, 860);
  }, [canCompact, isCompacting, soundEnabled]);

  const handleReset = useCallback(() => {
    if (compactTimerRef.current) window.clearTimeout(compactTimerRef.current);
    if (soundEnabled) playContextTick(700);
    setIsCompacting(false);
    setCompacted(false);
    setSavedTokens(0);
    setItems(INITIAL_ITEMS);
  }, [soundEnabled]);

  const isHighUsage = totalPct >= 70;

  return (
    /* Frameless, top-pinned AI Context Window Inspector */
    <div
      ref={rootRef}
      className={`relative flex w-full max-w-[492px] flex-col justify-start select-none ${
        compact ? "py-1" : "min-h-[390px] py-1.5"
      } ${className}`}
    >
      {/* Subtle 1.1px Bayer micro-pixel ripple along the top edge on Auto-Compact */}
      <DitherTopAura
        stamp={ditherStamp}
        accentColor={accent}
        roundedClassName="rounded-[18px]"
      />

      {/* 1. Top Header Strip: Optical Ring + Live Token Readout + Window Switcher */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ContextOpticalRing
            segments={ringSegments}
            totalPct={totalPct}
            isDark={isDark}
            hoveredCategory={hoveredCategory}
            size={compact ? 40 : 46}
          />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-[15px] font-semibold tabular-nums tracking-[-0.02em] ${
                  isDark ? "text-neutral-100" : "text-neutral-900"
                }`}
              >
                {formatTokens(usedTokens)}
              </span>
              <span
                className={`text-[12px] font-normal tabular-nums ${
                  isDark ? "text-neutral-500" : "text-neutral-400"
                }`}
              >
                / {activeWindow.label} tokens
              </span>
              <AnimatePresence initial={false}>
                {isHighUsage && (
                  <motion.span
                    key="high-badge"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, ease: SILK_EASE }}
                    className={`ml-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium ${
                      isDark
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-amber-500/12 text-amber-700"
                    }`}
                  >
                    High
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px]">
              {isCompacting ? (
                <CalibratedShimmer
                  text="Compacting history & tool outputs..."
                  isDark={isDark}
                />
              ) : savedTokens > 0 ? (
                <motion.span
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: SILK_EASE }}
                  className={
                    isDark ? "text-emerald-400 font-medium" : "text-emerald-600 font-medium"
                  }
                >
                  Freed {formatTokens(savedTokens)} tokens · {activeWindow.model}
                </motion.span>
              ) : (
                <span
                  className={isDark ? "text-neutral-400" : "text-neutral-500"}
                >
                  {activeWindow.model} ·{" "}
                  {formatTokens(Math.max(0, activeWindow.limit - usedTokens))}{" "}
                  remaining
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Model Window Pill Switcher (128k · 200k · 1M) */}
        {!compact && (
          <div
            className={`inline-flex shrink-0 items-center rounded-full p-0.5 ${
              isDark ? "bg-[#16161d]" : "bg-black/[0.045]"
            }`}
          >
            {WINDOW_PRESETS.map((preset) => {
              const active = preset.id === windowId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    if (preset.id === windowId) return;
                    if (soundEnabled) playContextTick(920);
                    setWindowId(preset.id);
                  }}
                  className={`relative cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors ${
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
                      layoutId="ctx-window-pill"
                      transition={SPRING_SNAPPY}
                      className={`absolute inset-0 rounded-full ${
                        isDark
                          ? "bg-[#24242f]"
                          : "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                      }`}
                    />
                  )}
                  <span className="relative z-10">{preset.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Interactive Segmented Context Spectrum Bar */}
      <div className="mt-4">
        <div
          className={`flex h-[6px] w-full items-center gap-[2px] overflow-hidden rounded-full ${
            isDark ? "bg-white/[0.06]" : "bg-black/[0.055]"
          }`}
        >
          {ringSegments.map((seg) => {
            if (seg.tokens <= 0) return null;
            const widthPct = Math.max(1.5, seg.fraction * 100);
            const dimmed =
              hoveredCategory !== null && hoveredCategory !== seg.category;
            return (
              <motion.div
                key={seg.category}
                onMouseEnter={() => setHoveredCategory(seg.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                initial={false}
                animate={{
                  width: `${widthPct}%`,
                  opacity: dimmed ? 0.25 : 1,
                }}
                transition={{ duration: 0.45, ease: SILK_EASE }}
                style={{ backgroundColor: seg.color }}
                className="h-full cursor-pointer rounded-full"
                title={`${CATEGORY_META[seg.category].label}: ${formatTokens(seg.tokens)} tokens`}
              />
            );
          })}
        </div>

        {/* Minimal Bidirectional Legend + Compact Action */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            {ringSegments.map((seg) => {
              const active = hoveredCategory === seg.category;
              const dimmed =
                hoveredCategory !== null && hoveredCategory !== seg.category;
              return (
                <button
                  key={seg.category}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(seg.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium transition-opacity duration-150 ${
                    dimmed ? "opacity-35" : "opacity-100"
                  } ${
                    active
                      ? isDark
                        ? "text-white"
                        : "text-neutral-900"
                      : isDark
                        ? "text-neutral-400"
                        : "text-neutral-500"
                  }`}
                >
                  <span
                    className="size-[6px] rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span>{CATEGORY_META[seg.category].label}</span>
                  <span
                    className={`tabular-nums ${
                      isDark ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    {formatTokens(seg.tokens)}
                  </span>
                </button>
              );
            })}
          </div>

          {!compact && (
            <div className="flex items-center gap-1">
              {isModified && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset context"
                  className={`inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-medium transition-colors ${
                    isDark
                      ? "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200"
                      : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-800"
                  }`}
                >
                  <RotateCcw className="size-3" strokeWidth={1.9} />
                </button>
              )}
              <button
                type="button"
                disabled={!canCompact || isCompacting}
                onClick={handleCompact}
                className={`inline-flex h-[24px] items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-all ${
                  !canCompact || isCompacting
                    ? isDark
                      ? "cursor-default bg-white/[0.04] text-neutral-500"
                      : "cursor-default bg-black/[0.035] text-neutral-400"
                    : isDark
                      ? "cursor-pointer bg-[#1c1c25] text-neutral-200 hover:bg-[#252532] hover:text-white active:scale-[0.97]"
                      : "cursor-pointer bg-black/[0.055] text-neutral-700 hover:bg-black/[0.09] hover:text-neutral-950 active:scale-[0.97]"
                }`}
              >
                <Minimize2 className="size-3" strokeWidth={2} />
                <span>{compacted ? "Compacted" : "Compact"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Frameless Prunable Context Breakdown Rows (with Fade FX on dismiss) */}
      {!compact && (
        <div
          className={`mt-3.5 divide-y ${
            isDark
              ? "divide-[#1b1b23] border-t border-[#1b1b23]"
              : "divide-black/[0.055] border-t border-black/[0.055]"
          }`}
        >
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const meta = CATEGORY_META[item.category];
              const Icon = meta.icon;
              const dotColor =
                item.category === "files"
                  ? isDark
                    ? meta.colorDark
                    : accent
                  : isDark
                    ? meta.colorDark
                    : meta.colorLight;
              const share = Math.max(
                1,
                Math.round((item.tokens / Math.max(1, usedTokens)) * 100)
              );
              const dimmed =
                hoveredCategory !== null && hoveredCategory !== item.category;

              return (
                <motion.div
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[item.id] = el;
                  }}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: dimmed ? 0.35 : 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className="group flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`grid size-[26px] shrink-0 place-items-center rounded-[8px] ${
                        isDark
                          ? "bg-[#16161e] text-neutral-400"
                          : "bg-black/[0.04] text-neutral-500"
                      }`}
                    >
                      <Icon
                        className="size-3.5"
                        strokeWidth={1.8}
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="size-[5px] shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span
                          className={`truncate text-[12.5px] font-medium tracking-[-0.01em] ${
                            isDark ? "text-neutral-200" : "text-neutral-800"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <p
                        className={`truncate text-[11px] ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        {item.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <span
                        className={`block text-[12px] font-medium tabular-nums ${
                          isDark ? "text-neutral-200" : "text-neutral-800"
                        }`}
                      >
                        {formatTokens(item.tokens)}
                      </span>
                      <span
                        className={`block text-[10px] tabular-nums ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        {share}%
                      </span>
                    </div>

                    {item.pinned ? (
                      <span
                        title="Pinned system context"
                        className={`grid size-[24px] place-items-center rounded-full ${
                          isDark ? "text-neutral-600" : "text-neutral-400"
                        }`}
                      >
                        <Lock className="size-3" strokeWidth={1.9} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePrune(item)}
                        aria-label={`Prune ${item.label}`}
                        className={`grid size-[24px] cursor-pointer place-items-center rounded-full opacity-55 transition-all group-hover:opacity-100 active:scale-90 ${
                          isDark
                            ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                            : "text-neutral-400 hover:bg-black/[0.06] hover:text-neutral-900"
                        }`}
                      >
                        <X className="size-3.5" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 4. Quick Attach Strip (inject files & watch ring recalibrate live) */}
      {!compact && remainingAttachable.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`mr-0.5 text-[11px] font-medium ${
              isDark ? "text-neutral-500" : "text-neutral-400"
            }`}
          >
            Attach:
          </span>
          {remainingAttachable.map((file) => (
            <motion.button
              key={file.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleAttach(file)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isDark
                  ? "bg-[#17171f] text-neutral-300 hover:bg-[#22222d] hover:text-white"
                  : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.08] hover:text-neutral-900"
              }`}
            >
              <Plus className="size-3" strokeWidth={2} />
              <span>{file.label}</span>
              <span
                className={`tabular-nums ${
                  isDark ? "text-neutral-500" : "text-neutral-400"
                }`}
              >
                +{formatTokens(file.tokens)}
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
