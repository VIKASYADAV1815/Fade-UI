"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import {
  playEnhanceDone,
  playEnhanceRevert,
  playEnhanceTick,
} from "./audio";

export type PromptPresetId = "landing" | "email" | "review";
export type ModifierId = "structured" | "examples" | "concise" | "constraints";

export interface AiPromptEnhancerProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onApply?: (enhancedPrompt: string) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

const SPRING_TAB = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.78,
};

function ClaudeSunburst({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
        fill="#D97757"
      />
    </svg>
  );
}

interface EnhancedToken {
  kind: "label" | "word";
  text: string;
  tone?: "violet" | "sky" | "emerald" | "amber";
}

interface PromptPreset {
  id: PromptPresetId;
  label: string;
  rough: string;
  baseScore: number;
  enhancedScore: number;
  sections: Array<{
    label: string;
    tone: "violet" | "sky" | "emerald" | "amber";
    body: string;
  }>;
}

const PRESETS: PromptPreset[] = [
  {
    id: "landing",
    label: "Landing Page",
    rough: "design a hero section for my AI SaaS",
    baseScore: 32,
    enhancedScore: 90,
    sections: [
      {
        label: "Role",
        tone: "violet",
        body: "Act as a senior product designer crafting an editorial AI SaaS hero.",
      },
      {
        label: "Structure",
        tone: "sky",
        body: "Lead with a sharp 2-line headline, concise 1-sentence value prop, interactive product preview, and primary + secondary CTAs.",
      },
      {
        label: "Deliverable",
        tone: "emerald",
        body: "Return responsive React + Tailwind markup with crisp Light/Dark contrast and zero filler copy.",
      },
    ],
  },
  {
    id: "email",
    label: "Founder Email",
    rough: "write a cold email to a startup founder about our UI library",
    baseScore: 36,
    enhancedScore: 92,
    sections: [
      {
        label: "Audience",
        tone: "violet",
        body: "Write directly to a seed-stage technical founder shipping a web product this quarter.",
      },
      {
        label: "Hook & Tone",
        tone: "sky",
        body: "Open with one specific observation about their product UI, keep it human and under 85 words, and avoid hype or buzzwords.",
      },
      {
        label: "CTA",
        tone: "emerald",
        body: "Close with a low-friction 60-second preview link instead of asking for a 30-minute call.",
      },
    ],
  },
  {
    id: "review",
    label: "Code Review",
    rough: "review my React hook for performance bugs",
    baseScore: 34,
    enhancedScore: 91,
    sections: [
      {
        label: "Role",
        tone: "violet",
        body: "Audit this custom React hook as a principal frontend engineer.",
      },
      {
        label: "Focus",
        tone: "sky",
        body: "Flag unnecessary re-renders, stale closures, missing effect cleanups, and unstable callback references.",
      },
      {
        label: "Output",
        tone: "emerald",
        body: "Rank findings by impact and provide a minimal before/after diff for each fix.",
      },
    ],
  },
];

interface ModifierMeta {
  id: ModifierId;
  label: string;
  clause: string;
  bonus: number;
}

const MODIFIERS: ModifierMeta[] = [
  {
    id: "structured",
    label: "Step-by-step",
    clause: "Break output into numbered sections.",
    bonus: 3,
  },
  {
    id: "examples",
    label: "With examples",
    clause: "Include one concrete before/after example.",
    bonus: 2,
  },
  {
    id: "constraints",
    label: "Edge cases",
    clause: "Call out failure modes and edge cases.",
    bonus: 2,
  },
  {
    id: "concise",
    label: "No fluff",
    clause: "Keep prose tight with zero intro filler.",
    bonus: 2,
  },
];

function buildCustomSections(userText: string): PromptPreset["sections"] {
  const clean = userText.trim();
  return [
    {
      label: "Objective",
      tone: "violet",
      body: `Fulfill this request with expert clarity: "${clean}".`,
    },
    {
      label: "Approach",
      tone: "sky",
      body: "Clarify assumptions upfront, prioritize practical accuracy over generic advice, and structure the response for immediate use.",
    },
    {
      label: "Deliverable",
      tone: "emerald",
      body: "Return a clean, production-ready result formatted for quick scanning.",
    },
  ];
}

function flattenToTokens(
  sections: PromptPreset["sections"],
  activeMods: ModifierMeta[]
): EnhancedToken[] {
  const tokens: EnhancedToken[] = [];
  for (const sec of sections) {
    tokens.push({ kind: "label", text: sec.label, tone: sec.tone });
    for (const w of sec.body.split(" ")) {
      tokens.push({ kind: "word", text: w });
    }
  }
  if (activeMods.length > 0) {
    tokens.push({ kind: "label", text: "Rules", tone: "amber" });
    for (const mod of activeMods) {
      for (const w of mod.clause.split(" ")) {
        tokens.push({ kind: "word", text: w });
      }
    }
  }
  return tokens;
}

function AnimatedScore({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const start = shownRef.current;
    const diff = value - start;
    if (diff === 0) return;
    const startTime = performance.now();
    const dur = 500;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(start + diff * eased);
      shownRef.current = next;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{shown}%</>;
}

export default function AiPromptEnhancer({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onApply,
  className = "",
}: AiPromptEnhancerProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [presetId, setPresetId] = useState<PromptPresetId>("landing");
  const [draft, setDraft] = useState<string>(PRESETS[0].rough);
  const [status, setStatus] = useState<"idle" | "revealing" | "enhanced">("idle");
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"enhanced" | "original">("enhanced");
  const [activeModifiers, setActiveModifiers] = useState<ModifierId[]>([
    "structured",
    "concise",
  ]);
  const [ditherStamp, setDitherStamp] = useState(0);
  const [copied, setCopied] = useState(false);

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

  const stopRevealInterval = useCallback(() => {
    if (revealTimerRef.current) {
      window.clearInterval(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  useEffect(() => stopRevealInterval, [stopRevealInterval]);

  const preset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0],
    [presetId]
  );

  const selectedModObjects = useMemo(
    () => MODIFIERS.filter((m) => activeModifiers.includes(m.id)),
    [activeModifiers]
  );

  const activeSections = useMemo(() => {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === preset.rough) {
      return preset.sections;
    }
    return buildCustomSections(trimmed);
  }, [draft, preset]);

  const tokens = useMemo(
    () => flattenToTokens(activeSections, selectedModObjects),
    [activeSections, selectedModObjects]
  );

  const plainEnhancedText = useMemo(() => {
    const base = activeSections
      .map((s) => `${s.label}: ${s.body}`)
      .join("\n");
    if (selectedModObjects.length === 0) return base;
    return `${base}\nRules: ${selectedModObjects.map((m) => m.clause).join(" ")}`;
  }, [activeSections, selectedModObjects]);

  const targetEnhancedScore = useMemo(() => {
    const bonus = selectedModObjects.reduce((sum, m) => sum + m.bonus, 0);
    return Math.min(99, preset.enhancedScore + bonus);
  }, [preset.enhancedScore, selectedModObjects]);

  const clarityScore = useMemo(() => {
    if (status === "idle" || viewMode === "original") {
      return preset.baseScore;
    }
    if (status === "revealing") {
      const frac = Math.min(1, revealedCount / Math.max(1, tokens.length));
      return Math.round(
        preset.baseScore + (targetEnhancedScore - preset.baseScore) * frac
      );
    }
    return targetEnhancedScore;
  }, [status, viewMode, preset.baseScore, revealedCount, tokens.length, targetEnhancedScore]);

  const handleSelectPreset = useCallback(
    (id: PromptPresetId) => {
      stopRevealInterval();
      if (soundEnabled) playEnhanceTick(840);
      const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
      setPresetId(id);
      setDraft(next.rough);
      setStatus("idle");
      setRevealedCount(0);
      setViewMode("enhanced");
      setCopied(false);
    },
    [stopRevealInterval, soundEnabled]
  );

  const handleEnhance = useCallback(() => {
    if (status === "revealing") return;
    stopRevealInterval();
    if (soundEnabled) playEnhanceTick(920);
    setDitherStamp((s) => s + 1);
    setStatus("revealing");
    setViewMode("enhanced");
    setRevealedCount(1);

    const total = tokens.length;
    let cursor = 1;
    revealTimerRef.current = window.setInterval(() => {
      cursor += 1;
      setRevealedCount(cursor);
      if (cursor >= total) {
        stopRevealInterval();
        setStatus("enhanced");
        if (soundEnabled) playEnhanceDone();
        onApply?.(plainEnhancedText);
      }
    }, 34);
  }, [status, stopRevealInterval, soundEnabled, tokens.length, onApply, plainEnhancedText]);

  const handleRevert = useCallback(() => {
    stopRevealInterval();
    if (soundEnabled) playEnhanceRevert();
    if (fadeEnabled && bodyRef.current) {
      triggerPixelDispersion({
        element: bodyRef.current,
        label: plainEnhancedText.slice(0, 48),
        direction: "up",
        durationScale: 0.7,
        intensity: "subtle",
      });
    }
    setStatus("idle");
    setRevealedCount(0);
    setViewMode("enhanced");
    setCopied(false);
  }, [stopRevealInterval, soundEnabled, fadeEnabled, plainEnhancedText]);

  const toggleModifier = useCallback(
    (id: ModifierId) => {
      if (soundEnabled) playEnhanceTick(880);
      setActiveModifiers((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
      if (status === "enhanced") {
        setDitherStamp((s) => s + 1);
        setRevealedCount(999);
      }
    },
    [soundEnabled, status]
  );

  const handleCopy = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(status === "enhanced" ? plainEnhancedText : draft)
        .catch(() => {});
    }
    if (soundEnabled) playEnhanceTick(960);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }, [status, plainEnhancedText, draft, soundEnabled]);

  const labelToneClass = (tone: EnhancedToken["tone"]) => {
    if (tone === "violet") {
      return isDark
        ? "bg-violet-500/15 text-violet-300"
        : "bg-violet-600/10 text-violet-700";
    }
    if (tone === "sky") {
      return isDark
        ? "bg-sky-500/15 text-sky-300"
        : "bg-blue-600/10 text-blue-700";
    }
    if (tone === "emerald") {
      return isDark
        ? "bg-emerald-500/15 text-emerald-300"
        : "bg-emerald-600/10 text-emerald-700";
    }
    return isDark
      ? "bg-amber-500/15 text-amber-300"
      : "bg-amber-600/10 text-amber-700";
  };

  const showEnhanced =
    (status === "revealing" || status === "enhanced") && viewMode === "enhanced";
  const barColor =
    clarityScore >= 80
      ? "#10b981"
      : clarityScore >= 55
        ? "#f59e0b"
        : isDark
          ? "#f43f5e"
          : "#e11d48";

  const visibleTokens =
    status === "enhanced" ? tokens : tokens.slice(0, revealedCount);

  return (
    /* Top-pinned 2-Layer Soft-Dock Double-Box AI Prompt Enhancer (compact at idle -> expands smoothly on Enhance!) */
    <div
      ref={rootRef}
      className={`relative flex w-full max-w-[528px] flex-col justify-start select-none ${
        compact ? "" : "min-h-[268px]"
      } ${className}`}
    >
      {/* =====================================================================
          LAYER 1 (OUTER): SOFT-DOCK DOUBLE-BEZEL TRAY
         ===================================================================== */}
      <motion.div
        layout
        transition={{ duration: 0.34, ease: SILK_EASE }}
        className={`relative rounded-[16px] p-[4px] transition-shadow duration-300 ease-out ${
          isDark
            ? "bg-[#0e0e12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]"
            : "bg-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.035),0_10px_26px_-14px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06]"
        }`}
      >
        {/* ===================================================================
            LAYER 2 (INNER): ELEVATED CRISP PROMPT OPTIMIZER SHEET
           =================================================================== */}
        <motion.div
          layout
          transition={{ duration: 0.34, ease: SILK_EASE }}
          className={`relative overflow-hidden rounded-[12px] transition-shadow duration-300 ease-out ${
            isDark
              ? "bg-[#18181f] shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]"
              : "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025),0_4px_12px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.045]"
          }`}
        >
          {/* 1.1px Bayer 4x4 HiDPI Canvas Dither Wave */}
          <DitherTopAura
            stamp={ditherStamp}
            accentColor={accent}
            roundedClassName="rounded-t-[12px]"
          />

          {/* Header Bar: Claude Mark + Squarish Segmented Tabs (NO capsules!) + Live Clarity Gauge */}
          <div
            className={`relative z-10 flex items-center justify-between gap-2 px-3 py-2 ${
              isDark
                ? "border-b border-[#22222c]"
                : "border-b border-black/[0.055]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <ClaudeSunburst className="size-3.5" />
              <div
                className={`inline-flex items-center rounded-[7px] p-[2px] ${
                  isDark ? "bg-[#111117]" : "bg-black/[0.045]"
                }`}
              >
                {PRESETS.map((p) => {
                  const active = p.id === presetId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`relative cursor-pointer rounded-[5px] px-2 py-[3px] text-[11px] font-medium transition-colors ${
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
                          layoutId={`${uid}-preset-tab`}
                          transition={SPRING_TAB}
                          className={`absolute inset-0 rounded-[5px] ${
                            isDark
                              ? "bg-[#24242f]"
                              : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                          }`}
                        />
                      )}
                      <span className="relative z-10">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Clarity Score Gauge */}
            {!compact && (
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`text-[10.5px] font-medium ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  Clarity
                </span>
                <div
                  className={`h-[4px] w-10 overflow-hidden rounded-[2px] ${
                    isDark ? "bg-white/[0.07]" : "bg-black/[0.07]"
                  }`}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      width: `${clarityScore}%`,
                      backgroundColor: barColor,
                    }}
                    transition={{ duration: 0.35, ease: SILK_EASE }}
                    className="h-full rounded-[2px]"
                  />
                </div>
                <span
                  className={`w-[28px] text-right text-[11px] font-semibold tabular-nums ${
                    clarityScore >= 80
                      ? isDark
                        ? "text-emerald-400"
                        : "text-emerald-600"
                      : isDark
                        ? "text-neutral-300"
                        : "text-neutral-700"
                  }`}
                >
                  <AnimatedScore value={clarityScore} />
                </span>
              </div>
            )}
          </div>

          {/* Prompt Body — Compact at Idle, Smoothly Expands Downward During Word-by-Word Fade Reveal! */}
          <motion.div
            ref={bodyRef}
            layout
            transition={{ duration: 0.34, ease: SILK_EASE }}
            className="relative z-10 px-3.5 py-2.5"
          >
            <AnimatePresence mode="wait" initial={false}>
              {showEnhanced ? (
                <motion.div
                  key={`enhanced-${presetId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, filter: "blur(2px)" }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className={`text-[13px] font-normal leading-[1.7] tracking-[-0.012em] ${
                    isDark ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  {visibleTokens.map((tk, idx) => {
                    if (tk.kind === "label") {
                      return (
                        <React.Fragment key={`lbl-${idx}`}>
                          {idx > 0 && <span className="block h-1.5" />}
                          <motion.span
                            initial={{ opacity: 0, y: 3, filter: "blur(4px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            transition={{ duration: 0.32, ease: REVEAL_EASE }}
                            className={`mr-1.5 inline-flex items-center rounded-[5px] px-1.5 py-[1px] align-baseline text-[10.5px] font-medium ${labelToneClass(
                              tk.tone
                            )}`}
                          >
                            {tk.text}
                          </motion.span>
                        </React.Fragment>
                      );
                    }

                    const isFrontier =
                      status === "revealing" && idx >= visibleTokens.length - 2;
                    return (
                      <React.Fragment key={`w-${idx}`}>
                        <motion.span
                          initial={{ opacity: 0, y: 3, filter: "blur(4px)" }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                          }}
                          transition={{ duration: 0.32, ease: REVEAL_EASE }}
                          className={`inline-block transition-colors duration-200 ${
                            isFrontier
                              ? isDark
                                ? "text-white"
                                : "text-neutral-950"
                              : ""
                          }`}
                        >
                          {tk.text}
                        </motion.span>{" "}
                      </React.Fragment>
                    );
                  })}

                  {/* Soft leading pulse dot while words fade in one by one */}
                  {status === "revealing" && (
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 0.7, repeat: Infinity }}
                      style={{ backgroundColor: accent }}
                      className="ml-0.5 inline-block size-1.5 rounded-[2px] align-middle"
                    />
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key={`draft-${presetId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, filter: "blur(2px)" }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleEnhance();
                      }
                    }}
                    placeholder="Type a rough prompt to enhance..."
                    className={`w-full bg-transparent py-0.5 text-[13.5px] font-normal leading-[1.5] tracking-[-0.012em] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${
                      isDark ? "text-neutral-100" : "text-neutral-900"
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tight Inner Action Footer */}
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {status === "enhanced" ? (
                  <div
                    className={`inline-flex items-center rounded-[7px] p-[2px] ${
                      isDark ? "bg-[#111117]" : "bg-black/[0.045]"
                    }`}
                  >
                    {(["enhanced", "original"] as const).map((mode) => {
                      const active = viewMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) playEnhanceTick(800);
                            setViewMode(mode);
                          }}
                          className={`relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium capitalize transition-colors ${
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
                              layoutId={`${uid}-diff-view`}
                              transition={SPRING_TAB}
                              className={`absolute inset-0 rounded-[5px] ${
                                isDark
                                  ? "bg-[#24242f]"
                                  : "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                              }`}
                            />
                          )}
                          <span className="relative z-10">{mode}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                      isDark ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    <SlidersHorizontal className="size-3" strokeWidth={1.9} />
                    <span>
                      {status === "revealing"
                        ? "Enhancing prompt..."
                        : `${selectedModObjects.length} rules armed`}
                    </span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {status === "enhanced" ? (
                  <>
                    <button
                      type="button"
                      onClick={handleRevert}
                      aria-label="Revert to rough prompt"
                      title="Fade dissolve & revert"
                      className={`grid size-[27px] cursor-pointer place-items-center rounded-[7px] transition-colors ${
                        isDark
                          ? "text-neutral-400 hover:bg-[#22222c] hover:text-neutral-100"
                          : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                      }`}
                    >
                      <RotateCcw className="size-3.5" strokeWidth={1.9} />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className={`inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors active:scale-[0.97] ${
                        copied
                          ? isDark
                            ? "bg-emerald-500/16 text-emerald-300"
                            : "bg-emerald-500/12 text-emerald-700"
                          : isDark
                            ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                            : "bg-[#18191e] text-white hover:bg-[#101114]"
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="size-3" strokeWidth={2.3} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" strokeWidth={1.9} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <motion.button
                    type="button"
                    disabled={status === "revealing"}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleEnhance}
                    className={`inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors ${
                      isDark
                        ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                        : "bg-[#18191e] text-white hover:bg-[#101114]"
                    }`}
                  >
                    <span>
                      {status === "revealing" ? "Enhancing..." : "Enhance"}
                    </span>
                    <ArrowRight className="size-3" strokeWidth={2.2} />
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ===================================================================
            RECESSED OUTER-TRAY SQUARISH RULE TOGGLES (ZERO CAPSULES!)
           =================================================================== */}
        {!compact && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 pt-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {MODIFIERS.map((mod) => {
                const on = activeModifiers.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => toggleModifier(mod.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-[7px] px-2 py-1 text-[11px] font-medium transition-all active:scale-[0.96] ${
                      on
                        ? isDark
                          ? "bg-[#1f1f29] text-neutral-100"
                          : "bg-white text-neutral-900 shadow-[0_1px_2px_rgba(15,23,42,0.07)] ring-1 ring-black/[0.06]"
                        : isDark
                          ? "text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-300"
                          : "text-neutral-500 hover:bg-black/[0.04] hover:text-neutral-800"
                    }`}
                  >
                    {on ? (
                      <Check
                        className="size-2.5"
                        style={{ color: isDark ? "#7dd3fc" : accent }}
                        strokeWidth={2.5}
                      />
                    ) : (
                      <Plus className="size-2.5 opacity-60" strokeWidth={2.2} />
                    )}
                    <span>{mod.label}</span>
                  </button>
                );
              })}
            </div>

            <span
              className={`pr-1 text-[10.5px] font-medium tabular-nums ${
                isDark ? "text-neutral-500" : "text-neutral-400"
              }`}
            >
              ↵ to enhance
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
