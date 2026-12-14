"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Globe,
  Moon,
  Move,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { EASE_OUT_EXPO } from "@/lib/tokens";

const GRID_W = 1120;
const GRID_H = 840;
const COLS = 4;
const ROWS = 4;
const CELL_W = GRID_W / COLS; // 280px
const CELL_H = GRID_H / ROWS; // 210px

const CARD_SPRING = {
  type: "spring" as const,
  stiffness: 240,
  damping: 30,
  mass: 0.95,
};

const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
};

interface GridCardItem {
  id: string;
  href: string;
  colStart: number;
  rowStart: number;
  colSpan: 1 | 2;
  render: (uid: string, active: boolean) => ReactNode;
}

/* ============================================================================
   SUBTLE, QUIET MICRO-COMPONENTS (ZERO CHROME / ZERO NOISE)
   ============================================================================ */

function VoiceCard({ active }: { active: boolean }) {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#10b981]">
          <Globe className="size-3.5" strokeWidth={1.75} />
          <span>Auto · Spanish</span>
        </div>
        <div className="flex h-3 items-center gap-[2px]" aria-hidden="true">
          {[5, 10, 7].map((h, i) => (
            <motion.span
              key={i}
              className="w-[2px] rounded-full bg-[#10b981]/60"
              animate={active ? { height: [h * 0.5, h, h * 0.6] } : { height: h * 0.5 }}
              transition={{
                duration: 1.1,
                repeat: active ? Infinity : 0,
                repeatType: "mirror",
                delay: i * 0.14,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>
      <div className="text-[13px] font-medium leading-[1.45] tracking-[-0.01em] text-foreground">
        Hola, listo para desplegar hoy.
      </div>
    </div>
  );
}

function IslandCard({ active }: { active: boolean }) {
  return (
    <motion.div
      animate={{ scale: active ? 1 : 0.985 }}
      transition={TACTILE_SPRING}
      className="flex w-full max-w-[360px] items-center justify-between rounded-full bg-[#0e1014] px-3.5 py-2.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_-12px_rgba(0,0,0,0.45)]"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#2563eb] text-white">
          <Activity className="size-3.5" strokeWidth={2} />
        </span>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[12px] font-medium tracking-[-0.01em]">
            Indexing tokens
          </div>
          <div className="mt-0.5 text-[10px] text-white/48 tabular-nums">
            128ms · 14 files synced
          </div>
        </div>
      </div>

      <motion.span
        animate={{ opacity: active ? 1 : 0.72 }}
        transition={{ duration: 0.35 }}
        className="rounded-full bg-[#10b981]/16 px-2.5 py-[2.5px] text-[10.5px] font-medium text-[#34d399] tabular-nums"
      >
        94%
      </motion.span>
    </motion.div>
  );
}

function ThemePillCard({ active }: { active: boolean }) {
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => {
      setMode((m) => (m === "light" ? "dark" : "light"));
    }, 650);
    return () => window.clearTimeout(t);
  }, [active]);

  return (
    <div className="relative flex w-full max-w-[168px] items-center rounded-[12px] bg-black/[0.045] p-1 dark:bg-white/[0.06]">
      <motion.span
        aria-hidden="true"
        animate={{ x: mode === "dark" ? "100%" : "0%" }}
        transition={TACTILE_SPRING}
        className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[8px] bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.04)] dark:bg-[#26262d] dark:shadow-[0_1px_3px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]"
      />
      <span
        className={`relative z-10 grid flex-1 place-items-center py-2.5 transition-colors duration-200 ${mode === "light" ? "text-foreground" : "text-muted-foreground/70"
          }`}
      >
        <Sun className="size-4" strokeWidth={1.75} />
      </span>
      <span
        className={`relative z-10 grid flex-1 place-items-center py-2.5 transition-colors duration-200 ${mode === "dark" ? "text-foreground" : "text-muted-foreground/70"
          }`}
      >
        <Moon className="size-4" strokeWidth={1.75} />
      </span>
    </div>
  );
}

function DitherCard({ uid, active }: { uid: string; active: boolean }) {
  const pat = `${uid}-dither-pat`;
  const clip = `${uid}-dither-clip`;

  return (
    <div className="w-full space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[24px] font-medium leading-none tracking-[-0.035em] text-foreground tabular-nums">
          91.4%
        </span>
        <span className="text-[11px] font-medium text-[#10b981] tabular-nums">+34.2%</span>
      </div>
      <svg viewBox="0 0 180 44" className="h-11 w-full overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <pattern id={pat} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
            <circle cx="1.8" cy="1.8" r="0.85" fill="#ea580c" opacity="0.34" />
          </pattern>
          <clipPath id={clip}>
            <path d="M1 39 C34 35, 52 16, 86 22 C118 28, 138 10, 175 4 L175 43 L1 43 Z" />
          </clipPath>
        </defs>
        <rect width="180" height="44" fill={`url(#${pat})`} clipPath={`url(#${clip})`} />
        <path
          d="M1 39 C34 35, 52 16, 86 22 C118 28, 138 10, 175 4"
          stroke="#ea580c"
          strokeOpacity="0.22"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <motion.path
          d="M1 39 C34 35, 52 16, 86 22 C118 28, 138 10, 175 4"
          stroke="#ea580c"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={{ pathLength: 1 }}
          animate={{ pathLength: active ? 1 : 0.72 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        />
        <motion.circle
          cx="175"
          cy="4"
          r="2.8"
          fill="#ea580c"
          animate={{ scale: active ? 1 : 0.75, opacity: active ? 1 : 0.5 }}
          transition={TACTILE_SPRING}
        />
      </svg>
    </div>
  );
}

function KeycapCard({ active }: { active: boolean }) {
  return (
    <div className="flex w-full max-w-[184px] flex-col gap-2">
      <motion.span
        animate={
          active
            ? {
              y: [0, 1.5, 0],
            }
            : { y: 0 }
        }
        transition={{ duration: 0.42, delay: 0.45, ease: EASE_OUT_EXPO }}
        className="rounded-[10px] bg-[#2563eb] px-4 py-2.5 text-center text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_0_#1d4ed8]"
      >
        Explore Library →
      </motion.span>
      <span className="rounded-[10px] border border-black/[0.08] bg-surface px-4 py-2 text-center text-[11.5px] font-medium text-foreground/85 dark:border-white/[0.08] dark:bg-[#222228]">
        Secondary action
      </span>
    </div>
  );
}

function WorkflowCard({ active }: { active: boolean }) {
  return (
    <div className="flex w-full max-w-[440px] items-center justify-between gap-3">
      <div className="shrink-0 rounded-[10px] border border-black/[0.07] bg-background/85 px-3.5 py-2.5 text-[11.5px] dark:border-white/[0.08] dark:bg-[#121215]">
        <div className="font-medium text-foreground">Edge Router</div>
        <div className="mt-0.5 text-[10px] text-muted-foreground">POST /v1/chat</div>
      </div>

      <svg viewBox="0 0 64 46" className="h-11 w-14 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M1 23 C22 23, 28 10, 62 10"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="2.5 3"
          className="text-foreground/22"
        />
        <path
          d="M1 23 C22 23, 28 36, 62 36"
          stroke="#10b981"
          strokeOpacity="0.28"
          strokeWidth="1.65"
        />
        <motion.path
          d="M1 23 C22 23, 28 36, 62 36"
          stroke="#10b981"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeDasharray="16 64"
          animate={active ? { strokeDashoffset: [80, 0] } : { strokeDashoffset: 0 }}
          transition={{ duration: 1.5, repeat: active ? Infinity : 0, ease: "linear" }}
        />
        <circle cx="62" cy="36" r="2.4" fill="#10b981" />
      </svg>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-[11px]">
        <div className="flex items-center justify-between rounded-[9px] bg-black/[0.035] px-3 py-2 text-muted-foreground dark:bg-white/[0.045]">
          <span className="truncate">Claude 4</span>
          <span className="font-medium text-rose-500/85 tabular-nums">429</span>
        </div>
        <div className="flex items-center justify-between rounded-[9px] bg-[#10b981]/[0.08] px-3 py-2 font-medium text-foreground ring-1 ring-[#10b981]/20">
          <span className="truncate">Gemini 2.5 Pro</span>
          <span className="text-[#10b981] tabular-nums">142ms</span>
        </div>
      </div>
    </div>
  );
}

function ApprovalCard({ active }: { active: boolean }) {
  return (
    <div className="flex w-full max-w-[430px] items-center justify-between gap-3 rounded-[12px] border border-black/[0.06] bg-background/85 px-4 py-3 dark:border-white/[0.07] dark:bg-[#121215]">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-black/[0.04] text-foreground dark:bg-white/[0.06]">
          <ShieldCheck className="size-4" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-[12.5px] font-medium tracking-[-0.01em] text-foreground">
            prod_edge_deploy
          </div>
          <div className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
            2 migrations · us-east-1
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <span className="rounded-full bg-black/[0.045] px-3 py-1.5 text-[11px] font-medium text-muted-foreground dark:bg-white/[0.07]">
          Deny
        </span>
        <motion.span
          animate={{ opacity: active ? 1 : 0.85 }}
          transition={{ duration: 0.25 }}
          className="rounded-full bg-[#0e1014] px-3.5 py-1.5 text-[11px] font-medium text-white dark:bg-white dark:text-[#0e1014]"
        >
          Approve →
        </motion.span>
      </div>
    </div>
  );
}

function SegmentedCard({ active }: { active: boolean }) {
  const [index, setIndex] = useState(1);

  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => {
      setIndex((i) => (i + 1) % 3);
    }, 750);
    return () => window.clearTimeout(t);
  }, [active]);

  const labels = ["Idle", "Active", "Sync"];

  return (
    <div className="relative flex w-full max-w-[204px] items-center rounded-[12px] bg-black/[0.045] p-1 text-[11.5px] dark:bg-white/[0.06]">
      <motion.span
        aria-hidden="true"
        animate={{ x: `${index * 100}%` }}
        transition={TACTILE_SPRING}
        className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-[8px] bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.04)] dark:bg-[#26262d]"
      />
      {labels.map((label, i) => (
        <span
          key={label}
          className={`relative z-10 flex-1 py-2 text-center transition-colors duration-200 ${index === i ? "font-medium text-foreground" : "text-muted-foreground"
            }`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function SfxCard({ active }: { active: boolean }) {
  const heights = [12, 26, 18, 42, 24, 14, 32, 20, 12];

  return (
    <div className="flex h-11 w-full max-w-[156px] items-end justify-between gap-[5px]" aria-hidden="true">
      {heights.map((h, i) => (
        <motion.span
          key={i}
          animate={
            active
              ? { height: [h, Math.max(10, Math.min(44, h + (i % 2 === 0 ? 8 : -7))), h] }
              : { height: h }
          }
          transition={{
            duration: 1.35,
            repeat: active ? Infinity : 0,
            ease: "easeInOut",
            delay: i * 0.08,
          }}
          className={`w-[3.5px] rounded-full ${i === 3 ? "bg-[#2563eb]" : "bg-foreground/22 dark:bg-white/22"
            }`}
        />
      ))}
    </div>
  );
}

function GitCard({ active }: { active: boolean }) {
  return (
    <div className="relative w-full max-w-[190px] space-y-2.5 text-[12px]">
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-[3.5px] top-2 w-px bg-foreground/12"
      />
      <motion.div
        animate={{ x: active ? 2 : 0 }}
        transition={TACTILE_SPRING}
        className="relative flex items-center gap-2.5 text-foreground"
      >
        <span className="size-2 shrink-0 rounded-full bg-foreground" />
        <span className="truncate font-medium">feat: spring deck</span>
      </motion.div>
      <div className="relative flex items-center gap-2.5 text-muted-foreground">
        <span className="size-2 shrink-0 rounded-full border border-muted-foreground/60 bg-surface dark:bg-[#1a1a1f]" />
        <span className="truncate">fix: frosted veil</span>
      </div>
      <div className="relative flex items-center gap-2.5 text-muted-foreground/75">
        <span className="size-2 shrink-0 rounded-full border border-muted-foreground/45 bg-surface dark:bg-[#1a1a1f]" />
        <span className="truncate">docs: cli setup</span>
      </div>
    </div>
  );
}

function ModelsCard() {
  return (
    <div className="w-full max-w-[380px] space-y-1 text-[12px]">
      <div className="flex items-center justify-between rounded-[10px] bg-black/[0.045] px-3.5 py-2.5 dark:bg-white/[0.065]">
        <span className="font-medium text-foreground">Gemini 2.5 Pro</span>
        <span className="rounded-full bg-[#2563eb]/12 px-2.5 py-[1.5px] text-[10px] font-medium text-[#2563eb] dark:text-[#60a5fa]">
          Active
        </span>
      </div>
      <div className="flex items-center justify-between px-3.5 py-1.5 text-muted-foreground">
        <span>Claude 4 Sonnet</span>
        <span className="tabular-nums">96%</span>
      </div>
      <div className="flex items-center justify-between px-3.5 py-1.5 text-muted-foreground">
        <span>GPT-5 Mini</span>
        <span className="tabular-nums">91%</span>
      </div>
    </div>
  );
}

function MeterCard({ active }: { active: boolean }) {
  const [needle, setNeedle] = useState(6);

  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => {
      setNeedle((n) => (n === 6 ? 8 : 6));
    }, 600);
    return () => window.clearTimeout(t);
  }, [active]);

  return (
    <div className="flex h-11 w-full max-w-[168px] items-end justify-between" aria-hidden="true">
      {Array.from({ length: 13 }).map((_, i) => {
        const dist = Math.abs(i - needle);
        const h = dist === 0 ? 42 : dist === 1 ? 26 : i % 3 === 0 ? 22 : 12;
        return (
          <motion.span
            key={i}
            animate={{ height: h }}
            transition={TACTILE_SPRING}
            className={`w-[2px] rounded-full transition-colors duration-200 ${dist === 0
                ? "bg-[#2563eb]"
                : dist === 1
                  ? "bg-foreground/35"
                  : i % 3 === 0
                    ? "bg-foreground/28"
                    : "bg-foreground/14"
              }`}
          />
        );
      })}
    </div>
  );
}

/* ============================================================================
   12 PURE-COMPONENT CARDS ON A 4×4 DOTTED GRID (ZERO CORNER / CAPTION CLUTTER)
   ============================================================================ */
const GRID_CARDS: GridCardItem[] = [
  {
    id: "voice",
    href: "/components",
    colStart: 1,
    rowStart: 1,
    colSpan: 1,
    render: (_, active) => <VoiceCard active={active} />,
  },
  {
    id: "island",
    href: "/components",
    colStart: 2,
    rowStart: 1,
    colSpan: 2,
    render: (_, active) => <IslandCard active={active} />,
  },
  {
    id: "theme-pill",
    href: "/components",
    colStart: 4,
    rowStart: 1,
    colSpan: 1,
    render: (_, active) => <ThemePillCard active={active} />,
  },
  {
    id: "dither",
    href: "/components",
    colStart: 1,
    rowStart: 2,
    colSpan: 1,
    render: (uid, active) => <DitherCard uid={uid} active={active} />,
  },
  {
    id: "keycap",
    href: "/components",
    colStart: 2,
    rowStart: 2,
    colSpan: 1,
    render: (_, active) => <KeycapCard active={active} />,
  },
  {
    id: "workflow",
    href: "/workflows",
    colStart: 3,
    rowStart: 2,
    colSpan: 2,
    render: (_, active) => <WorkflowCard active={active} />,
  },
  {
    id: "approval",
    href: "/components",
    colStart: 1,
    rowStart: 3,
    colSpan: 2,
    render: (_, active) => <ApprovalCard active={active} />,
  },
  {
    id: "segmented",
    href: "/components",
    colStart: 3,
    rowStart: 3,
    colSpan: 1,
    render: (_, active) => <SegmentedCard active={active} />,
  },
  {
    id: "sfx",
    href: "/components",
    colStart: 4,
    rowStart: 3,
    colSpan: 1,
    render: (_, active) => <SfxCard active={active} />,
  },
  {
    id: "git",
    href: "/workflows",
    colStart: 1,
    rowStart: 4,
    colSpan: 1,
    render: (_, active) => <GitCard active={active} />,
  },
  {
    id: "models",
    href: "/illustrations",
    colStart: 2,
    rowStart: 4,
    colSpan: 2,
    render: () => <ModelsCard />,
  },
  {
    id: "meter",
    href: "/components",
    colStart: 4,
    rowStart: 4,
    colSpan: 1,
    render: (_, active) => <MeterCard active={active} />,
  },
];

function areCardsAdjacent(a: GridCardItem, b: GridCardItem): boolean {
  const aLeft = a.colStart;
  const aRight = a.colStart + a.colSpan - 1;
  const bLeft = b.colStart;
  const bRight = b.colStart + b.colSpan - 1;

  const sameRow = a.rowStart === b.rowStart;
  const rowAdjacent = Math.abs(a.rowStart - b.rowStart) === 1;
  const colsOverlap = aLeft <= bRight && bLeft <= aRight;
  const colsTouch = aRight + 1 === bLeft || bRight + 1 === aLeft;

  return (sameRow && colsTouch) || (rowAdjacent && colsOverlap);
}

function pickRandomSeparatedCards(prevIds: string[]): string[] {
  const targetCount = Math.random() > 0.45 ? 3 : 2;
  const shuffled = [...GRID_CARDS].sort(() => Math.random() - 0.5);

  shuffled.sort((a, b) => {
    const aWas = prevIds.includes(a.id) ? 1 : 0;
    const bWas = prevIds.includes(b.id) ? 1 : 0;
    return aWas - bWas;
  });

  const picked: GridCardItem[] = [];
  for (const candidate of shuffled) {
    if (picked.length >= targetCount) break;
    if (!picked.some((p) => areCardsAdjacent(p, candidate))) {
      picked.push(candidate);
    }
  }
  return picked.map((c) => c.id);
}

function getFocusCenterOffset(ids: string[]) {
  const cards = ids
    .map((id) => GRID_CARDS.find((c) => c.id === id))
    .filter((c): c is GridCardItem => Boolean(c));

  if (cards.length === 0) return { x: 0, y: 0 };

  let sumX = 0;
  let sumY = 0;
  for (const c of cards) {
    sumX += (c.colStart - 1 + c.colSpan / 2) * CELL_W;
    sumY += (c.rowStart - 1 + 0.5) * CELL_H;
  }

  const rawX = GRID_W / 2 - sumX / cards.length;
  const rawY = GRID_H / 2 - sumY / cards.length;

  return {
    x: Math.max(-165, Math.min(165, rawX)),
    y: Math.max(-125, Math.min(125, rawY)),
  };
}

export function HeroSteppedTrail() {
  const router = useRouter();
  const uid = useId();

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);

  const [poppedBatch, setPoppedBatch] = useState<string[]>(["island", "dither", "sfx"]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [isOffCenter, setIsOffCenter] = useState(false);

  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const activePopIds = hoveredId ? [hoveredId] : poppedBatch;

  useEffect(() => {
    const check = () => setIsOffCenter(Math.hypot(panX.get(), panY.get()) > 55);
    const unsubX = panX.on("change", check);
    const unsubY = panY.on("change", check);
    return () => {
      unsubX();
      unsubY();
    };
  }, [panX, panY]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || isDragging || hoveredId || autoPaused) return;

    const target = getFocusCenterOffset(poppedBatch);

    let animX: ReturnType<typeof animate> | null = null;
    let animY: ReturnType<typeof animate> | null = null;

    const panTimer = window.setTimeout(() => {
      animX = animate(panX, target.x, { duration: 1.4, ease: EASE_OUT_EXPO });
      animY = animate(panY, target.y, { duration: 1.4, ease: EASE_OUT_EXPO });
    }, 260);

    const nextTimer = window.setTimeout(() => {
      setPoppedBatch((prev) => pickRandomSeparatedCards(prev));
    }, 4350);

    return () => {
      window.clearTimeout(panTimer);
      window.clearTimeout(nextTimer);
      animX?.stop();
      animY?.stop();
    };
  }, [poppedBatch, isDragging, hoveredId, autoPaused, panX, panY]);

  const handleRecenter = () => {
    playSound("tick");
    animate(panX, 0, { duration: 0.9, ease: EASE_OUT_EXPO });
    animate(panY, 0, { duration: 0.9, ease: EASE_OUT_EXPO });
  };

  const handleCardPointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleCardClick = (e: React.MouseEvent, href: string) => {
    const start = pointerDownPos.current;
    if (start) {
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist > 7) return;
    }
    playSound("tap");
    router.push(href);
  };

  return (
    <div className="relative z-10 flex h-[540px] w-full items-center justify-center overflow-hidden bg-background sm:h-[600px] lg:h-[calc(100svh-56px)] lg:max-h-[840px] dark:bg-[#111113]">
      {/* Soft Edge Dissolve */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            "radial-gradient(ellipse 88% 88% at 50% 50%, transparent 56%, var(--background) 100%)",
        }}
      />

      {/* Left Seam Fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-12 bg-gradient-to-r from-background to-transparent lg:block"
      />

      {/* DRAGGABLE 4×4 HAIRLINE GRID */}
      <motion.div
        drag
        dragConstraints={{ left: -210, right: 210, top: -155, bottom: 155 }}
        dragElastic={0.07}
        dragTransition={{ bounceStiffness: 220, bounceDamping: 30 }}
        style={{ x: panX, y: panY }}
        onDragStart={() => {
          setIsDragging(true);
          playSound("tick");
        }}
        onDragEnd={() => setIsDragging(false)}
        className={`relative shrink-0 select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
      >
        <div className="relative grid h-[840px] w-[1120px] grid-cols-4 grid-rows-4 border-l border-t border-dashed border-black/[0.08] dark:border-white/[0.075]">
          {GRID_CARDS.map((card) => {
            const popOrder = activePopIds.indexOf(card.id);
            const isPopped = popOrder !== -1;
            const isHovered = hoveredId === card.id;

            return (
              <div
                key={card.id}
                style={{
                  gridColumn: `${card.colStart} / span ${card.colSpan}`,
                  gridRow: `${card.rowStart} / span 1`,
                  zIndex: isHovered ? 30 : isPopped ? 25 : 10,
                }}
                className="relative border-b border-r border-dashed border-black/[0.08] p-3 dark:border-white/[0.075]"
              >
                <motion.div
                  role="button"
                  tabIndex={0}
                  onPointerDown={handleCardPointerDown}
                  onClick={(e) => handleCardClick(e, card.href)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      playSound("tap");
                      router.push(card.href);
                    }
                  }}
                  onMouseEnter={() => {
                    setHoveredId(card.id);
                    playSound("tick");
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  animate={{
                    scale: isHovered ? 1.022 : isPopped ? 1.016 : 0.992,
                    y: isHovered ? -3.5 : isPopped ? -2 : 0,
                    opacity: isPopped ? 1 : 0.64,
                  }}
                  whileTap={{ scale: 0.995 }}
                  transition={{
                    ...CARD_SPRING,
                    delay: isPopped && !hoveredId ? popOrder * 0.085 : 0,
                  }}
                  className={`group relative flex h-full w-full cursor-pointer items-center justify-center rounded-[14px] border p-5 transition-[background-color,border-color,box-shadow] duration-300 ${isPopped
                      ? "border-black/[0.09] bg-surface shadow-[0_14px_30px_-14px_rgba(15,23,42,0.12),0_2px_6px_-1px_rgba(15,23,42,0.04),inset_0_1px_0_rgba(255,255,255,0.92)] dark:border-white/[0.11] dark:bg-[#19191e] dark:shadow-[0_18px_38px_-14px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)]"
                      : "border-black/[0.04] bg-[#f3f4f6]/80 dark:border-white/[0.04] dark:bg-[#0d0d10]/90"
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-2.5 grid size-5 place-items-center rounded-[6px] text-foreground/45 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 -translate-x-0.5 translate-y-0.5"
                  >
                    <ArrowUpRight className="size-3.5" strokeWidth={1.8} />
                  </span>

                  {card.render(uid, isPopped)}
                </motion.div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Quiet Bottom-Right Canvas Controls */}
      <div className="absolute bottom-3.5 right-3.5 z-30 flex items-center gap-1 rounded-[10px] border border-black/[0.075] bg-surface/85 p-1 text-[10.5px] font-medium shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-[#16161a]/85">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-muted-foreground">
          <Move className="size-3 opacity-65" strokeWidth={1.75} />
          <span>Drag</span>
        </span>

        <span className="h-3 w-px bg-black/[0.08] dark:bg-white/[0.09]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            setAutoPaused((p) => !p);
            playSound("tick");
          }}
          aria-label={autoPaused ? "Resume auto spotlight" : "Pause auto spotlight"}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 text-foreground transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.07]"
        >
          {autoPaused ? (
            <>
              <Play className="size-2.5" strokeWidth={2} />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="size-2.5" strokeWidth={2} />
              <span>Auto</span>
            </>
          )}
        </button>

        {isOffCenter && (
          <>
            <span className="h-3 w-px bg-black/[0.08] dark:bg-white/[0.09]" aria-hidden="true" />
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter canvas"
              className="inline-flex cursor-pointer items-center rounded-[6px] p-1 text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
            >
              <RotateCcw className="size-3" strokeWidth={1.8} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}