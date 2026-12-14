"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  CornerDownLeft,
  Cpu,
  GitBranch,
  Layers,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import { useStudio } from "@/components/providers/StudioProvider";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";
import { filterRegistry, REGISTRY_MANIFEST } from "@/registry/manifest";
import type { DomainCollection } from "@/registry/types";

const COMPACT_FILTERS: { id: DomainCollection | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ios", label: "iOS" },
  { id: "agents", label: "Agents" },
  { id: "workflows", label: "Workflows" },
  { id: "charts", label: "Charts" },
  { id: "hardware", label: "Hardware" },
  { id: "marketing", label: "Blocks" },
];

function DomainIcon({ domain }: { domain: DomainCollection }) {
  const cls = "size-3.5 text-muted-foreground";
  switch (domain) {
    case "ios":
      return <Smartphone className={cls} strokeWidth={1.6} />;
    case "agents":
      return <Bot className={cls} strokeWidth={1.6} />;
    case "workflows":
      return <GitBranch className={cls} strokeWidth={1.6} />;
    case "charts":
      return <Activity className={cls} strokeWidth={1.6} />;
    case "hardware":
      return <Cpu className={cls} strokeWidth={1.6} />;
    default:
      return <Layers className={cls} strokeWidth={1.6} />;
  }
}

export function SpotlightModal() {
  const router = useRouter();
  const { spotlightOpen, setSpotlightOpen } = useStudio();
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<DomainCollection | "all">("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const results = useMemo(
    () =>
      filterRegistry(REGISTRY_MANIFEST, {
        pillar: "all",
        domain,
        tier: "all",
        query,
      }),
    [domain, query]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, domain, spotlightOpen]);

  useEffect(() => {
    if (!spotlightOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
        playSound("tick");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) =>
          results.length ? (i - 1 + results.length) % results.length : 0
        );
        playSound("tick");
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        playSound("tap");
        setSpotlightOpen(false);
        router.push(`/components/${results[activeIndex].slug}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spotlightOpen, results, activeIndex, router, setSpotlightOpen]);

  const copyCli = (e: React.MouseEvent, slug: string, cmd: string) => {
    e.stopPropagation();
    void navigator.clipboard?.writeText(cmd);
    playSound("copy");
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 1500);
  };

  return (
    <AnimatePresence>
      {spotlightOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={() => setSpotlightOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[11vh] backdrop-blur-[6px]"
        >
          {/* Sleek Double-Bezel Raycast/Linear Spotlight Shell (ZERO native scrollbars!) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -5 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] rounded-[18px] border border-border-strong bg-tile/90 p-[5px] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.34)] backdrop-blur-xl"
          >
            <div className="overflow-hidden rounded-[13px] border border-border bg-surface">
              {/* Top Input Row */}
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Search className="size-4 shrink-0 text-[#2563eb]" strokeWidth={1.75} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search components, workflows, iOS, agents..."
                  className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-faint-foreground"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSpotlightOpen(false)}
                  className="grid size-6 shrink-0 place-items-center rounded-[6px] bg-tile text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              {/* Single-Row Clean Segmented Domain Filter (No Horizontal Scrollbar!) */}
              <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-header px-3 py-2">
                <LayoutGroup id="spotlight-domain-filter">
                  <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto">
                    {COMPACT_FILTERS.map((col) => {
                      const active = domain === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => {
                            setDomain(col.id);
                            playSound("tick");
                          }}
                          className={`relative shrink-0 rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? "text-white"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="spotlight-domain-pill"
                              transition={SPRING_SNAPPY}
                              className="pointer-events-none absolute inset-0 rounded-[6px] bg-[#2563eb]"
                            />
                          )}
                          <span className="relative z-10">{col.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Clean Hidden-Scrollbar Results List */}
              <div className="no-scrollbar max-h-[340px] overflow-y-auto p-1.5">
                {results.length === 0 ? (
                  <div className="py-12 text-center text-[12px] text-muted-foreground">
                    No results for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  results.map((item, idx) => {
                    const isFocused = idx === activeIndex;
                    const isCopied = copiedSlug === item.slug;
                    return (
                      <div
                        key={item.slug}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          playSound("tap");
                          setSpotlightOpen(false);
                          router.push(`/components/${item.slug}`);
                        }}
                        className={`group flex cursor-pointer items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 transition-colors ${
                          isFocused ? "bg-tile" : "hover:bg-tile/60"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="grid size-7 shrink-0 place-items-center rounded-[7px] border border-border bg-surface">
                            <DomainIcon domain={item.domains[0] ?? "marketing"} />
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-[12.5px] font-medium text-foreground">
                                {item.name}
                              </span>
                              <span
                                className={
                                  item.tier === "pro" ? "badge-pro" : "badge-free"
                                }
                              >
                                {item.tier === "pro" ? "Pro" : "Free"}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              {item.summary}
                            </p>
                          </div>
                        </div>

                        {/* Subtle Hover / Active Actions */}
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => copyCli(e, item.slug, item.cliCommand)}
                            className={`inline-flex h-[24px] items-center gap-1 rounded-[6px] border border-border bg-surface px-2 text-[10.5px] font-medium text-muted-foreground transition-opacity hover:border-border-strong hover:text-foreground ${
                              isFocused || isCopied ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="size-3 text-[#10b981]" />
                                <span className="text-foreground">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="size-2.5" />
                                <span>CLI</span>
                              </>
                            )}
                          </button>

                          <span
                            className={`grid size-5 place-items-center text-muted-foreground transition-opacity ${
                              isFocused ? "opacity-100" : "opacity-0"
                            }`}
                          >
                            <ArrowUpRight className="size-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Refined Keyboard-Hint Footer */}
              <div className="flex items-center justify-between border-t border-border bg-surface-header px-3.5 py-2 text-[10.5px] text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded-[4px] border border-border bg-surface px-1 py-[1px] text-[9.5px]">
                      ↑↓
                    </kbd>
                    <span>Navigate</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="inline-flex items-center rounded-[4px] border border-border bg-surface px-1 py-[1px] text-[9.5px]">
                      <CornerDownLeft className="size-2.5" />
                    </kbd>
                    <span>Open</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded-[4px] border border-border bg-surface px-1 py-[1px] text-[9.5px]">
                      Esc
                    </kbd>
                    <span>Close</span>
                  </span>
                </div>
                <span className="tabular-nums">{results.length} results</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
