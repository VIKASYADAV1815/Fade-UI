"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight, Check, Code2, Copy, Gift, Layers, Terminal } from "lucide-react";
import { HeroHeadline } from "@/components/landing/hero/HeroHeadline";
import { HeroSteppedTrail } from "@/components/landing/hero/HeroSteppedTrail";
import { useStudio } from "@/components/providers/StudioProvider";
import { TactileButton } from "@/components/ui/TactileButton";
import { AntigravityIcon, ClaudeIcon, CursorIcon, GeminiIcon } from "@/components/ui/AgentLogos";
import { playSound } from "@/lib/sound";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/tokens";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

type PkgManager = "npx" | "pnpm" | "bun";

interface CliParts {
  runner: string;
  args: string;
  pkg: string;
}

const CLI_BY_PM: Record<PkgManager, CliParts> = {
  npx: {
    runner: "npx",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
  pnpm: {
    runner: "pnpm dlx",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
  bun: {
    runner: "bunx --bun",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
};

/* ============================================================================
   STACKED AGENT ICON GROUP (Cursor · Claude · Antigravity · Gemini)
   ============================================================================ */
type AgentKey = "cursor" | "claude" | "antigravity" | "gemini";

const AGENT_META: Record<AgentKey, { label: string; icon: (cls: string) => ReactNode }> = {
  cursor: { label: "Cursor", icon: (cls) => <CursorIcon className={cls} /> },
  claude: { label: "Claude", icon: (cls) => <ClaudeIcon className={cls} /> },
  antigravity: { label: "Antigravity", icon: (cls) => <AntigravityIcon className={cls} /> },
  gemini: { label: "Gemini", icon: (cls) => <GeminiIcon className={cls} /> },
};

function AgentIconStack({
  items,
  size = "md",
}: {
  items: AgentKey[];
  size?: "sm" | "md";
}) {
  const cardSize = size === "sm" ? "size-[26px] rounded-[7.5px]" : "size-[28px] rounded-[8px]";
  const iconSize = size === "sm" ? "size-[15px]" : "size-[16px]";

  return (
    <span className="group/stack inline-flex shrink-0 items-center -space-x-1.5 transition-[gap,margin] duration-200 hover:space-x-1">
      {items.map((key, idx) => {
        const agent = AGENT_META[key];
        return (
          <span
            key={key}
            title={agent.label}
            style={{ zIndex: items.length - idx }}
            className={`group/chip relative grid place-items-center bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06),0_3px_8px_-3px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] ring-1 ring-black/[0.08] transition-all duration-200 ease-out hover:z-20 hover:-translate-y-0.5 hover:ring-black/[0.14] dark:bg-[#1e1e23] dark:shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-white/[0.1] dark:hover:ring-white/[0.18] ${cardSize}`}
          >
            {agent.icon(iconSize)}
            <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-foreground px-1.5 py-0.5 text-[9.5px] font-medium text-background opacity-0 shadow-sm transition-all duration-150 group-hover/chip:-top-7.5 group-hover/chip:opacity-100">
              {agent.label}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function ThinGridRule() {
  return (
    <div
      aria-hidden="true"
      className="h-px w-full bg-black/[0.045] dark:bg-white/[0.06]"
    />
  );
}

/* ============================================================================
   100VH HERO — Elevated Left Plane + Draggable Dotted Right Showcase
   ============================================================================ */
export function Hero() {
  const { setSpotlightOpen } = useStudio();
  const [pm, setPm] = useState<PkgManager>("npx");
  const [copied, setCopied] = useState(false);

  const cli = CLI_BY_PM[pm];
  const fullCmd = `${cli.runner} ${cli.args} ${cli.pkg}`;

  const freeCount = REGISTRY_MANIFEST.filter((item) => item.tier === "free").length;
  const metrics = [
    { value: `${REGISTRY_MANIFEST.length}`, label: "Components & blocks", icon: Layers, accent: "#2563eb" },
    { value: `${freeCount}`, label: "Free to install", icon: Gift, accent: "#10b981" },
    { value: "100%", label: "Typed, editable code", icon: Code2, accent: "#7c3aed" },
    { value: "CLI + MCP", label: "Direct install", icon: Terminal, accent: "#d97706" },
  ] as const;

  const copyCli = () => {
    void navigator.clipboard?.writeText(fullCmd);
    playSound("copy");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-56px)] w-full flex-col justify-between overflow-x-clip border-b border-black/[0.05] bg-background lg:bg-[#f7f7f9]/70 dark:border-white/[0.06] dark:lg:bg-[#070709]"
    >
      <div className="grid w-full flex-1 grid-cols-1 lg:grid-cols-[555px_minmax(0,1fr)] xl:grid-cols-[595px_minmax(0,1fr)] 2xl:grid-cols-[640px_minmax(0,1fr)]">
        {/* LEFT COLUMN — Subtle Right-Side Curve on Desktop Division */}
        <div className="relative z-20 flex flex-col overflow-hidden bg-background lg:rounded-r-[14px] lg:border-r lg:border-black/[0.07] lg:shadow-[6px_0_18px_-10px_rgba(15,23,42,0.14)] dark:lg:border-white/[0.08] dark:lg:shadow-[8px_0_20px_-10px_rgba(0,0,0,0.7)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-6 z-10 hidden w-px bg-black/[0.045] sm:block dark:bg-white/[0.06]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-[24px_1fr]">
            <div className="hidden h-3 sm:block" />
            <div className="h-2 sm:h-3" />
          </div>
          <ThinGridRule />

          {/* Row 1: Announcement Cell */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch sm:grid-cols-[24px_minmax(0,1fr)_auto]"
          >
            <div className="hidden sm:block" />
            <div className="flex min-w-0 items-center border-r border-black/[0.045] px-4 py-2 sm:px-6 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  playSound("morph");
                  setSpotlightOpen(true);
                }}
                className="group inline-flex min-w-0 cursor-pointer items-center gap-2 text-left text-[11.5px] text-muted-foreground transition-colors hover:text-foreground sm:gap-2.5"
              >
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2563eb]/10 px-2 py-[2px] text-[9.5px] font-semibold text-[#2563eb] ring-1 ring-[#2563eb]/20">
                  <span className="size-1.5 rounded-full bg-[#2563eb]" />
                  New
                </span>
                <span className="truncate">
                  <span className="hidden sm:inline">Shadcn Registry &amp; MCP ready</span>
                  <span className="sm:hidden">Shadcn &amp; MCP</span>
                </span>
                <span className="inline-flex">
                  <AgentIconStack items={["cursor", "claude", "antigravity"]} size="sm" />
                </span>
                <ArrowUpRight className="size-3 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setSpotlightOpen(true);
              }}
              className="group flex shrink-0 cursor-pointer items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium text-faint-foreground transition-colors hover:text-foreground sm:px-5"
            >
              <span className="rounded-[5px] bg-tile px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground ring-1 ring-black/[0.05] transition-colors group-hover:text-foreground dark:ring-white/[0.08]">
                ⌘K
              </span>
              <span className="hidden sm:inline">Search</span>
            </button>
          </motion.div>
          <ThinGridRule />

          {/* Row 2: Headline & Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="relative overflow-hidden px-4 pt-7 pb-5 sm:px-6 sm:pt-9 sm:pb-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 right-0 h-[180px] w-[220px] sm:h-[210px] sm:w-[300px]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1.5px 1.5px, rgba(37, 99, 235, 0.24) 1.15px, transparent 0)",
                  backgroundSize: "7px 7px",
                  maskImage:
                    "radial-gradient(ellipse 85% 85% at 100% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 85% 85% at 100% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
                }}
              />

              <HeroHeadline />
            </div>
          </motion.div>
          <ThinGridRule />

          {/* Row 3: CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_auto_auto_minmax(0,1fr)]"
          >
            <div className="hidden sm:block" />
            <div className="grid grid-cols-2 gap-2.5 px-4 py-4 sm:hidden">
              <TactileButton withArrow href="/library" className="w-full justify-center">
                Explore Library
              </TactileButton>
              <TactileButton
                variant="secondary"
                withArrow
                href="/components"
                className="w-full justify-center"
              >
                Components
              </TactileButton>
            </div>

            <div className="hidden items-center justify-center border-r border-black/[0.045] px-5 py-3.5 sm:flex dark:border-white/[0.06]">
              <TactileButton withArrow href="/library">
                Explore Library
              </TactileButton>
            </div>

            <div className="hidden items-center justify-center border-r border-black/[0.045] px-5 py-3.5 sm:flex dark:border-white/[0.06]">
              <TactileButton variant="secondary" withArrow href="/components">
                Browse Components
              </TactileButton>
            </div>

            <div className="flex flex-col justify-center gap-1 border-t border-black/[0.045] px-4 py-2.5 sm:border-t-0 sm:px-5 sm:py-3 dark:border-white/[0.06]">
              <span className="text-[13px] font-medium leading-tight tracking-[-0.018em] text-foreground">
                Own the source
              </span>
              <span className="flex flex-wrap gap-1">
                {["React 19", "Tailwind v4", "TypeScript", "shadcn"].map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[5px] bg-tile px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </span>
            </div>
          </motion.div>
          <ThinGridRule />

          {/* Row 4: Soft Dock CLI Composer */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_1fr_auto_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="hidden sm:block" />
            <div className="px-4 py-3 sm:border-x sm:border-black/[0.045] sm:px-6 sm:py-3.5 dark:sm:border-white/[0.06]">
              <div className="relative mx-auto w-full max-w-[418px] sm:mx-0 sm:w-[418px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 -bottom-1.5 h-5 rounded-[16px] bg-black/[0.04] blur-[6px] dark:bg-black/60"
                />

                <div className="relative rounded-[18px] bg-[#f4f4f6] p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_24px_-12px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.75)] dark:ring-white/[0.07]">
                  <div
                    onClick={copyCli}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        copyCli();
                      }
                    }}
                    className="group flex cursor-pointer items-center justify-between gap-2 rounded-[14px] bg-surface px-3 py-2 shadow-[0_2px_6px_rgba(0,0,0,0.03),0_6px_16px_-8px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05] transition-all duration-150 hover:ring-black/[0.09] active:scale-[0.996] dark:bg-[#1c1c1f] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:ring-white/[0.08]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-normal sm:gap-2 sm:text-[12px]">
                      <span className="select-none font-medium text-[#2563eb]">$</span>
                      <span className="truncate tracking-[-0.008em]">
                        <span className="text-muted-foreground">{cli.runner} </span>
                        <span className="text-foreground">{cli.args} </span>
                        <span className="text-[#2563eb] dark:text-[#60a5fa]">
                          {cli.pkg}
                        </span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCli();
                      }}
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f4f4f6] px-2.5 text-[11px] font-medium text-foreground ring-1 ring-black/[0.06] transition-all hover:bg-[#ebebf0] active:scale-95 dark:bg-white/[0.08] dark:ring-white/[0.08] dark:hover:bg-white/[0.12]"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center gap-1 text-[#10b981]"
                          >
                            <Check className="size-3.5" strokeWidth={2.2} />
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center gap-1.5 text-muted-foreground group-hover:text-foreground"
                          >
                            <Copy className="size-3" strokeWidth={1.8} />
                            <span>Copy</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
                    <LayoutGroup id="hero-pm-switch">
                      <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.035] p-0.5 dark:bg-white/[0.04]">
                        {(["npx", "pnpm", "bun"] as const).map((key) => {
                          const active = pm === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                setPm(key);
                                playSound("tick");
                              }}
                              className={`relative cursor-pointer rounded-[6px] px-2 py-[2px] text-[10.5px] font-medium transition-colors ${
                                active
                                  ? "text-foreground"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="hero-pm-pill"
                                  transition={SPRING_SNAPPY}
                                  className="pointer-events-none absolute inset-0 rounded-[6px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05] dark:bg-[#2a2a2e] dark:ring-white/[0.08]"
                                />
                              )}
                              <span className="relative z-10">{key}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>

                    <div className="inline-flex items-center gap-1.5 pr-0.5 text-[10.5px] text-faint-foreground sm:gap-2">
                      <span className="hidden sm:inline">Works with</span>
                      <AgentIconStack
                        items={["cursor", "claude", "antigravity", "gemini"]}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="hidden sm:block" />
          </motion.div>
          <ThinGridRule />

          {/* Row 5: Organized 4-Column Architectural Metrics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_repeat(4,minmax(0,1fr))]"
          >
            <div className="hidden sm:block" />
            <div className="grid grid-cols-2 sm:hidden">
              {metrics.map((metric, i) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className={`group/m flex flex-col items-start justify-center px-4 py-3.5 transition-colors hover:bg-black/[0.014] dark:hover:bg-white/[0.018] ${
                      i % 2 === 0 ? "border-r border-black/[0.045] dark:border-white/[0.06]" : ""
                    } ${i < 2 ? "border-b border-black/[0.045] dark:border-white/[0.06]" : ""}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ color: metric.accent, backgroundColor: `${metric.accent}14` }}
                        className="grid size-4.5 shrink-0 place-items-center rounded-[5px]"
                      >
                        <Icon className="size-2.5" strokeWidth={2.1} />
                      </span>
                      <span className="text-[14.5px] font-medium leading-none tracking-[-0.025em] text-foreground tabular-nums">
                        {metric.value}
                      </span>
                    </div>
                    <span className="mt-1.5 text-[10.5px] leading-tight text-muted-foreground">
                      {metric.label}
                    </span>
                  </div>
                );
              })}
            </div>
            {metrics.map((metric, i) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className={`group/m hidden flex-col items-start justify-center px-4 py-2.5 transition-colors hover:bg-black/[0.014] sm:flex dark:hover:bg-white/[0.018] ${
                    i < 3 ? "border-r border-black/[0.045] dark:border-white/[0.06]" : ""
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ color: metric.accent, backgroundColor: `${metric.accent}14` }}
                      className="grid size-4.5 shrink-0 place-items-center rounded-[5px] transition-transform duration-200 group-hover/m:scale-105"
                    >
                      <Icon className="size-2.5" strokeWidth={2.1} />
                    </span>
                    <span className="text-[15px] font-medium leading-none tracking-[-0.026em] text-foreground tabular-nums">
                      {metric.value}
                    </span>
                  </div>
                  <span className="mt-1.5 text-[10.5px] leading-tight text-muted-foreground">
                    {metric.label}
                  </span>
                </div>
              );
            })}
          </motion.div>
          <ThinGridRule />

          {/* Row 6: Separated, Organized Supported By Columns */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="grid flex-1 grid-cols-1 sm:grid-cols-[24px_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="flex flex-col">
              <div className="border-b border-black/[0.045] px-4 py-2 text-center text-[12px] font-medium tracking-[-0.015em] text-muted-foreground sm:px-5 sm:text-[12.5px] dark:border-white/[0.06]">
                Supported by
              </div>

              <a
                href="https://x.com/VikasYadav1518"
                target="_blank"
                rel="noreferrer"
                onClick={() => playSound("tap")}
                className="group/sup flex flex-1 flex-col items-center justify-center gap-0.5 px-4 py-3 text-center no-underline transition-colors hover:bg-black/[0.014] dark:hover:bg-white/[0.018]"
              >
                <span className="text-shimmer text-[14px] font-medium tracking-[-0.018em]">
                  Be the first one
                </span>
                <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground group-hover/sup:text-foreground">
                  Support Fade UI and get your logo here
                  <ArrowUpRight className="size-3" />
                </span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* RIGHT COLUMN — Compact Upward Auto-Scrolling Real-Component Bento Wall */}
        <HeroSteppedTrail />
      </div>
    </section>
  );
}
