"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileCode2,
  Folder,
  Layers,
  Lock,
  ShieldCheck,
  Terminal,
  Volume2,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export interface EditorialBentoBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type RegionKey = "us-east" | "eu-central" | "ap-south";
type FrameworkKey = "next" | "astro" | "remix";

interface RegionTelemetry {
  label: string;
  code: string;
  city: string;
  p99: string;
  delta: string;
  hitRate: string;
  points: { x: number; y: number; ms: number; time: string }[];
  lineD: string;
  areaD: string;
}

/* Latency curves trend DOWNWARD (faster after edge optimization, well below the 40ms SLA ceiling) */
const REGIONS: Record<RegionKey, RegionTelemetry> = {
  "us-east": {
    label: "US East",
    code: "iad1",
    city: "Ashburn",
    p99: "18ms",
    delta: "−42%",
    hitRate: "99.4%",
    points: [
      { x: 16, y: 42, ms: 34, time: "00:00" },
      { x: 96, y: 54, ms: 29, time: "04:00" },
      { x: 176, y: 48, ms: 31, time: "08:00" },
      { x: 256, y: 74, ms: 23, time: "12:00" },
      { x: 336, y: 84, ms: 20, time: "16:00" },
      { x: 416, y: 92, ms: 18, time: "Now" },
    ],
    lineD:
      "M 16 42 C 52 44, 68 54, 96 54 C 128 54, 146 46, 176 48 C 210 51, 224 72, 256 74 C 288 76, 304 82, 336 84 C 368 86, 388 90, 416 92",
    areaD:
      "M 16 42 C 52 44, 68 54, 96 54 C 128 54, 146 46, 176 48 C 210 51, 224 72, 256 74 C 288 76, 304 82, 336 84 C 368 86, 388 90, 416 92 L 416 124 L 16 124 Z",
  },
  "eu-central": {
    label: "EU Central",
    code: "fra1",
    city: "Frankfurt",
    p99: "24ms",
    delta: "−36%",
    hitRate: "98.9%",
    points: [
      { x: 16, y: 34, ms: 38, time: "00:00" },
      { x: 96, y: 46, ms: 33, time: "04:00" },
      { x: 176, y: 40, ms: 35, time: "08:00" },
      { x: 256, y: 62, ms: 27, time: "12:00" },
      { x: 336, y: 70, ms: 25, time: "16:00" },
      { x: 416, y: 76, ms: 24, time: "Now" },
    ],
    lineD:
      "M 16 34 C 52 36, 68 46, 96 46 C 128 46, 146 39, 176 40 C 210 42, 224 60, 256 62 C 288 64, 304 69, 336 70 C 368 71, 388 75, 416 76",
    areaD:
      "M 16 34 C 52 36, 68 46, 96 46 C 128 46, 146 39, 176 40 C 210 42, 224 60, 256 62 C 288 64, 304 69, 336 70 C 368 71, 388 75, 416 76 L 416 124 L 16 124 Z",
  },
  "ap-south": {
    label: "AP South",
    code: "bom1",
    city: "Mumbai",
    p99: "31ms",
    delta: "−29%",
    hitRate: "98.2%",
    points: [
      { x: 16, y: 26, ms: 43, time: "00:00" },
      { x: 96, y: 36, ms: 39, time: "04:00" },
      { x: 176, y: 44, ms: 36, time: "08:00" },
      { x: 256, y: 50, ms: 34, time: "12:00" },
      { x: 336, y: 56, ms: 32, time: "16:00" },
      { x: 416, y: 60, ms: 31, time: "Now" },
    ],
    lineD:
      "M 16 26 C 52 28, 68 36, 96 36 C 128 36, 146 42, 176 44 C 210 46, 224 49, 256 50 C 288 51, 304 55, 336 56 C 368 57, 388 59, 416 60",
    areaD:
      "M 16 26 C 52 28, 68 36, 96 36 C 128 36, 146 42, 176 44 C 210 46, 224 49, 256 50 C 288 51, 304 55, 336 56 C 368 57, 388 59, 416 60 L 416 124 L 16 124 Z",
  },
};

const FRAMEWORKS: Record<
  FrameworkKey,
  { label: string; file: string; cmd: string; lines: { num: string; text: string; added?: boolean }[] }
> = {
  next: {
    label: "Next.js",
    file: "app/page.tsx",
    cmd: "npx shadcn@latest add @fade/editorial-bento",
    lines: [
      { num: "01", text: "import { EditorialBento } from '@/components/blocks/bento';" },
      { num: "02", text: "export default function HomePage() {" },
      { num: "03", text: "  return (" },
      { num: "04", text: "    <EditorialBento accent='#2563eb' soundEnabled />", added: true },
      { num: "05", text: "  );" },
      { num: "06", text: "}" },
    ],
  },
  astro: {
    label: "Astro",
    file: "src/pages/index.astro",
    cmd: "npx shadcn@latest add @fade/editorial-bento --astro",
    lines: [
      { num: "01", text: "---" },
      { num: "02", text: "import EditorialBento from '../components/bento.tsx';" },
      { num: "03", text: "---" },
      { num: "04", text: "<EditorialBento client:visible accent='#2563eb' />", added: true },
      { num: "05", text: "<!-- Zero client JS outside hydrated island -->" },
      { num: "06", text: "" },
    ],
  },
  remix: {
    label: "Remix",
    file: "app/routes/_index.tsx",
    cmd: "npx shadcn@latest add @fade/editorial-bento --cwd app",
    lines: [
      { num: "01", text: "import { EditorialBento } from '~/components/bento';" },
      { num: "02", text: "export default function IndexRoute() {" },
      { num: "03", text: "  return (" },
      { num: "04", text: "    <EditorialBento accent='#2563eb' soundEnabled />", added: true },
      { num: "05", text: "  );" },
      { num: "06", text: "}" },
    ],
  },
};

const INITIAL_POLICIES = [
  {
    id: "ddl",
    title: "Zero-Lock DDL Guard",
    meta: "sessions.sql · additive only",
    badge: "0ms lock",
    on: true,
  },
  {
    id: "csp",
    title: "Strict CSP Nonce",
    meta: "SHA-256 · per-request header",
    badge: "Enforced",
    on: true,
  },
  {
    id: "pin",
    title: "Regional Read Pinning",
    meta: "34 edge POPs · warm KV",
    badge: "Active",
    on: true,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    id: "physics",
    tag: "Layer 01",
    title: "Spring Physics Engine",
    spec: "stiffness 380 · damping 28 · 120 fps",
    metric: "120 fps",
  },
  {
    id: "tokens",
    tag: "Layer 02",
    title: "Zero-Lock Design Tokens",
    spec: "Inter · tabular-nums · 3-tone dark #141416",
    metric: "4.2 kB",
  },
  {
    id: "audio",
    tag: "Layer 03",
    title: "Synthesized Micro-Acoustics",
    spec: "Web Audio API detents · zero MP3 assets",
    metric: "0 kB audio",
  },
] as const;

function MorphText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
          transition={{ duration: 0.18, ease: SILK_EASE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Full-Width Product Capabilities Bento Block:
 * Crisp tight contact shadows (zero wide halo bleed) and deeply detailed, interactive product scenes
 * inside every single tile — matching Fade UI's architectural hardware aesthetic.
 */
export default function EditorialBentoBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: EditorialBentoBlockProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [region, setRegion] = useState<RegionKey>("us-east");
  const [hoveredPt, setHoveredPt] = useState<number>(5);
  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [activeLayerIdx, setActiveLayerIdx] = useState<number>(0);
  const [framework, setFramework] = useState<FrameworkKey>("next");
  const [copied, setCopied] = useState(false);

  const activeRegion = REGIONS[region];
  const activePoint = activeRegion.points[hoveredPt] ?? activeRegion.points[5];
  const activeFw = FRAMEWORKS[framework];
  const enforcedCount = policies.filter((p) => p.on).length;

  // Tight, close, subtle contact shadow — zero wide blurry cloud
  const tileBase =
    "relative flex flex-col justify-between overflow-hidden rounded-[18px] border border-black/[0.085] bg-white p-4.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_3px_7px_-4px_rgba(15,23,42,0.06)] dark:border-transparent dark:bg-[#141416] dark:shadow-none";

  const handleCopy = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(activeFw.cmd).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="@container w-full">
      <section
        className={cn(
          "relative mx-auto w-full max-w-[920px] font-sans select-none",
          className
        )}
      >
        {/* EDITORIAL PAGE BLOCK SECTION HEADER */}
        <div className="mb-5 flex flex-col items-start justify-between gap-3 @min-[640px]:flex-row @min-[640px]:items-end">
          <div className="max-w-[500px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#19191f] dark:shadow-none">
              <Layers className="size-3 opacity-70" strokeWidth={1.9} />
              <span>Infrastructure</span>
            </span>
            <h2 className="mt-2.5 text-[24px] font-medium tracking-[-0.032em] leading-[1.15] text-foreground @min-[640px]:text-[27px]">
              Built for deterministic edge delivery.
            </h2>
            <p className="mt-1.5 text-[13px] leading-[1.55] text-muted-foreground">
              Inspect live halftone POP telemetry, toggle runtime policy gates, and drop owned source straight into your stack.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!interactive) return;
              if (soundEnabled) playSound("tick");
              const keys: RegionKey[] = ["us-east", "eu-central", "ap-south"];
              setRegion((r) => keys[(keys.indexOf(r) + 1) % keys.length]);
            }}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] border border-black/[0.09] bg-white px-3 text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-black/[0.16] dark:border-transparent dark:bg-[#19191f] dark:shadow-none dark:hover:bg-[#212129]"
          >
            <span>Cycle region</span>
            <ArrowUpRight className="size-3.5 opacity-65" strokeWidth={2} />
          </button>
        </div>

        {/* TIGHT ASYMMETRIC 12-COLUMN PRODUCT BENTO GRID */}
        <div className="grid grid-cols-1 gap-3.5 @min-[700px]:grid-cols-12">
          {/* TILE 1 (7 COLS): FULL-BLEED HALFTONE EDGE TELEMETRY + LIVE POP STRIP */}
          <div className={cn(tileBase, "@min-[700px]:col-span-7")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-[22px] font-semibold tracking-[-0.035em] text-foreground">
                  <MorphText text={`${activePoint.ms}ms`} />
                </span>
                <span className="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <MorphText text={activeRegion.delta} />
                </span>
                <span className="text-[11px] text-muted-foreground">
                  <MorphText text={`${activeRegion.city} · ${activePoint.time}`} />
                </span>
              </div>

              <div className="inline-flex items-center rounded-[7px] bg-black/[0.045] p-[2px] dark:bg-white/[0.06]">
                {(Object.keys(REGIONS) as RegionKey[]).map((key) => {
                  const active = region === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setRegion(key);
                        setHoveredPt(5);
                      }}
                      className={cn(
                        "relative h-5.5 cursor-pointer rounded-[5px] px-2 text-[10px] font-medium transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-reg`}
                          transition={{ type: "spring", stiffness: 440, damping: 34 }}
                          className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#24242d]"
                        />
                      )}
                      <span className="relative z-10">{REGIONS[key].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rich Telemetry Panel: Dithered Curve + Floating Tooltip + 3-POP Live Strip */}
            <div className="mt-3.5 overflow-hidden rounded-[12px] border border-black/[0.065] bg-[#fafafa] dark:border-transparent dark:bg-[#19191f]">
              <div className="relative px-3 pt-3 pb-1">
                {/* Floating Precision Scrub Pill */}
                <motion.div
                  animate={{
                    left: `${Math.min(82, Math.max(12, (activePoint.x / 432) * 100))}%`,
                  }}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-[6px] border border-black/[0.08] bg-white px-2 py-[2px] text-[9.5px] font-medium text-foreground tabular-nums shadow-[0_1px_3px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#23232c]"
                >
                  {activePoint.ms}ms · {activeRegion.code}
                </motion.div>

                <svg
                  viewBox="0 0 432 132"
                  className="h-[132px] w-full overflow-visible"
                  fill="none"
                >
                  <defs>
                    <pattern
                      id={`${uid}-dither`}
                      width="4.5"
                      height="4.5"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle
                        cx="1.6"
                        cy="1.6"
                        r="0.85"
                        fill={primaryColor}
                        fillOpacity="0.45"
                      />
                    </pattern>
                    <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="white" stopOpacity="1" />
                      <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                    <mask id={`${uid}-mask`}>
                      <rect width="432" height="132" fill={`url(#${uid}-fade)`} />
                    </mask>
                  </defs>

                  {/* SLA Ceiling Guide + Horizontal Grid */}
                  <line
                    x1="12"
                    y1="30"
                    x2="420"
                    y2="30"
                    stroke="#e11d48"
                    strokeOpacity={0.28}
                    strokeDasharray="3 3"
                    strokeWidth="0.95"
                  />
                  <text
                    x="380"
                    y="25"
                    fill="#e11d48"
                    fillOpacity={0.7}
                    fontSize="8.5"
                    fontWeight="500"
                  >
                    40ms SLA
                  </text>

                  {[68, 104].map((y) => (
                    <line
                      key={y}
                      x1="12"
                      y1={y}
                      x2="420"
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity={0.07}
                      strokeDasharray="2 4"
                      className="text-foreground"
                    />
                  ))}

                  {/* Halftone Dither Area Fill */}
                  <motion.path
                    d={activeRegion.areaD}
                    animate={{ d: activeRegion.areaD }}
                    transition={{ duration: 0.42, ease: SILK_EASE }}
                    fill={`url(#${uid}-dither)`}
                    mask={`url(#${uid}-mask)`}
                  />

                  {/* Scrubbing Vertical Hairline */}
                  <motion.line
                    animate={{
                      x1: activePoint.x,
                      x2: activePoint.x,
                      y1: activePoint.y,
                      y2: 124,
                    }}
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    stroke={primaryColor}
                    strokeOpacity={0.45}
                    strokeWidth="1.1"
                    strokeDasharray="2.5 2.5"
                  />

                  {/* Smooth Latency Curve */}
                  <motion.path
                    d={activeRegion.lineD}
                    animate={{ d: activeRegion.lineD }}
                    transition={{ duration: 0.42, ease: SILK_EASE }}
                    stroke={primaryColor}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Interactive Scrub Points */}
                  {activeRegion.points.map((pt, idx) => {
                    const isHot = idx === hoveredPt;
                    return (
                      <g
                        key={pt.time}
                        className="cursor-pointer"
                        onMouseEnter={() => {
                          if (!interactive) return;
                          if (idx !== hoveredPt && soundEnabled) playSound("tick");
                          setHoveredPt(idx);
                        }}
                      >
                        <rect
                          x={pt.x - 24}
                          y={10}
                          width="48"
                          height="118"
                          fill="transparent"
                        />
                        {isHot && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={6.5}
                            fill={primaryColor}
                            fillOpacity={0.16}
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHot ? 3 : 2}
                          fill={isHot ? primaryColor : "currentColor"}
                          fillOpacity={isHot ? 1 : 0.22}
                          className={!isHot ? "text-foreground" : undefined}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Live 3-POP Status Strip Attached Directly Under Curve */}
              <div className="grid grid-cols-3 divide-x divide-black/[0.06] border-t border-black/[0.06] bg-white/70 text-[10.5px] dark:divide-white/[0.06] dark:border-white/[0.06] dark:bg-[#15151a]">
                {(Object.keys(REGIONS) as RegionKey[]).map((key) => {
                  const r = REGIONS[key];
                  const sel = region === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setRegion(key);
                        setHoveredPt(5);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between px-3 py-2 transition-colors",
                        sel
                          ? "bg-black/[0.025] text-foreground dark:bg-white/[0.04]"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            sel ? "bg-emerald-500" : "bg-black/[0.18] dark:bg-white/[0.2]"
                          )}
                        />
                        <span>{r.code}</span>
                      </span>
                      <span className="font-semibold tabular-nums">{r.p99}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3.5">
              <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                Halftone Edge Telemetry
              </h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Scrub across live POP snapshots to verify sub-40ms p99 budgets across every region.
              </p>
            </div>
          </div>

          {/* TILE 2 (5 COLS): LAYERED PRODUCTION GUARDRAIL ENCLAVE INSPECTOR */}
          <div className={cn(tileBase, "@min-[700px]:col-span-5")}>
            {/* Dotted Architectural Backdrop Framing 3 Crisp Interactive Policy Cards */}
            <div
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, currentColor 0.7px, transparent 0.7px)",
                backgroundSize: "10px 10px",
              }}
              className="relative overflow-hidden rounded-[12px] border border-black/[0.065] bg-[#fafafa] p-3 text-foreground/[0.11] dark:border-transparent dark:bg-[#19191f] dark:text-white/[0.09]"
            >
              {/* Top Live Enclave Status Strip */}
              <div className="relative z-10 mb-2.5 flex items-center justify-between text-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-black/[0.07] bg-white px-2 py-0.5 text-[10px] font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#22222b] dark:shadow-none">
                  <ShieldCheck
                    className="size-3"
                    style={{ color: enforcedCount === 3 ? "#10b981" : primaryColor }}
                    strokeWidth={2}
                  />
                  <span>Enclave v2.4</span>
                </span>
                <span className="rounded-[6px] border border-black/[0.07] bg-white px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#22222b] dark:shadow-none">
                  <MorphText text={`${enforcedCount}/3 enforced`} />
                </span>
              </div>

              {/* 3 Richly Detailed Interactive Policy Cards */}
              <div className="relative z-10 space-y-2 text-foreground">
                {policies.map((pol) => (
                  <button
                    key={pol.id}
                    type="button"
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("tick");
                      setPolicies((prev) =>
                        prev.map((item) =>
                          item.id === pol.id ? { ...item, on: !item.on } : item
                        )
                      );
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-black/[0.07] bg-white px-2.5 py-2 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-black/[0.14] dark:border-transparent dark:bg-[#22222b] dark:shadow-none dark:hover:bg-[#272732]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[11.5px] font-medium text-foreground">
                          {pol.title}
                        </span>
                        <span
                          className={cn(
                            "rounded-[4px] px-1 py-[0.5px] text-[9px] font-medium",
                            pol.on
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.07]"
                          )}
                        >
                          {pol.on ? pol.badge : "Off"}
                        </span>
                      </div>
                      <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                        {pol.meta}
                      </span>
                    </div>

                    {/* Crisp Hardware Detent Toggle */}
                    <span
                      style={pol.on ? { backgroundColor: primaryColor } : undefined}
                      className={cn(
                        "relative inline-flex h-[17px] w-[30px] shrink-0 items-center rounded-full p-[2px] transition-colors",
                        !pol.on && "bg-black/[0.16] dark:bg-white/[0.16]"
                      )}
                    >
                      <motion.span
                        animate={{ x: pol.on ? 13 : 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 32 }}
                        className="block size-[13px] rounded-full bg-white shadow-xs"
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5">
              <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                Runtime Policy Gates
              </h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Toggle deterministic pre-flight guardrails protecting DDL locks, CSP headers, and edge reads.
              </p>
            </div>
          </div>

          {/* TILE 3 (5 COLS): INTERACTIVE STACKED ENGINE LAYER INSPECTOR + REAL SPRING CURVE */}
          <div className={cn(tileBase, "@min-[700px]:col-span-5")}>
            <div className="rounded-[12px] border border-black/[0.065] bg-[#fafafa] p-3 dark:border-transparent dark:bg-[#19191f]">
              {/* Crisp Interactive Spring Physics Curve Card */}
              <div className="rounded-[10px] border border-black/[0.07] bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#22222b] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <Volume2 className="size-3 text-muted-foreground" strokeWidth={1.9} />
                    <span>{ARCHITECTURE_LAYERS[activeLayerIdx].title}</span>
                  </span>
                  <span
                    style={{ color: primaryColor }}
                    className="font-semibold tabular-nums"
                  >
                    {ARCHITECTURE_LAYERS[activeLayerIdx].metric}
                  </span>
                </div>

                {/* Damped Spring Response SVG Plot */}
                <svg
                  viewBox="0 0 220 52"
                  className="mt-2 h-[52px] w-full overflow-visible"
                  fill="none"
                >
                  <line
                    x1="0"
                    y1="26"
                    x2="220"
                    y2="26"
                    stroke="currentColor"
                    strokeOpacity={0.1}
                    strokeDasharray="2 3"
                    className="text-foreground"
                  />
                  <motion.path
                    key={`spring-${activeLayerIdx}`}
                    d={
                      activeLayerIdx === 0
                        ? "M 4 44 C 24 44, 34 8, 56 12 C 74 15, 84 34, 106 29 C 126 24, 140 27, 162 26 L 216 26"
                        : activeLayerIdx === 1
                          ? "M 4 42 C 42 42, 68 18, 114 22 C 154 25, 180 26, 216 26"
                          : "M 4 26 L 26 26 L 34 10 L 42 42 L 52 16 L 62 34 L 74 22 L 86 29 L 102 26 L 216 26"
                    }
                    stroke={primaryColor}
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.65, ease: SILK_EASE }}
                  />
                  <circle cx="216" cy="26" r="2.5" fill={primaryColor} />
                </svg>

                <p className="mt-1 truncate text-[10px] text-muted-foreground">
                  {ARCHITECTURE_LAYERS[activeLayerIdx].spec}
                </p>
              </div>

              {/* Interactive 3-Layer Stack Selector Rows */}
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {ARCHITECTURE_LAYERS.map((layer, idx) => {
                  const active = activeLayerIdx === idx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setActiveLayerIdx(idx);
                      }}
                      className={cn(
                        "cursor-pointer rounded-[8px] border px-2 py-1.5 text-left transition-colors",
                        active
                          ? "border-black/[0.14] bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-transparent dark:bg-[#262630] dark:shadow-none"
                          : "border-transparent bg-black/[0.03] text-muted-foreground hover:text-foreground dark:bg-white/[0.03]"
                      )}
                    >
                      <span className="block text-[9px] opacity-65">{layer.tag}</span>
                      <span className="mt-0.5 block truncate text-[10.5px] font-medium">
                        {layer.metric}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3.5">
              <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                Physics, Tokens &amp; Acoustics
              </h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Inspect damped spring curves, 4.2 kB token overhead, and synthesized Web Audio clicks.
              </p>
            </div>
          </div>

          {/* TILE 4 (7 COLS): FULL-DETAIL MINI REGISTRY IDE WITH GUTTER & DIFF HIGHLIGHT */}
          <div className={cn(tileBase, "@min-[700px]:col-span-7")}>
            <div className="overflow-hidden rounded-[12px] border border-black/[0.07] bg-[#fafafa] dark:border-transparent dark:bg-[#19191f]">
              {/* Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-white px-3 py-2 dark:border-white/[0.06] dark:bg-[#1c1c23]">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                    <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                    <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                  </span>
                  <span className="flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
                    <Lock className="size-2.5 opacity-60" />
                    <MorphText text={activeFw.file} />
                  </span>
                </div>

                <div className="inline-flex items-center rounded-[7px] bg-black/[0.045] p-[2px] dark:bg-white/[0.06]">
                  {(Object.keys(FRAMEWORKS) as FrameworkKey[]).map((fw) => {
                    const active = framework === fw;
                    return (
                      <button
                        key={fw}
                        type="button"
                        onClick={() => {
                          if (!interactive) return;
                          if (soundEnabled) playSound("tick");
                          setFramework(fw);
                          setCopied(false);
                        }}
                        className={cn(
                          "relative h-5.5 cursor-pointer rounded-[5px] px-2 text-[10px] font-medium transition-colors",
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${uid}-fw`}
                            transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#262630]"
                          />
                        )}
                        <span className="relative z-10">{FRAMEWORKS[fw].label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Split Explorer + 6-Line Numbered Code Pane */}
              <div className="grid grid-cols-[112px_1fr] divide-x divide-black/[0.06] dark:divide-white/[0.06]">
                <div className="space-y-1 p-2.5 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1.5 font-medium text-foreground/70">
                    <Folder className="size-3 opacity-65" />
                    <span>blocks</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-[5px] bg-black/[0.05] px-1.5 py-0.5 font-medium text-foreground dark:bg-white/[0.08]">
                    <FileCode2 className="size-3 opacity-75" />
                    <span className="truncate">bento.tsx</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 opacity-65">
                    <FileCode2 className="size-3" />
                    <span className="truncate">tokens.ts</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 opacity-65">
                    <FileCode2 className="size-3" />
                    <span className="truncate">sound.ts</span>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div className="space-y-[2px] py-2 text-[10.5px] leading-[1.55] tabular-nums">
                    {activeFw.lines.map((ln) => (
                      <div
                        key={ln.num}
                        className={cn(
                          "flex items-center gap-2.5 px-2.5",
                          ln.added &&
                            "bg-emerald-500/[0.09] text-emerald-800 dark:bg-emerald-500/[0.14] dark:text-emerald-300"
                        )}
                      >
                        <span className="w-4 shrink-0 text-[9.5px] text-muted-foreground/50 select-none">
                          {ln.num}
                        </span>
                        <span
                          className={cn(
                            "truncate",
                            ln.added ? "font-medium" : "text-foreground/78"
                          )}
                        >
                          {ln.added ? `+ ${ln.text}` : ln.text || "\u00A0"}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Integrated CLI Bar */}
                  <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] bg-white px-2.5 py-1.5 dark:border-white/[0.06] dark:bg-[#15151a]">
                    <span className="flex min-w-0 items-center gap-1.5 text-[10.5px] text-foreground/85">
                      <Terminal
                        className="size-3 shrink-0"
                        style={{ color: primaryColor }}
                        strokeWidth={2}
                      />
                      <span className="truncate">
                        <MorphText text={activeFw.cmd} />
                      </span>
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={handleCopy}
                      className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-black/[0.045] px-2 text-[10px] font-medium text-foreground transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
                    >
                      {copied ? (
                        <>
                          <Check className="size-2.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-2.5 opacity-70" strokeWidth={1.9} />
                          <span>Copy</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3.5">
              <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                Zero-Config Registry CLI
              </h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Install clean, self-contained TypeScript blocks directly into Next.js, Astro, or Remix.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
