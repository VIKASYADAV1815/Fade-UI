"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  Briefcase,
  Check,
  CornerDownLeft,
  Feather,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
  X,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playRewriteAccept,
  playRewriteDiscard,
  playRewriteTick,
} from "./audio";

export type RewriteToneId = "shorter" | "clearer" | "warmer" | "formal";

interface EditorialSentence {
  id: string;
  original: string;
  rewrites: Record<RewriteToneId, string>;
}

export interface AiInlineRewriteProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onAccept?: (payload: {
    sentenceId: string;
    before: string;
    after: string;
    tone: string;
  }) => void;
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
      className="text-[11.5px] font-medium tracking-[-0.01em]"
    >
      {text}
    </motion.span>
  );
}

function StreamProposedWords({ id, text }: { id: string; text: string }) {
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

const TONES: {
  id: RewriteToneId;
  label: string;
  tintLight: string;
  tintDark: string;
  icon: typeof ArrowDownWideNarrow;
}[] = [
  {
    id: "shorter",
    label: "Shorter",
    tintLight: "#2563eb",
    tintDark: "#60a5fa",
    icon: ArrowDownWideNarrow,
  },
  {
    id: "clearer",
    label: "Clearer",
    tintLight: "#059669",
    tintDark: "#34d399",
    icon: SlidersHorizontal,
  },
  {
    id: "warmer",
    label: "Warmer",
    tintLight: "#d97706",
    tintDark: "#fbbf24",
    icon: Feather,
  },
  {
    id: "formal",
    label: "Formal",
    tintLight: "#475569",
    tintDark: "#cbd5e1",
    icon: Briefcase,
  },
];

const INITIAL_SENTENCES: EditorialSentence[] = [
  {
    id: "s-1",
    original:
      "Fade UI is a React and Tailwind component library crafted around subtle spring motion, pixel-dispersion fades, and tactile micro-interactions.",
    rewrites: {
      shorter:
        "Fade UI brings subtle spring motion and pixel-dispersion fades to React and Tailwind.",
      clearer:
        "Fade UI provides React and Tailwind components built with interruptible springs, Fade FX dispersion, and subtle audio feedback.",
      warmer:
        "We built Fade UI for teams who care about calm spring motion, tactile micro-interactions, and thoughtful surface craft.",
      formal:
        "Fade UI is a production React and Tailwind CSS component system engineered for spring-driven transitions and optical surface hierarchy.",
    },
  },
  {
    id: "s-2",
    original:
      "Every component installs directly into your repository via the shadcn CLI so you own every line of source code without runtime lock-in.",
    rewrites: {
      shorter:
        "Install any Fade UI component via the shadcn CLI and own the source completely.",
      clearer:
        "Using the shadcn CLI, Fade UI copies self-contained TypeScript files straight into your repo with zero black-box dependencies.",
      warmer:
        "One shadcn CLI command drops clean, readable source code right into your project so you can customize anything freely.",
      formal:
        "All registry components distribute directly as owned TypeScript source files through the shadcn CLI with zero external runtime lock-in.",
    },
  },
  {
    id: "s-3",
    original:
      "From AI prompt composers and citation readers to kinetic folders and voice recorders, each surface works cleanly across light and dark mode.",
    rewrites: {
      shorter:
        "AI composers, citations, kinetic folders, and voice recorders — tuned for light and dark mode.",
      clearer:
        "Every Fade UI primitive, from AI prompt composers to citation readers and voice recorders, adapts natively to light and dark themes.",
      warmer:
        "Whether you drop in an AI composer, citation reader, or kinetic folder, every piece feels right at home in both light and dark mode.",
      formal:
        "The catalog spans AI prompt composers, citation readers, kinetic uploaders, and voice recorders with native light and dark elevation parity.",
    },
  },
];

function buildCustomRewrite(original: string, instruction: string): string {
  const lower = instruction.toLowerCase();
  if (lower.includes("bullet") || lower.includes("list")) {
    return original.replace(/,\s+/g, " · ");
  }
  if (lower.includes("short") || lower.includes("tight") || lower.includes("cut")) {
    const words = original.split(" ");
    return `${words.slice(0, Math.max(8, Math.floor(words.length * 0.6))).join(" ").replace(/[.,;]+$/, "")}.`;
  }
  if (lower.includes("bold") || lower.includes("punch") || lower.includes("direct")) {
    return "Faster navigation, zero setup friction, and immediate clarity across every screen.";
  }
  return `${original.replace(/\.$/, "")} — tailored for ${instruction.trim()}.`;
}

interface PendingDraft {
  id: string;
  sentenceId: string;
  toneLabel: string;
  toneId?: RewriteToneId;
  phase: "rewriting" | "diff";
  proposed: string;
}

export default function AiInlineRewrite({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onAccept,
  className = "",
}: AiInlineRewriteProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const removedSpanRef = useRef<HTMLSpanElement | null>(null);
  const proposedSpanRef = useRef<HTMLSpanElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [sentences, setSentences] = useState<Record<string, string>>(() =>
    Object.fromEntries(INITIAL_SENTENCES.map((s) => [s.id, s.original]))
  );
  const [history, setHistory] = useState<
    { sentenceId: string; previous: string }[]
  >([]);
  const [selectedId, setSelectedId] = useState<string>("s-1");
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState("");
  const [auraStamp, setAuraStamp] = useState(0);
  const [auraColor, setAuraColor] = useState(accent);

  const [draft, setDraft] = useState<PendingDraft | null>(() =>
    compact
      ? {
          id: "compact-diff",
          sentenceId: "s-1",
          toneLabel: "Shorter",
          toneId: "shorter",
          phase: "diff",
          proposed: INITIAL_SENTENCES[0].rewrites.shorter,
        }
      : null
  );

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

  const triggerToneRewrite = useCallback(
    (tone: (typeof TONES)[number]) => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (soundEnabled) playRewriteTick(780);
      setCustomOpen(false);
      setAuraColor(isDark ? tone.tintDark : tone.tintLight);
      setAuraStamp((n) => n + 1);

      const meta =
        INITIAL_SENTENCES.find((s) => s.id === selectedId) ?? INITIAL_SENTENCES[0];
      const nextId = `draft-${Date.now()}`;
      setDraft({
        id: nextId,
        sentenceId: selectedId,
        toneLabel: tone.label,
        toneId: tone.id,
        phase: "rewriting",
        proposed: meta.rewrites[tone.id],
      });

      timerRef.current = window.setTimeout(() => {
        setDraft((prev) =>
          prev && prev.id === nextId ? { ...prev, phase: "diff" } : prev
        );
      }, 520);
    },
    [selectedId, soundEnabled, isDark]
  );

  const triggerCustomRewrite = useCallback(() => {
    const clean = customText.trim();
    if (!clean) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playRewriteTick(820);

    setAuraColor(accent);
    setAuraStamp((n) => n + 1);
    setCustomOpen(false);
    setCustomText("");

    const currentText = sentences[selectedId] ?? INITIAL_SENTENCES[0].original;
    const nextId = `draft-${Date.now()}`;
    setDraft({
      id: nextId,
      sentenceId: selectedId,
      toneLabel: "Custom",
      phase: "rewriting",
      proposed: buildCustomRewrite(currentText, clean),
    });

    timerRef.current = window.setTimeout(() => {
      setDraft((prev) =>
        prev && prev.id === nextId ? { ...prev, phase: "diff" } : prev
      );
    }, 560);
  }, [customText, selectedId, sentences, soundEnabled, accent]);

  const handleAccept = useCallback(() => {
    if (!draft || draft.phase !== "diff") return;
    if (soundEnabled) playRewriteAccept();

    const before = sentences[draft.sentenceId];
    if (fadeEnabled && removedSpanRef.current) {
      triggerPixelDispersion({
        element: removedSpanRef.current,
        label: before.slice(0, 44),
        direction: "up",
        durationScale: 0.7,
        intensity: "subtle",
      });
    }

    setHistory((prev) => [
      ...prev,
      { sentenceId: draft.sentenceId, previous: before },
    ]);
    setSentences((prev) => ({
      ...prev,
      [draft.sentenceId]: draft.proposed,
    }));
    onAccept?.({
      sentenceId: draft.sentenceId,
      before,
      after: draft.proposed,
      tone: draft.toneLabel,
    });
    setDraft(null);
  }, [draft, sentences, soundEnabled, fadeEnabled, onAccept]);

  const handleDiscard = useCallback(() => {
    if (!draft) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (soundEnabled) playRewriteDiscard();
    if (fadeEnabled && proposedSpanRef.current) {
      triggerPixelDispersion({
        element: proposedSpanRef.current,
        label: draft.proposed.slice(0, 44),
        direction: "up-right",
        durationScale: 0.68,
        intensity: "subtle",
      });
    }
    setDraft(null);
  }, [draft, soundEnabled, fadeEnabled]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    if (soundEnabled) playRewriteDiscard();
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSentences((prev) => ({
      ...prev,
      [last.sentenceId]: last.previous,
    }));
    setSelectedId(last.sentenceId);
    setDraft(null);
  }, [history, soundEnabled]);

  // Keyboard shortcuts when a diff is open (Enter to accept, Escape to discard)
  useEffect(() => {
    if (compact || !draft || draft.phase !== "diff") return;
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleAccept();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleDiscard();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, draft, handleAccept, handleDiscard]);

  const visibleSentences = compact
    ? INITIAL_SENTENCES.slice(0, 1)
    : INITIAL_SENTENCES;

  const isRewriting = draft?.phase === "rewriting";
  const isDiffReady = draft?.phase === "diff";

  return (
    /* Top-pinned steady container so floating toolbar & inline diff never shift upward */
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col justify-start select-none ${
        compact ? "" : "min-h-[304px]"
      } ${className}`}
    >
      {/* FLOATING 2-LAYER REWRITE TOOLBAR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          className={`relative inline-flex max-w-full rounded-[15px] p-[3.5px] ${
            isDark
              ? "bg-[#0e0e12] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.7)]"
              : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_10px_24px_-12px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06]"
          }`}
        >
          <div
            className={`relative flex flex-wrap items-center gap-0.5 overflow-hidden rounded-[11.5px] px-1.5 py-1 ${
              isDark
                ? "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                : "bg-white ring-1 ring-black/[0.045]"
            }`}
          >
            {/* 1.1px HiDPI Bayer 4x4 Micro-Pixel Dither Aura on Tone / Custom Rewrite */}
            <DitherTopAura
              stamp={auraStamp}
              accentColor={auraColor}
              roundedClassName="rounded-[11.5px]"
            />

            <AnimatePresence mode="wait" initial={false}>
              {isRewriting ? (
                <motion.div
                  key="bar-rewriting"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className="relative z-10 flex h-[26px] items-center gap-2 px-2"
                >
                  <PixelDitherPulse color={auraColor} size={9} />
                  <CalibratedShimmer
                    text={`Rewriting (${draft?.toneLabel})...`}
                    isDark={isDark}
                  />
                </motion.div>
              ) : isDiffReady && !compact ? (
                <motion.div
                  key="bar-diff-actions"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className="relative z-10 flex items-center gap-1"
                >
                  <span
                    className={`px-2 text-[11px] font-medium ${
                      isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    {draft?.toneLabel}
                  </span>

                  <button
                    type="button"
                    onClick={handleAccept}
                    className={`inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors ${
                      isDark
                        ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                        : "bg-[#18191e] text-white hover:bg-[#101114]"
                    }`}
                  >
                    <Check className="size-3" strokeWidth={2.3} />
                    <span>Accept</span>
                    <kbd className="text-[9.5px] opacity-60">↵</kbd>
                  </button>

                  {draft?.toneId && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextTone =
                          TONES[
                            (TONES.findIndex((t) => t.id === draft.toneId) + 1) %
                              TONES.length
                          ];
                        triggerToneRewrite(nextTone);
                      }}
                      className={`inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11px] font-medium transition-colors ${
                        isDark
                          ? "text-neutral-300 hover:bg-[#23232e]"
                          : "text-neutral-600 hover:bg-black/[0.05]"
                      }`}
                    >
                      <RotateCcw className="size-3" strokeWidth={1.85} />
                      <span>Try another</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDiscard}
                    className={`inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11px] font-medium transition-colors ${
                      isDark
                        ? "text-neutral-400 hover:bg-[#23232e] hover:text-neutral-100"
                        : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-800"
                    }`}
                  >
                    <X className="size-3" strokeWidth={2} />
                    <span>Discard</span>
                  </button>
                </motion.div>
              ) : customOpen && !compact ? (
                <motion.form
                  key="bar-custom"
                  initial={{ opacity: 0, width: 180 }}
                  animate={{ opacity: 1, width: 290 }}
                  exit={{ opacity: 0, width: 180 }}
                  transition={SPRING_GLIDE}
                  onSubmit={(e) => {
                    e.preventDefault();
                    triggerCustomRewrite();
                  }}
                  className="relative z-10 flex h-[26px] items-center gap-1.5 px-1.5"
                >
                  <input
                    ref={customInputRef}
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setCustomOpen(false);
                        setCustomText("");
                      }
                    }}
                    placeholder="Make it punchier, add clarity..."
                    className={`min-w-0 flex-1 bg-transparent text-[11.5px] outline-none placeholder:text-neutral-400 ${
                      isDark ? "text-neutral-100" : "text-neutral-900"
                    }`}
                  />
                  <button
                    type="submit"
                    aria-label="Apply custom instruction"
                    className={`grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5.5px] ${
                      isDark
                        ? "bg-[#eceef2] text-[#111114]"
                        : "bg-[#18191e] text-white"
                    }`}
                  >
                    <CornerDownLeft className="size-2.5" strokeWidth={2.2} />
                  </button>
                  <button
                    type="button"
                    aria-label="Close custom instruction"
                    onClick={() => {
                      setCustomOpen(false);
                      setCustomText("");
                    }}
                    className={`grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5.5px] ${
                      isDark
                        ? "text-neutral-400 hover:bg-white/[0.08]"
                        : "text-neutral-400 hover:bg-black/[0.05]"
                    }`}
                  >
                    <X className="size-3" strokeWidth={2} />
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="bar-tones"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="relative z-10 flex flex-wrap items-center gap-0.5"
                >
                  <LayoutGroup id={`${uid}-rewrite-tones`}>
                    {TONES.map((tone) => {
                      const Icon = tone.icon;
                      const active = compact && tone.id === "shorter";
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => {
                            if (compact) return;
                            triggerToneRewrite(tone);
                          }}
                          className={`inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] font-medium transition-colors ${
                            active
                              ? isDark
                                ? "bg-[#242430] text-white"
                                : "bg-black/[0.06] text-neutral-900"
                              : isDark
                                ? "text-neutral-300 hover:bg-[#23232e] hover:text-white"
                                : "text-neutral-700 hover:bg-black/[0.045] hover:text-neutral-950"
                          }`}
                        >
                          <Icon
                            className="size-3 shrink-0 opacity-75"
                            strokeWidth={1.85}
                          />
                          <span>{tone.label}</span>
                        </button>
                      );
                    })}
                  </LayoutGroup>

                  {!compact && (
                    <>
                      <span
                        className={`mx-1 h-3.5 w-px ${
                          isDark ? "bg-white/[0.08]" : "bg-black/[0.08]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (soundEnabled) playRewriteTick(740);
                          setCustomOpen(true);
                          window.setTimeout(
                            () => customInputRef.current?.focus(),
                            40
                          );
                        }}
                        className={`inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11px] font-medium transition-colors ${
                          isDark
                            ? "text-neutral-400 hover:bg-[#23232e] hover:text-neutral-100"
                            : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"
                        }`}
                      >
                        <span>Custom...</span>
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Quiet Undo Button (only when edits have been accepted) */}
        {!compact && history.length > 0 && !draft && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={handleUndo}
            className={`inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors ${
              isDark
                ? "bg-[#17171f] text-neutral-300 hover:bg-[#22222d] hover:text-white"
                : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.08] hover:text-neutral-900"
            }`}
          >
            <Undo2 className="size-3" strokeWidth={1.9} />
            <span>Undo</span>
          </motion.button>
        )}
      </div>

      {/* FRAMELESS EDITORIAL PROSE WITH LIVE SELECTION & INLINE WORD DIFF */}
      <div
        className={`${
          compact
            ? "text-[13.5px] leading-[1.68]"
            : "text-[15px] leading-[1.78]"
        } font-normal tracking-[-0.014em] ${
          isDark ? "text-neutral-200" : "text-neutral-800"
        }`}
      >
        {visibleSentences.map((item, idx) => {
          const text = sentences[item.id] ?? item.original;
          const isSelected = selectedId === item.id;
          const hasDraftForThis = draft && draft.sentenceId === item.id;

          return (
            <React.Fragment key={item.id}>
              {hasDraftForThis && draft.phase === "diff" ? (
                <span className="inline">
                  <span
                    ref={removedSpanRef}
                    className={`rounded-[4px] line-through decoration-[1.5px] transition-opacity ${
                      isDark
                        ? "bg-rose-500/15 text-rose-300/80 decoration-rose-400/70"
                        : "bg-rose-500/10 text-rose-700/75 decoration-rose-500/65"
                    }`}
                    style={{
                      boxShadow: isDark
                        ? "0 0 0 2px rgba(244, 63, 94, 0.15)"
                        : "0 0 0 2px rgba(244, 63, 94, 0.1)",
                    }}
                  >
                    {text}
                  </span>{" "}
                  <span
                    ref={proposedSpanRef}
                    className={`rounded-[4px] font-medium ${
                      isDark
                        ? "bg-emerald-500/18 text-emerald-300"
                        : "bg-emerald-500/12 text-emerald-800"
                    }`}
                    style={{
                      boxShadow: isDark
                        ? "0 0 0 2px rgba(16, 185, 129, 0.18)"
                        : "0 0 0 2px rgba(16, 185, 129, 0.12)",
                    }}
                  >
                    <StreamProposedWords id={draft.id} text={draft.proposed} />
                  </span>
                </span>
              ) : (
                <span
                  role={compact ? undefined : "button"}
                  tabIndex={compact ? undefined : 0}
                  onClick={() => {
                    if (compact || selectedId === item.id) return;
                    if (soundEnabled) playRewriteTick(720 + idx * 30);
                    setSelectedId(item.id);
                    setDraft(null);
                  }}
                  onKeyDown={(e) => {
                    if (!compact && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setSelectedId(item.id);
                      setDraft(null);
                    }
                  }}
                  style={
                    isSelected
                      ? {
                          backgroundColor: isDark
                            ? `${accent}24`
                            : `${accent}15`,
                          boxShadow: isDark
                            ? `0 0 0 3px ${accent}24`
                            : `0 0 0 3px ${accent}15`,
                          borderRadius: "5px",
                        }
                      : undefined
                  }
                  className={`transition-all duration-200 ${
                    !compact && !isSelected
                      ? "cursor-pointer opacity-75 hover:opacity-100"
                      : ""
                  }`}
                >
                  {text}
                </span>
              )}
              {idx < visibleSentences.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </div>

      {/* Quiet Editorial Helper Footer */}
      {!compact && (
        <div
          className={`mt-5 flex items-center justify-between text-[11px] font-medium ${
            isDark ? "text-neutral-500" : "text-neutral-400"
          }`}
        >
          <span>Click any sentence to select · pick a tone to preview diff</span>
          <span className="tabular-nums">
            {sentences[selectedId]?.split(" ").length ?? 0} words selected
          </span>
        </div>
      )}
    </div>
  );
}
