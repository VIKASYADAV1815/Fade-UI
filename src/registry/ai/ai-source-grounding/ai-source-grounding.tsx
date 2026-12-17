"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Play,
  ShieldCheck,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { GROUNDED_PASSAGES, GROUNDING_MODELS } from "./constants";
import type {
  AiSourceGroundingProps,
  CitationCluster,
  GroundingModelId,
} from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const SPRING_POP = { type: "spring" as const, stiffness: 420, damping: 30, mass: 0.75 };

function ModelMark({
  id,
  className = "size-3.5",
}: {
  id: GroundingModelId;
  className?: string;
}) {
  const uid = useId();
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
  if (id === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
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
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} shrink-0`} aria-hidden="true">
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
    </svg>
  );
}

function YouTubeGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" fill="#EF4444" />
      <path d="M10 9.1l5.2 2.9-5.2 2.9V9.1Z" fill="#FFFFFF" />
    </svg>
  );
}

export default function AiSourceGrounding({
  className,
  soundEnabled = true,
  compact = false,
}: AiSourceGroundingProps) {
  const [modelId, setModelId] = useState<GroundingModelId>("gpt");
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [activeCitationId, setActiveCitationId] = useState<string | null>("c-web");
  const [excerptIndex, setExcerptIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [verifiedMap, setVerifiedMap] = useState<Record<string, boolean>>({});
  const [savedKb, setSavedKb] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<HTMLDivElement | null>(null);

  const sentences = useMemo(() => GROUNDED_PASSAGES[modelId], [modelId]);
  const activeModel = useMemo(
    () => GROUNDING_MODELS.find((m) => m.id === modelId) ?? GROUNDING_MODELS[0],
    [modelId]
  );

  const verifiedCount = useMemo(
    () => Object.values(verifiedMap).filter(Boolean).length,
    [verifiedMap]
  );

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (modelMenuOpen && !modelRef.current?.contains(target)) {
        setModelMenuOpen(false);
      }
      if (activeCitationId && !rootRef.current?.contains(target)) {
        setActiveCitationId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModelMenuOpen(false);
        setActiveCitationId(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [activeCitationId, modelMenuOpen]);

  const handleToggleCitation = useCallback(
    (cluster: CitationCluster) => {
      setActiveCitationId((prev) => {
        if (prev === cluster.id) return null;
        setExcerptIndex(0);
        setDirection(1);
        return cluster.id;
      });
      if (soundEnabled) playSound("tick");
    },
    [soundEnabled]
  );

  const handleStepExcerpt = useCallback(
    (delta: 1 | -1, total: number) => {
      setDirection(delta);
      setExcerptIndex((prev) => (prev + delta + total) % total);
      if (soundEnabled) playSound("tick");
    },
    [soundEnabled]
  );

  const handleSelectModel = useCallback(
    (id: GroundingModelId) => {
      setModelId(id);
      setModelMenuOpen(false);
      setExcerptIndex(0);
      setSavedKb(false);
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled]
  );

  const handleCopyQuote = useCallback(
    (id: string, fullQuote: string) => {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(fullQuote).catch(() => {});
      }
      setCopiedId(id);
      if (soundEnabled) playSound("copy");
      window.setTimeout(() => setCopiedId(null), 1300);
    },
    [soundEnabled]
  );

  const handleVerifyClaim = useCallback(
    (clusterId: string) => {
      setVerifiedMap((prev) => ({ ...prev, [clusterId]: !prev[clusterId] }));
      if (soundEnabled) playSound("toggleOn");
    },
    [soundEnabled]
  );

  const hasSpotlight = activeCitationId !== null;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative w-full max-w-[590px] select-none",
        compact ? "pt-[182px]" : "pt-[224px]",
        className
      )}
    >
      {/* Main Editorial Grounded Answer Card */}
      <div className="relative rounded-[18px] border border-black/[0.08] bg-white px-6 py-5 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.1)] dark:border-transparent dark:bg-[#121217] dark:shadow-[0_22px_54px_-18px_rgba(0,0,0,0.7)]">
        {/* Grounded Multi-Sentence Paragraph with Active-Sentence Spotlight Dimming */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={modelId}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="text-[14.5px] leading-[1.82] tracking-[-0.012em] text-[#141416] dark:text-[#f2f2f5]"
          >
            {sentences.map((sentence) => {
              const cluster = sentence.citation;
              const isSpotlighted =
                !hasSpotlight || cluster?.id === activeCitationId;
              const isPopoverOpen = Boolean(cluster && activeCitationId === cluster.id);
              const isVerified = Boolean(cluster && verifiedMap[cluster.id]);
              const excerpt =
                cluster && cluster.excerpts[excerptIndex % cluster.excerpts.length];

              return (
                <span
                  key={sentence.id}
                  className={cn(
                    "transition-opacity duration-250",
                    isSpotlighted ? "opacity-100" : "opacity-25"
                  )}
                >
                  <span
                    className={cn(
                      "transition-colors duration-200",
                      isVerified &&
                        "underline decoration-emerald-500/55 decoration-[1.5px] underline-offset-[4px]"
                    )}
                  >
                    {sentence.before}
                  </span>

                  {cluster && (
                    <span className="relative mx-1.5 inline-flex align-middle">
                      {/* Inline Media Citation Chip */}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleToggleCitation(cluster)}
                        className={cn(
                          "inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-[7px] px-1.5 text-[11.5px] font-medium tabular-nums transition-colors",
                          isVerified
                            ? "border border-emerald-500/35 bg-emerald-500/[0.09] text-emerald-700 dark:border-transparent dark:bg-emerald-500/[0.16] dark:text-emerald-300"
                            : cluster.kind === "web"
                              ? isPopoverOpen
                                ? "border border-orange-500/40 bg-orange-500/[0.09] text-orange-600 dark:border-transparent dark:bg-orange-500/[0.18] dark:text-orange-300"
                                : "border border-black/[0.09] bg-white text-orange-600 hover:border-orange-500/35 dark:border-transparent dark:bg-[#1d1d26] dark:text-orange-400"
                              : isPopoverOpen
                                ? "border border-rose-500/40 bg-rose-500/[0.09] dark:border-transparent dark:bg-rose-500/[0.18]"
                                : "border border-black/[0.09] bg-white hover:border-rose-500/35 dark:border-transparent dark:bg-[#1d1d26]"
                        )}
                      >
                        {isVerified ? (
                          <Check className="size-3 text-emerald-500" strokeWidth={2.6} />
                        ) : cluster.kind === "web" ? (
                          <Globe className="size-3.5 text-orange-500" strokeWidth={1.9} />
                        ) : (
                          <YouTubeGlyph className="size-3.5" />
                        )}
                        {cluster.count && <span>{cluster.count}</span>}
                      </motion.button>

                      {/* Floating Obsidian Source Inspector with Animated Highlighter Sweep */}
                      <AnimatePresence>
                        {isPopoverOpen && excerpt && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={SPRING_POP}
                            className={cn(
                              "absolute bottom-[calc(100%+13px)] z-40 w-[316px] sm:w-[372px] rounded-[14px] bg-[#101014] text-[#f5f5f7] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.52)] dark:bg-[#1a1a24] dark:shadow-[0_26px_64px_-10px_rgba(0,0,0,0.88)]",
                              cluster.kind === "web"
                                ? "left-1/2 -translate-x-1/2 sm:left-auto sm:right-[-96px] sm:translate-x-0"
                                : "left-[-76px] sm:left-1/2 sm:-translate-x-1/2"
                            )}
                          >
                            {/* Top Bar: Title + Match Confidence + < 1 OF 2 > */}
                            <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5">
                              <div className="flex min-w-0 items-center gap-2">
                                <span className="truncate text-[12px] font-medium text-white/95">
                                  {excerpt.title}
                                </span>
                                <span className="shrink-0 rounded-[4px] bg-emerald-500/15 px-1.5 py-[1px] text-[9.5px] font-medium tabular-nums text-emerald-400">
                                  {excerpt.confidence}% match
                                </span>
                              </div>

                              {cluster.excerpts.length > 1 && (
                                <div className="flex shrink-0 items-center gap-1 text-[10px] font-medium tabular-nums text-white/55">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStepExcerpt(-1, cluster.excerpts.length)
                                    }
                                    aria-label="Previous source"
                                    className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-white/60 transition-colors hover:bg-white/[0.09] hover:text-white"
                                  >
                                    <ChevronLeft className="size-3.5" />
                                  </button>
                                  <span>
                                    {excerptIndex + 1} OF {cluster.excerpts.length}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStepExcerpt(1, cluster.excerpts.length)
                                    }
                                    aria-label="Next source"
                                    className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-white/60 transition-colors hover:bg-white/[0.09] hover:text-white"
                                  >
                                    <ChevronRight className="size-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Quoted Source Body with Live Animated Marker Highlight Sweep */}
                            <div className="px-4 py-3.5">
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.p
                                  key={excerpt.id}
                                  initial={{ opacity: 0, x: direction * 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: direction * -10 }}
                                  transition={{ duration: 0.18, ease: SILK_EASE }}
                                  className="text-[12.5px] leading-[1.65] text-white/75"
                                >
                                  {excerpt.quoteBefore}
                                  <motion.span
                                    initial={{ backgroundSize: "0% 100%" }}
                                    animate={{ backgroundSize: "100% 100%" }}
                                    transition={{ duration: 0.42, delay: 0.1, ease: SILK_EASE }}
                                    style={{
                                      backgroundImage:
                                        "linear-gradient(90deg, rgba(251,191,36,0.22), rgba(251,191,36,0.16))",
                                      backgroundRepeat: "no-repeat",
                                      backgroundPosition: "left center",
                                    }}
                                    className="rounded-[3px] px-0.5 font-medium text-amber-200"
                                  >
                                    {excerpt.matchedPhrase}
                                  </motion.span>
                                  {excerpt.quoteAfter}
                                </motion.p>
                              </AnimatePresence>

                              {/* Popover Footer: Location + Copy Quote + Verify Claim */}
                              <div className="mt-3.5 flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium tabular-nums text-white/75">
                                  {cluster.kind === "youtube" ? (
                                    <Play className="size-3 fill-current" />
                                  ) : (
                                    <FileText className="size-3" strokeWidth={1.8} />
                                  )}
                                  <span>{excerpt.locationLabel}</span>
                                </span>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyQuote(
                                        excerpt.id,
                                        `${excerpt.quoteBefore}${excerpt.matchedPhrase}${excerpt.quoteAfter}`
                                      )
                                    }
                                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-white/[0.08] px-2 text-[11px] font-medium text-white/80 transition-colors hover:bg-white/[0.15]"
                                  >
                                    {copiedId === excerpt.id ? (
                                      <>
                                        <Check className="size-3 text-emerald-400" strokeWidth={2.4} />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="size-3" strokeWidth={1.9} />
                                        <span>Quote</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleVerifyClaim(cluster.id)}
                                    className={cn(
                                      "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                                      isVerified
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : "bg-white text-[#101014] hover:bg-white/90"
                                    )}
                                  >
                                    {isVerified ? (
                                      <>
                                        <Check className="size-3" strokeWidth={2.5} />
                                        <span>Verified</span>
                                      </>
                                    ) : (
                                      <>
                                        <span>Verify</span>
                                        <ExternalLink className="size-3" strokeWidth={2} />
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Downward Pointer Caret */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                "pointer-events-none absolute -bottom-[5px] size-2.5 rotate-45 bg-[#101014] dark:bg-[#1a1a24]",
                                cluster.kind === "web"
                                  ? "left-1/2 -translate-x-1/2 sm:left-auto sm:right-[108px] sm:translate-x-0"
                                  : "left-[86px] sm:left-1/2 sm:-translate-x-1/2"
                              )}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </span>
                  )}
                  {sentence.after}{" "}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Matched Toolbar: Model Switcher + Add to Knowledge Base + Verified Tally */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Model Dropdown */}
            <div ref={modelRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setModelMenuOpen((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-black/[0.09] bg-white px-2.5 text-[12px] font-medium text-[#141416] transition-colors hover:bg-black/[0.03] dark:border-transparent dark:bg-[#1b1b24] dark:text-[#f0f0f5] dark:hover:bg-[#23232f]"
              >
                <ModelMark id={modelId} className="size-3.5" />
                <span>{activeModel.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3 text-black/45 transition-transform duration-150 dark:text-white/45",
                    modelMenuOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {modelMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="absolute bottom-[calc(100%+6px)] left-0 z-50 w-[220px] rounded-[10px] border border-black/[0.08] bg-white p-1 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.14)] dark:border-transparent dark:bg-[#1a1a24] dark:shadow-[0_16px_38px_-8px_rgba(0,0,0,0.75)]"
                  >
                    {GROUNDING_MODELS.map((m) => {
                      const selected = m.id === modelId;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleSelectModel(m.id)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 py-1.5 text-left transition-colors",
                            selected
                              ? "bg-black/[0.055] text-[#141416] dark:bg-[#252533] dark:text-white"
                              : "text-black/70 hover:bg-black/[0.035] dark:text-white/75 dark:hover:bg-[#21212e]"
                          )}
                        >
                          <ModelMark id={m.id} className="size-3.5" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[11.5px] font-medium">
                              {m.label}
                            </div>
                            <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                              {m.tagline}
                            </div>
                          </div>
                          {selected && (
                            <Check className="size-3 shrink-0 text-emerald-500" strokeWidth={2.5} />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Add to Knowledge Base */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setSavedKb((v) => !v);
                if (soundEnabled) playSound(savedKb ? "toggleOff" : "toggleOn");
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium transition-colors",
                savedKb
                  ? "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-300"
                  : "border border-black/[0.09] bg-white text-[#141416] hover:bg-black/[0.03] dark:border-transparent dark:bg-[#1b1b24] dark:text-[#f0f0f5] dark:hover:bg-[#23232f]"
              )}
            >
              {savedKb ? (
                <>
                  <Check className="size-3.5" strokeWidth={2.4} />
                  <span>Saved to Knowledge Base</span>
                </>
              ) : (
                <>
                  <BookOpen className="size-3.5 text-black/65 dark:text-white/65" strokeWidth={1.8} />
                  <span>Add to Knowledge Base</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Grounding Verification Status */}
          <span className="inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-black/45 dark:text-white/45">
            <ShieldCheck
              className={cn(
                "size-3.5",
                verifiedCount > 0 ? "text-emerald-500" : "opacity-60"
              )}
              strokeWidth={1.9}
            />
            <span>
              {verifiedCount > 0 ? `${verifiedCount}/2 verified` : "2 citations"}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
