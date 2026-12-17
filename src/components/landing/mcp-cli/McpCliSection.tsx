"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { renderRegistryPreview } from "@/components/detail/RegistrySandbox";
import { REGISTRY_MANIFEST } from "@/registry/manifest";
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
import { MCP_CONFIG } from "@/lib/site";
import {
  AntigravityIcon as AntigravityLogo,
  ClaudeIcon as ClaudeLogo,
  CursorIcon as CursorLogo,
} from "@/components/ui/AgentLogos";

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

/** Built from the manifest, so names, files and dependencies are always real */
function sample(id: string, slug: string): RegistrySample {
  const item = REGISTRY_MANIFEST.find((entry) => entry.slug === slug)!;
  return {
    id,
    label: item.name,
    pkg: `@fade/${slug}`,
    deps: (item.dependencies ?? []).join(" · "),
    size: `${item.files.length} files`,
    files: item.files.slice(0, 3).map((file) => {
      const name = file.slice(file.lastIndexOf("/") + 1);
      return {
        path: `components/fade-ui/${slug}/${name}`,
        lines: name.slice(name.lastIndexOf(".") + 1),
      };
    }),
  };
}

const SAMPLES: RegistrySample[] = [
  sample("island", "dynamic-island"),
  sample("router", "agent-context-router"),
  sample("analytics", "analytics-overview-block"),
  sample("kanban", "kanban-board"),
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
    prompt: "Add @fade/agent-context-router to the deploy screen.",
  },
  {
    id: "antigravity",
    label: "Antigravity",
    configPath: "antigravity.mcp.json",
    prompt: "Install @fade/analytics-overview-block with our theme tokens.",
  },
];

const EDITORIAL_SPECS = [
  {
    icon: Terminal,
    title: "Copy-paste TypeScript",
    body: "Install with shadcn CLI straight into components/fade-ui. Plain readable TSX with zero runtime lock-in.",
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
  const mcpConfigText = MCP_CONFIG;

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
        <div className="mx-auto mb-10 max-w-[600px] text-center sm:mb-14">
          <h2 className="text-balance text-[24px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground sm:text-[32px]">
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
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          {/* LEFT EDITORIAL COLUMN — sits below the mockup on small screens, compact */}
          <div className="order-2 flex flex-col justify-between gap-5 lg:order-1 lg:gap-7">
            <div className="hidden lg:block">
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-1 lg:space-y-0 lg:border-t lg:border-black/[0.06] lg:pt-6 lg:dark:border-white/[0.07]">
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

            <div className="flex flex-wrap items-center justify-center gap-2 border-t border-black/[0.06] pt-5 text-[12px] lg:justify-start dark:border-white/[0.07]">
              <Link
                href="/docs/installation"
                onClick={() => playSound("tap")}
                className="tactile-btn tactile-btn-secondary h-8 gap-1.5 px-3 text-[12px] no-underline"
              >
                <span>Installation guide</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
              </Link>
              <Link
                href="/library"
                onClick={() => playSound("tap")}
                className="inline-flex h-8 items-center gap-1 rounded-[9px] px-3 text-muted-foreground no-underline transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              >
                <span>Browse library</span>
              </Link>
            </div>
          </div>

          {/* RIGHT 4D PERSPECTIVE DISSOLVING WORKSPACE MOCKUP
              Outer bezels, rounded corners, and 2-axis dissolve mask preserved intact,
              now elevated with architectural 3D Z-axis perspective tilt */}
          <div className="relative order-1 -mx-4 min-w-0 sm:-mx-6 lg:order-2 lg:mx-0 lg:[perspective:1800px]">
            <div className="lg:py-12 lg:pl-6 lg:[transform-origin:20%_50%] lg:[transform-style:preserve-3d] lg:[transform:rotateX(19deg)_rotateY(-17deg)_rotateZ(5deg)_scale(1.04)] lg:[mask-image:linear-gradient(to_right,black_0%,black_74%,rgba(0,0,0,0.6)_88%,transparent_100%)]">
              <div className="lg:[mask-image:linear-gradient(to_bottom,black_0%,black_76%,rgba(0,0,0,0.58)_90%,transparent_100%)]">
                {/* OUTER MATTE APP SHELL — Untouched Bezels, Matched to Real Tactile Workspace Theme */}
                <div className="grid w-full grid-cols-1 overflow-hidden rounded-none border-y lg:min-w-[740px] lg:grid-cols-[218px_minmax(0,1fr)] lg:rounded-b-none lg:rounded-tl-[18px] lg:rounded-tr-[14px] lg:border border-black/[0.07] bg-[#f4f4f6] dark:border-white/[0.08] dark:bg-[#0b0b0d]">
                  {/* MOBILE SIDEBAR STRIP — same registry graph & MCP clients, as a compact scroll row */}
                  <div className="flex flex-col gap-2 px-3 pb-2 pt-3 lg:hidden">
                    <div className="flex items-center justify-between">
                      <BrandLogo size="sm" showVersion />
                      <span className="font-mono text-[10px] text-faint-foreground">main</span>
                    </div>
                    <div className="-mx-3 flex gap-1 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {SAMPLES.map((item) => {
                        const selected = item.id === sampleId && mode === "cli";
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
                            className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2.5 text-[11px] transition-colors ${
                              selected
                                ? "bg-black/[0.075] font-medium text-foreground dark:bg-white/[0.11]"
                                : "text-muted-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${selected ? "bg-foreground" : "bg-black/25 dark:bg-white/25"}`}
                            />
                            {item.label}
                          </button>
                        );
                      })}
                      <span className="mx-1 my-1.5 w-px shrink-0 bg-black/[0.08] dark:bg-white/[0.1]" />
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
                            className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2.5 text-[11px] transition-colors ${
                              active
                                ? "bg-black/[0.075] font-medium text-foreground dark:bg-white/[0.11]"
                                : "text-muted-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                            }`}
                          >
                            <AgentLogo client={client.id} className="size-3.5 shrink-0" />
                            {client.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* ========================================================
                      INNER LEFT SIDEBAR — Matched to Our Monochrome Commit-Tree Sidebar
                     ======================================================== */}
                  <aside className="hidden flex-col justify-between p-3.5 lg:flex">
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
                  <div className="flex min-w-0 flex-col border-t border-black/[0.06] bg-background px-3 pb-3 pt-3.5 lg:mt-2 lg:rounded-tl-[16px] lg:border-l lg:border-t lg:px-5 lg:pt-5 dark:border-white/[0.07] dark:bg-[#141416]">
                    {/* Slim Top Breadcrumb Row Inside Mockup */}
                    <div className="mb-3 flex min-w-0 items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="hidden sm:inline">fade ui</span>
                        <span className="hidden opacity-35 sm:inline">/</span>
                        <span>{mode === "cli" ? "Library" : "MCP"}</span>
                        <span className="opacity-35">/</span>
                        <span className="truncate font-medium text-foreground">
                          {mode === "cli" ? activeSample.label : activeAgent.label}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-faint-foreground">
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
                          className="flex flex-col gap-3"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <h3 className="text-[15px] font-medium tracking-[-0.024em] text-foreground sm:text-[17px]">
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
                            <div className="mt-3 overflow-hidden rounded-[13px] border border-black/[0.07] bg-surface sm:mt-4 dark:border-white/[0.07] dark:bg-[#0b0b0d]">
                              <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
                                <div className="flex min-w-0 items-center gap-2 font-mono text-[10.5px] sm:text-[11.5px]">
                                  <span className="text-[#2563eb]">$</span>
                                  <span className="truncate text-foreground">{cliCommand}</span>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={simulateCliInstall}
                                    className="hidden h-6.5 cursor-pointer items-center gap-1 rounded-[6px] bg-tile px-2 text-[10.5px] font-medium text-foreground transition-colors hover:bg-tile-hover sm:inline-flex dark:bg-[#1b1b20] dark:hover:bg-[#24242b]"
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

                              <div className="flex items-center justify-between gap-2 border-t border-black/[0.05] bg-tile/45 px-3 py-2 text-[10px] text-muted-foreground sm:px-4 sm:text-[10.5px] dark:border-white/[0.055] dark:bg-[#111114]">
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                  <FolderOpen className="size-3 shrink-0 text-muted-foreground" />
                                  <span className="truncate">
                                    Writes to components/fade-ui · {installProgress} of{" "}
                                    {activeSample.files.length} files
                                  </span>
                                </span>
                                <span className="hidden font-mono text-[10px] sm:inline">{activeSample.deps}</span>
                              </div>
                            </div>
                          </div>

                          {/* The same real workflow on every screen size, scaled to fit */}
                          <Link
                            href="/components/agent-context-router"
                            aria-label="Open the Context Router workflow"
                            className="block overflow-hidden rounded-[14px] border border-black/[0.06] bg-surface p-1.5 no-underline sm:p-2 dark:border-white/[0.065] dark:bg-[#0b0b0d]"
                          >
                            <span className="pointer-events-none block">
                              {renderRegistryPreview("agent-context-router", {
                                compact: true,
                                interactive: false,
                                soundEnabled: false,
                              })}
                            </span>
                          </Link>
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
                          className="flex min-w-0 max-w-[540px] flex-col gap-3 sm:gap-4"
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
                            <pre className="overflow-x-auto pr-16 font-mono text-[10.5px] leading-[1.6] text-foreground sm:text-[11.5px]">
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

                            <div className="mt-3.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3 sm:gap-2">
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
