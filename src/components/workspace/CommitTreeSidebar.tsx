"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Home, PanelLeftClose, Search } from "lucide-react";
import { useStudio } from "@/components/providers/StudioProvider";
import { BrandLogo } from "@/components/ui/BrandMark";
import { playSound } from "@/lib/sound";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/tokens";
import { REGISTRY_MANIFEST } from "@/registry/manifest";
import { PILLAR_LIST, type AssetPillar } from "@/registry/types";

export type ActiveDocSlug = "introduction" | "installation";

const DOC_NODES: { id: ActiveDocSlug; label: string; href: string }[] = [
  { id: "introduction", label: "Introduction", href: "/docs/introduction" },
  { id: "installation", label: "Installation", href: "/docs/installation" },
];

export interface CommitTreeSidebarProps {
  /** Active pillar route or active filter pillar ("all" when on /library with no pillar filter) */
  activePillar?: AssetPillar | "all";
  /** Active item slug when on /components/[slug] */
  activeSlug?: string;
  /** Active documentation page when on /docs/* */
  activeDoc?: ActiveDocSlug;
  /** Controlled search query when on catalog pages; falls back to internal filter */
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onCollapse?: () => void;
  onNavigate?: () => void;
}

export function CommitTreeSidebar({
  activePillar = "all",
  activeSlug,
  activeDoc,
  searchQuery,
  onSearchChange,
  onCollapse,
  onNavigate,
}: CommitTreeSidebarProps) {
  const hoverLayoutId = useId();
  const { setSpotlightOpen } = useStudio();
  const [localSearch, setLocalSearch] = useState("");
  const [collapsedBranches, setCollapsedBranches] = useState<Record<string, boolean>>({});
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const query = searchQuery !== undefined ? searchQuery : localSearch;
  const setQuery = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    else setLocalSearch(val);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const branches = useMemo(() => {
    const AI_EXTRA_SLUGS = new Set([
      "voice-note-recorder",
      "ai-chatbot-block",
      "ai-chat-ui",
      "ai-code-reviewer",
    ]);

    return PILLAR_LIST.map((pillar) => {
      const allItems =
        pillar.id === "ai"
          ? REGISTRY_MANIFEST.filter(
              (item) => item.pillar === "ai" || AI_EXTRA_SLUGS.has(item.slug)
            )
          : REGISTRY_MANIFEST.filter((item) => item.pillar === pillar.id);
      const filteredItems = normalizedQuery
        ? allItems.filter((item) => {
            const hay = `${item.name} ${item.summary} ${item.domains.join(" ")} ${item.slug}`.toLowerCase();
            return hay.includes(normalizedQuery);
          })
        : allItems;

      return {
        pillar,
        totalCount: allItems.length,
        items: filteredItems,
      };
    }).filter((branch) => !normalizedQuery || branch.items.length > 0);
  }, [normalizedQuery]);

  const toggleBranch = (id: AssetPillar) => {
    playSound("tick");
    setCollapsedBranches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isRootActive = !activeSlug && !activeDoc && activePillar === "all";

  const renderHoverBackdrop = (key: string, isActive: boolean) => {
    if (isActive || hoveredKey !== key) return null;
    return (
      <motion.span
        layoutId={`${hoverLayoutId}-row-hover`}
        transition={SPRING_SNAPPY}
        className="pointer-events-none absolute inset-0 rounded-[8px] bg-black/[0.045] dark:bg-white/[0.06]"
      />
    );
  };

  return (
    <div className="flex h-full flex-col px-3 py-3 select-none">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-1.5 pb-3">
        <Link
          href="/"
          onClick={() => {
            playSound("tick");
            onNavigate?.();
          }}
          className="inline-flex items-center text-foreground no-underline"
        >
          <BrandLogo size="sm" showVersion />
        </Link>

        {onCollapse && (
          <button
            type="button"
            aria-label="Collapse sidebar"
            onClick={() => {
              playSound("tick");
              onCollapse();
            }}
            className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            <PanelLeftClose className="size-3.5" strokeWidth={1.7} />
          </button>
        )}
      </div>

      {/* Inline Filter Input + ⌘K Trigger */}
      <div className="mb-3">
        <div className="flex h-8 items-center gap-2 rounded-[9px] border border-black/[0.07] bg-surface px-2.5 text-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors focus-within:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#131317] dark:focus-within:border-white/[0.2]">
          <Search className="size-3 shrink-0 text-faint-foreground" strokeWidth={1.8} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tree..."
            className="w-full min-w-0 bg-transparent text-[11.5px] text-foreground outline-none placeholder:text-faint-foreground"
          />
          <button
            type="button"
            onClick={() => {
              playSound("morph");
              setSpotlightOpen(true);
            }}
            className="shrink-0 cursor-pointer rounded-[4px] bg-black/[0.05] px-1 py-[1px] font-mono text-[9.5px] font-medium text-muted-foreground transition-colors hover:text-foreground dark:bg-white/[0.08]"
          >
            ⌘K
          </button>
        </div>
      </div>

      {/* Scrollable Navigation Rail */}
      <nav
        aria-label="Workspace commit tree"
        onMouseLeave={() => setHoveredKey(null)}
        className="no-scrollbar flex-1 overflow-y-auto pr-0.5 pb-4"
      >
        {/* Home Link */}
        <div className="mb-3">
          <Link
            href="/"
            onMouseEnter={() => setHoveredKey("home")}
            onClick={() => {
              playSound("tick");
              onNavigate?.();
            }}
            className="relative flex items-center gap-2 rounded-[8px] px-2 py-1.5 text-[12px] font-medium text-foreground/80 no-underline transition-colors hover:text-foreground"
          >
            {renderHoverBackdrop("home", false)}
            <Home className="relative z-10 size-3.5 opacity-75" strokeWidth={1.75} />
            <span className="relative z-10">Home</span>
          </Link>
        </div>

        {/* Getting Started Commit Rail */}
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between px-2 text-[10.5px] font-medium text-faint-foreground">
            <span>Get started</span>
            <span className="font-mono text-[10px]">docs</span>
          </div>

          <div>
            {DOC_NODES.map((doc, idx) => {
              const isSelected = activeDoc === doc.id;
              const isFirst = idx === 0;
              const isLast = idx === DOC_NODES.length - 1;
              const rowKey = `doc-${doc.id}`;

              return (
                <Link
                  key={doc.id}
                  href={doc.href}
                  onMouseEnter={() => setHoveredKey(rowKey)}
                  onClick={() => {
                    playSound("tick");
                    onNavigate?.();
                  }}
                  className={`group relative flex h-[30px] items-center justify-between rounded-[8px] pr-2 pl-[28px] text-[12px] no-underline transition-colors ${
                    isSelected
                      ? "bg-black/[0.085] font-semibold text-foreground dark:bg-white/[0.12]"
                      : "font-medium text-foreground/75 hover:text-foreground"
                  }`}
                >
                  {renderHoverBackdrop(rowKey, isSelected)}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 28 30"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[28px] overflow-visible"
                    fill="none"
                  >
                    {!isFirst && (
                      <line
                        x1="12"
                        y1="0"
                        x2="12"
                        y2="12"
                        className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                        strokeWidth="1.25"
                      />
                    )}
                    {!isLast && (
                      <line
                        x1="12"
                        y1="18"
                        x2="12"
                        y2="30"
                        className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                        strokeWidth="1.25"
                      />
                    )}
                    {isSelected && (
                      <motion.circle
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING_SNAPPY}
                        cx="12"
                        cy="15"
                        r="5.5"
                        className="fill-foreground/[0.12]"
                      />
                    )}
                    <circle
                      cx="12"
                      cy="15"
                      r={isSelected ? "2.9" : "2.4"}
                      className={
                        isSelected
                          ? "fill-foreground stroke-foreground"
                          : "fill-[#f4f4f6] stroke-black/32 transition-colors group-hover:stroke-foreground/75 dark:fill-[#0b0b0d] dark:stroke-white/32"
                      }
                      strokeWidth="1.45"
                    />
                  </svg>

                  <span className="relative z-10 truncate">{doc.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Registry Graph Label */}
        <div className="mb-1 flex items-center justify-between px-2 text-[10.5px] font-medium text-faint-foreground">
          <span>Registry graph</span>
          <span className="font-mono text-[10px] tabular-nums">main</span>
        </div>

        {/* Root Trunk Node: All Library */}
        <div className="relative">
          <Link
            href="/library"
            onMouseEnter={() => setHoveredKey("root-library")}
            onClick={() => {
              playSound("tick");
              onNavigate?.();
            }}
            className={`group relative flex h-8 items-center justify-between rounded-[8px] pr-2 pl-[28px] text-[12.5px] tracking-[-0.012em] no-underline transition-colors ${
              isRootActive
                ? "bg-black/[0.085] font-semibold text-foreground dark:bg-white/[0.12]"
                : "font-semibold text-foreground/85 hover:text-foreground"
            }`}
          >
            {renderHoverBackdrop("root-library", isRootActive)}

            <svg
              aria-hidden="true"
              viewBox="0 0 28 32"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[28px] overflow-visible"
              fill="none"
            >
              {branches.length > 0 && (
                <line
                  x1="12"
                  y1="16"
                  x2="12"
                  y2="32"
                  className={
                    isRootActive
                      ? "stroke-foreground/50"
                      : "stroke-black/[0.16] dark:stroke-white/[0.16]"
                  }
                  strokeWidth="1.3"
                />
              )}
              {isRootActive && (
                <motion.circle
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_SNAPPY}
                  cx="12"
                  cy="16"
                  r="6.5"
                  className="fill-foreground/[0.1]"
                />
              )}
              <circle
                cx="12"
                cy="16"
                r="3.25"
                className={
                  isRootActive
                    ? "fill-foreground stroke-foreground"
                    : "fill-[#f4f4f6] stroke-black/40 transition-colors group-hover:stroke-foreground dark:fill-[#0b0b0d] dark:stroke-white/40"
                }
                strokeWidth="1.5"
              />
            </svg>

            <span className="relative z-10 truncate">Library</span>
            <span
              className={`relative z-10 font-mono text-[10px] font-medium tabular-nums ${
                isRootActive ? "text-foreground/80" : "text-muted-foreground"
              }`}
            >
              {REGISTRY_MANIFEST.length}
            </span>
          </Link>
        </div>

        {/* Pillar Branches */}
        {branches.length === 0 ? (
          <div className="px-3 py-6 text-center text-[11px] text-faint-foreground">
            No matching nodes
          </div>
        ) : (
          <div>
            {branches.map((branch, branchIdx) => {
              const isLastBranch = branchIdx === branches.length - 1;
              const isBranchRoute = !activeSlug && !activeDoc && activePillar === branch.pillar.id;
              const hasActiveChild = branch.items.some((i) => i.slug === activeSlug);
              const isBranchActive = isBranchRoute || hasActiveChild;
              const isExpanded =
                normalizedQuery.length > 0
                  ? true
                  : !collapsedBranches[branch.pillar.id];
              const branchRowKey = `branch-${branch.pillar.id}`;

              return (
                <div key={branch.pillar.id} className="relative">
                  {/* Branch Header Row — Highlighted Darker & Slightly Bolder */}
                  <div
                    onMouseEnter={() => setHoveredKey(branchRowKey)}
                    className={`group relative flex h-8 items-center justify-between rounded-[8px] pr-1.5 pl-[36px] transition-colors ${
                      isBranchRoute
                        ? "bg-black/[0.085] text-foreground dark:bg-white/[0.12]"
                        : "text-foreground/85 hover:text-foreground"
                    }`}
                  >
                    {renderHoverBackdrop(branchRowKey, isBranchRoute)}

                    <svg
                      aria-hidden="true"
                      viewBox="0 0 36 32"
                      className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[36px] overflow-visible"
                      fill="none"
                    >
                      <line
                        x1="12"
                        y1="0"
                        x2="12"
                        y2={isLastBranch ? "8" : "32"}
                        className="stroke-black/[0.16] dark:stroke-white/[0.16]"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M 12 4 C 12 12, 24 8, 24 16"
                        className={
                          isBranchActive
                            ? "stroke-foreground/55"
                            : "stroke-black/[0.18] transition-colors group-hover:stroke-foreground/40 dark:stroke-white/[0.18]"
                        }
                        strokeWidth="1.3"
                      />
                      {isExpanded && branch.items.length > 0 && (
                        <line
                          x1="24"
                          y1="19"
                          x2="24"
                          y2="32"
                          className={
                            isBranchActive
                              ? "stroke-foreground/45"
                              : "stroke-black/[0.15] dark:stroke-white/[0.15]"
                          }
                          strokeWidth="1.25"
                        />
                      )}
                      {isBranchRoute && (
                        <motion.circle
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={SPRING_SNAPPY}
                          cx="24"
                          cy="16"
                          r="6"
                          className="fill-foreground/[0.11]"
                        />
                      )}
                      <circle
                        cx="24"
                        cy="16"
                        r="3.1"
                        className={
                          isBranchActive
                            ? "fill-foreground stroke-foreground"
                            : "fill-[#f4f4f6] stroke-black/42 transition-colors group-hover:stroke-foreground dark:fill-[#0b0b0d] dark:stroke-white/42"
                        }
                        strokeWidth="1.55"
                      />
                    </svg>

                    <Link
                      href={branch.pillar.href}
                      onClick={(e) => {
                        if (isBranchRoute) {
                          e.preventDefault();
                          toggleBranch(branch.pillar.id);
                          return;
                        }
                        playSound("tick");
                        onNavigate?.();
                      }}
                      className={`relative z-10 min-w-0 flex-1 truncate py-1 text-[12.5px] tracking-[-0.012em] no-underline transition-colors ${
                        isBranchActive
                          ? "font-semibold text-foreground"
                          : "font-semibold text-foreground/85 group-hover:text-foreground"
                      }`}
                    >
                      {branch.pillar.label}
                    </Link>

                    <div className="relative z-10 flex shrink-0 items-center gap-1">
                      <span
                        className={`text-[10px] font-medium tabular-nums ${
                          isBranchRoute ? "text-foreground/80" : "text-muted-foreground"
                        }`}
                      >
                        {branch.totalCount}
                      </span>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? "Collapse" : "Expand"} ${branch.pillar.label}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleBranch(branch.pillar.id);
                        }}
                        className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]"
                      >
                        <motion.span
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={SPRING_SNAPPY}
                          className="grid place-items-center"
                        >
                          <ChevronRight className="size-3" strokeWidth={1.9} />
                        </motion.span>
                      </button>
                    </div>
                  </div>

                  {/* Animated Collapsible Child Commit Nodes */}
                  <AnimatePresence initial={false}>
                    {isExpanded && branch.items.length > 0 && (
                      <motion.div
                        key="children"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        {branch.items.map((entry, itemIdx) => {
                          const isSelected = activeSlug === entry.slug;
                          const isLastItem = itemIdx === branch.items.length - 1;
                          const itemRowKey = `item-${branch.pillar.id}-${entry.slug}`;

                          return (
                            <Link
                              key={`${branch.pillar.id}-${entry.slug}`}
                              href={`/components/${entry.slug}`}
                              onMouseEnter={() => setHoveredKey(itemRowKey)}
                              onClick={() => {
                                playSound("tick");
                                onNavigate?.();
                              }}
                              className={`group relative flex h-[30px] items-center justify-between rounded-[8px] pr-2 pl-[38px] text-[11.5px] no-underline transition-colors ${
                                isSelected
                                  ? "bg-black/[0.085] font-medium text-foreground dark:bg-white/[0.12]"
                                  : "font-normal text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {renderHoverBackdrop(itemRowKey, isSelected)}

                              <svg
                                aria-hidden="true"
                                viewBox="0 0 38 30"
                                className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[38px] overflow-visible"
                                fill="none"
                              >
                                {!isLastBranch && (
                                  <line
                                    x1="12"
                                    y1="0"
                                    x2="12"
                                    y2="30"
                                    className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                                    strokeWidth="1.25"
                                  />
                                )}

                                <line
                                  x1="24"
                                  y1="0"
                                  x2="24"
                                  y2="12.5"
                                  className={
                                    isBranchActive
                                      ? "stroke-foreground/40"
                                      : "stroke-black/[0.15] dark:stroke-white/[0.15]"
                                  }
                                  strokeWidth="1.25"
                                />

                                {!isLastItem && (
                                  <line
                                    x1="24"
                                    y1="17.5"
                                    x2="24"
                                    y2="30"
                                    className={
                                      isBranchActive
                                        ? "stroke-foreground/40"
                                        : "stroke-black/[0.15] dark:stroke-white/[0.15]"
                                    }
                                    strokeWidth="1.25"
                                  />
                                )}

                                <line
                                  x1="27"
                                  y1="15"
                                  x2="32"
                                  y2="15"
                                  className={
                                    isSelected
                                      ? "stroke-foreground/65"
                                      : "stroke-black/[0.12] transition-colors group-hover:stroke-foreground/40 dark:stroke-white/[0.14]"
                                  }
                                  strokeWidth="1.2"
                                />

                                {isSelected && (
                                  <motion.circle
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={SPRING_SNAPPY}
                                    cx="24"
                                    cy="15"
                                    r="5.5"
                                    className="fill-foreground/[0.12]"
                                  />
                                )}

                                <circle
                                  cx="24"
                                  cy="15"
                                  r={isSelected ? "2.8" : "2.35"}
                                  className={
                                    isSelected
                                      ? "fill-foreground stroke-foreground"
                                      : "fill-[#f4f4f6] stroke-black/28 transition-colors group-hover:stroke-foreground/70 dark:fill-[#0b0b0d] dark:stroke-white/28"
                                  }
                                  strokeWidth="1.4"
                                />
                              </svg>

                              <span className="relative z-10 truncate">{entry.name}</span>

                              <span
                                className={`relative z-10 ml-2 shrink-0 font-mono text-[9.5px] capitalize transition-opacity ${
                                  isSelected
                                    ? "text-foreground/65 opacity-100"
                                    : "text-faint-foreground opacity-0 group-hover:opacity-100"
                                }`}
                              >
                                {entry.tier}
                              </span>
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </nav>

      {/* Bottom Compact Status Footer */}
      <div className="mt-2 flex items-center justify-between border-t border-black/[0.055] px-1.5 pt-2.5 font-mono text-[10px] text-faint-foreground dark:border-white/[0.07]">
        <span>React 19 · TW4</span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground/55" />
          <span>MCP</span>
        </span>
      </div>
    </div>
  );
}
