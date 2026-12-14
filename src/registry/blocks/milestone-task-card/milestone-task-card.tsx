"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ChevronDown,
  Flag,
  Layers,
  Plus,
  X,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;
const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

const VIKAS_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export interface MilestoneTaskCardProps {
  className?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface Checkpoint {
  id: string;
  label: string;
  scope: string;
  done: boolean;
  ownerId: string;
}

interface Collaborator {
  id: string;
  name: string;
  role: string;
  initials: string;
  photo?: string;
  bg: string;
  fg: string;
}

type PriorityId = "p0" | "p1" | "p2";
type StageId = "active" | "qa" | "shipped";
type FilterMode = "all" | "open";

const INITIAL_ITEMS: Checkpoint[] = [
  { id: "webhook", label: "Stripe webhook idempotency", scope: "API", done: true, ownerId: "vikas" },
  { id: "modal", label: "3DS challenge fallback sheet", scope: "UI", done: true, ownerId: "rohan" },
  { id: "receipt", label: "Edge receipt PDF renderer", scope: "Edge", done: true, ownerId: "kabir" },
  { id: "load", label: "Load test 2k checkouts/min", scope: "QA", done: false, ownerId: "neha" },
];

const TEAM: Collaborator[] = [
  {
    id: "vikas",
    name: "Vikas",
    role: "Lead",
    initials: "V",
    photo: VIKAS_AVATAR,
    bg: "bg-neutral-900 dark:bg-white",
    fg: "text-white dark:text-neutral-900",
  },
  {
    id: "rohan",
    name: "Rohan",
    role: "Frontend",
    initials: "R",
    bg: "bg-[#e0e7ff] dark:bg-indigo-500/25",
    fg: "text-[#3730a3] dark:text-indigo-200",
  },
  {
    id: "kabir",
    name: "Kabir",
    role: "Infra",
    initials: "K",
    bg: "bg-[#dcfce7] dark:bg-emerald-500/25",
    fg: "text-[#166534] dark:text-emerald-200",
  },
  {
    id: "neha",
    name: "Neha",
    role: "QA",
    initials: "N",
    bg: "bg-[#fef3c7] dark:bg-amber-500/25",
    fg: "text-[#92400e] dark:text-amber-200",
  },
];

const PRIORITIES: Record<PriorityId, { label: string; dot: string; cls: string }> = {
  p0: {
    label: "P0 Critical",
    dot: "bg-rose-500",
    cls: "bg-rose-500/[0.09] text-rose-700 dark:bg-rose-500/18 dark:text-rose-300",
  },
  p1: {
    label: "P1 High",
    dot: "bg-amber-500",
    cls: "bg-amber-500/[0.11] text-amber-800 dark:bg-amber-500/18 dark:text-amber-300",
  },
  p2: {
    label: "P2 Normal",
    dot: "bg-slate-400",
    cls: "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.07]",
  },
};

const STAGES: Record<StageId, { label: string; dot: string; cls: string }> = {
  active: {
    label: "In Progress",
    dot: "bg-amber-500",
    cls: "bg-amber-500/[0.1] text-amber-800 dark:bg-amber-500/18 dark:text-amber-300",
  },
  qa: {
    label: "QA Review",
    dot: "bg-sky-500",
    cls: "bg-sky-500/[0.1] text-sky-700 dark:bg-sky-500/18 dark:text-sky-300",
  },
  shipped: {
    label: "Ready to Ship",
    dot: "bg-emerald-500",
    cls: "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300",
  },
};

function ShimmerLabel({
  text,
  active,
  className,
}: {
  text: string;
  active: boolean;
  className?: string;
}) {
  if (!active) return <span className={className}>{text}</span>;
  return (
    <motion.span
      animate={{ backgroundPosition: ["165% 0%", "-65% 0%"] }}
      transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage:
          "linear-gradient(100deg, currentColor 36%, color-mix(in srgb, currentColor 24%, transparent) 50%, currentColor 64%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      className={cn("text-foreground", className)}
    >
      {text}
    </motion.span>
  );
}

function MorphText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
          transition={{ duration: 0.16, ease: SILK_EASE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Tactile Double-Bezel Milestone Task Card:
 * - Signature CLI-matched soft recessed outer tray wrapping a crisp pure-white inner card
 * - Compact radial SVG completion ring + synchronized segmented progress track
 * - Animated SVG stroke-draw detent checkboxes + metallic shimmer on the active checkpoint
 * - Exact-position 64-grain slow vapor mist evaporation on remove
 * - Recessed bottom dock with hover-fanned collaborator avatars + inline task composer
 */
export default function MilestoneTaskCard({
  className,
  soundEnabled = true,
  interactive = true,
}: MilestoneTaskCardProps) {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<Checkpoint[]>(INITIAL_ITEMS);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [priority, setPriority] = useState<PriorityId>("p0");
  const [stage, setStage] = useState<StageId>("active");
  const [focusedOwner, setFocusedOwner] = useState<string | null>(null);
  const [hoveredOwner, setHoveredOwner] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<"priority" | "stage" | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const rowNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const freshIdsRef = useRef<Set<string>>(new Set());

  const doneCount = items.filter((t) => t.done).length;
  const pct = items.length === 0 ? 0 : Math.round((doneCount / items.length) * 100);
  const firstPendingId = items.find((t) => !t.done)?.id ?? null;

  const visibleItems = items.filter((t) => (filter === "open" ? !t.done : true));
  const ringCirc = 2 * Math.PI * 10.5;

  const toggleItem = (id: string) => {
    if (!interactive) return;
    setOpenMenu(null);
    setItems((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      const nextDone = next.filter((t) => t.done).length;
      if (soundEnabled) playSound(nextDone === next.length ? "copy" : "tick");
      if (nextDone === next.length && next.length > 0) setStage("shipped");
      else if (stage === "shipped") setStage("active");
      return next;
    });
  };

  const removeItem = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive || items.length <= 1) return;
    if (soundEnabled) playSound("morph");

    const target = items.find((t) => t.id === id);
    const rowEl =
      rowNodesRef.current.get(id) ??
      (e.currentTarget.closest("[data-checkpoint-row]") as HTMLElement | null);
    if (rowEl && target) {
      triggerPixelDispersion({
        element: rowEl,
        label: target.label,
        direction: "up-right",
        durationScale: 1.0,
        maxParticles: 880,
      });
    }

    setItems((prev) => prev.filter((t) => t.id !== id));
  };

  const commitAdd = () => {
    const clean = draft.trim();
    if (!clean) {
      setAdding(false);
      return;
    }
    if (soundEnabled) playSound("tick");
    const newId = `cp-${Date.now()}`;
    freshIdsRef.current.add(newId);
    setItems((prev) => [
      ...prev,
      {
        id: newId,
        label: clean,
        scope: "New",
        done: false,
        ownerId: focusedOwner ?? "vikas",
      },
    ]);
    if (stage === "shipped") setStage("active");
    setDraft("");
    setAdding(false);
  };

  useEffect(() => {
    if (freshIdsRef.current.size === 0) return;
    const raf = window.requestAnimationFrame(() => {
      freshIdsRef.current.forEach((id) => {
        const node = rowNodesRef.current.get(id);
        const target = items.find((it) => it.id === id);
        if (node && target) {
          triggerPixelCoalescence({
            element: node,
            label: target.label,
            intensity: "subtle",
            maxParticles: 520,
          });
        }
      });
      freshIdsRef.current.clear();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [items]);

  return (
    /* OUTER SIGNATURE DOUBLE-BEZEL SOFT DOCK (MATCHED TO CLI COMPOSER TRAY!) */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[408px] rounded-[16px] bg-[#f4f4f6] p-[4px] font-sans shadow-[0_1px_2px_rgba(0,0,0,0.035),0_8px_20px_-14px_rgba(0,0,0,0.09)] ring-1 ring-black/[0.05] select-none dark:bg-[#0e0e11] dark:shadow-none dark:ring-white/[0.06]",
        className
      )}
    >
      {/* INNER ELEVATED PURE-WHITE SHEET */}
      <div className="rounded-[12px] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.025)] ring-1 ring-black/[0.045] dark:bg-[#17171c] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] dark:ring-white/[0.065]">
        {/* HEADER: SPRINT TITLE + LIVE RADIAL COMPLETION RING */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#f4f4f6] text-foreground/85 ring-1 ring-black/[0.05] dark:bg-white/[0.06] dark:ring-white/[0.07]">
              <Layers className="size-3.5" strokeWidth={1.9} />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-[13.5px] font-medium tracking-[-0.024em] text-foreground">
                  Core Checkout v3
                </h3>
                <span className="rounded-[4px] bg-black/[0.045] px-1.5 py-[0.5px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.07]">
                  S14
                </span>
              </div>
              <span className="block text-[10.5px] tracking-[-0.008em] text-muted-foreground">
                Payments · Target Oct 28
              </span>
            </div>
          </div>

          {/* Crisp Live Radial Progress Indicator */}
          <div className="flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#f6f6f8] px-2 py-1 ring-1 ring-black/[0.04] dark:bg-white/[0.045] dark:ring-white/[0.06]">
            <svg viewBox="0 0 26 26" className="size-5.5 -rotate-90" aria-hidden="true">
              <circle
                cx="13"
                cy="13"
                r="10.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="text-black/[0.08] dark:text-white/[0.1]"
              />
              <motion.circle
                cx="13"
                cy="13"
                r="10.5"
                fill="none"
                stroke="#10b981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                animate={{ strokeDashoffset: ringCirc - (ringCirc * pct) / 100 }}
                transition={{ duration: 0.42, ease: SILK_EASE }}
              />
            </svg>
            <MorphText
              text={`${pct}%`}
              className="text-[11px] font-medium tracking-[-0.02em] text-foreground tabular-nums"
            />
          </div>
        </div>

        {/* SYNCHRONIZED SEGMENTED PROGRESS BAR + QUIET ALL / OPEN FILTER */}
        <div className="mt-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-medium text-muted-foreground tabular-nums">
              <MorphText text={`${doneCount} of ${items.length}`} className="text-foreground" />{" "}
              checkpoints complete
            </span>

            <LayoutGroup id={`${uid}-cp-filter`}>
              <div className="inline-flex items-center gap-0.5 rounded-[6px] bg-black/[0.04] p-[2px] dark:bg-white/[0.05]">
                {(
                  [
                    { id: "all" as const, label: "All" },
                    { id: "open" as const, label: "Open" },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setFilter(tab.id);
                      }}
                      className={cn(
                        "relative h-4.5 cursor-pointer rounded-[4px] px-1.5 text-[9.5px] font-medium transition-colors",
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-cp-pill`}
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 rounded-[4px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272730]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Per-Task Segmented Track (Each Segment Lights Up With Its Checkpoint!) */}
          <div className="flex gap-1">
            {items.map((item) => (
              <motion.span
                key={item.id}
                layout
                transition={{ duration: 0.25, ease: SILK_EASE }}
                className={cn(
                  "h-[3.5px] flex-1 rounded-full transition-colors duration-300",
                  item.done
                    ? "bg-emerald-500"
                    : item.id === firstPendingId
                      ? "bg-amber-400/75"
                      : "bg-black/[0.07] dark:bg-white/[0.09]"
                )}
              />
            ))}
          </div>
        </div>

        {/* INTERACTIVE CHECKPOINT LIST WITH REAL PIXEL DISPERSION & COALESCENCE */}
        <div ref={listRef} className="relative mt-3 space-y-1">
          <AnimatePresence initial={false}>
            {visibleItems.map((item) => {
              const isNextUp = item.id === firstPendingId;
              const owner = TEAM.find((m) => m.id === item.ownerId) ?? TEAM[0];
              const dimmed = Boolean(focusedOwner && item.ownerId !== focusedOwner);

              return (
                <motion.div
                  key={item.id}
                  ref={(el) => {
                    if (el) rowNodesRef.current.set(item.id, el);
                    else rowNodesRef.current.delete(item.id);
                  }}
                  data-checkpoint-row=""
                  layout
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: dimmed ? 0.36 : 1, filter: "blur(0px)" }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    paddingTop: 0,
                    paddingBottom: 0,
                    overflow: "hidden",
                    transition: {
                      opacity: { duration: 0.03 },
                      height: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
                      paddingTop: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
                      paddingBottom: { duration: 0.34, delay: 0.24, ease: SILK_EASE },
                    },
                  }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    "group flex cursor-pointer items-center justify-between gap-2 rounded-[9px] px-2 py-1.5 transition-colors",
                    isNextUp
                      ? "bg-[#f6f6f8] dark:bg-white/[0.045]"
                      : "hover:bg-black/[0.028] dark:hover:bg-white/[0.035]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {/* Tactile Rounded-Square Detent Checkbox with Animated SVG Path */}
                    <motion.span
                      whileTap={{ scale: 0.86 }}
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-[5px] transition-all duration-200",
                        item.done
                          ? "bg-foreground text-background shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                          : "border border-black/[0.18] bg-white dark:border-white/[0.22] dark:bg-transparent"
                      )}
                    >
                      <svg viewBox="0 0 12 12" fill="none" className="size-2.5" aria-hidden="true">
                        <motion.path
                          d="M2.5 6.3L4.9 8.6L9.5 3.6"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={false}
                          animate={{
                            pathLength: item.done ? 1 : 0,
                            opacity: item.done ? 1 : 0,
                          }}
                          transition={{ duration: 0.22, ease: SILK_EASE }}
                        />
                      </svg>
                    </motion.span>

                    <ShimmerLabel
                      text={item.label}
                      active={isNextUp && interactive}
                      className={cn(
                        "truncate text-[12px] tracking-[-0.012em] transition-colors",
                        item.done
                          ? "text-muted-foreground line-through decoration-muted-foreground/40"
                          : "font-medium text-foreground"
                      )}
                    />
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-[4.5px] bg-black/[0.04] px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground dark:bg-white/[0.06]">
                      {item.scope}
                    </span>

                    {/* Owner Micro Dot/Initial */}
                    {owner.photo ? (
                      <img
                        src={owner.photo}
                        alt={owner.name}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                        className="size-4 rounded-full object-cover ring-1 ring-black/[0.08]"
                      />
                    ) : (
                      <span
                        className={cn(
                          "grid size-4 place-items-center rounded-full text-[8.5px] font-semibold",
                          owner.bg,
                          owner.fg
                        )}
                      >
                        {owner.initials}
                      </span>
                    )}

                    {/* Evaporate Delete Button (Reveals Smoothly on Hover) */}
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => removeItem(item.id, e)}
                        aria-label={`Remove ${item.label}`}
                        className="grid size-4.5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/50 opacity-0 transition-all hover:bg-black/[0.06] hover:text-foreground group-hover:opacity-100 dark:hover:bg-white/[0.08]"
                      >
                        <X className="size-2.5" strokeWidth={2.2} />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {visibleItems.length === 0 && (
            <div className="rounded-[9px] bg-[#f7f7f9] py-3.5 text-center text-[11px] text-muted-foreground dark:bg-white/[0.03]">
              All checkpoints cleared — ready for production!
            </div>
          )}
        </div>

        {/* CLEAN SINGLE-ROW METADATA CONTROLS: PRIORITY & STAGE DROPDOWNS */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-black/[0.055] pt-3 dark:border-white/[0.06]">
          <div className="flex items-center gap-1.5">
            {/* Priority Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setOpenMenu((m) => (m === "priority" ? null : "priority"));
                }}
                className={cn(
                  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6.5px] px-2 text-[10px] font-medium transition-opacity hover:opacity-85",
                  PRIORITIES[priority].cls
                )}
              >
                <Flag className="size-2.5" strokeWidth={2.1} />
                <MorphText text={PRIORITIES[priority].label} />
                <ChevronDown className="size-2.5 opacity-60" />
              </button>

              <AnimatePresence>
                {openMenu === "priority" && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="absolute bottom-7.5 left-0 z-30 w-30 rounded-[9px] bg-white p-1 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.07] dark:bg-[#23232c] dark:shadow-none dark:ring-white/[0.08]"
                  >
                    {(Object.keys(PRIORITIES) as PriorityId[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          if (soundEnabled) playSound("tick");
                          setPriority(k);
                          setOpenMenu(null);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1 text-left text-[10.5px] font-medium text-foreground/85 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                      >
                        <span className={cn("size-1.5 rounded-full", PRIORITIES[k].dot)} />
                        <span>{PRIORITIES[k].label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Stage Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setOpenMenu((m) => (m === "stage" ? null : "stage"));
                }}
                className={cn(
                  "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6.5px] px-2 text-[10px] font-medium transition-opacity hover:opacity-85",
                  STAGES[stage].cls
                )}
              >
                <span className={cn("size-1.5 rounded-full", STAGES[stage].dot)} />
                <MorphText text={STAGES[stage].label} />
                <ChevronDown className="size-2.5 opacity-60" />
              </button>

              <AnimatePresence>
                {openMenu === "stage" && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="absolute bottom-7.5 left-0 z-30 w-32 rounded-[9px] bg-white p-1 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.07] dark:bg-[#23232c] dark:shadow-none dark:ring-white/[0.08]"
                  >
                    {(Object.keys(STAGES) as StageId[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          if (soundEnabled) playSound("tick");
                          setStage(k);
                          setOpenMenu(null);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1 text-left text-[10.5px] font-medium text-foreground/85 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                      >
                        <span className={cn("size-1.5 rounded-full", STAGES[k].dot)} />
                        <span>{STAGES[k].label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <span className="text-[10px] font-medium text-muted-foreground/75 tabular-nums">
            {focusedOwner
              ? `Filtered: ${TEAM.find((m) => m.id === focusedOwner)?.name}`
              : "ETA 4h"}
          </span>
        </div>
      </div>

      {/* ================================================================
          BOTTOM RECESSED DOUBLE-BEZEL DOCK STRIP
          Overlapping Team Avatar Stack (Hover Tooltip + Filter) + Inline Add Task
          ================================================================ */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        {/* Overlapping Collaborator Stack */}
        <div className="flex items-center gap-2">
          <div className="flex items-center -space-x-1.5">
            {TEAM.map((m) => {
              const active = focusedOwner === m.id;
              const hovered = hoveredOwner === m.id;
              return (
                <div key={m.id} className="relative">
                  <AnimatePresence>
                    {hovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 3, scale: 0.92 }}
                        transition={{ duration: 0.14, ease: SILK_EASE }}
                        className="pointer-events-none absolute -top-7.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-foreground px-1.5 py-0.5 text-[9px] font-medium text-background shadow-sm"
                      >
                        {m.name} · {m.role}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, zIndex: 20 }}
                    whileTap={{ scale: 0.93 }}
                    onMouseEnter={() => setHoveredOwner(m.id)}
                    onMouseLeave={() => setHoveredOwner(null)}
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("tick");
                      setFocusedOwner((cur) => (cur === m.id ? null : m.id));
                    }}
                    className={cn(
                      "relative grid size-6 cursor-pointer place-items-center overflow-hidden rounded-full text-[9.5px] font-semibold ring-2 transition-shadow",
                      active
                        ? "z-10 ring-foreground"
                        : "ring-[#f4f4f6] dark:ring-[#0e0e11]",
                      !m.photo && m.bg,
                      !m.photo && m.fg
                    )}
                  >
                    {m.photo ? (
                      <img
                        src={m.photo}
                        alt={m.name}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://github.com/shadcn.png";
                        }}
                        className="size-full object-cover"
                      />
                    ) : (
                      m.initials
                    )}
                  </motion.button>
                </div>
              );
            })}
          </div>

          <span className="text-[10px] font-medium text-muted-foreground">
            {focusedOwner ? (
              <button
                type="button"
                onClick={() => setFocusedOwner(null)}
                className="cursor-pointer text-foreground underline decoration-foreground/30 underline-offset-2"
              >
                Clear filter
              </button>
            ) : (
              "4 owners"
            )}
          </span>
        </div>

        {/* Inline Morphing Add Item Composer */}
        <AnimatePresence mode="wait" initial={false}>
          {adding ? (
            <motion.form
              key="add-form"
              initial={{ opacity: 0, width: 96 }}
              animate={{ opacity: 1, width: 176 }}
              exit={{ opacity: 0, width: 96 }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              onSubmit={(e) => {
                e.preventDefault();
                commitAdd();
              }}
              className="flex items-center gap-1 rounded-[7px] bg-white px-2 py-0.5 ring-1 ring-black/[0.08] dark:bg-[#1a1a21] dark:ring-white/[0.1]"
            >
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setDraft("");
                    setAdding(false);
                  }
                }}
                placeholder="Checkpoint..."
                className="min-w-0 flex-1 bg-transparent text-[10.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-[4.5px] bg-foreground px-1.5 py-[1px] text-[9px] font-medium text-background"
              >
                Add
              </button>
            </motion.form>
          ) : (
            <motion.button
              key="add-btn"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setAdding(true);
                window.setTimeout(() => inputRef.current?.focus(), 30);
              }}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[7px] bg-white px-2 text-[10px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.055] transition-colors hover:text-foreground dark:bg-[#1b1b22] dark:shadow-none dark:ring-white/[0.07]"
            >
              <Plus className="size-2.5" strokeWidth={2.2} />
              <span>Add item</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
