"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Globe,
  RotateCw,
  Trash2,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { RESEARCH_TOPICS } from "./constants";
import type {
  AiDeepResearchProps,
  BriefToken,
  HighlightTone,
  ResearchTopic,
  SourceBrandId,
} from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };

const HIGHLIGHT_CLASS: Record<HighlightTone, string> = {
  blue: "bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/[0.15] dark:text-sky-300",
  emerald:
    "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-400/[0.15] dark:text-emerald-300",
  amber:
    "bg-amber-500/[0.13] text-amber-800 dark:bg-amber-400/[0.15] dark:text-amber-300",
  rose: "bg-rose-500/[0.11] text-rose-700 dark:bg-rose-400/[0.15] dark:text-rose-300",
  violet:
    "bg-violet-500/[0.11] text-violet-700 dark:bg-violet-400/[0.15] dark:text-violet-300",
};

const DOT_CLASS: Record<HighlightTone, string> = {
  blue: "bg-sky-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  violet: "bg-violet-500",
};

function SourceBrandGlyph({
  brand,
  className = "size-3.5",
}: {
  brand: SourceBrandId;
  className?: string;
}) {
  if (brand === "youtube") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
        <path d="M10 8.8l5.6 3.2-5.6 3.2V8.8Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (brand === "reddit") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#FF4500" />
        <ellipse cx="12" cy="13.8" rx="5.6" ry="3.9" fill="#FFFFFF" />
        <circle cx="9.8" cy="13.4" r="0.95" fill="#FF4500" />
        <circle cx="14.2" cy="13.4" r="0.95" fill="#FF4500" />
        <path d="M10 15.6c.6.5 1.3.7 2 .7s1.4-.2 2-.7" stroke="#FF4500" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M12 9.9l1.2-3.4 2.6.6" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16.5" cy="7.3" r="1.1" fill="#FFFFFF" />
      </svg>
    );
  }
  if (brand === "chromium") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M12 2.5a9.5 9.5 0 0 1 8.23 4.75H12a4.75 4.75 0 0 0-4.12 2.38L4.9 4.5A9.47 9.47 0 0 1 12 2.5Z" fill="#EA4335" />
        <path d="M20.23 7.25A9.5 9.5 0 0 1 12 21.5l3.9-6.75a4.75 4.75 0 0 0 .22-4.88l4.11-2.62Z" fill="#FBBC05" />
        <path d="M12 21.5A9.5 9.5 0 0 1 4.9 4.5l3 5.13a4.75 4.75 0 0 0 4.1 7.12L12 21.5Z" fill="#34A853" />
        <circle cx="12" cy="12" r="4.1" fill="#FFFFFF" />
        <circle cx="12" cy="12" r="3.1" fill="#4285F4" />
      </svg>
    );
  }
  if (brand === "github") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.57 7.18 9.96.52.1.72-.22.72-.5v-1.76c-2.92.63-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.08 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.26-4.78-1.17-4.78-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.89 1.08a10.05 10.05 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.22 2.52.11 2.79.67.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z" />
      </svg>
    );
  }
  if (brand === "mdn") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="3" width="20" height="18" rx="4" fill="#2563EB" />
        <path d="M5.5 16.5v-9l3.1 4.8L11.7 7.5v9" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.8 16.5v-9l3.7 9v-9" stroke="#93C5FD" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (brand === "wikipedia") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.1" />
        <path d="M5.5 7.5l3.1 9.5 3.4-7.2 3.4 7.2 3.1-9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return <Globe className={`${className} shrink-0 text-sky-500`} strokeWidth={1.9} />;
}

function CalibratedShimmer({ text }: { text: string }) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 25%, rgba(148,163,184,0.3) 50%, currentColor 75%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className="font-medium"
    >
      {text}
    </motion.span>
  );
}

function RenderTokens({ tokens }: { tokens: BriefToken[] }) {
  return (
    <>
      {tokens.map((tok, idx) =>
        tok.highlight ? (
          <span
            key={idx}
            className={cn(
              "rounded-[4px] px-1 py-[1px] font-medium",
              HIGHLIGHT_CLASS[tok.highlight]
            )}
          >
            {tok.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{tok.text}</React.Fragment>
        )
      )}
    </>
  );
}

export default function AiDeepResearch({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
}: AiDeepResearchProps) {
  const uid = useId();
  const [topicId, setTopicId] = useState<string>(RESEARCH_TOPICS[0].id);
  /** 0..2 = live scanning source index, 3 = synthesis complete */
  const [phase, setPhase] = useState<number>(compact ? 3 : 0);
  const [sourcesExpanded, setSourcesExpanded] = useState<boolean>(false);
  const [activeCitation, setActiveCitation] = useState<number | null>(null);
  const [activeFollowUpIdx, setActiveFollowUpIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [cleared, setCleared] = useState<boolean>(false);

  const briefRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const topic: ResearchTopic = useMemo(
    () => RESEARCH_TOPICS.find((t) => t.id === topicId) ?? RESEARCH_TOPICS[0],
    [topicId]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const runResearch = useCallback(
    (nextTopicId?: string, silent = false) => {
      clearTimers();
      if (nextTopicId) setTopicId(nextTopicId);
      setCleared(false);
      setActiveCitation(null);
      setActiveFollowUpIdx(null);
      setSourcesExpanded(false);
      setPhase(0);
      if (!silent) {
        if (soundEnabled) playSound("morph");
      }

      const t1 = window.setTimeout(() => {
        setPhase(1);
        if (!silent && soundEnabled) playSound("tick");
      }, 620);

      const t2 = window.setTimeout(() => {
        setPhase(2);
        if (!silent && soundEnabled) playSound("tick");
      }, 1260);

      const t3 = window.setTimeout(() => {
        setPhase(3);
        if (!silent && soundEnabled) playSound("toggleOn");
      }, 1920);

      timersRef.current = [t1, t2, t3];
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    if (compact) return;
    runResearch(RESEARCH_TOPICS[0].id, true);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  const isComplete = phase >= 3;
  const liveCount =
    phase === 0
      ? Math.round(topic.totalSources * 0.3)
      : phase === 1
        ? Math.round(topic.totalSources * 0.7)
        : topic.totalSources;

  const handleCitationClick = useCallback(
    (index: number) => {
      setActiveCitation((prev) => {
        const next = prev === index ? null : index;
        if (next !== null) setSourcesExpanded(true);
        return next;
      });
      if (soundEnabled) playSound("tick");
    },
    [soundEnabled]
  );

  const handleFollowUpClick = useCallback(
    (idx: number) => {
      setActiveFollowUpIdx((prev) => (prev === idx ? null : idx));
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled]
  );

  const handleCopyBrief = useCallback(() => {
    const body = topic.briefSegments
      .map((s) => s.tokens.map((t) => t.text).join(""))
      .join(" ");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${topic.query}\n\n${body}`).catch(() => {});
    }
    setCopied(true);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setCopied(false), 1500);
  }, [soundEnabled, topic]);

  const handleFadeClear = useCallback(() => {
    const el = briefRef.current;
    if (fadeEnabled && el) {
      triggerPixelDispersion({
        element: el,
        label: topic.shortLabel,
        direction: "up",
        durationScale: 0.65,
        intensity: "subtle",
      });
    }
    if (soundEnabled) playSound("morph");
    window.setTimeout(() => {
      setCleared(true);
    }, fadeEnabled ? 220 : 0);
  }, [fadeEnabled, soundEnabled, topic.shortLabel]);

  return (
    <div
      className={cn(
        "relative w-full max-w-[540px] select-none text-[#141416] dark:text-[#f2f2f5]",
        className
      )}
    >
      {/* Top Relatable Topic Tabs */}
      <div className="mb-3 flex flex-wrap items-center gap-1">
        {RESEARCH_TOPICS.map((item) => {
          const active = item.id === topic.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => runResearch(item.id)}
              className={cn(
                "relative cursor-pointer rounded-[7px] px-2.5 py-1.5 text-[11.5px] font-medium transition-colors",
                active
                  ? "text-[#141416] dark:text-[#f2f2f5]"
                  : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`research-tab-${uid}`}
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-[7px] bg-black/[0.06] dark:bg-[#1d1d26]"
                />
              )}
              <span className="relative z-10">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Single Sculpted Editorial Surface (Zero nested box-in-box clutter) */}
      <div className="relative overflow-hidden rounded-[15px] border border-black/[0.075] bg-white p-5 dark:border-transparent dark:bg-[#121217]">
        {/* Query Title */}
        <h3 className="relative z-10 text-[15.5px] font-medium leading-[1.38] tracking-[-0.02em] text-[#141416] dark:text-[#f5f5f8]">
          {topic.query}
        </h3>

        {/* Live Source Status Bar (Morphs smoothly from Scanning → Compact Stacked Favicon Bar) */}
        <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (!isComplete) return;
              setSourcesExpanded((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-[7px] px-2 py-1 text-[11.5px] transition-colors",
              isComplete
                ? "cursor-pointer bg-black/[0.04] hover:bg-black/[0.07] dark:bg-[#1a1a23] dark:hover:bg-[#22222d]"
                : "bg-sky-500/[0.08] dark:bg-sky-400/[0.11]"
            )}
          >
            {/* Stacked Official Brand Icons */}
            <span className="flex items-center -space-x-1.5">
              {topic.sources.map((src, idx) => {
                const visible = isComplete || phase >= idx;
                if (!visible) return null;
                return (
                  <motion.span
                    key={src.id}
                    initial={{ opacity: 0, scale: 0.5, x: -4 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ duration: 0.24, ease: SILK_EASE }}
                    className="flex size-[19px] items-center justify-center rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05] dark:bg-[#23232f] dark:shadow-none dark:ring-0"
                  >
                    <SourceBrandGlyph brand={src.brand} className="size-3" />
                  </motion.span>
                );
              })}
            </span>

            {isComplete ? (
              <span className="flex items-center gap-1.5 font-medium text-black/75 dark:text-white/80">
                <span>Read {topic.totalSources} web sources</span>
                <span className="text-black/35 dark:text-white/35">·</span>
                <span className="tabular-nums text-black/45 dark:text-white/45">
                  {topic.durationSec.toFixed(1)}s
                </span>
                <ChevronDown
                  className={cn(
                    "size-3 text-black/45 transition-transform duration-200 dark:text-white/45",
                    sourcesExpanded && "rotate-180"
                  )}
                />
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="size-3 rounded-full border-[1.6px] border-sky-500/30 border-t-sky-500"
                />
                <CalibratedShimmer text={topic.scanStages[phase] ?? "Synthesizing..."} />
                <span className="tabular-nums opacity-60">({liveCount})</span>
              </span>
            )}
          </button>

          {isComplete && !cleared && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopyBrief}
                title="Copy summary"
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10.5px] font-medium text-black/50 transition-colors hover:bg-black/[0.05] hover:text-black/80 dark:text-white/45 dark:hover:bg-[#1c1c26] dark:hover:text-white/80"
              >
                {copied ? (
                  <>
                    <Check className="size-3 text-emerald-500" strokeWidth={2.4} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" strokeWidth={1.9} />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => runResearch(topic.id)}
                title="Re-run web search"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-black/45 transition-colors hover:bg-black/[0.05] hover:text-black/80 dark:text-white/45 dark:hover:bg-[#1c1c26] dark:hover:text-white/80"
              >
                <RotateCw className="size-3" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={handleFadeClear}
                title="Fade clear"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-black/45 transition-colors hover:bg-black/[0.05] hover:text-black/80 dark:text-white/45 dark:hover:bg-[#1c1c26] dark:hover:text-white/80"
              >
                <Trash2 className="size-3" strokeWidth={1.9} />
              </button>
            </div>
          )}
        </div>

        {/* Live Horizontal Source Cards (Auto-open while scanning, smoothly collapse on finish — or toggle open on click) */}
        <AnimatePresence initial={false}>
          {(!isComplete || sourcesExpanded) && (
            <motion.div
              key="source-cards"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.26, ease: SILK_EASE }}
              className="relative z-10 overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {topic.sources.map((src, idx) => {
                  const isScanningThis = !isComplete && phase === idx;
                  const isRead = isComplete || phase > idx;
                  const isPicked = activeCitation === src.index;

                  return (
                    <motion.button
                      key={src.id}
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: isRead || isScanningThis ? 1 : 0.35, y: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.05, ease: SILK_EASE }}
                      onClick={() => handleCitationClick(src.index)}
                      className={cn(
                        "relative flex cursor-pointer flex-col overflow-hidden rounded-[9px] p-2.5 text-left transition-colors",
                        isPicked
                          ? "bg-sky-500/[0.1] ring-1 ring-sky-500/35 dark:bg-sky-400/[0.14] dark:ring-0"
                          : "bg-[#f6f6f8] hover:bg-[#efefef] dark:bg-[#181821] dark:hover:bg-[#1e1e29]"
                      )}
                    >
                      {/* Live Scan Sweep on Active Source Card */}
                      {isScanningThis && (
                        <motion.span
                          initial={{ x: "-100%" }}
                          animate={{ x: "200%" }}
                          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-sky-500/[0.14] to-transparent"
                        />
                      )}

                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <SourceBrandGlyph brand={src.brand} className="size-3.5" />
                          <span className="truncate text-[10.5px] font-medium text-black/65 dark:text-white/70">
                            {src.name}
                          </span>
                        </span>
                        {isRead ? (
                          <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            <Check className="size-2.5" strokeWidth={2.8} />
                          </span>
                        ) : isScanningThis ? (
                          <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-sky-500" />
                        ) : (
                          <span className="text-[9.5px] tabular-nums text-black/30 dark:text-white/30">
                            [{src.index}]
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-[1.35] text-[#141416] dark:text-[#ececf2]">
                        {src.title}
                      </p>
                      <span className="mt-1 truncate text-[9.5px] text-black/40 dark:text-white/40">
                        {src.domain}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Selected Citation Snippet Bar */}
              <AnimatePresence>
                {activeCitation !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 3, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    className="mt-2 overflow-hidden rounded-[8px] bg-sky-500/[0.07] px-3 py-2 text-[11px] leading-[1.5] text-black/75 dark:bg-sky-400/[0.1] dark:text-white/80"
                  >
                    {topic.sources.find((s) => s.index === activeCitation)?.snippet}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Synthesized Answer Area */}
        <AnimatePresence mode="wait">
          {cleared ? (
            <motion.div
              key="cleared"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-center justify-between rounded-[9px] bg-[#f7f7f9] px-3.5 py-3 text-[12px] dark:bg-[#17171f]"
            >
              <span className="text-black/55 dark:text-white/55">
                Answer cleared.
              </span>
              <button
                type="button"
                onClick={() => runResearch(topic.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-[#141416] px-2.5 py-1 text-[11px] font-medium text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
              >
                <RotateCw className="size-3" />
                <span>Search again</span>
              </button>
            </motion.div>
          ) : isComplete ? (
            <motion.div
              key={`answer-${topic.id}`}
              ref={briefRef}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: SILK_EASE }}
              className="relative z-10 mt-4"
            >
              {/* Clean Editorial Answer with Color-Coded Highlights */}
              <p className="text-[13px] leading-[1.78] text-black/80 dark:text-white/80">
                {topic.briefSegments.map((seg, i) => (
                  <motion.span
                    key={`${topic.id}-s-${i}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: i * 0.09,
                      ease: SILK_EASE,
                    }}
                    className="inline"
                  >
                    <RenderTokens tokens={seg.tokens} />
                    {seg.citationIndex && (
                      <button
                        type="button"
                        onClick={() => handleCitationClick(seg.citationIndex!)}
                        style={
                          activeCitation === seg.citationIndex
                            ? { backgroundColor: accent, color: "#ffffff" }
                            : undefined
                        }
                        className={cn(
                          "mx-1 inline-flex h-[17px] min-w-[17px] -translate-y-[1px] cursor-pointer items-center justify-center rounded-[4px] px-1 text-[9.5px] font-medium tabular-nums transition-colors",
                          activeCitation === seg.citationIndex
                            ? ""
                            : "bg-sky-500/[0.12] text-sky-700 hover:bg-sky-500/[0.22] dark:bg-sky-400/[0.16] dark:text-sky-300"
                        )}
                      >
                        {seg.citationIndex}
                      </button>
                    )}{" "}
                  </motion.span>
                ))}
              </p>

              {/* 3-Column Visual Quick-Facts Strip */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.22, ease: SILK_EASE }}
                className="mt-4 grid grid-cols-3 gap-2"
              >
                {topic.stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-[9px] bg-[#f6f6f8] px-3 py-2 dark:bg-[#181821]"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-black/45 dark:text-white/45">
                      <span className={cn("size-1.5 rounded-full", DOT_CLASS[st.tone])} />
                      <span className="truncate">{st.label}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[12.5px] font-medium tabular-nums text-[#141416] dark:text-[#f2f2f5]">
                      {st.value}
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Interactive Follow-Up Chips */}
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {topic.followUps.map((fu, idx) => {
                  const selected = activeFollowUpIdx === idx;
                  return (
                    <button
                      key={fu.label}
                      type="button"
                      onClick={() => handleFollowUpClick(idx)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                        selected
                          ? "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                          : "bg-black/[0.045] text-black/65 hover:bg-black/[0.08] hover:text-[#141416] dark:bg-[#1b1b24] dark:text-white/65 dark:hover:bg-[#23232f] dark:hover:text-white"
                      )}
                    >
                      <span>{fu.label}</span>
                      <ArrowRight className="size-2.5 opacity-60" strokeWidth={2.2} />
                    </button>
                  );
                })}
              </div>

              {/* Follow-up Answer Drawer */}
              <AnimatePresence mode="wait">
                {activeFollowUpIdx !== null && topic.followUps[activeFollowUpIdx] && (
                  <motion.div
                    key={`fu-${activeFollowUpIdx}`}
                    initial={{ opacity: 0, y: 4, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: SILK_EASE }}
                    className="mt-2.5 overflow-hidden rounded-[9px] bg-[#f6f6f8] px-3 py-2.5 text-[12px] leading-[1.65] text-black/80 dark:bg-[#181821] dark:text-white/80"
                  >
                    <RenderTokens tokens={topic.followUps[activeFollowUpIdx].answer} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
