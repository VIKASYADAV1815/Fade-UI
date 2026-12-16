"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playCitationDismiss,
  playCitationTick,
  playQuoteCopy,
} from "./audio";

export type CitationStyleMode = "numbered" | "named";

export interface CitationSource {
  id: string;
  index: number;
  brand: "wikipedia" | "youtube" | "github" | "mitpress";
  name: string;
  domain: string;
  published: string;
  confidence: string;
  title: string;
  quote: string;
  highlightPhrase: string;
  url: string;
  claimText: string;
  tintLight: string;
  tintDark: string;
  washLight: string;
  washDark: string;
  align: "left" | "center" | "right";
}

export interface AiCitationProps {
  accent?: string;
  defaultStyle?: CitationStyleMode;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.8,
};

const SPRING_POP = {
  type: "spring" as const,
  stiffness: 380,
  damping: 26,
  mass: 0.72,
};

const DEFAULT_CITATIONS: CitationSource[] = [
  {
    id: "cit-wiki",
    index: 1,
    brand: "wikipedia",
    name: "Wikipedia",
    domain: "en.wikipedia.org",
    published: "Updated Feb 2025",
    confidence: "99% match",
    title: "Fitts's law & Direct Manipulation",
    quote:
      "Interfaces that preserve continuous physical velocity during interruption consistently reduce perceived latency and cognitive load compared with fixed-duration easing.",
    highlightPhrase: "preserve continuous physical velocity during interruption",
    url: "https://en.wikipedia.org/wiki/Direct_manipulation_interface",
    claimText:
      "Interruptible spring physics preserve pointer velocity across rapid gestures, making transitions feel anchored to the hand rather than pre-recorded.",
    tintLight: "#2563eb",
    tintDark: "#60a5fa",
    washLight: "rgba(37, 99, 235, 0.11)",
    washDark: "rgba(96, 165, 250, 0.16)",
    align: "left",
  },
  {
    id: "cit-yt",
    index: 2,
    brand: "youtube",
    name: "YouTube",
    domain: "youtube.com · 14:22",
    published: "Design Systems Talk",
    confidence: "96% match",
    title: "Designing Fluid Interfaces at 120Hz",
    quote:
      "When an inline source illuminates the exact sentence it backs, readers verify factual accuracy in under two seconds without losing their place in the paragraph.",
    highlightPhrase: "illuminates the exact sentence it backs",
    url: "https://www.youtube.com",
    claimText:
      "Binding each inline reference directly to its supporting sentence lets readers verify claims at a glance without breaking reading rhythm.",
    tintLight: "#e11d48",
    tintDark: "#fb7185",
    washLight: "rgba(225, 29, 72, 0.1)",
    washDark: "rgba(251, 113, 133, 0.16)",
    align: "center",
  },
  {
    id: "cit-gh",
    index: 3,
    brand: "github",
    name: "GitHub",
    domain: "github.com/motiondivision",
    published: "Release v12",
    confidence: "98% match",
    title: "Motion Layout Projection & Optical Damping",
    quote:
      "Critically damped springs with mass near 0.8 settle cleanly without overshoot, keeping floating inspection cards crisp even on dense editorial canvases.",
    highlightPhrase: "settle cleanly without overshoot",
    url: "https://github.com/motiondivision/motion",
    claimText:
      "Critically tuned damping ratios prevent distracting bounce so inspection popovers settle crisply right beside the active token.",
    tintLight: "#059669",
    tintDark: "#34d399",
    washLight: "rgba(5, 150, 105, 0.11)",
    washDark: "rgba(52, 211, 153, 0.16)",
    align: "center",
  },
  {
    id: "cit-mit",
    index: 4,
    brand: "mitpress",
    name: "MIT Press",
    domain: "mitpress.mit.edu",
    published: "Editorial Monograph",
    confidence: "95% match",
    title: "Typography & Surface Restraint in Digital Reading",
    quote:
      "Removing ornamental boxes around analytical prose increases reading speed while letting subtle surface elevation highlight only interactive metadata.",
    highlightPhrase: "Removing ornamental boxes around analytical prose",
    url: "https://mitpress.mit.edu",
    claimText:
      "Leaving the answer frameless on the canvas keeps typography primary while reserving tactile double-bezel depth strictly for source cards.",
    tintLight: "#d97706",
    tintDark: "#fbbf24",
    washLight: "rgba(217, 119, 6, 0.11)",
    washDark: "rgba(251, 191, 36, 0.16)",
    align: "right",
  },
];

/* ============================================================================
   AUTHENTIC SOURCE BRAND LOGOS (Wikipedia · YouTube · GitHub · MIT Press)
   ============================================================================ */
function BrandBadge({
  brand,
  isDark,
  size = "md",
}: {
  brand: CitationSource["brand"];
  isDark: boolean;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "size-[16px]" : "size-[20px]";

  if (brand === "youtube") {
    return (
      <span
        className={`grid ${dim} shrink-0 place-items-center rounded-full bg-[#FF0000] text-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]`}
      >
        <svg
          viewBox="0 0 16 16"
          fill="currentColor"
          className={size === "sm" ? "size-2" : "size-2.5"}
          aria-hidden="true"
        >
          <path d="M6.2 4.7v6.6L11.7 8 6.2 4.7z" />
        </svg>
      </span>
    );
  }
  if (brand === "wikipedia") {
    return (
      <span
        className={`grid ${dim} shrink-0 place-items-center rounded-full font-semibold tracking-[-0.04em] shadow-[0_1px_2px_rgba(0,0,0,0.08)] ${
          size === "sm" ? "text-[8.5px]" : "text-[10px]"
        } ${
          isDark
            ? "bg-[#262630] text-neutral-100"
            : "border border-black/[0.08] bg-white text-neutral-900"
        }`}
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        W
      </span>
    );
  }
  if (brand === "github") {
    return (
      <span
        className={`grid ${dim} shrink-0 place-items-center rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.12)] ${
          isDark ? "bg-[#262630] text-white" : "bg-[#18181b] text-white"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={size === "sm" ? "size-2.5" : "size-3"}
          aria-hidden="true"
        >
          <path d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.374 6.839 9.73.5.095.682-.222.682-.493 0-.243-.009-.887-.014-1.741-2.782.619-3.369-1.375-3.369-1.375-.455-1.184-1.11-1.5-1.11-1.5-.908-.637.069-.624.069-.624 1.004.072 1.532 1.057 1.532 1.057.892 1.568 2.341 1.115 2.91.852.092-.663.35-1.115.636-1.371-2.221-.259-4.555-1.138-4.555-5.066 0-1.119.39-2.034 1.029-2.75-.103-.26-.446-1.304.098-2.718 0 0 .84-.276 2.75 1.051a9.38 9.38 0 012.503-.346c.85.004 1.706.118 2.504.346 1.909-1.327 2.748-1.051 2.748-1.051.545 1.414.202 2.458.1 2.718.64.716 1.028 1.631 1.028 2.75 0 3.938-2.338 4.804-4.566 5.058.359.317.678.943.678 1.9 0 1.371-.012 2.478-.012 2.815 0 .273.18.592.688.492C19.138 20.623 22 16.78 22 12.253 22 6.59 17.523 2 12 2z" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`grid ${dim} shrink-0 place-items-center rounded-full font-semibold tracking-[-0.04em] shadow-[0_1px_2px_rgba(0,0,0,0.1)] ${
        size === "sm" ? "text-[8px]" : "text-[9.5px]"
      } bg-[#b45309] text-white`}
    >
      M
    </span>
  );
}

function HighlightedQuote({
  quote,
  phrase,
  wash,
  tint,
}: {
  quote: string;
  phrase: string;
  wash: string;
  tint: string;
}) {
  const idx = quote.indexOf(phrase);
  if (idx === -1) return <>{quote}</>;
  const before = quote.slice(0, idx);
  const after = quote.slice(idx + phrase.length);
  return (
    <>
      {before}
      <span
        style={{
          backgroundColor: wash,
          color: tint,
          borderRadius: "4px",
          padding: "0 3px",
        }}
        className="font-medium"
      >
        {phrase}
      </span>
      {after}
    </>
  );
}

export default function AiCitation({
  defaultStyle = "named",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  className = "",
}: AiCitationProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const badgeNodesRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const railCardNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const popoverNodeRef = useRef<HTMLDivElement | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [sources, setSources] = useState<CitationSource[]>(DEFAULT_CITATIONS);
  const [styleMode, setStyleMode] = useState<CitationStyleMode>(defaultStyle);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [railOpen, setRailOpen] = useState<boolean>(!compact);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [popoverRect, setPopoverRect] = useState<{
    left: number;
    top: number;
    bottom: number;
    width: number;
    placement: "top" | "bottom";
  } | null>(null);

  const activeId = pinnedId ?? hoveredId;
  const activeSource = useMemo(
    () => sources.find((s) => s.id === activeId) ?? null,
    [sources, activeId]
  );

  // Compute zero-clipping popover coordinates relative to root container
  const updatePopoverPosition = useCallback((id: string | null) => {
    if (!id || !rootRef.current) {
      setPopoverRect(null);
      return;
    }
    const badgeEl = badgeNodesRef.current.get(id);
    if (!badgeEl) {
      setPopoverRect(null);
      return;
    }
    const rootBox = rootRef.current.getBoundingClientRect();
    const badgeBox = badgeEl.getBoundingClientRect();
    const popW = Math.min(308, Math.max(248, rootBox.width - 8));

    const relTop = badgeBox.top - rootBox.top;
    const relBottom = badgeBox.bottom - rootBox.top;
    const relCenterX = badgeBox.left - rootBox.left + badgeBox.width / 2;

    // Clamp horizontally within [0, rootBox.width - popW] so left/right edges never cut
    const left = Math.max(0, Math.min(relCenterX - popW / 2, rootBox.width - popW));

    // Flip below when badge is near the top of the paragraph/stage (prevents top clipping!)
    const shouldOpenBelow = relTop < 185 || badgeBox.top < 245;

    setPopoverRect({
      left,
      top: relBottom + 10,
      bottom: rootBox.height - relTop + 10,
      width: popW,
      placement: shouldOpenBelow ? "bottom" : "top",
    });
  }, []);

  useEffect(() => {
    if (compact) return;
    updatePopoverPosition(activeId);
    if (!activeId) return;
    const onResize = () => updatePopoverPosition(activeId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeId, styleMode, compact, updatePopoverPosition]);

  // Detect nearest `.dark` ancestor (handles local preview stage dark toggle)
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

  // Close pinned popover on outside click / Escape
  useEffect(() => {
    if (!pinnedId) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setPinnedId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPinnedId(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinnedId]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const scheduleHoverClear = useCallback(() => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredId(null);
    }, 150);
  }, []);

  const keepHoverOpen = useCallback((id: string) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setHoveredId(id);
  }, []);

  const handleCopyQuote = useCallback(
    (src: CitationSource) => {
      navigator.clipboard?.writeText(`"${src.quote}" — ${src.name} (${src.domain})`).catch(() => {});
      if (soundEnabled) playQuoteCopy();
      setCopiedId(src.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === src.id ? null : cur)), 1600);
    },
    [soundEnabled]
  );

  const handleDismissSource = useCallback(
    (src: CitationSource, element?: HTMLElement | null) => {
      if (soundEnabled) playCitationDismiss();
      const targetNode = element ?? railCardNodesRef.current.get(src.id);
      if (fadeEnabled && targetNode) {
        triggerPixelDispersion({
          element: targetNode,
          label: src.name,
          subtitle: src.domain,
          direction: "up-right",
          durationScale: 0.78,
          intensity: "normal",
        });
      }
      if (pinnedId === src.id) setPinnedId(null);
      if (hoveredId === src.id) setHoveredId(null);
      setSources((prev) => prev.filter((item) => item.id !== src.id));
    },
    [fadeEnabled, soundEnabled, pinnedId, hoveredId]
  );

  const handleRestoreSources = useCallback(() => {
    if (soundEnabled) playCitationTick(820);
    setSources(DEFAULT_CITATIONS);
  }, [soundEnabled]);

  const displayedSources = useMemo(
    () => (compact ? sources.slice(0, 3) : sources),
    [compact, sources]
  );

  const renderPopover = (src: CitationSource) => {
    if (!popoverRect) return null;
    const tint = isDark ? src.tintDark : src.tintLight;
    const wash = isDark ? src.washDark : src.washLight;
    const isBelow = popoverRect.placement === "bottom";

    return (
      <motion.div
        key={src.id}
        ref={popoverNodeRef}
        initial={{
          opacity: 0,
          y: isBelow ? -6 : 6,
          scale: 0.96,
          filter: "blur(3px)",
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
        }}
        exit={{
          opacity: 0,
          y: isBelow ? -4 : 4,
          scale: 0.96,
          filter: "blur(2px)",
        }}
        transition={SPRING_POP}
        onMouseEnter={() => keepHoverOpen(src.id)}
        onMouseLeave={scheduleHoverClear}
        style={{
          left: popoverRect.left,
          width: popoverRect.width,
          ...(isBelow
            ? { top: popoverRect.top }
            : { bottom: popoverRect.bottom }),
        }}
        className={`absolute z-40 rounded-[16px] p-[4px] ${
          isDark
            ? "bg-[#0e0e13] shadow-[0_20px_44px_-12px_rgba(0,0,0,0.82)]"
            : "bg-[#f3f4f6] shadow-[0_18px_38px_-12px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]"
        }`}
      >
        <div
          className={`rounded-[12px] p-3 ${
            isDark
              ? "bg-[#181820] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
              : "bg-white ring-1 ring-black/[0.045]"
          }`}
        >
          {/* Source Brand Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <BrandBadge brand={src.brand} isDark={isDark} size="md" />
              <div className="min-w-0">
                <div
                  className={`truncate text-[12px] font-semibold leading-tight tracking-[-0.01em] ${
                    isDark ? "text-neutral-100" : "text-neutral-900"
                  }`}
                >
                  {src.name}
                </div>
                <div
                  className={`truncate text-[10.5px] ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  {src.domain}
                </div>
              </div>
            </div>

            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums"
              style={{ backgroundColor: wash, color: tint }}
            >
              <ShieldCheck className="size-2.5" strokeWidth={2.1} />
              {src.confidence}
            </span>
          </div>

          {/* Article Title */}
          <div
            className={`mt-2.5 text-[12px] font-medium leading-[1.35] tracking-[-0.01em] ${
              isDark ? "text-neutral-200" : "text-neutral-800"
            }`}
          >
            {src.title}
          </div>

          {/* Verified Excerpt with Vertical Tint Hairline */}
          <blockquote
            style={{ borderLeftColor: tint }}
            className={`mt-2 border-l-2 pl-2.5 text-[11.5px] font-normal leading-[1.52] ${
              isDark ? "text-neutral-300" : "text-neutral-600"
            }`}
          >
            <HighlightedQuote
              quote={src.quote}
              phrase={src.highlightPhrase}
              wash={wash}
              tint={tint}
            />
          </blockquote>

          {/* Footer Actions */}
          <div
            className={`mt-2.5 flex items-center justify-between pt-2 text-[10.5px] ${
              isDark ? "border-t border-transparent bg-[#14141b] -mx-3 -mb-3 rounded-b-[12px] px-3 pb-2.5" : "border-t border-black/[0.05]"
            }`}
          >
            <span className={isDark ? "text-neutral-500" : "text-neutral-400"}>
              {src.published}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyQuote(src);
                }}
                className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 font-medium transition-colors ${
                  isDark
                    ? "text-neutral-300 hover:bg-[#24242f]"
                    : "text-neutral-600 hover:bg-black/[0.05]"
                }`}
              >
                {copiedId === src.id ? (
                  <>
                    <Check className="size-3 text-emerald-500" strokeWidth={2.2} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" strokeWidth={1.8} />
                    <span>Quote</span>
                  </>
                )}
              </button>

              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (soundEnabled) playCitationTick(840);
                }}
                className={`inline-flex h-6 items-center gap-0.5 rounded-[6px] px-2 font-medium no-underline transition-colors ${
                  isDark
                    ? "bg-[#24242f] text-neutral-100 hover:bg-[#2e2e3c]"
                    : "bg-black/[0.05] text-neutral-800 hover:bg-black/[0.09]"
                }`}
              >
                <span>Open</span>
                <ArrowUpRight className="size-3" strokeWidth={1.9} />
              </a>

              <button
                type="button"
                aria-label={`Dismiss ${src.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDismissSource(src, popoverNodeRef.current);
                }}
                className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                  isDark
                    ? "text-neutral-500 hover:bg-[#24242f] hover:text-neutral-200"
                    : "text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
                }`}
              >
                <X className="size-3" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full select-none ${className}`}
    >
      {/* Frameless Editorial Answer Paragraph with Bidirectional Claim Highlighting */}
      <div
        className={`${
          compact
            ? "text-[13.5px] leading-[1.68]"
            : "text-[14.5px] leading-[1.74]"
        } font-normal tracking-[-0.012em] ${
          isDark ? "text-neutral-200" : "text-neutral-800"
        }`}
      >
        {displayedSources.map((src, idx) => {
          const isHighlighted = activeId === src.id;
          const isDimmed = activeId !== null && activeId !== src.id;
          const tint = isDark ? src.tintDark : src.tintLight;
          const wash = isDark ? src.washDark : src.washLight;

          return (
            <React.Fragment key={src.id}>
              <span
                className="transition-all duration-200"
                style={{
                  opacity: isDimmed ? 0.56 : 1,
                  backgroundColor: isHighlighted ? wash : "transparent",
                  boxShadow: isHighlighted ? `0 0 0 3px ${wash}` : "none",
                  borderRadius: "5px",
                }}
              >
                {src.claimText}
              </span>{" "}
              <span className="relative inline-block align-baseline">
                <button
                  ref={(el) => {
                    if (el) badgeNodesRef.current.set(src.id, el);
                    else badgeNodesRef.current.delete(src.id);
                  }}
                  type="button"
                  onMouseEnter={() => {
                    if (compact) return;
                    keepHoverOpen(src.id);
                    if (soundEnabled && hoveredId !== src.id) {
                      playCitationTick(760 + idx * 35);
                    }
                  }}
                  onMouseLeave={() => {
                    if (compact) return;
                    scheduleHoverClear();
                  }}
                  onClick={() => {
                    if (compact) return;
                    if (soundEnabled) playCitationTick(840);
                    setPinnedId((cur) => (cur === src.id ? null : src.id));
                  }}
                  style={
                    isHighlighted
                      ? {
                          backgroundColor: wash,
                          color: tint,
                        }
                      : undefined
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full align-middle font-medium transition-all duration-150 ${
                    styleMode === "numbered"
                      ? "h-[19px] px-1.5 text-[10.5px] tabular-nums"
                      : "h-[21px] py-0.5 pl-1 pr-2 text-[11px]"
                  } ${
                    !isHighlighted
                      ? isDark
                        ? "bg-[#1e1e26] text-neutral-300 hover:bg-[#272733] hover:text-white"
                        : "bg-black/[0.05] text-neutral-700 hover:bg-black/[0.085] hover:text-neutral-950"
                      : ""
                  }`}
                >
                  {styleMode === "named" ? (
                    <>
                      <BrandBadge brand={src.brand} isDark={isDark} size="sm" />
                      <span>{src.name}</span>
                    </>
                  ) : (
                    <span>{src.index}</span>
                  )}
                </button>
              </span>
              {idx < displayedSources.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}

        {sources.length === 0 && (
          <p className={isDark ? "text-neutral-400" : "text-neutral-500"}>
            All citations dismissed. Restore sources below to inspect verified excerpts.
          </p>
        )}
      </div>

      {/* Bottom Interactive Citation Control Bar (Stacked Logos + Style Switcher) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {displayedSources.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                if (compact) return;
                if (soundEnabled) playCitationTick(720);
                setRailOpen((v) => !v);
              }}
              className={`inline-flex h-[30px] cursor-pointer items-center gap-2 rounded-full pl-1.5 pr-2.5 text-[11.5px] font-medium transition-colors ${
                isDark
                  ? "bg-[#17171f] text-neutral-300 hover:bg-[#1f1f2a]"
                  : "bg-black/[0.045] text-neutral-700 hover:bg-black/[0.075]"
              }`}
            >
              <span className="flex items-center -space-x-1.5">
                {displayedSources.map((src) => (
                  <span
                    key={src.id}
                    className="inline-flex rounded-full ring-[1.5px] ring-background"
                  >
                    <BrandBadge brand={src.brand} isDark={isDark} size="sm" />
                  </span>
                ))}
              </span>
              <span className="tabular-nums">
                {displayedSources.length}{" "}
                {displayedSources.length === 1 ? "source" : "sources"}
              </span>
              {!compact && (
                <ChevronDown
                  className={`size-3 opacity-55 transition-transform duration-200 ${
                    railOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.9}
                />
              )}
            </button>
          ) : null}

          {sources.length < DEFAULT_CITATIONS.length && !compact && (
            <button
              type="button"
              onClick={handleRestoreSources}
              className={`inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors ${
                isDark
                  ? "bg-[#17171f] text-neutral-300 hover:bg-[#22222d] hover:text-white"
                  : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.08] hover:text-neutral-900"
              }`}
            >
              <RotateCcw className="size-3" strokeWidth={1.85} />
              <span>Restore</span>
            </button>
          )}
        </div>

        {/* Inline Pill Style Switcher (Named vs Numbered) */}
        {!compact && (
          <LayoutGroup id={`${uid}-citation-style`}>
            <div
              className={`inline-flex items-center gap-0.5 rounded-[8px] p-[2px] ${
                isDark ? "bg-white/[0.045]" : "bg-black/[0.045]"
              }`}
            >
              {(
                [
                  { id: "named" as const, label: "Named" },
                  { id: "numbered" as const, label: "[1] Compact" },
                ] as const
              ).map((opt) => {
                const active = styleMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (styleMode === opt.id) return;
                      if (soundEnabled) playCitationTick(760);
                      setStyleMode(opt.id);
                    }}
                    className={`relative cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors ${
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
                        layoutId={`${uid}-style-thumb`}
                        transition={SPRING_GLIDE}
                        className={`pointer-events-none absolute inset-0 rounded-[6px] ${
                          isDark
                            ? "bg-[#23232e]"
                            : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                        }`}
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        )}
      </div>

      {/* Smart Auto-Flipping Floating Source Inspection Card (Zero Edge Clipping!) */}
      {!compact && (
        <AnimatePresence>
          {activeSource && renderPopover(activeSource)}
        </AnimatePresence>
      )}

      {/* Expandable Bidirectional Source Card Strip */}
      {!compact && (
        <AnimatePresence initial={false}>
          {railOpen && sources.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.26, ease: SILK_EASE }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-2.5 p-1 sm:grid-cols-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {sources.map((src) => {
                    const isFocused = activeId === src.id;
                    const tint = isDark ? src.tintDark : src.tintLight;
                    const wash = isDark ? src.washDark : src.washLight;

                    return (
                      <motion.div
                        key={src.id}
                        layout
                        ref={(el) => {
                          if (el) railCardNodesRef.current.set(src.id, el);
                          else railCardNodesRef.current.delete(src.id);
                        }}
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        transition={SPRING_GLIDE}
                        onMouseEnter={() => {
                          keepHoverOpen(src.id);
                          if (soundEnabled && hoveredId !== src.id) {
                            playCitationTick(740 + src.index * 25);
                          }
                        }}
                        onMouseLeave={scheduleHoverClear}
                        onClick={() => {
                          if (soundEnabled) playCitationTick(820);
                          setPinnedId((cur) => (cur === src.id ? null : src.id));
                        }}
                        className={`group/src relative cursor-pointer rounded-[13px] p-[3px] transition-colors duration-200 ${
                          isDark
                            ? isFocused
                              ? "bg-[#1a1a24]"
                              : "bg-[#111116]"
                            : isFocused
                              ? "bg-[#eaedf3] ring-1 ring-black/[0.08]"
                              : "bg-[#f3f4f6] ring-1 ring-black/[0.05]"
                        }`}
                      >
                        <div
                          className={`rounded-[10px] p-2.5 transition-colors duration-200 ${
                            isDark
                              ? isFocused
                                ? "bg-[#1d1d27]"
                                : "bg-[#16161d]"
                              : "bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <BrandBadge
                                brand={src.brand}
                                isDark={isDark}
                                size="sm"
                              />
                              <span
                                className={`truncate text-[11.5px] font-semibold ${
                                  isDark ? "text-neutral-100" : "text-neutral-900"
                                }`}
                              >
                                {src.name}
                              </span>
                              <span
                                className="rounded-[4px] px-1 py-[1px] text-[9.5px] font-medium tabular-nums"
                                style={{ backgroundColor: wash, color: tint }}
                              >
                                [{src.index}]
                              </span>
                            </div>

                            <button
                              type="button"
                              aria-label={`Dismiss ${src.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDismissSource(src);
                              }}
                              className={`grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] opacity-0 transition-opacity group-hover/src:opacity-100 ${
                                isDark
                                  ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                                  : "text-neutral-400 hover:bg-black/[0.06] hover:text-neutral-800"
                              }`}
                            >
                              <X className="size-3" strokeWidth={2} />
                            </button>
                          </div>

                          <p
                            className={`mt-1.5 line-clamp-1 text-[11px] font-medium ${
                              isDark ? "text-neutral-300" : "text-neutral-700"
                            }`}
                          >
                            {src.title}
                          </p>
                          <p
                            className={`mt-0.5 truncate text-[10px] ${
                              isDark ? "text-neutral-500" : "text-neutral-400"
                            }`}
                          >
                            {src.domain} · {src.confidence}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
