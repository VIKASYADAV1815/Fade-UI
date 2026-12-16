"use client";

import Link from "next/link";
import { ArrowRight, Layers, Terminal, Volume2, Waves } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { playSound } from "@/lib/sound";
import { REGISTRY_MANIFEST } from "@/registry/manifest";
import { isAiRegistryItem, PILLAR_LIST } from "@/registry/types";

const PRINCIPLES = [
  {
    icon: Terminal,
    title: "Direct source ownership",
    body: "Installing via shadcn CLI or MCP writes clean TypeScript straight into your repository. Zero opaque runtime wrappers or version lock-in.",
  },
  {
    icon: Waves,
    title: "Calibrated spring physics",
    body: "Every pill glide, capsule morph, and interactive canvas runs on shared Motion spring constants tuned for crisp deceleration with reduced-motion support.",
  },
  {
    icon: Volume2,
    title: "Opt-in Web Audio acoustics",
    body: "Subtle synthesized micro-clicks and ticks unlock cleanly on first pointer interaction and respect your global sound mute preference.",
  },
  {
    icon: Layers,
    title: "Dual-mode elevation",
    body: "Architectural paper light surfaces paired with a borderless 3-tone dark depth stack, inheriting your semantic Tailwind v4 tokens automatically.",
  },
];

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "principles", label: "Core principles" },
  { id: "architecture", label: "Library structure" },
  { id: "faq", label: "Quick answers" },
];

export function IntroductionClient() {
  return (
    <WorkspaceShell
      activeDoc="introduction"
      breadcrumbs={[
        { label: "fade ui", href: "/" },
        { label: "Docs", href: "/docs/introduction" },
        { label: "Introduction" },
      ]}
    >
      <div className="mx-auto flex w-full max-w-[1140px] flex-1 gap-10 px-4 pb-20 pt-7 sm:px-8">
        <main className="min-w-0 flex-1">
          {/* Header */}
          <section id="overview" className="scroll-mt-20">
            <div className="inline-flex items-center gap-1.5 rounded-[6px] bg-tile px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              <span>Docs</span>
              <span className="opacity-40">·</span>
              <span>v1.0</span>
            </div>

            <h1 className="mt-3 text-[21px] font-medium leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[24px]">
              Introduction
            </h1>
            <p className="mt-2.5 max-w-[600px] text-[13.5px] leading-[1.65] text-muted-foreground">
              Fade UI is a copy-paste React component, workflow, block, and template registry built
              for product teams who want silky blur-fades, vapor dissolve motion, optical precision,
              and complete source ownership.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <TactileButton size="sm" withArrow href="/docs/installation">
                Installation Guide
              </TactileButton>
              <TactileButton size="sm" variant="secondary" withArrow href="/library">
                Browse Library ({REGISTRY_MANIFEST.length})
              </TactileButton>
            </div>
          </section>

          {/* Principles Grid (Borderless matte tiles) */}
          <section
            id="principles"
            className="mt-12 scroll-mt-20 border-t border-black/[0.055] pt-10 dark:border-white/[0.06]"
          >
            <h2 className="text-[15px] font-medium tracking-[-0.022em] text-foreground">
              Core principles
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Every primitive in the registry follows four non-negotiable engineering rules.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="single-tile p-4 sm:p-5">
                    <span className="grid size-7 place-items-center rounded-[8px] bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                      <Icon className="size-3.5" strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-3 text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-[1.58] text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Library Structure */}
          <section
            id="architecture"
            className="mt-12 scroll-mt-20 border-t border-black/[0.055] pt-10 dark:border-white/[0.06]"
          >
            <h2 className="text-[15px] font-medium tracking-[-0.022em] text-foreground">
              Library structure
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Assets are organized into six clean pillars — browse all together in{" "}
              <Link href="/library" className="font-medium text-foreground underline underline-offset-4">
                /library
              </Link>{" "}
              or jump straight into any collection below.
            </p>

            <div className="mt-5 divide-y divide-black/[0.05] overflow-hidden rounded-[14px] bg-tile/75 dark:divide-white/[0.06]">
              {PILLAR_LIST.map((p) => {
                const count =
                  p.id === "ai"
                    ? REGISTRY_MANIFEST.filter(isAiRegistryItem).length
                    : REGISTRY_MANIFEST.filter((i) => i.pillar === p.id).length;
                return (
                  <Link
                    key={p.id}
                    href={p.href}
                    onClick={() => playSound("tick")}
                    className="group flex items-center justify-between gap-4 px-4 py-3.5 no-underline transition-colors hover:bg-tile-hover"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-foreground">{p.label}</span>
                        <span className="font-mono text-[10.5px] text-faint-foreground tabular-nums">
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                        {p.description}
                      </p>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-faint-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Quick Answers */}
          <section
            id="faq"
            className="mt-12 scroll-mt-20 border-t border-black/[0.055] pt-10 dark:border-white/[0.06]"
          >
            <h2 className="text-[15px] font-medium tracking-[-0.022em] text-foreground">
              Quick answers
            </h2>

            <div className="mt-4 space-y-4 text-[12.5px] leading-[1.65] text-muted-foreground">
              <div>
                <h3 className="text-[13.5px] font-medium text-foreground">
                  Is this a traditional npm UI library?
                </h3>
                <p className="mt-1">
                  No. Like shadcn/ui, Fade UI distributes clean source files directly into your{" "}
                  <code className="rounded-[4px] bg-tile px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                    src/components/ui
                  </code>{" "}
                  directory so you can inspect, customize, and ship without third-party abstraction layers.
                </p>
              </div>

              <div>
                <h3 className="text-[13.5px] font-medium text-foreground">
                  Does it work with Cursor, Claude Code, and Antigravity?
                </h3>
                <p className="mt-1">
                  Yes. Connect the Fade UI MCP server in one JSON block and your coding agent can
                  search components, read prop schemas, and scaffold matching Tailwind v4 tokens.
                </p>
              </div>
            </div>
          </section>

          {/* Next Link */}
          <div className="mt-12 flex justify-end border-t border-black/[0.055] pt-6 dark:border-white/[0.06]">
            <Link
              href="/docs/installation"
              onClick={() => playSound("tick")}
              className="group flex flex-col items-end rounded-[12px] bg-tile/75 px-4 py-3 text-right no-underline transition-colors hover:bg-tile"
            >
              <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <span>Next</span>
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1 text-[13px] font-medium text-foreground">Installation</span>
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
                <Layers className="size-3 text-[#2563eb]" />
                <span>Stack</span>
              </div>
              <dl className="mt-2.5 space-y-1.5 text-muted-foreground">
                <div className="flex justify-between">
                  <dt>React</dt>
                  <dd className="font-mono text-foreground">19+</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Tailwind</dt>
                  <dd className="font-mono text-foreground">v4</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Motion</dt>
                  <dd className="font-mono text-foreground">v12</dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>
    </WorkspaceShell>
  );
}
