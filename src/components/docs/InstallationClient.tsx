"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { LayoutGroup, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Terminal } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";

type PackageManager = "npx" | "pnpm" | "bun";
type AgentClient = "cursor" | "claude" | "antigravity";

const TOC = [
  { id: "prerequisites", label: "Prerequisites" },
  { id: "cli-init", label: "CLI setup" },
  { id: "dependencies", label: "Dependencies" },
  { id: "mcp-setup", label: "MCP server" },
  { id: "first-component", label: "Add first component" },
];

function CodeCard({
  code,
  filename,
  copied,
  onCopy,
}: {
  code: string;
  filename?: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const lines = code.trimEnd().split("\n");

  return (
    <div className="overflow-hidden rounded-[12px] border border-black/[0.075] bg-tile/70 text-foreground dark:border-white/[0.065] dark:bg-[#0b0b0d]">
      {filename && (
        <div className="flex items-center justify-between border-b border-black/[0.06] bg-black/[0.025] px-3.5 py-2 text-[11px] text-muted-foreground dark:border-white/[0.06] dark:bg-white/[0.02]">
          <span className="font-medium text-foreground/80">{filename}</span>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            {copied ? (
              <>
                <Check className="size-3 text-[#10b981]" strokeWidth={2.2} />
                <span className="text-[#10b981]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3" strokeWidth={1.8} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="relative flex items-start justify-between gap-2">
        <pre className="flex-1 overflow-x-auto px-4 py-3 text-[12px] leading-[1.68]">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 inline-block w-5 shrink-0 select-none text-right text-[11px] text-faint-foreground/75 tabular-nums">
                  {i + 1}
                </span>
                <span className="whitespace-pre text-foreground/90">{line || " "}</span>
              </div>
            ))}
          </code>
        </pre>

        {!filename && (
          <button
            type="button"
            aria-label="Copy snippet"
            onClick={onCopy}
            className="m-2 grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.09]"
          >
            {copied ? (
              <Check className="size-3.5 text-[#10b981]" strokeWidth={2.2} />
            ) : (
              <Copy className="size-3.5" strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function InstallationClient() {
  const pmId = useId();
  const mcpId = useId();
  const [pm, setPm] = useState<PackageManager>("npx");
  const [agent, setAgent] = useState<AgentClient>("cursor");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    playSound("copy");
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1500);
  };

  const initCmd =
    pm === "pnpm"
      ? "pnpm dlx shadcn@latest init"
      : pm === "bun"
        ? "bunx --bun shadcn@latest init"
        : "npx shadcn@latest init";

  const depsCmd =
    pm === "pnpm"
      ? "pnpm add motion lucide-react clsx tailwind-merge"
      : pm === "bun"
        ? "bun add motion lucide-react clsx tailwind-merge"
        : "npm install motion lucide-react clsx tailwind-merge";

  const addCmd =
    pm === "pnpm"
      ? "pnpm dlx shadcn@latest add @fade/dynamic-island"
      : pm === "bun"
        ? "bunx --bun shadcn@latest add @fade/dynamic-island"
        : "npx shadcn@latest add @fade/dynamic-island";

  const registryConfig = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "@fade": "https://fadeui.com/r/{name}.json"
  }
}`;

  const mcpFileByAgent: Record<AgentClient, string> = {
    cursor: ".cursor/mcp.json",
    claude: ".mcp.json",
    antigravity: "antigravity.mcp.json",
  };

  const mcpJson = `{
  "mcpServers": {
    "fade-ui": {
      "command": "npx",
      "args": ["-y", "@fade/mcp@latest"]
    }
  }
}`;

  return (
    <WorkspaceShell
      activeDoc="installation"
      breadcrumbs={[
        { label: "fade ui", href: "/" },
        { label: "Docs", href: "/docs/introduction" },
        { label: "Installation" },
      ]}
    >
      <div className="mx-auto flex w-full max-w-[1140px] flex-1 gap-10 px-4 pb-20 pt-7 sm:px-8">
        <main className="min-w-0 flex-1">
          {/* Header */}
          <section id="prerequisites" className="scroll-mt-20">
            <div className="inline-flex items-center gap-1.5 rounded-[6px] bg-tile px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              <span>Get started</span>
              <span className="opacity-40">·</span>
              <span>2 min setup</span>
            </div>

            <h1 className="mt-3 text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[34px]">
              Installation
            </h1>
            <p className="mt-2.5 max-w-[600px] text-[13.5px] leading-[1.65] text-muted-foreground">
              Configure the Fade UI registry with shadcn CLI or connect our MCP server to install
              components, workflows, blocks, and templates directly into your project.
            </p>

            {/* Package Manager Switcher */}
            <div className="mt-6 flex items-center gap-2">
              <span className="text-[11.5px] text-muted-foreground">Package manager</span>
              <LayoutGroup id={pmId}>
                <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
                  {(["npx", "pnpm", "bun"] as const).map((runner) => {
                    const active = pm === runner;
                    return (
                      <button
                        key={runner}
                        type="button"
                        onClick={() => {
                          setPm(runner);
                          playSound("tick");
                        }}
                        className={`relative cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${pmId}-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-xs dark:bg-[#23232a]"
                          />
                        )}
                        <span className="relative z-10">{runner}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>
          </section>

          {/* Step 1: Init shadcn + Registry */}
          <section
            id="cli-init"
            className="mt-10 scroll-mt-20 border-t border-black/[0.055] pt-9 dark:border-white/[0.06]"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-6 place-items-center rounded-full bg-tile font-mono text-[11px] font-medium text-foreground">
                1
              </span>
              <h2 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                Initialize shadcn CLI &amp; register Fade UI
              </h2>
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.6] text-muted-foreground">
              If your project doesn&apos;t have{" "}
              <code className="rounded-[4px] bg-tile px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                components.json
              </code>{" "}
              yet, initialize shadcn first and add the{" "}
              <code className="rounded-[4px] bg-tile px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                @fade
              </code>{" "}
              registry namespace.
            </p>

            <div className="mt-4 space-y-3">
              <CodeCard
                code={initCmd}
                copied={copiedKey === "init"}
                onCopy={() => copy("init", initCmd)}
              />
              <CodeCard
                code={registryConfig}
                filename="components.json"
                copied={copiedKey === "reg"}
                onCopy={() => copy("reg", registryConfig)}
              />
            </div>
          </section>

          {/* Step 2: Core Dependencies */}
          <section
            id="dependencies"
            className="mt-10 scroll-mt-20 border-t border-black/[0.055] pt-9 dark:border-white/[0.06]"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-6 place-items-center rounded-full bg-tile font-mono text-[11px] font-medium text-foreground">
                2
              </span>
              <h2 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                Install core peer dependencies
              </h2>
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.6] text-muted-foreground">
              Fade UI primitives rely only on permissive open-source packages: Motion for silky
              fades &amp; spring physics and Lucide for crisp 1.7px stroke icons.
            </p>

            <div className="mt-4">
              <CodeCard
                code={depsCmd}
                copied={copiedKey === "deps"}
                onCopy={() => copy("deps", depsCmd)}
              />
            </div>
          </section>

          {/* Step 3: MCP Server */}
          <section
            id="mcp-setup"
            className="mt-10 scroll-mt-20 border-t border-black/[0.055] pt-9 dark:border-white/[0.06]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded-full bg-tile font-mono text-[11px] font-medium text-foreground">
                  3
                </span>
                <h2 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                  Connect MCP Server (optional)
                </h2>
              </div>

              <LayoutGroup id={mcpId}>
                <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
                  {(
                    [
                      { id: "cursor", label: "Cursor" },
                      { id: "claude", label: "Claude Code" },
                      { id: "antigravity", label: "Antigravity" },
                    ] as const
                  ).map((item) => {
                    const active = agent === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setAgent(item.id);
                          playSound("tick");
                        }}
                        className={`relative cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${mcpId}-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-xs dark:bg-[#23232a]"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>

            <p className="mt-2 text-[12.5px] leading-[1.6] text-muted-foreground">
              Add the MCP configuration below so your AI coding agent can search, inspect props,
              and scaffold Fade UI components automatically.
            </p>

            <div className="mt-4">
              <CodeCard
                code={mcpJson}
                filename={mcpFileByAgent[agent]}
                copied={copiedKey === "mcp"}
                onCopy={() => copy("mcp", mcpJson)}
              />
            </div>
          </section>

          {/* Step 4: Add First Component */}
          <section
            id="first-component"
            className="mt-10 scroll-mt-20 border-t border-black/[0.055] pt-9 dark:border-white/[0.06]"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-6 place-items-center rounded-full bg-tile font-mono text-[11px] font-medium text-foreground">
                4
              </span>
              <h2 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                Add your first component
              </h2>
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.6] text-muted-foreground">
              Run the add command for any item in the library — for example, Dynamic Island:
            </p>

            <div className="mt-4">
              <CodeCard
                code={addCmd}
                copied={copiedKey === "add"}
                onCopy={() => copy("add", addCmd)}
              />
            </div>
          </section>

          {/* Prev / Next Navigation */}
          <div className="mt-12 grid grid-cols-1 gap-3 border-t border-black/[0.055] pt-6 sm:grid-cols-2 dark:border-white/[0.06]">
            <Link
              href="/docs/introduction"
              onClick={() => playSound("tick")}
              className="group flex flex-col justify-between rounded-[12px] bg-tile/75 px-4 py-3 no-underline transition-colors hover:bg-tile"
            >
              <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                <span>Previous</span>
              </span>
              <span className="mt-1 text-[13px] font-medium text-foreground">Introduction</span>
            </Link>

            <Link
              href="/library"
              onClick={() => playSound("tick")}
              className="group flex flex-col items-end justify-between rounded-[12px] bg-tile/75 px-4 py-3 text-right no-underline transition-colors hover:bg-tile"
            >
              <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <span>Next</span>
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1 text-[13px] font-medium text-foreground">Browse Library</span>
            </Link>
          </div>
        </main>

        {/* Right Sticky TOC */}
        <aside className="hidden w-[184px] shrink-0 xl:block">
          <div className="sticky top-6 space-y-6">
            <div>
              <div className="text-[11px] font-medium text-foreground">On this page</div>
              <ul className="mt-2.5 space-y-1.5 border-l border-black/[0.06] dark:border-white/[0.07]">
                {TOC.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      onClick={() => playSound("tick")}
                      className="-ml-px block border-l-2 border-transparent py-0.5 pl-3 text-[11.5px] text-muted-foreground no-underline transition-colors hover:border-foreground/40 hover:text-foreground"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[12px] bg-tile/70 p-3.5 text-[11px]">
              <div className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Terminal className="size-3 text-[#2563eb]" />
                <span>Quick CLI</span>
              </div>
              <p className="mt-2 text-[11px] leading-[1.5] text-muted-foreground">
                Works out of the box with Next.js App Router, Vite, and Remix.
              </p>
              <Link
                href="/library"
                onClick={() => playSound("tick")}
                className="mt-2.5 inline-flex items-center gap-1 font-medium text-foreground no-underline hover:underline"
              >
                <ArrowUpRight className="size-3 text-[#2563eb]" />
                <span>Open Library</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </WorkspaceShell>
  );
}
