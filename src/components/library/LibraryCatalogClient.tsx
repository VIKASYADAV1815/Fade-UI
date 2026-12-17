"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import {
  ArrowUpRight,
  Columns2,
  Columns3,
  Grid2x2,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Volume2,
  Waves,
  X,
} from "lucide-react";
import { renderRegistryPreview } from "@/components/detail/RegistrySandbox";
import { WorkspaceShell, type BreadcrumbSegment } from "@/components/workspace/WorkspaceShell";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";
import {
  getAutoCollectionCards,
  type CollectionDirectoryCard,
} from "@/registry/collections";
import { filterRegistry, REGISTRY_MANIFEST } from "@/registry/manifest";
import {
  AI_SUBCATEGORIES,
  ASSET_PILLARS,
  DOMAIN_COLLECTIONS,
  getAiSubCategory,
  getPillarMeta,
  ILLUSTRATION_CATEGORIES,
  isAiRegistryItem,
  type AccessTier,
  type AiSubCategory,
  type AssetPillar,
  type DomainCollection,
  type IllustrationCategory,
  type RegistryItem,
} from "@/registry/types";

interface LibraryCatalogClientProps {
  /** When set (e.g. on /components or /blocks), locks the page to single-item borderless tiles for that pillar */
  lockedPillar?: AssetPillar;
}

type LibraryViewMode = "collections" | "items";
type GridColumns = 1 | 2 | 3;

const GRID_STORAGE_KEY = "tactile-grid-cols";

/** Generous variable height per single component with zero text overlap */
const SINGLE_TILE_HEIGHT: Record<string, string> = {
  "core-stack": "min-h-[210px]",
  "confetti-button": "min-h-[195px]",
  "tag-input": "min-h-[195px]",
  "signature-pad": "min-h-[240px]",
  "stack-carousel": "min-h-[270px]",
  "smart-code-diff": "min-h-[275px]",
  "event-scheduler": "min-h-[275px]",
  "dynamic-checkout": "min-h-[300px]",
  "apple-notifications": "min-h-[300px]",
  "kanban-board": "min-h-[280px]",
  "dynamic-island": "min-h-[290px]",
  "gravity-toast-stack": "min-h-[250px]",
  "file-tree": "min-h-[285px]",
  "comment-thread": "min-h-[295px]",
  "pocket-wallet": "min-h-[300px]",
  "mechanical-keyboard": "min-h-[225px]",
  "agent-run-pipeline": "min-h-[300px]",
  "agent-branch-timeline": "min-h-[305px]",
  "agent-waterfall-trace": "min-h-[290px]",
  "agent-state-loop": "min-h-[265px]",
  "agent-context-router": "min-h-[268px]",
  "agent-model-arena": "min-h-[272px]",
  "agent-approval-gate": "min-h-[278px]",
  "agent-memory-graph": "min-h-[295px]",
  "milestone-task-card": "min-h-[290px]",
  "editorial-bento-block": "min-h-[295px]",
  "ai-chatbot-block": "min-h-[285px]",
  "ai-chat-ui": "min-h-[290px]",
  "task-manager-block": "min-h-[290px]",
  "analytics-overview-block": "min-h-[290px]",
  "onboarding-flow-block": "min-h-[290px]",
  "billing-console-block": "min-h-[290px]",
  "inbox-workspace-block": "min-h-[290px]",
  "calendar-schedule-block": "min-h-[290px]",
  "ai-prompt-lens": "min-h-[268px]",
  "inline-mention-card": "min-h-[245px]",
  "invoice-sheet-stack": "min-h-[288px]",
  "kanban-drop-vignette": "min-h-[275px]",
  "voice-waveform-card": "min-h-[250px]",
  "usage-flow-bridge": "min-h-[300px]",
  "webhook-retry-card": "min-h-[268px]",
  "calendar-invite-card": "min-h-[245px]",
  "search-index-tilt": "min-h-[278px]",
  "memory-context-tilt": "min-h-[272px]",
  "token-diff-tooltip": "min-h-[268px]",
  "shortcut-command-dock": "min-h-[248px]",
  "notification-dismiss-card": "min-h-[272px]",
  "api-rate-shield": "min-h-[252px]",
  "mobile-compose-sheet": "min-h-[304px]",
  "timeline-poll-strip": "min-h-[248px]",
  "file-upload-pill": "min-h-[215px]",
  "passkey-vault-card": "min-h-[272px]",
  "conversion-lift-card": "min-h-[258px]",
  "role-access-card": "min-h-[225px]",
  "deploy-region-strip": "min-h-[205px]",
  "ai-translate-card": "min-h-[248px]",
  "brand-integrations-card": "min-h-[268px]",
  "commit-branch-tree": "min-h-[272px]",
  "ai-model-selector": "min-h-[268px]",
  "agent-node-flow": "min-h-[242px]",
  "edge-observatory-map": "min-h-[258px]",
  "editorial-studio-card": "min-h-[248px]",
  "agent-trace-inspector": "min-h-[268px]",
  "agent-activity-stack": "min-h-[262px]",
  "secret-env-vault": "min-h-[268px]",
  "ecosystem-flower-grid": "min-h-[246px]",
  "macbook-deploy-peek": "min-h-[240px]",
  "cli-terminal-peek": "min-h-[236px]",
  "mobile-checkout-peek": "min-h-[268px]",
  "perspective-analytics-deck": "min-h-[262px]",
  "hold-confirm-button": "min-h-[270px]",
  "usage-tier-slider": "min-h-[268px]",
  "tear-confirm-ticket": "min-h-[278px]",
  "voice-note-recorder": "min-h-[225px]",
  "file-upload-dropzone": "min-h-[265px]",
  "ai-prompt-composer": "min-h-[280px]",
  "ai-citation": "min-h-[268px]",
  "ai-thinking-stream": "min-h-[268px]",
  "ai-command-search": "min-h-[272px]",
  "ai-inline-rewrite": "min-h-[260px]",
  "ai-tool-call": "min-h-[268px]",
  "ai-voice-orb": "min-h-[268px]",
  "ai-context-window": "min-h-[246px]",
  "ai-artifact-workbench": "min-h-[280px]",
  "ai-prompt-enhancer": "min-h-[252px]",
  "ai-automation-flow": "min-h-[268px]",
  "ai-code-reviewer": "min-h-[268px]",
};

function distributeIntoColumns<T>(items: T[], columnCount: number): T[][] {
  const cols: T[][] = Array.from({ length: columnCount }, () => []);
  items.forEach((item, index) => {
    cols[index % columnCount].push(item);
  });
  return cols;
}

export function LibraryCatalogClient({ lockedPillar }: LibraryCatalogClientProps) {
  const layoutId = useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialPillar =
    lockedPillar ?? ((searchParams.get("pillar") as AssetPillar | "all") || "all");
  const initialDomain = (searchParams.get("domain") as DomainCollection | "all") || "all";
  const initialTier = (searchParams.get("tier") as AccessTier | "all") || "all";
  const initialSound = searchParams.get("sound") === "1";
  const initialPhysics = searchParams.get("physics") === "1";
  const initialQuery = searchParams.get("q") ?? "";
  const initialViewParam = searchParams.get("view") as LibraryViewMode | null;

  const hasInitialActiveFilter =
    Boolean(lockedPillar) ||
    initialPillar !== "all" ||
    initialDomain !== "all" ||
    initialTier !== "all" ||
    initialSound ||
    initialPhysics ||
    initialQuery.trim().length > 0;

  const [viewMode, setViewMode] = useState<LibraryViewMode>(
    lockedPillar
      ? "items"
      : initialViewParam === "items" || hasInitialActiveFilter
        ? "items"
        : "collections"
  );

  const [gridCols, setGridCols] = useState<GridColumns>(3);
  const [viewportMaxCols, setViewportMaxCols] = useState<GridColumns>(3);
  const [pillar, setPillar] = useState<AssetPillar | "all">(initialPillar);
  const [domain, setDomain] = useState<DomainCollection | "all">(initialDomain);
  const [illustrationCat, setIllustrationCat] = useState<IllustrationCategory | "all">(
    (searchParams.get("cat") as IllustrationCategory | "all") || "all"
  );
  const [aiSubCat, setAiSubCat] = useState<AiSubCategory>(
    (searchParams.get("ai") as AiSubCategory) || "all"
  );
  const [tier, setTier] = useState<AccessTier | "all">(initialTier);
  const [onlySound, setOnlySound] = useState<boolean>(initialSound);
  const [onlyPhysics, setOnlyPhysics] = useState<boolean>(initialPhysics);
  const [query, setQuery] = useState<string>(initialQuery);

  // Track responsive viewport breakpoint once so each catalog preview mounts only ONCE (3x lighter DOM)
  useEffect(() => {
    const mqXl = window.matchMedia("(min-width: 1280px)");
    const mqSm = window.matchMedia("(min-width: 640px)");
    const syncCols = () => {
      if (mqXl.matches) setViewportMaxCols(3);
      else if (mqSm.matches) setViewportMaxCols(2);
      else setViewportMaxCols(1);
    };
    syncCols();
    mqXl.addEventListener("change", syncCols);
    mqSm.addEventListener("change", syncCols);
    return () => {
      mqXl.removeEventListener("change", syncCols);
      mqSm.removeEventListener("change", syncCols);
    };
  }, []);

  // Restore saved grid column preference (1, 2, or 3)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GRID_STORAGE_KEY);
      if (saved === "1" || saved === "2" || saved === "3") {
        setGridCols(Number(saved) as GridColumns);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateGridCols = (cols: GridColumns) => {
    setGridCols(cols);
    playSound("tick");
    try {
      window.localStorage.setItem(GRID_STORAGE_KEY, String(cols));
    } catch {
      // Ignore storage errors
    }
  };

  const effectivePillar: AssetPillar | "all" = lockedPillar ?? pillar;

  const hasFilters =
    (!lockedPillar && pillar !== "all") ||
    domain !== "all" ||
    illustrationCat !== "all" ||
    aiSubCat !== "all" ||
    tier !== "all" ||
    onlySound ||
    onlyPhysics ||
    query.trim().length > 0;

  const showingCollections = !lockedPillar && viewMode === "collections" && !hasFilters;

  useEffect(() => {
    const params = new URLSearchParams();
    if (!lockedPillar && pillar !== "all") params.set("pillar", pillar);
    if (domain !== "all") params.set("domain", domain);
    if (illustrationCat !== "all") params.set("cat", illustrationCat);
    if (aiSubCat !== "all") params.set("ai", aiSubCat);
    if (tier !== "all") params.set("tier", tier);
    if (onlySound) params.set("sound", "1");
    if (onlyPhysics) params.set("physics", "1");
    if (query.trim()) params.set("q", query.trim());
    if (!lockedPillar && !hasFilters && viewMode === "items") params.set("view", "items");

    const qs = params.toString();
    const base = pathname || "/library";
    router.replace(qs ? `${base}?${qs}` : base, { scroll: false });
  }, [
    lockedPillar,
    pillar,
    domain,
    illustrationCat,
    aiSubCat,
    tier,
    onlySound,
    onlyPhysics,
    query,
    viewMode,
    hasFilters,
    pathname,
    router,
  ]);

  const pillarScopedItems = useMemo(() => {
    if (effectivePillar === "all") return REGISTRY_MANIFEST;
    if (effectivePillar === "ai") return REGISTRY_MANIFEST.filter(isAiRegistryItem);
    return REGISTRY_MANIFEST.filter((i) => i.pillar === effectivePillar);
  }, [effectivePillar]);

  const items = useMemo(() => {
    const base = filterRegistry(REGISTRY_MANIFEST, {
      pillar: effectivePillar,
      domain,
      tier,
      onlySound,
      onlyPhysics,
      query,
    });
    if (effectivePillar === "illustrations" && illustrationCat !== "all") {
      return base.filter((i) => i.illustrationCategory === illustrationCat);
    }
    if (effectivePillar === "ai" && aiSubCat !== "all") {
      return base.filter((i) => getAiSubCategory(i) === aiSubCat);
    }
    return base;
  }, [effectivePillar, domain, illustrationCat, aiSubCat, tier, onlySound, onlyPhysics, query]);

  const aiSubCategoryCounts = useMemo(() => {
    const aiItems = REGISTRY_MANIFEST.filter(isAiRegistryItem);
    const counts: Record<string, number> = { all: aiItems.length };
    for (const sub of AI_SUBCATEGORIES) {
      if (sub.id === "all") continue;
      counts[sub.id] = aiItems.filter((i) => getAiSubCategory(i) === sub.id).length;
    }
    return counts;
  }, []);

  const illustrationCategoryCounts = useMemo(() => {
    const illItems = REGISTRY_MANIFEST.filter((i) => i.pillar === "illustrations");
    const counts: Record<string, number> = { all: illItems.length };
    for (const cat of ILLUSTRATION_CATEGORIES) {
      if (cat.id === "all") continue;
      counts[cat.id] = illItems.filter((i) => i.illustrationCategory === cat.id).length;
    }
    return counts;
  }, []);

  const collectionCards = useMemo(() => getAutoCollectionCards(), []);

  const pillarCounts = useMemo(() => {
    const map: Record<string, number> = { all: REGISTRY_MANIFEST.length };
    for (const p of ASSET_PILLARS) {
      if (p.id === "all") continue;
      map[p.id] =
        p.id === "ai"
          ? REGISTRY_MANIFEST.filter(isAiRegistryItem).length
          : REGISTRY_MANIFEST.filter((i) => i.pillar === p.id).length;
    }
    return map;
  }, []);

  const availableDomains = useMemo(() => {
    return DOMAIN_COLLECTIONS.filter((col) => {
      if (col.id === "all") return true;
      return pillarScopedItems.some((i) => i.domains.includes(col.id as DomainCollection));
    });
  }, [pillarScopedItems]);

  const activeMeta = getPillarMeta(effectivePillar);

  const resetAll = () => {
    if (!lockedPillar) setPillar("all");
    setDomain("all");
    setIllustrationCat("all");
    setAiSubCat("all");
    setTier("all");
    setOnlySound(false);
    setOnlyPhysics(false);
    setQuery("");
    playSound("tick");
  };

  const breadcrumbs: BreadcrumbSegment[] = lockedPillar
    ? [
        { label: "fade ui", href: "/" },
        { label: "Library", href: "/library" },
        { label: activeMeta.label },
      ]
    : pillar !== "all"
      ? [
          { label: "fade ui", href: "/" },
          { label: "Library", href: "/library" },
          { label: activeMeta.label },
        ]
      : [
          { label: "fade ui", href: "/" },
          { label: "Library" },
        ];

  /* ==========================================================================
     CARD A: DOUBLE-BOX FRAMED COLLECTION CARD (Zero Gradients, Crisp Surfaces, Safe Role Wrapper)
     ========================================================================== */
  const renderCollectionCard = (card: CollectionDirectoryCard) => {
    const handleOpen = () => {
      playSound("tap");
      if (card.kind === "pillar") {
        router.push(card.href);
        return;
      }
      if (card.filterDomain) setDomain(card.filterDomain);
      setViewMode("items");
    };

    return (
      <div
        key={card.id}
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="group flex w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[16px] border border-black/[0.08] bg-tile/80 p-[3.5px] text-left transition-colors duration-150 hover:border-black/[0.13] hover:bg-tile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 dark:border-white/[0.065] dark:bg-[#0e0e10] dark:hover:border-white/[0.11] dark:hover:bg-[#111114]"
      >
        {/* Top Editorial Collection Label + Count */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-2.5">
          <div className="min-w-0">
            <h2 className="truncate text-[13.5px] font-medium leading-[1.3] tracking-[-0.016em] text-foreground">
              {card.title}
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="shrink-0 whitespace-nowrap tabular-nums">{card.countLabel}</span>
              <span className="opacity-35">·</span>
              <span className="truncate">{card.subtitle}</span>
            </div>
          </div>

          <span className="grid size-6 shrink-0 place-items-center text-faint-foreground transition-colors group-hover:text-foreground">
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
          </span>
        </div>

        {/* Bottom Inner Crisp Bordered Preview Box */}
        <div
          className={`flex w-full items-center justify-center overflow-hidden rounded-[12.5px] border border-black/[0.055] bg-surface px-3.5 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.025)] dark:border-white/[0.05] dark:bg-[#09090b] dark:shadow-none ${
            gridCols === 1 ? "min-h-[276px]" : card.heightClass
          }`}
        >
          <div className="pointer-events-none flex w-full min-w-0 items-center justify-center overflow-hidden">
            {renderRegistryPreview(card.previewSlug, {
              compact: true,
              interactive: false,
              soundEnabled: false,
            })}
          </div>
        </div>
      </div>
    );
  };

  /* ==========================================================================
     CARD B: LIGHTWEIGHT NON-INTERACTIVE SINGLE-COMPONENT TILE (Fast 60fps Catalog)
     ========================================================================== */
  const renderSingleItemTile = (item: RegistryItem) => {
    const pillarMeta = getPillarMeta(item.pillar);
    const heightClass =
      gridCols === 1
        ? "min-h-[312px]"
        : SINGLE_TILE_HEIGHT[item.slug] ?? "min-h-[256px]";

    return (
      <Link
        key={item.slug}
        href={`/components/${item.slug}`}
        onClick={() => playSound("tap")}
        className={`single-tile group relative flex w-full min-w-0 flex-col justify-between overflow-hidden p-3.5 no-underline ${heightClass}`}
      >
        {/* Reserved Top Safe Zone — Quiet Category Meta Left + Free/Pro Badge Top-Right */}
        <div className="flex h-5 shrink-0 items-center justify-between gap-2 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          <span className="truncate text-[10.5px] font-medium text-muted-foreground">
            {pillarMeta.label} ·{" "}
            <span className="capitalize">
              {item.illustrationCategory ?? item.domains[0]}
            </span>
          </span>
          <span className={item.tier === "pro" ? "badge-pro shrink-0" : "badge-free shrink-0"}>
            {item.tier === "pro" ? "Pro" : "Free"}
          </span>
        </div>

        {/* Center Static Lightweight Preview — Isolated & Non-Interactive for Zero Lag */}
        <div className="pointer-events-none relative z-10 flex w-full min-w-0 flex-1 select-none items-center justify-center overflow-hidden py-4 [contain:layout_style_paint]">
          {renderRegistryPreview(item.slug, {
            compact: true,
            interactive: false,
            soundEnabled: false,
          })}
        </div>

        {/* Reserved Bottom Safe Zone — Light Frosted Blur Veil + Subtle Rise */}
        <div className="-mx-3.5 -mb-3.5 flex min-h-[48px] shrink-0 translate-y-1 items-end justify-between gap-3 bg-tile/90 px-3.5 pb-3 pt-2.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 dark:bg-[#0b0b0d]/90">
          <div className="min-w-0">
            <h2 className="truncate text-[12.5px] font-medium leading-tight tracking-[-0.015em] text-foreground">
              {item.name}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-tight text-muted-foreground">
              {item.summary}
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
            <span>View</span>
            <ArrowUpRight className="size-3" strokeWidth={1.75} />
          </span>
        </div>
      </Link>
    );
  };

  /* Single-mount masonry according to active viewport & user GridColumns (1, 2, or 3) */
  function renderMasonry<T>(list: T[], renderFn: (entry: T) => React.ReactNode) {
    const activeCols = Math.min(gridCols, viewportMaxCols) as GridColumns;

    if (activeCols === 1) {
      return (
        <div className="flex w-full min-w-0 flex-col gap-1">
          {list.map((entry) => renderFn(entry))}
        </div>
      );
    }

    const cols = distributeIntoColumns(list, activeCols);
    return (
      <div
        className={
          activeCols === 2
            ? "grid w-full min-w-0 grid-cols-2 items-start gap-1"
            : "grid w-full min-w-0 grid-cols-3 items-start gap-1"
        }
      >
        {cols.map((col, idx) => (
          <div key={idx} className="flex min-w-0 flex-col gap-1">
            {col.map((entry) => renderFn(entry))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <WorkspaceShell
      activePillar={effectivePillar}
      breadcrumbs={breadcrumbs}
      searchQuery={query}
      onSearchChange={setQuery}
    >
      <main className="w-full flex-1 pb-12 pt-5">
        {/* Crisp Editorial Page Header */}
        <div className="flex flex-col justify-between gap-3 px-4 pb-4 sm:px-6 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[21px] font-medium leading-[1.2] tracking-[-0.026em] text-foreground sm:text-[23px]">
                {activeMeta.heading}
              </h1>
              <span className="rounded-[6px] bg-tile px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                {showingCollections ? `${collectionCards.length} collections` : items.length}
              </span>
              {effectivePillar === "illustrations" && (
                <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-black/[0.06] bg-surface px-2.5 py-0.5 text-[11px] font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-transparent dark:bg-[#191920] dark:shadow-none">
                  <span className="size-1.5 rounded-full bg-brand" />
                  <span
                    className="text-shimmer"
                    style={{ animationDuration: "2.6s" }}
                  >
                    Open any card for micro-interactions
                  </span>
                </span>
              )}
            </div>
            <p className="mt-1.5 max-w-[540px] text-[13px] leading-[1.58] text-muted-foreground">
              {activeMeta.description}
            </p>
          </div>

          {/* Right Header Controls: Collections/Items Switch + Grid Column Density (1 · 2 · 3) */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-end">
            {!lockedPillar && (
              <LayoutGroup id={`${layoutId}-viewmode`}>
                <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {(
                    [
                      { id: "collections", label: "Collections", icon: LayoutGrid },
                      { id: "items", label: "All Items", icon: Grid2x2 },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active =
                      mode.id === "collections" ? showingCollections : !showingCollections;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          if (mode.id === "collections") {
                            resetAll();
                            setViewMode("collections");
                          } else {
                            setViewMode("items");
                            playSound("tick");
                          }
                        }}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutId}-view-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                          />
                        )}
                        <Icon className="relative z-10 size-3" strokeWidth={1.75} />
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            )}

            {/* Live Grid Column Switcher (1 · 2 · 3 Columns) */}
            <LayoutGroup id={`${layoutId}-gridcols`}>
              <div
                aria-label="Grid columns"
                className="hidden items-center gap-0.5 rounded-[9px] bg-black/[0.04] p-0.5 sm:inline-flex dark:bg-white/[0.05]"
              >
                {(
                  [
                    { count: 1 as const, label: "1", icon: Square, title: "1 column" },
                    { count: 2 as const, label: "2", icon: Columns2, title: "2 columns" },
                    { count: 3 as const, label: "3", icon: Columns3, title: "3 columns" },
                  ]
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = gridCols === opt.count;
                  return (
                    <button
                      key={opt.count}
                      type="button"
                      title={opt.title}
                      aria-label={opt.title}
                      onClick={() => updateGridCols(opt.count)}
                      className={`relative inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] px-2 font-mono text-[10.5px] font-medium transition-colors ${
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${layoutId}-grid-thumb`}
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                        />
                      )}
                      <Icon className="relative z-10 size-3" strokeWidth={1.75} />
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </div>

        {/* Compact Filter Toolbar */}
        <div className="mb-1.5 flex flex-col gap-2 border-y border-black/[0.05] px-4 py-2.5 sm:px-6 dark:border-white/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {!lockedPillar ? (
              <LayoutGroup id={`${layoutId}-pillars`}>
                <div className="no-scrollbar inline-flex items-center gap-0.5 overflow-x-auto rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {ASSET_PILLARS.map((p) => {
                    const active = pillar === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPillar(p.id);
                          setDomain("all");
                          if (p.id !== "all") setViewMode("items");
                          playSound("tick");
                        }}
                        className={`relative shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutId}-pillar-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{p.label}</span>
                          <span className="font-mono text-[10px] opacity-55 tabular-nums">
                            {pillarCounts[p.id] ?? 0}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            ) : lockedPillar === "ai" ? (
              <LayoutGroup id={`${layoutId}-ai-subcats`}>
                <div className="no-scrollbar inline-flex items-center gap-0.5 overflow-x-auto rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {AI_SUBCATEGORIES.filter(
                    (sub) => sub.id === "all" || (aiSubCategoryCounts[sub.id] ?? 0) > 0
                  ).map((sub) => {
                    const active = aiSubCat === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setAiSubCat(sub.id);
                          playSound("tick");
                        }}
                        className={`relative shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutId}-aisub-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{sub.shortLabel}</span>
                          <span className="text-[10px] opacity-55 tabular-nums">
                            {aiSubCategoryCounts[sub.id] ?? 0}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            ) : lockedPillar === "illustrations" ? (
              <LayoutGroup id={`${layoutId}-illustration-cats`}>
                <div className="no-scrollbar inline-flex items-center gap-0.5 overflow-x-auto rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {ILLUSTRATION_CATEGORIES.filter(
                    (cat) => cat.id === "all" || (illustrationCategoryCounts[cat.id] ?? 0) > 0
                  ).map((cat) => {
                    const active = illustrationCat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setIllustrationCat(cat.id);
                          playSound("tick");
                        }}
                        className={`relative shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutId}-illcat-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{cat.shortLabel}</span>
                          <span className="text-[10px] opacity-55 tabular-nums">
                            {illustrationCategoryCounts[cat.id] ?? 0}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            ) : (
              <LayoutGroup id={`${layoutId}-domains-primary`}>
                <div className="no-scrollbar inline-flex items-center gap-0.5 overflow-x-auto rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {availableDomains.map((col) => {
                    const active = domain === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          setDomain(col.id);
                          playSound("tick");
                        }}
                        className={`relative shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutId}-domain-thumb`}
                            transition={SPRING_SNAPPY}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#222229]"
                          />
                        )}
                        <span className="relative z-10">{col.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center rounded-[8px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                {(["all", "free", "pro"] as const).map((t) => {
                  const active = tier === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTier(t);
                        if (t !== "all") setViewMode("items");
                        playSound("tick");
                      }}
                      className={`cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] font-medium capitalize transition-colors ${
                        active
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t === "all" ? "All" : t}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setOnlySound((s) => {
                    const next = !s;
                    if (next) setViewMode("items");
                    return next;
                  });
                  playSound("tick");
                }}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-medium transition-colors ${
                  onlySound
                    ? "bg-foreground text-background"
                    : "bg-black/[0.04] text-muted-foreground hover:text-foreground dark:bg-white/[0.05]"
                }`}
              >
                <Volume2 className="size-3" />
                <span>Sound</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOnlyPhysics((p) => {
                    const next = !p;
                    if (next) setViewMode("items");
                    return next;
                  });
                  playSound("tick");
                }}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-medium transition-colors ${
                  onlyPhysics
                    ? "bg-foreground text-background"
                    : "bg-black/[0.04] text-muted-foreground hover:text-foreground dark:bg-white/[0.05]"
                }`}
              >
                <Waves className="size-3" />
                <span>Physics</span>
              </button>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
                >
                  <X className="size-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {!lockedPillar && !showingCollections && availableDomains.length > 2 && (
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pt-0.5">
              {availableDomains.map((col) => {
                const active = domain === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setDomain(col.id);
                      playSound("tick");
                    }}
                    className={`shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? "bg-black/[0.075] text-foreground dark:bg-white/[0.11]"
                        : "text-muted-foreground hover:bg-black/[0.035] hover:text-foreground dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    {col.shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* VIEW 1 & VIEW 2: Tight 4px Edge-Matched Card Grid */}
        <div className="px-1.5 pt-0.5">
          {showingCollections ? (
            renderMasonry(collectionCards, renderCollectionCard)
          ) : items.length === 0 ? (
            <div className="single-tile flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
              <SlidersHorizontal className="size-4 text-muted-foreground" />
              <div className="mt-2.5 text-[14px] font-medium text-foreground">
                {REGISTRY_MANIFEST.length === 0
                  ? `${activeMeta.label} is ready for your first item`
                  : "No items match these filters"}
              </div>
              <p className="mt-1 max-w-[420px] text-[12px] leading-[1.6] text-muted-foreground">
                {REGISTRY_MANIFEST.length === 0
                  ? "Dummy templates have been cleared. Register your real components in src/registry/manifest.ts and previews in RegistrySandbox.tsx to populate this catalog automatically."
                  : "Clear a pillar, collection, or search filter to browse everything."}
              </p>
              {REGISTRY_MANIFEST.length > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-surface px-3 text-[11.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-opacity hover:opacity-85 dark:bg-[#1b1b20]"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset filters</span>
                </button>
              )}
            </div>
          ) : (
            renderMasonry(items, renderSingleItemTile)
          )}
        </div>
      </main>
    </WorkspaceShell>
  );
}
