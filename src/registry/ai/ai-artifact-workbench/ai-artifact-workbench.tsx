"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  Eye,
  Minus,
  Plus,
  RotateCcw,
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

interface CodeLine {
  no: number;
  added?: boolean;
  tokens: Array<{ kind: "kw" | "tag" | "attr" | "str" | "plain"; text: string }>;
}

interface ArtifactVersionMeta {
  id: ArtifactVersionId;
  fileName: string;
  elapsed: string;
  nextPrompt: string;
  nextChip: string;
  nextVersion: ArtifactVersionId;
  refineStatus: string;
  rawCode: string;
  lines: CodeLine[];
}

const ARTIFACT_VERSIONS: Record<ArtifactVersionId, ArtifactVersionMeta> = {
  v1: {
    id: "v1",
    fileName: "PlanSwitchCard.tsx",
    elapsed: "0.4s",
    nextPrompt: "Add interactive team seat stepper with live total",
    nextChip: "+ Seat stepper",
    nextVersion: "v2",
    refineStatus: "Refining v1 -> v2 · adding live seat stepper...",
    rawCode: `export function PlanSwitchCard() {
  const [annual, setAnnual] = useState(true);
  const price = annual ? 22 : 29;

  return (
    <div className="rounded-2xl bg-surface p-4">
      <PlanHeader title="Fade Pro" annual={annual} onToggle={setAnnual} />
      <p className="mt-2 text-2xl font-semibold tabular-nums">\${price}/mo</p>
      <p className="text-xs text-muted">Full AI registry, CLI & MCP access.</p>
    </div>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "PlanSwitchCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[annual, setAnnual] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(true);" },
        ],
      },
      {
        no: 3,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "price = annual ? 22 : 29;" },
        ],
      },
      {
        no: 4,
        tokens: [
          { kind: "kw", text: "  return " },
          { kind: "plain", text: "(" },
        ],
      },
      {
        no: 5,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "div " },
          { kind: "attr", text: "className" },
          { kind: "plain", text: "=" },
          { kind: "str", text: '"rounded-2xl bg-surface p-4"' },
          { kind: "plain", text: ">" },
        ],
      },
      {
        no: 6,
        tokens: [
          { kind: "plain", text: "      <" },
          { kind: "tag", text: "PlanHeader " },
          { kind: "attr", text: "title" },
          { kind: "plain", text: "=" },
          { kind: "str", text: '"Fade Pro"' },
          { kind: "plain", text: " annual={annual} />" },
        ],
      },
      {
        no: 7,
        tokens: [
          { kind: "plain", text: "      <" },
          { kind: "tag", text: "PriceValue " },
          { kind: "attr", text: "amount" },
          { kind: "plain", text: "={price} " },
          { kind: "attr", text: "tabular" },
          { kind: "plain", text: " />" },
        ],
      },
      {
        no: 8,
        tokens: [{ kind: "plain", text: "    </div>" }],
      },
    ],
  },
  v2: {
    id: "v2",
    fileName: "PlanSwitchCard.tsx",
    elapsed: "0.6s",
    nextPrompt: "Add tactile upgrade action bar with active confirmation",
    nextChip: "+ Upgrade CTA",
    nextVersion: "v3",
    refineStatus: "Refining v2 -> v3 · adding tactile upgrade CTA...",
    rawCode: `export function PlanSwitchCard() {
  const [annual, setAnnual] = useState(true);
  const [seats, setSeats] = useState(3);
  const total = (annual ? 22 : 29) * seats;

  return (
    <div className="rounded-2xl bg-surface p-4">
      <PlanHeader title="Fade Pro" annual={annual} onToggle={setAnnual} />
      <PriceValue amount={total} badge={annual ? "-24%" : null} />
      <SeatStepper value={seats} min={1} max={10} onChange={setSeats} />
    </div>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "PlanSwitchCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[annual, setAnnual] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(true);" },
        ],
      },
      {
        no: 3,
        added: true,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[seats, setSeats] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(3);" },
        ],
      },
      {
        no: 4,
        added: true,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "total = (annual ? 22 : 29) * seats;" },
        ],
      },
      {
        no: 5,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "PlanHeader " },
          { kind: "attr", text: "title" },
          { kind: "plain", text: "=" },
          { kind: "str", text: '"Fade Pro"' },
          { kind: "plain", text: " annual={annual} />" },
        ],
      },
      {
        no: 6,
        added: true,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "PriceValue " },
          { kind: "attr", text: "amount" },
          { kind: "plain", text: "={total} " },
          { kind: "attr", text: "save" },
          { kind: "plain", text: "=" },
          { kind: "str", text: '"-24%"' },
          { kind: "plain", text: " />" },
        ],
      },
      {
        no: 7,
        added: true,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "SeatStepper " },
          { kind: "attr", text: "value" },
          { kind: "plain", text: "={seats} " },
          { kind: "attr", text: "onChange" },
          { kind: "plain", text: "={setSeats} />" },
        ],
      },
      {
        no: 8,
        tokens: [{ kind: "plain", text: "  </div>" }],
      },
    ],
  },
  v3: {
    id: "v3",
    fileName: "PlanSwitchCard.tsx",
    elapsed: "0.7s",
    nextPrompt: "Reset to minimal v1 card",
    nextChip: "Inspect v1",
    nextVersion: "v1",
    refineStatus: "Restoring v1 · minimal layout...",
    rawCode: `export function PlanSwitchCard() {
  const [annual, setAnnual] = useState(true);
  const [seats, setSeats] = useState(3);
  const [active, setActive] = useState(false);
  const total = (annual ? 22 : 29) * seats;

  return (
    <div className="rounded-2xl bg-surface p-4">
      <PlanHeader title="Fade Pro" annual={annual} onToggle={setAnnual} />
      <PriceValue amount={total} save={annual ? "-24%" : null} />
      <SeatStepper value={seats} onChange={setSeats} />
      <UpgradeButton active={active} total={total} onClick={setActive} />
    </div>
  );
}`,
    lines: [
      {
        no: 1,
        tokens: [
          { kind: "kw", text: "export function " },
          { kind: "tag", text: "PlanSwitchCard" },
          { kind: "plain", text: "() {" },
        ],
      },
      {
        no: 2,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[seats, setSeats] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(3);" },
        ],
      },
      {
        no: 3,
        added: true,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "[active, setActive] = " },
          { kind: "attr", text: "useState" },
          { kind: "plain", text: "(false);" },
        ],
      },
      {
        no: 4,
        tokens: [
          { kind: "kw", text: "  const " },
          { kind: "plain", text: "total = (annual ? 22 : 29) * seats;" },
        ],
      },
      {
        no: 5,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "PlanHeader " },
          { kind: "attr", text: "title" },
          { kind: "plain", text: "=" },
          { kind: "str", text: '"Fade Pro"' },
          { kind: "plain", text: " annual={annual} />" },
        ],
      },
      {
        no: 6,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "SeatStepper " },
          { kind: "attr", text: "value" },
          { kind: "plain", text: "={seats} " },
          { kind: "attr", text: "onChange" },
          { kind: "plain", text: "={setSeats} />" },
        ],
      },
      {
        no: 7,
        added: true,
        tokens: [
          { kind: "plain", text: "    <" },
          { kind: "tag", text: "UpgradeButton " },
          { kind: "attr", text: "active" },
          { kind: "plain", text: "={active} " },
          { kind: "attr", text: "total" },
          { kind: "plain", text: "={total} />" },
        ],
      },
      {
        no: 8,
        tokens: [{ kind: "plain", text: "  </div>" }],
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
  const [version, setVersion] = useState<ArtifactVersionId>("v2");
  const [tab, setTab] = useState<ArtifactTabId>("preview");
  const [ditherStamp, setDitherStamp] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineLabel, setRefineLabel] = useState("");
  const [refineInput, setRefineInput] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  // Live interactive state INSIDE the generated artifact preview!
  const [annual, setAnnual] = useState(true);
  const [seats, setSeats] = useState(3);
  const [upgraded, setUpgraded] = useState(false);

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
  const unitPrice = annual ? 22 : 29;
  const displayTotal = version === "v1" ? unitPrice : unitPrice * seats;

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
      }, 760);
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
      if (lower.includes("cta") || lower.includes("button") || lower.includes("upgrade")) {
        target = "v3";
      } else if (lower.includes("seat") || lower.includes("step") || lower.includes("team")) {
        target = "v2";
      } else if (lower.includes("minimal") || lower.includes("v1") || lower.includes("reset")) {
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
    setUpgraded(false);
    setSeats(3);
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

  const tokenColor = (kind: CodeLine["tokens"][number]["kind"]) => {
    if (kind === "kw") return isDark ? "text-violet-400" : "text-violet-600";
    if (kind === "tag") return isDark ? "text-sky-300" : "text-blue-600";
    if (kind === "attr") return isDark ? "text-amber-300" : "text-amber-700";
    if (kind === "str") return isDark ? "text-emerald-300" : "text-emerald-700";
    return isDark ? "text-neutral-300" : "text-neutral-700";
  };

  return (
    /* Top-pinned 2-Layer Soft-Dock Double-Box Workbench (matching ai-prompt-composer) */
    <div
      ref={rootRef}
      className={`relative flex w-full max-w-[520px] flex-col justify-start select-none ${
        compact ? "" : "min-h-[348px]"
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
          {/* 1.1px Bayer 4x4 HiDPI Canvas Dither Wave on Version/Tab/Refine */}
          <DitherTopAura
            stamp={ditherStamp}
            accentColor={accent}
            roundedClassName="rounded-t-[14px]"
          />

          {/* Artifact Top Control Bar */}
          <div
            className={`relative z-10 flex items-center justify-between gap-2 px-3.5 py-2.5 ${
              isDark
                ? "border-b border-[#22222c]"
                : "border-b border-black/[0.055]"
            }`}
          >
            {/* Left: File name + Version switcher (v1 · v2 · v3) */}
            <div className="flex min-w-0 items-center gap-2">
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

          {/* Fixed-Height Live Stage (Preview <-> Code <-> Refining) */}
          <div
            ref={stageRef}
            className={`relative z-10 flex items-center justify-center overflow-hidden px-4 ${
              compact ? "h-[164px] py-3" : "h-[214px] py-4"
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
                  className="flex flex-col items-center justify-center gap-2.5 text-center"
                >
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.16, 0.9, 0.16] }}
                        transition={{
                          duration: 0.95,
                          delay: i * 0.055,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        style={{ backgroundColor: accent }}
                        className="size-[3.5px] rounded-full"
                      />
                    ))}
                  </div>
                  <CalibratedShimmer text={refineLabel} isDark={isDark} />
                </motion.div>
              ) : tab === "preview" ? (
                /* REAL INTERACTIVE LIVE ARTIFACT PREVIEW */
                <motion.div
                  key={`preview-${version}`}
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.28, ease: SILK_EASE }}
                  className={`w-full max-w-[332px] rounded-[13px] p-3.5 transition-colors ${
                    isDark
                      ? "bg-[#121218] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                      : "bg-[#f8f9fb] ring-1 ring-black/[0.055]"
                  }`}
                >
                  {/* Header: Plan Name + Live Billing Switch */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <span
                        className={`text-[13px] font-semibold tracking-[-0.015em] ${
                          isDark ? "text-neutral-100" : "text-neutral-900"
                        }`}
                      >
                        Fade Pro
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) playWorkbenchTick(900);
                        setAnnual((a) => !a);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                        isDark
                          ? "bg-[#1d1d26] text-neutral-300 hover:bg-[#252532]"
                          : "bg-white text-neutral-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.06] hover:text-neutral-900"
                      }`}
                    >
                      <span>{annual ? "Yearly" : "Monthly"}</span>
                      {annual && (
                        <span className="text-emerald-500">−24%</span>
                      )}
                    </button>
                  </div>

                  {/* Live Tabular Price Row */}
                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={displayTotal}
                          initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                          transition={{ duration: 0.18, ease: SILK_EASE }}
                          className={`text-[24px] font-semibold tabular-nums tracking-[-0.03em] ${
                            isDark ? "text-white" : "text-neutral-950"
                          }`}
                        >
                          ${displayTotal}
                        </motion.span>
                      </AnimatePresence>
                      <span
                        className={`text-[11.5px] ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        / month
                      </span>
                    </div>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isDark ? "text-neutral-500" : "text-neutral-400"
                      }`}
                    >
                      {version === "v1"
                        ? "Single seat"
                        : `${seats} ${seats === 1 ? "seat" : "seats"} · $${unitPrice}/ea`}
                    </span>
                  </div>

                  {/* v1 subtle description | v2 & v3 Live Seat Stepper */}
                  {version === "v1" ? (
                    <p
                      className={`mt-2 text-[11.5px] leading-[1.5] ${
                        isDark ? "text-neutral-400" : "text-neutral-500"
                      }`}
                    >
                      Full AI component registry, shadcn CLI & MCP access.
                    </p>
                  ) : (
                    <div
                      className={`mt-3 flex items-center justify-between rounded-[9px] px-2.5 py-1.5 ${
                        isDark ? "bg-[#191922]" : "bg-white ring-1 ring-black/[0.05]"
                      }`}
                    >
                      <span
                        className={`text-[11.5px] font-medium ${
                          isDark ? "text-neutral-300" : "text-neutral-600"
                        }`}
                      >
                        Team seats
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (seats <= 1) return;
                            if (soundEnabled) playWorkbenchTick(720);
                            setSeats((n) => Math.max(1, n - 1));
                          }}
                          className={`grid size-5 cursor-pointer place-items-center rounded-[6px] transition-colors active:scale-90 ${
                            isDark
                              ? "bg-[#24242f] text-neutral-300 hover:text-white"
                              : "bg-black/[0.05] text-neutral-700 hover:bg-black/[0.09]"
                          }`}
                          aria-label="Decrease seats"
                        >
                          <Minus className="size-3" strokeWidth={2.2} />
                        </button>
                        <span
                          className={`w-5 text-center text-[12px] font-semibold tabular-nums ${
                            isDark ? "text-white" : "text-neutral-900"
                          }`}
                        >
                          {seats}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (seats >= 10) return;
                            if (soundEnabled) playWorkbenchTick(860);
                            setSeats((n) => Math.min(10, n + 1));
                          }}
                          className={`grid size-5 cursor-pointer place-items-center rounded-[6px] transition-colors active:scale-90 ${
                            isDark
                              ? "bg-[#24242f] text-neutral-300 hover:text-white"
                              : "bg-black/[0.05] text-neutral-700 hover:bg-black/[0.09]"
                          }`}
                          aria-label="Increase seats"
                        >
                          <Plus className="size-3" strokeWidth={2.2} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* v3 Tactile Upgrade Action Bar */}
                  {version === "v3" && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: SILK_EASE }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        if (soundEnabled)
                          upgraded ? playWorkbenchTick(740) : playVersionReady();
                        setUpgraded((u) => !u);
                      }}
                      className={`mt-2.5 flex h-[32px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[12px] font-medium transition-colors ${
                        upgraded
                          ? isDark
                            ? "bg-emerald-500/16 text-emerald-300"
                            : "bg-emerald-500/12 text-emerald-700"
                          : isDark
                            ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                            : "bg-[#18191e] text-white hover:bg-[#101114]"
                      }`}
                    >
                      {upgraded ? (
                        <>
                          <Check className="size-3.5" strokeWidth={2.2} />
                          <span>Active on workspace</span>
                        </>
                      ) : (
                        <span>Continue · ${displayTotal}/mo</span>
                      )}
                    </motion.button>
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
                  <div className="space-y-[2px] text-[11.5px] leading-[1.62] tracking-[-0.01em]">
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
            <input
              type="text"
              value={refineInput}
              onChange={(e) => setRefineInput(e.target.value)}
              placeholder={`Refine ${version}, or click "${activeMeta.nextChip}"...`}
              className={`min-w-0 flex-1 bg-transparent px-1.5 text-[12px] font-normal tracking-[-0.01em] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${
                isDark ? "text-neutral-200" : "text-neutral-800"
              }`}
            />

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
