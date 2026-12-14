"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FingertipBezelParticles } from "@/components/landing/footer/FingertipBezelParticles";
import { useStudio } from "@/components/providers/StudioProvider";
import { BrandLogo, BrandMark } from "@/components/ui/BrandMark";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";

/* ============================================================================
   UI LIBRARY PREVIEW ITEMS (Rendered live inside center wireframe phone)
   ============================================================================ */
interface LibrarySlide {
  id: string;
  tab: string;
  title: string;
  category: string;
  description: string;
  cli: string;
  href: string;
  accent: string;
}

const LIBRARY_SLIDES: LibrarySlide[] = [
  {
    id: "island",
    tab: "Island",
    title: "Dynamic Island",
    category: "iOS Surface",
    description: "Expandable status capsule with compact, active, and progress states.",
    cli: "npx shadcn@latest add @fade/dynamic-island",
    href: "/components",
    accent: "#2563eb",
  },
  {
    id: "chart",
    tab: "Chart",
    title: "Dither Chart",
    category: "Data Display",
    description: "Halftone dot-matrix area plot with hairline crosshair scrubbing.",
    cli: "npx shadcn@latest add @fade/dither-trend-chart",
    href: "/components",
    accent: "#ea580c",
  },
  {
    id: "workflow",
    tab: "Workflow",
    title: "Workflow Canvas",
    category: "Node Flow",
    description: "Interactive branching node traces with real-time execution states.",
    cli: "npx shadcn@latest add @fade/action-workflow-canvas",
    href: "/workflows",
    accent: "#10b981",
  },
  {
    id: "approval",
    tab: "Approval",
    title: "Tool Approval",
    category: "AI Pattern",
    description: "Structured agent confirmation card with clean approve & deny gates.",
    cli: "npx shadcn@latest add @fade/tool-approval-card",
    href: "/blocks",
    accent: "#7c3aed",
  },
];

/* ============================================================================
   CENTER ARCHITECTURAL WIREFRAME PHONE (Tall, Zero Shadow, Animated Library)
   ============================================================================ */
function MinimalWireframePhone({
  onOpenSearch,
  phoneRef,
}: {
  onOpenSearch: () => void;
  phoneRef: RefObject<HTMLDivElement | null>;
}) {
  const tabLayoutId = useId();
  const ditherPatternId = useId();
  const ditherMaskId = useId();
  const ditherGradId = useId();

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % LIBRARY_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = LIBRARY_SLIDES[activeIdx];

  const handleCopyCli = () => {
    void navigator.clipboard?.writeText(slide.cli);
    playSound("copy");
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1400);
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative z-20 flex flex-col items-center"
    >
      <motion.div
        ref={phoneRef}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-[300px] rounded-[48px] border border-black/[0.12] bg-background p-[7px] sm:w-[318px] dark:border-white/[0.14]"
      >
        {/* Left Hardware Buttons */}
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[106px] h-6 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[148px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[204px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        {/* Right Power Button */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-[164px] h-14 w-[2.5px] rounded-r-full border-y border-r border-black/[0.13] bg-background dark:border-white/[0.15]"
        />

        {/* Inner Bezel — Clean Flat Frame */}
        <div className="relative flex min-h-[568px] flex-col rounded-[41px] border border-black/[0.08] bg-background px-5 pb-6 pt-4 sm:min-h-[584px] dark:border-white/[0.09]">
          {/* Animated Dynamic Island Notch */}
          <motion.div
            key={slide.id}
            initial={{ width: 68 }}
            animate={{ width: [68, 88, 76] }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="mx-auto flex h-[18px] items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08]"
          >
            <span
              className="size-1.5 rounded-full transition-colors duration-300"
              style={{ backgroundColor: slide.accent }}
            />
          </motion.div>

          {/* In-Screen Minimal Top Bar */}
          <div className="mt-4 flex items-center justify-between rounded-[9px] bg-black/[0.038] px-3 py-2 dark:bg-white/[0.05]">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium tracking-[-0.028em] text-foreground">
              <BrandMark size="sm" className="size-[14px]" />
              <span>
                Fade <span className="font-normal opacity-55">UI</span>
              </span>
            </span>

            <div className="flex items-center gap-2">
              <Link
                href={slide.href}
                onClick={() => playSound("tap")}
                className="rounded-[6px] bg-black/[0.055] px-2.5 py-[3px] text-[10.5px] font-medium text-foreground no-underline transition-colors hover:bg-black/[0.095] dark:bg-white/[0.09] dark:hover:bg-white/[0.14]"
              >
                Explore
              </Link>
              <button
                type="button"
                aria-label="Open quick search"
                onClick={() => {
                  playSound("morph");
                  onOpenSearch();
                }}
                className="grid size-6 cursor-pointer place-items-center text-foreground/75 transition-colors hover:text-foreground"
              >
                <Menu className="size-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Editorial Headline + Live Animated Component Showcase */}
          <div className="flex flex-1 flex-col justify-between pt-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-muted-foreground">
                <span
                  className="size-1.5 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: slide.accent }}
                />
                <span>Registry · 24+ Blocks</span>
              </div>

              <h2 className="mt-2 text-balance text-[22px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground">
                Interfaces built{" "}
                <span className="text-muted-foreground">to be felt.</span>
              </h2>

              <div className="my-4 h-px w-full bg-black/[0.055] dark:bg-white/[0.07]" />

              {/* Segmented Switcher */}
              <LayoutGroup id={tabLayoutId}>
                <div className="inline-flex w-full items-center gap-0.5 rounded-[10px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {LIBRARY_SLIDES.map((item, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveIdx(idx);
                          playSound("tick");
                        }}
                        className={`relative flex-1 cursor-pointer rounded-[8px] py-1.5 text-[10.5px] font-medium transition-colors ${active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                          }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${tabLayoutId}-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[8px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.05)] dark:bg-[#26262c]"
                          />
                        )}
                        <span className="relative z-10">{item.tab}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              {/* Animated Component Preview Box */}
              <div className="mt-3.5 rounded-[15px] bg-black/[0.028] p-[3.5px] ring-1 ring-black/[0.045] dark:bg-white/[0.03] dark:ring-white/[0.06]">
                <div className="rounded-[12px] bg-surface p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#19191d]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={slide.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-medium text-foreground">{slide.title}</span>
                        <span className="text-[10px] text-muted-foreground">{slide.category}</span>
                      </div>

                      <div className="mt-3 flex h-[86px] items-center justify-center rounded-[10px] bg-black/[0.02] px-3 ring-1 ring-black/[0.04] dark:bg-white/[0.025] dark:ring-white/[0.05]">
                        {slide.id === "island" && (
                          <div className="flex w-full items-center justify-between rounded-full bg-[#0e0e11] px-3 py-2 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                            <div className="flex items-center gap-2">
                              <span
                                className="grid size-6 place-items-center rounded-full text-white"
                                style={{ backgroundColor: slide.accent }}
                              >
                                <Activity className="size-3" />
                              </span>
                              <div className="leading-tight">
                                <div className="text-[10.5px] font-medium">Indexing blocks</div>
                                <div className="text-[9px] text-white/50 tabular-nums">
                                  14 files synced
                                </div>
                              </div>
                            </div>
                            <span className="rounded-full bg-[#10b981]/20 px-1.5 py-[1.5px] text-[9.5px] font-semibold text-[#34d399] tabular-nums">
                              94%
                            </span>
                          </div>
                        )}

                        {slide.id === "chart" && (
                          <div className="w-full py-1">
                            <div className="flex items-baseline justify-between">
                              <span className="text-[13px] font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                                91.4%
                              </span>
                              <span className="rounded-full bg-[#e9f9f0] px-1.5 py-[1px] text-[9px] font-semibold text-[#0f7a49] tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
                                +34%
                              </span>
                            </div>
                            <svg
                              viewBox="0 0 180 46"
                              className="mt-1.5 h-11 w-full overflow-visible"
                              fill="none"
                              aria-hidden="true"
                            >
                              <defs>
                                <pattern
                                  id={ditherPatternId}
                                  width="4"
                                  height="4"
                                  patternUnits="userSpaceOnUse"
                                >
                                  <circle cx="1.5" cy="1.5" r="0.85" fill="#ea580c" fillOpacity="0.36" />
                                </pattern>
                                <linearGradient id={ditherGradId} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="white" stopOpacity="1" />
                                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                                </linearGradient>
                                <mask id={ditherMaskId}>
                                  <rect width="180" height="46" fill={`url(#${ditherGradId})`} />
                                </mask>
                              </defs>
                              <path
                                d="M 4 40 C 36 35, 62 20, 96 24 C 128 28, 150 10, 174 6 L 174 44 L 4 44 Z"
                                fill={`url(#${ditherPatternId})`}
                                mask={`url(#${ditherMaskId})`}
                              />
                              <line
                                x1="174"
                                y1="6"
                                x2="174"
                                y2="44"
                                stroke="#ea580c"
                                strokeOpacity="0.35"
                                strokeWidth="1"
                                strokeDasharray="2 2"
                              />
                              <path
                                d="M 4 40 C 36 35, 62 20, 96 24 C 128 28, 150 10, 174 6"
                                stroke="#ea580c"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                              />
                              <circle cx="174" cy="6" r="5" fill="#ea580c" fillOpacity="0.18" />
                              <circle cx="174" cy="6" r="2.6" fill="#ea580c" />
                            </svg>
                          </div>
                        )}

                        {slide.id === "workflow" && (
                          <div className="flex w-full items-center justify-between gap-2 text-[10px]">
                            <span className="rounded-[7px] bg-surface px-2.5 py-1.5 font-medium text-foreground ring-1 ring-black/[0.06] dark:bg-[#232329] dark:ring-white/[0.09]">
                              Trigger
                            </span>
                            <div className="relative flex flex-1 items-center">
                              <span className="h-[1.5px] w-full bg-[#10b981]/30" />
                              <motion.span
                                animate={{ left: ["0%", "86%"] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute size-1.5 rounded-full bg-[#10b981]"
                              />
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-[7px] bg-[#e9f9f0] px-2.5 py-1.5 font-medium text-[#0f7a49] ring-1 ring-[#10b981]/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                              <Check className="size-2.5" strokeWidth={2.5} />
                              <span>Synced</span>
                            </span>
                          </div>
                        )}

                        {slide.id === "approval" && (
                          <div className="w-full space-y-2">
                            <div className="flex items-center justify-between text-[10.5px]">
                              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                <ShieldCheck className="size-3.5 text-[#10b981]" />
                                <span>Deploy edge route</span>
                              </span>
                              <span className="text-[9.5px] text-muted-foreground">Review</span>
                            </div>
                            <div className="flex gap-1.5">
                              <span className="flex-1 rounded-[6px] bg-black/[0.045] py-1 text-center text-[10px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                                Deny
                              </span>
                              <span
                                className="flex-1 rounded-[6px] py-1 text-center text-[10px] font-medium text-white"
                                style={{ backgroundColor: slide.accent }}
                              >
                                Approve
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <p className="mt-2.5 text-[11px] leading-[1.52] text-muted-foreground">
                        {slide.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Copyable CLI Strip */}
              <button
                type="button"
                onClick={handleCopyCli}
                className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-black/[0.07] bg-black/[0.02] px-3 py-2 text-left transition-colors hover:border-black/[0.14] dark:border-white/[0.09] dark:bg-white/[0.025] dark:hover:border-white/[0.16]"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[10.5px] text-muted-foreground">
                  <Terminal className="size-3 shrink-0" style={{ color: slide.accent }} />
                  <span className="truncate text-foreground/85">{slide.cli}</span>
                </span>
                {copiedCli ? (
                  <Check className="size-3 shrink-0 text-[#10b981]" strokeWidth={2.4} />
                ) : (
                  <Copy className="size-3 shrink-0 text-muted-foreground" />
                )}
              </button>
            </div>

            {/* Quiet Minimal Bottom Links */}
            <div className="mt-5 flex items-center justify-between border-t border-black/[0.055] pt-3.5 text-[11.5px] dark:border-white/[0.07]">
              <Link
                href="/library"
                onClick={() => playSound("tap")}
                className="inline-flex items-center gap-1 font-medium text-foreground no-underline transition-colors hover:text-[#2563eb]"
              >
                <span>Open Library</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.7} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  playSound("morph");
                  onOpenSearch();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Search className="size-3" strokeWidth={1.7} />
                <span>⌘K</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const LIBRARY_LINKS = [
  { label: "All Library", href: "/library" },
  { label: "Components", href: "/components" },
  { label: "Workflows", href: "/workflows" },
  { label: "Blocks", href: "/blocks" },
  { label: "Illustrations", href: "/illustrations" },
  { label: "Templates", href: "/templates" },
];

const COMPONENT_LINKS = [
  { label: "Dynamic Island", href: "/components/dynamic-island" },
  { label: "Workflow Canvas", href: "/components/action-workflow-canvas" },
  { label: "Dither Trend Chart", href: "/components/dither-trend-chart" },
  { label: "Tool Approval Card", href: "/components/tool-approval-card" },
  { label: "Scan Tick Meter", href: "/components/scan-tick-meter" },
];

const DEVELOPER_LINKS = [
  { label: "Introduction", href: "/docs/introduction" },
  { label: "Installation", href: "/docs/installation" },
  { label: "MCP Agent Server", href: "/#developer-experience" },
  { label: "Licensing & FAQ", href: "/#pricing" },
];

export function FooterSection() {
  const { theme, mounted, toggleTheme, soundEnabled, toggleSound, setSpotlightOpen } =
    useStudio();

  const preFooterStageRef = useRef<HTMLDivElement | null>(null);
  const phoneBezelRef = useRef<HTMLDivElement | null>(null);
  const leftHandBoxRef = useRef<HTMLDivElement | null>(null);
  const rightHandBoxRef = useRef<HTMLDivElement | null>(null);

  return (
    <footer className="w-full border-t border-black/[0.045] bg-background dark:border-white/[0.06]">
      {/* ====================================================================
          PRE-FOOTER STAGE:
          True Alpha-Transparent Cobalt Particle Hands Framing Center iPhone +
          Live 120fps Crystal Fingertip-to-Bezel Magnetic Particle Stream
         ==================================================================== */}
      <div
        ref={preFooterStageRef}
        className="relative flex min-h-[660px] w-full items-center justify-center overflow-hidden border-b border-black/[0.045] py-20 sm:min-h-[740px] sm:py-24 dark:border-white/[0.06]"
      >
        {/* Whisper-Subtle Dark-Mode Ambient Depth Behind Centerpiece */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[300px] w-[620px] -translate-x-1/2 -translate-y-1/2 opacity-0 dark:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 64% 52% at 50% 50%, rgba(110, 152, 248, 0.045) 0%, rgba(96, 134, 236, 0.015) 48%, transparent 72%)",
          }}
        />

        {/* LEFT PARTICLE HAND (True Transparent PNG — Exact Symmetrical Distance From Left Bezel) */}
        <div
          ref={leftHandBoxRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 right-[calc(50%+186px)] z-10 hidden items-center justify-end overflow-hidden md:flex"
        >
          <img
            src="/images/hand-left-particles.png"
            alt=""
            loading="lazy"
            className="block max-h-[340px] w-full max-w-[640px] select-none object-contain object-right dark:hidden"
          />
          <img
            src="/images/hand-left-particles-dark.png"
            alt=""
            loading="lazy"
            className="hidden max-h-[340px] w-full max-w-[640px] select-none object-contain object-right drop-shadow-[0_0_12px_rgba(124,164,252,0.18)] dark:block"
          />
        </div>

        {/* RIGHT PARTICLE HAND (True Transparent PNG — Exact Symmetrical Distance From Right Bezel) */}
        <div
          ref={rightHandBoxRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[calc(50%+186px)] right-0 z-10 hidden items-center justify-start overflow-hidden md:flex"
        >
          <img
            src="/images/hand-right-particles.png"
            alt=""
            loading="lazy"
            className="block max-h-[340px] w-full max-w-[640px] select-none object-contain object-left dark:hidden"
          />
          <img
            src="/images/hand-right-particles-dark.png"
            alt=""
            loading="lazy"
            className="hidden max-h-[340px] w-full max-w-[640px] select-none object-contain object-left drop-shadow-[0_0_12px_rgba(124,164,252,0.18)] dark:block"
          />
        </div>

        {/* Center Clean Wireframe Phone — Glows Only Where Shards Strike Its Bezels */}
        <MinimalWireframePhone
          phoneRef={phoneBezelRef}
          onOpenSearch={() => setSpotlightOpen(true)}
        />

        {/* Live 120fps Crystal Particles Streaming From Both Fingertips & Sticking To iPhone Bezels */}
        <FingertipBezelParticles
          stageRef={preFooterStageRef}
          phoneRef={phoneBezelRef}
          leftHandRef={leftHandBoxRef}
          rightHandRef={rightHandBoxRef}
        />

        {/* Architectural Isometric Pedestal Base Under Phone (Luminous Bezel Rim) */}
        <svg
          viewBox="0 0 1280 180"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[155px] w-full text-[#2563eb] drop-shadow-[0_0_6px_rgba(37,99,235,0.18)] sm:h-[175px] dark:text-[#8cb2ff] dark:drop-shadow-[0_0_10px_rgba(124,168,255,0.42)]"
        >
          <path
            d="M 40 122 L 435 70 L 495 104 L 100 158 Z"
            fill="currentColor"
            fillOpacity="0.025"
          />
          <path
            d="M 40 122 L 435 70 L 495 104 L 495 180 M 40 122 L 40 180 M 495 104 L 40 166"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.05"
          />
          <path
            d="M 556 0 L 556 180 M 724 0 L 724 180"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.05"
          />
          <path
            d="M 592 180 L 632 104 L 696 180"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.05"
          />
          <path
            d="M 785 102 L 1220 44 L 1278 76 L 845 136 Z"
            fill="currentColor"
            fillOpacity="0.025"
          />
          <path
            d="M 785 102 L 1220 44 L 1220 180 M 785 102 L 785 180 M 785 102 L 845 136 L 845 180 M 845 136 L 1280 78"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.05"
          />
        </svg>
      </div>

      {/* ====================================================================
          EDITORIAL BOTTOM FOOTER WITH COBALT ENGRAVED ARTWORK
         ==================================================================== */}
      <div className="relative isolate overflow-hidden bg-background">
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-10 pt-16 sm:px-6 sm:pb-14 sm:pt-20 lg:px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            {/* Left Brand Identity + Minimal Controls + Copyright */}
            <div className="flex flex-col justify-between md:col-span-5">
              <div>
                <Link
                  href="/"
                  onClick={() => playSound("tick")}
                  className="inline-flex items-center text-foreground no-underline"
                >
                  <BrandLogo size="lg" />
                </Link>

                <p className="mt-3.5 max-w-[300px] text-[13px] leading-[1.65] text-muted-foreground">
                  An independent React UI library focused on crisp surfaces, silky fading motion,
                  copy-paste TypeScript, and zero runtime lock-in.
                </p>

                <div className="mt-6 inline-flex w-fit items-center gap-1 rounded-[10px] border border-black/[0.06] bg-tile/70 p-1 dark:border-white/[0.07] dark:bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground shadow-xs dark:bg-surface-elevated"
                  >
                    {mounted && theme === "dark" ? (
                      <>
                        <Moon className="size-3 text-muted-foreground" />
                        <span>Dark</span>
                      </>
                    ) : (
                      <>
                        <Sun className="size-3 text-muted-foreground" />
                        <span>Light</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleSound}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {mounted && !soundEnabled ? (
                      <>
                        <VolumeX className="size-3 opacity-60" />
                        <span>SFX Off</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="size-3 text-[#2563eb]" />
                        <span>SFX On</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-10 text-[11.5px] font-normal text-muted-foreground">
                Fade UI © 2026 — Crafted by Vikas Yadav.
              </div>
            </div>

            {/* Right 3 Clean Editorial Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:justify-items-end">
              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Library
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {LIBRARY_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Components
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {COMPONENT_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Developers
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {DEVELOPER_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Full-bleed Cobalt Engraved Footer Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-12 w-full select-none sm:-mt-24 md:-mt-32 lg:-mt-40"
        >
          <img
            src="/images/footer-artwork.png"
            alt=""
            loading="lazy"
            className="block h-[220px] w-full object-cover object-bottom mix-blend-multiply sm:h-[300px] md:h-[360px] lg:h-[430px] dark:opacity-80 dark:invert dark:hue-rotate-180 dark:mix-blend-screen"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 18%, black 38%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 18%, black 38%, black 100%)",
            }}
          />

          {/* Monumental Blended Fading Wordmark Flush Along Exact Bottom Edge */}
          <div className="pointer-events-none absolute inset-x-0 -bottom-1 z-20 flex justify-center overflow-hidden select-none sm:-bottom-1.5">
            <span
              className="text-[40px] font-medium leading-[0.8] tracking-[-0.04em] text-[#173a96]/82 drop-shadow-[0_1px_14px_rgba(248,248,248,0.9)] sm:text-[54px] md:text-[68px] lg:text-[84px] dark:text-[#e6efff]/86 dark:drop-shadow-[0_2px_22px_rgba(6,8,14,0.92)]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 46%, rgba(0,0,0,0.44) 82%, rgba(0,0,0,0.14) 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 46%, rgba(0,0,0,0.44) 82%, rgba(0,0,0,0.14) 100%)",
              }}
            >
              Fade<span className="ml-[0.05em] font-normal opacity-80">UI</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}