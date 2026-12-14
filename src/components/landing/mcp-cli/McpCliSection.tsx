"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileCode2,
  FolderOpen,
  Layers,
  PanelLeftClose,
  Play,
  Search,
  Terminal,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandMark";
import { playSound } from "@/lib/sound";

type StageMode = "cli" | "mcp";
type PackageManager = "npx" | "pnpm" | "bun";
type AgentClient = "cursor" | "claude" | "antigravity";

interface RegistrySample {
  id: string;
  label: string;
  pkg: string;
  deps: string;
  size: string;
  files: { path: string; lines: string }[];
}

const SAMPLES: RegistrySample[] = [
  {
    id: "island",
    label: "Dynamic Island",
    pkg: "@fade/dynamic-island",
    deps: "motion · lucide-react",
    size: "4.2 kB",
    files: [
      { path: "src/components/ui/dynamic-island.tsx", lines: "168 loc" },
      { path: "src/lib/tokens.ts", lines: "34 loc" },
      { path: "src/lib/sound.ts", lines: "52 loc" },
    ],
  },
  {
    id: "chart",
    label: "Dither Trend Chart",
    pkg: "@fade/dither-trend-chart",
    deps: "motion",
    size: "3.6 kB",
    files: [
      { path: "src/components/ui/dither-trend-chart.tsx", lines: "142 loc" },
      { path: "src/lib/sound.ts", lines: "52 loc" },
      { path: "src/app/globals.css", lines: "28 loc" },
    ],
  },
  {
    id: "approval",
    label: "Tool Approval Card",
    pkg: "@fade/tool-approval-card",
    deps: "motion · lucide-react",
    size: "3.1 kB",
    files: [
      { path: "src/components/ui/tool-approval-card.tsx", lines: "124 loc" },
      { path: "src/lib/tokens.ts", lines: "34 loc" },
      { path: "src/lib/sound.ts", lines: "52 loc" },
    ],
  },
  {
    id: "workflow",
    label: "Workflow Canvas",
    pkg: "@fade/action-workflow-canvas",
    deps: "motion · lucide-react",
    size: "5.4 kB",
    files: [
      { path: "src/components/ui/action-workflow-canvas.tsx", lines: "214 loc" },
      { path: "src/components/ui/tapered-comet-beam.tsx", lines: "86 loc" },
      { path: "src/lib/tokens.ts", lines: "34 loc" },
    ],
  },
];

const AGENT_CLIENTS: {
  id: AgentClient;
  label: string;
  configPath: string;
  prompt: string;
}[] = [
  {
    id: "cursor",
    label: "Cursor",
    configPath: ".cursor/mcp.json",
    prompt: "Add @fade/dynamic-island to our top status bar with sound effects.",
  },
  {
    id: "claude",
    label: "Claude Code",
    configPath: ".mcp.json",
    prompt: "Scaffold @fade/tool-approval-card wired to our deploy confirmation.",
  },
  {
    id: "antigravity",
    label: "Antigravity",
    configPath: "antigravity.mcp.json",
    prompt: "Install @fade/dither-trend-chart and bind to light and dark tokens.",
  },
];

const EDITORIAL_SPECS = [
  {
    icon: Terminal,
    title: "Copy-paste TypeScript",
    body: "Install with shadcn CLI straight into src/components/ui. Plain readable TSX with zero runtime lock-in.",
  },
  {
    icon: Code2,
    title: "Native MCP server",
    body: "Connect Cursor, Claude Code, or Antigravity so your agent reads prop schemas and wires components cleanly.",
  },
  {
    icon: Layers,
    title: "Semantic token parity",
    body: "Every component inherits your Tailwind v4 surface stack, Inter typography, and opt-in Web Audio ticks.",
  },
];

function CursorLogo({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sleek-cursor-g" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M12 2.5L20.5 7.25V16.75L12 21.5L3.5 16.75V7.25L12 2.5Z" fill="url(#sleek-cursor-g)" />
      <path d="M12 2.5L20.5 7.25L12 12L3.5 7.25L12 2.5Z" fill="#BAE6FD" fillOpacity="0.48" />
    </svg>
  );
}

function ClaudeLogo({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.2L13.75 8.35L19.1 4.9L15.65 10.25L21.8 12L15.65 13.75L19.1 19.1L13.75 15.65L12 21.8L10.25 15.65L4.9 19.1L8.35 13.75L2.2 12L8.35 10.25L4.9 4.9L10.25 8.35L12 2.2Z"
        fill="#D97757"
      />
    </svg>
  );
}

function AntigravityLogo({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sleek-ag-g" x1="5" y1="3" x2="19" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <path d="M12 3L19.5 19.5H15.8L12 10.8L8.2 19.5H4.5L12 3Z" fill="url(#sleek-ag-g)" />
      <path
        d="M7.5 15.6C9.8 13.9 14.2 13.9 16.5 15.6"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AgentLogo({ client, className = "size-3.5" }: { client: AgentClient; className?: string }) {
  if (client === "claude") return <ClaudeLogo className={className} />;
  if (client === "antigravity") return <AntigravityLogo className={className} />;
  return <CursorLogo className={className} />;
}

function getCliCommand(pm: PackageManager, pkg: string): string {
  switch (pm) {
    case "pnpm":
      return `pnpm dlx shadcn@latest add ${pkg}`;
    case "bun":
      return `bunx --bun shadcn@latest add ${pkg}`;
    case "npx":
    default:
      return `npx shadcn@latest add ${pkg}`;
  }
}

export function McpCliSection() {
  const [mode, setMode] = useState<StageMode>("cli");
  const [sampleId, setSampleId] = useState<string>("island");
  const [pm, setPm] = useState<PackageManager>("npx");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [installProgress, setInstallProgress] = useState<number>(3);
  const [isSimulatingInstall, setIsSimulatingInstall] = useState(false);

  const [agentClient, setAgentClient] = useState<AgentClient>("cursor");
  const [agentStep, setAgentStep] = useState<number>(3);
  const [isRunningAgent, setIsRunningAgent] = useState(false);

  const activeSample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const activeAgent = AGENT_CLIENTS.find((c) => c.id === agentClient) ?? AGENT_CLIENTS[0];

  const cliCommand = getCliCommand(pm, activeSample.pkg);
  const mcpConfigText = `{
  "mcpServers": {
    "fade-ui": {
      "command": "npx",
      "args": ["-y", "@fade/mcp@latest"]
    }
  }
}`;

  function handleCopy(text: string, key: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    playSound("copy");
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  }

  function simulateCliInstall() {
    if (isSimulatingInstall) return;
    playSound("tap");
    setIsSimulatingInstall(true);
    setInstallProgress(0);
  }

  useEffect(() => {
    if (!isSimulatingInstall) return;
    if (installProgress >= activeSample.files.length) {
      const doneTimer = window.setTimeout(() => {
        setIsSimulatingInstall(false);
        playSound("copy");
      }, 220);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => {
      setInstallProgress((p) => p + 1);
      playSound("tick");
    }, 340);
    return () => window.clearTimeout(timer);
  }, [isSimulatingInstall, installProgress, activeSample.files.length]);

  function runAgentSimulation() {
    if (isRunningAgent) return;
    playSound("tap");
    setIsRunningAgent(true);
    setAgentStep(0);
  }

  useEffect(() => {
    if (!isRunningAgent) return;
    if (agentStep >= 3) {
      const finishTimer = window.setTimeout(() => {
        setIsRunningAgent(false);
        playSound("copy");
      }, 240);
      return () => window.clearTimeout(finishTimer);
    }
    const timer = window.setTimeout(() => {
      setAgentStep((s) => s + 1);
      playSound("tick");
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isRunningAgent, agentStep]);

  return (
    <section
      id="developer-experience"
      className="w-full overflow-hidden border-t border-black/[0.045] py-20 sm:py-24 dark:border-white/[0.06]"
    >
      <div className="mx-auto w-full max-w-[1220px] px-4 sm:px-6 lg:px-8">
        {/* Clean Centered Header */}
        <div className="mx-auto mb-14 max-w-[600px] text-center">
          <h2 className="text-balance text-[26px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground sm:text-[32px]">
            Owned in your repository.{" "}
            <span className="text-muted-foreground">Zero runtime lock-in.</span>
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.55] text-muted-foreground">
            Pull clean TypeScript via shadcn CLI, connect Cursor or Claude via MCP, or remap
            semantic tokens live.
          </p>
        </div>

        {/* ====================================================================
            LEFT EDITORIAL COPY + RIGHT 4D PERSPECTIVE DISSOLVING WORKSPACE MOCKUP
           ==================================================================== */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          {/* LEFT EDITORIAL COLUMN (No Toggle Buttons — Clean Architectural Text & Specs) */}
          <div className="flex flex-col justify-between gap-7">
            <div>
              <div className="font-mono text-[10.5px] text-faint-foreground">
                Source-first workflow
              </div>
              <h3 className="mt-2 text-[20px] font-medium leading-[1.2] tracking-[-0.024em] text-foreground">
                Designed to live inside your own codebase.
              </h3>
              <p className="mt-2 text-[12.5px] leading-[1.6] text-muted-foreground">
                Inspect every spring curve, edit any surface token, and let your coding agent pull
                exact components on demand.
              </p>
            </div>

            <div className="space-y-5 border-t border-black/[0.06] pt-6 dark:border-white/[0.07]">
              {EDITORIAL_SPECS.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div key={spec.title} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[7px] bg-tile text-foreground dark:bg-white/[0.06]">
                      <Icon className="size-3.5" strokeWidth={1.7} />
                    </span>
                    <div>
                      <div className="text-[12.5px] font-medium text-foreground">{spec.title}</div>
                      <p className="mt-0.5 text-[11.5px] leading-[1.55] text-muted-foreground">
                        {spec.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 border-t border-black/[0.06] pt-5 text-[12px] dark:border-white/[0.07]">
              <Link
                href="/docs/installation"
                onClick={() => playSound("tap")}
                className="inline-flex items-center gap-1 font-medium text-foreground no-underline transition-opacity hover:opacity-75"
              >
                <span>Installation guide</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
              </Link>
              <Link
                href="/library"
                onClick={() => playSound("tap")}
                className="inline-flex items-center gap-1 text-muted-foreground no-underline transition-colors hover:text-foreground"
              >
                <span>Browse library</span>
              </Link>
            </div>
          </div>

          {/* RIGHT 4D PERSPECTIVE DISSOLVING WORKSPACE MOCKUP
              Outer bezels, rounded corners, and 2-axis dissolve mask preserved intact,
              now elevated with architectural 3D Z-axis perspective tilt */}
          <div
            className="relative -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ perspective: "1500px" }}
          >
            <div
              className="py-4 pl-2 transition-transform duration-500 ease-out sm:pl-6 lg:[transform:rotateX(5.5deg)_rotateY(-8.5deg)_rotateZ(1.35deg)] lg:hover:[transform:rotateX(2.5deg)_rotateY(-4.5deg)_rotateZ(0.55deg)]"
              style={{
                transformOrigin: "18% 45%",
                transformStyle: "preserve-3d",
                maskImage:
                  "linear-gradient(to right, black 0%, black 76%, rgba(0,0,0,0.68) 87%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, black 0%, black 76%, rgba(0,0,0,0.68) 87%, transparent 100%)",
              }}
            >
              <div
                style={{
                  maskImage:
                    "linear-gradient(to bottom, black 0%, black 76%, rgba(0,0,0,0.58) 90%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 0%, black 76%, rgba(0,0,0,0.58) 90%, transparent 100%)",
                }}
              >
                {/* OUTER MATTE APP SHELL — Untouched Bezels, Matched to Real Tactile Workspace Theme */}
                <div className="grid min-h-[536px] w-full min-w-[740px] grid-cols-[218px_minmax(0,1fr)] overflow-hidden rounded-tl-[18px] rounded-tr-[14px] border border-black/[0.07] bg-[#f4f4f6] shadow-[-12px_8px_46px_-14px_rgba(0,0,0,0.09),0_26px_68px_-24px_rgba(0,0,0,0.12)] dark:border-white/[0.08] dark:bg-[#0b0b0d] dark:shadow-[-14px_10px_52px_-12px_rgba(0,0,0,0.72)]">
                  {/* ========================================================
                      INNER LEFT SIDEBAR — Matched to Our Monochrome Commit-Tree Sidebar
                     ======================================================== */}
                  <aside className="flex flex-col justify-between p-3.5">
                    <div>
                      {/* Workspace Header */}
                      <div className="flex items-center justify-between px-1.5 pb-3">
                        <BrandLogo size="sm" showVersion />
                        <PanelLeftClose
                          className="size-3.5 text-muted-foreground/70"
                          strokeWidth={1.7}
                        />
                      </div>

                      {/* Search Box */}
                      <div className="flex items-center justify-between rounded-[8px] border border-black/[0.06] bg-surface px-2.5 py-1.5 text-[11px] text-muted-foreground/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-white/[0.08] dark:bg-[#131317]">
                        <span className="inline-flex items-center gap-1.5">
                          <Search className="size-3 opacity-65" />
                          <span>Filter tree...</span>
                        </span>
                        <kbd className="rounded-[4px] bg-black/[0.045] px-1 py-[0.5px] font-mono text-[9px] text-muted-foreground dark:bg-white/[0.07]">
                          ⌘K
                        </kbd>
                      </div>

                      {/* Monochrome Commit-Rail Registry List */}
                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between px-2 text-[10px] font-medium text-faint-foreground">
                          <span>Registry graph</span>
                          <span className="font-mono">main</span>
                        </div>
                        <div className="flex flex-col">
                          {SAMPLES.map((item, idx) => {
                            const selected = item.id === sampleId && mode === "cli";
                            const isLast = idx === SAMPLES.length - 1;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setMode("cli");
                                  setSampleId(item.id);
                                  setInstallProgress(item.files.length);
                                  setIsSimulatingInstall(false);
                                  playSound("tick");
                                }}
                                className={`relative flex h-7.5 w-full cursor-pointer items-center justify-between rounded-[7px] pr-2 pl-6 text-left text-[11.5px] transition-colors ${
                                  selected
                                    ? "bg-black/[0.075] font-medium text-foreground dark:bg-white/[0.11]"
                                    : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.05]"
                                }`}
                              >
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 24 30"
                                  className="pointer-events-none absolute inset-y-0 left-0 h-full w-6"
                                  fill="none"
                                >
                                  {idx > 0 && (
                                    <line
                                      x1="11"
                                      y1="0"
                                      x2="11"
                                      y2="12"
                                      className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                                      strokeWidth="1.25"
                                    />
                                  )}
                                  {!isLast && (
                                    <line
                                      x1="11"
                                      y1="18"
                                      x2="11"
                                      y2="30"
                                      className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                                      strokeWidth="1.25"
                                    />
                                  )}
                                  <circle
                                    cx="11"
                                    cy="15"
                                    r={selected ? "2.8" : "2.3"}
                                    className={
                                      selected
                                        ? "fill-foreground stroke-foreground"
                                        : "fill-[#f4f4f6] stroke-black/30 dark:fill-[#0b0b0d] dark:stroke-white/30"
                                    }
                                    strokeWidth="1.4"
                                  />
                                </svg>
                                <span className="truncate">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* MCP Clients Branch */}
                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between px-2 text-[10px] font-medium text-faint-foreground">
                          <span>MCP clients</span>
                          <span className="font-mono">3</span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {AGENT_CLIENTS.map((client) => {
                            const active = client.id === agentClient && mode === "mcp";
                            return (
                              <button
                                key={client.id}
                                type="button"
                                onClick={() => {
                                  setMode("mcp");
                                  setAgentClient(client.id);
                                  playSound("tick");
                                }}
                                className={`flex h-7.5 w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 text-left text-[11.5px] transition-colors ${
                                  active
                                    ? "bg-black/[0.075] font-medium text-foreground dark:bg-white/[0.11]"
                                    : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.05]"
                                }`}
                              >
                                <AgentLogo client={client.id} className="size-3.5 shrink-0" />
                                <span className="truncate">{client.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Status Strip (Matches Real Sidebar Footer) */}
                    <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] px-1.5 pt-2.5 font-mono text-[10px] text-faint-foreground dark:border-white/[0.07]">
                      <span>React 19 · TW4</span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-foreground/55" />
                        <span>MCP</span>
                      </span>
                    </div>
                  </aside>

                  {/* ========================================================
                      INNER RIGHT WORKSPACE SHEET — Matched to Real #f8f8f8 / #141416 Workspace
                     ======================================================== */}
                  <div className="mt-2 flex flex-col rounded-tl-[16px] border-l border-t border-black/[0.06] bg-background px-7 pb-12 pt-7 dark:border-white/[0.07] dark:bg-[#141416]">
                    {/* Slim Top Breadcrumb Row Inside Mockup */}
                    <div className="mb-6 flex items-center justify-between text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <span>fade ui</span>
                        <span className="opacity-35">/</span>
                        <span>{mode === "cli" ? "Library" : "MCP"}</span>
                        <span className="opacity-35">/</span>
                        <span className="font-medium text-foreground">
                          {mode === "cli" ? activeSample.label : activeAgent.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-faint-foreground">
                        {mode === "cli" ? activeSample.size : activeAgent.configPath}
                      </span>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      {/* VIEW 1: SHADCN CLI */}
                      {mode === "cli" && (
                        <motion.div
                          key="cli"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.16 }}
                          className="flex flex-col gap-5"
                        >
                          <div className="max-w-[530px]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <h3 className="text-[17px] font-medium tracking-[-0.024em] text-foreground">
                                  {activeSample.label}
                                </h3>
                                <span className="badge-free">CLI</span>
                              </div>

                              {/* Clean Monochrome PM Toggle */}
                              <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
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
                                      className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-mono text-[10.5px] font-medium transition-colors ${
                                        active
                                          ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#232329]"
                                          : "text-muted-foreground hover:text-foreground"
                                      }`}
                                    >
                                      {key}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Elevated Command Capsule Matched to Workspace Theme */}
                            <div className="mt-4 overflow-hidden rounded-[13px] border border-black/[0.07] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/[0.07] dark:bg-[#0b0b0d]">
                              <div className="flex items-center justify-between gap-3 px-4 py-3">
                                <div className="flex min-w-0 items-center gap-2 font-mono text-[11.5px]">
                                  <span className="text-[#2563eb]">$</span>
                                  <span className="truncate text-foreground">{cliCommand}</span>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={simulateCliInstall}
                                    className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-tile px-2 text-[10.5px] font-medium text-foreground transition-colors hover:bg-tile-hover dark:bg-[#1b1b20] dark:hover:bg-[#24242b]"
                                  >
                                    <Play className="size-2.5 fill-current text-[#2563eb]" />
                                    <span>{isSimulatingInstall ? "Writing" : "Run"}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(cliCommand, "cli")}
                                    className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-tile px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground dark:bg-[#1b1b20]"
                                  >
                                    {copiedKey === "cli" ? (
                                      <>
                                        <Check className="size-3 text-[#10b981]" />
                                        <span className="text-foreground">Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="size-2.5" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between border-t border-black/[0.05] bg-tile/45 px-4 py-2 text-[10.5px] text-muted-foreground dark:border-white/[0.055] dark:bg-[#111114]">
                                <span className="inline-flex items-center gap-1.5">
                                  <FolderOpen className="size-3 text-muted-foreground" />
                                  <span>Writes straight to src/components/ui</span>
                                </span>
                                <span className="font-mono text-[10px]">{activeSample.deps}</span>
                              </div>
                            </div>
                          </div>

                          {/* Lower Two-Card Row — Matched to Our Crisp Matte / Obsidian Cards */}
                          <div className="grid grid-cols-[minmax(0,420px)_240px] gap-3">
                            <div className="rounded-[13px] border border-black/[0.06] bg-surface p-3.5 dark:border-white/[0.065] dark:bg-[#0b0b0d]">
                              <div className="mb-2.5 flex items-center justify-between text-[11px]">
                                <span className="font-medium text-foreground">Generated files</span>
                                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                  {installProgress} / {activeSample.files.length} written
                                </span>
                              </div>
                              <div className="flex flex-col divide-y divide-black/[0.045] dark:divide-white/[0.05]">
                                {activeSample.files.map((file, idx) => {
                                  const written = idx < installProgress;
                                  return (
                                    <div
                                      key={file.path}
                                      className="flex items-center justify-between py-2 first:pt-0.5 last:pb-0.5"
                                    >
                                      <div className="flex min-w-0 items-center gap-2">
                                        <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" />
                                        <span className="truncate font-mono text-[10.5px] text-foreground">
                                          {file.path}
                                        </span>
                                      </div>
                                      <div className="flex shrink-0 items-center gap-2">
                                        <span className="font-mono text-[10px] text-faint-foreground">
                                          {file.lines}
                                        </span>
                                        <span
                                          className={`inline-flex size-4 items-center justify-center rounded-full ${
                                            written
                                              ? "bg-[#10b981]/15 text-[#10b981]"
                                              : "bg-black/[0.04] text-muted-foreground/30 dark:bg-white/[0.06]"
                                          }`}
                                        >
                                          <Check className="size-2.5" strokeWidth={2.5} />
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Peeking Secondary Card */}
                            <div className="rounded-[13px] border border-black/[0.06] bg-surface p-3.5 dark:border-white/[0.065] dark:bg-[#0b0b0d]">
                              <div className="text-[11px] font-medium text-foreground">
                                Peer checks
                              </div>
                              <div className="mt-3 space-y-2.5 text-[11px] text-muted-foreground">
                                <div className="flex items-center justify-between">
                                  <span>TypeScript</span>
                                  <span className="font-mono text-[#10b981]">Strict</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span>SSR Safe</span>
                                  <span className="font-mono text-foreground">Yes</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span>Bundle</span>
                                  <span className="font-mono text-foreground">
                                    {activeSample.size}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bottom Peeking Row */}
                          <div className="grid grid-cols-[190px_340px] gap-3">
                            <div className="rounded-[13px] border border-black/[0.055] bg-surface p-3.5 dark:border-white/[0.06] dark:bg-[#0b0b0d]">
                              <div className="text-[10.5px] text-muted-foreground">
                                Registry latency
                              </div>
                              <div className="mt-1 font-mono text-[17px] font-medium tracking-[-0.02em] text-foreground tabular-nums">
                                14ms
                              </div>
                            </div>
                            <div className="rounded-[13px] border border-black/[0.055] bg-surface p-3.5 dark:border-white/[0.06] dark:bg-[#0b0b0d]">
                              <div className="text-[10.5px] text-muted-foreground">
                                Compatible agents
                              </div>
                              <div className="mt-2 flex items-center gap-3 text-[11px] text-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <CursorLogo className="size-3.5" /> Cursor
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <ClaudeLogo className="size-3.5" /> Claude
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <AntigravityLogo className="size-3.5" /> Antigravity
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* VIEW 2: MCP AGENT */}
                      {mode === "mcp" && (
                        <motion.div
                          key="mcp"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.16 }}
                          className="flex max-w-[540px] flex-col gap-4"
                        >
                          <div className="relative rounded-[13px] border border-black/[0.07] bg-surface p-4 dark:border-white/[0.07] dark:bg-[#0b0b0d]">
                            <button
                              type="button"
                              onClick={() => handleCopy(mcpConfigText, "mcp")}
                              className="absolute right-3 top-3 inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-tile px-2 text-[10.5px] font-medium text-muted-foreground hover:text-foreground dark:bg-[#1b1b20]"
                            >
                              {copiedKey === "mcp" ? (
                                <>
                                  <Check className="size-3 text-[#10b981]" />
                                  <span className="text-foreground">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="size-2.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <pre className="overflow-x-auto font-mono text-[11.5px] leading-[1.6] text-foreground">
                              {mcpConfigText}
                            </pre>
                          </div>

                          <div className="rounded-[13px] border border-black/[0.07] bg-surface p-4 dark:border-white/[0.07] dark:bg-[#0b0b0d]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex min-w-0 items-center gap-2 text-[12px] font-medium text-foreground">
                                <AgentLogo client={activeAgent.id} className="size-4 shrink-0" />
                                <span className="truncate">{activeAgent.prompt}</span>
                              </span>
                              <button
                                type="button"
                                onClick={runAgentSimulation}
                                className="inline-flex h-6.5 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-tile px-2.5 text-[10.5px] font-medium text-foreground hover:bg-tile-hover dark:bg-[#1b1b20]"
                              >
                                <Play className="size-2.5 text-[#2563eb]" />
                                <span>{isRunningAgent ? "Running" : "Test"}</span>
                              </button>
                            </div>

                            <div className="mt-3.5 grid grid-cols-3 gap-2">
                              {["Resolve schema", "Match tokens", "Write TSX"].map((label, idx) => {
                                const done = idx < agentStep;
                                return (
                                  <div
                                    key={label}
                                    className="flex items-center justify-between rounded-[9px] bg-tile/60 px-2.5 py-2 text-[11px] dark:bg-[#141418]"
                                  >
                                    <span
                                      className={
                                        done ? "text-foreground" : "text-muted-foreground"
                                      }
                                    >
                                      {label}
                                    </span>
                                    <span
                                      className={`inline-flex size-4 items-center justify-center rounded-full ${
                                        done
                                          ? "bg-[#10b981]/15 text-[#10b981]"
                                          : "bg-black/[0.05] text-muted-foreground/30 dark:bg-white/[0.06]"
                                      }`}
                                    >
                                      <Check className="size-2.5" strokeWidth={2.5} />
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
