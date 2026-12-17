import { REGISTRY_MANIFEST } from "@/registry/manifest";
import {
  DOMAIN_COLLECTIONS,
  isAiRegistryItem,
  PILLAR_LIST,
  type AssetPillar,
  type DomainCollection,
} from "@/registry/types";

export interface CollectionDirectoryCard {
  id: string;
  kind: "pillar" | "domain";
  title: string;
  subtitle: string;
  count: number;
  countLabel: string;
  previewSlug: string;
  heightClass: string;
  href: string;
  filterDomain?: DomainCollection;
}

const PILLAR_UI_META: Record<
  AssetPillar,
  { subtitle: string; heightClass: string }
> = {
  components: {
    subtitle: "Interactive React & Motion primitives",
    heightClass: "min-h-[188px]",
  },
  ai: {
    subtitle: "Composers, chat inputs & agent surfaces",
    heightClass: "min-h-[208px]",
  },
  charts: {
    subtitle: "Minimal 2D & 3D charts and spatial graphs",
    heightClass: "min-h-[212px]",
  },
  workflows: {
    subtitle: "Branching graphs, circuits & traces",
    heightClass: "min-h-[214px]",
  },
  blocks: {
    subtitle: "Editorial heroes & showcase sections",
    heightClass: "min-h-[200px]",
  },
  illustrations: {
    subtitle: "Code-driven animated React visuals",
    heightClass: "min-h-[218px]",
  },
  screens: {
    subtitle: "Complete multi-pane workspace shells",
    heightClass: "min-h-[206px]",
  },
};

const DOMAIN_UI_META: Partial<
  Record<DomainCollection, { title: string; subtitle: string; heightClass: string }>
> = {
  charts: {
    title: "Dither & Telemetry",
    subtitle: "Halftone SVG plots & wave tick meters",
    heightClass: "min-h-[220px]",
  },
  agents: {
    title: "AI & Agent Gates",
    subtitle: "Tool approvals, citations & run traces",
    heightClass: "min-h-[204px]",
  },
  ios: {
    title: "Apple & iOS Surfaces",
    subtitle: "Dynamic capsules & spring controls",
    heightClass: "min-h-[188px]",
  },
  hardware: {
    title: "Hardware Controls",
    subtitle: "Keycap detents & acoustic feedback",
    heightClass: "min-h-[196px]",
  },
  workflows: {
    title: "Circuits & Timelines",
    subtitle: "SVG comet traces & commit graphs",
    heightClass: "min-h-[214px]",
  },
  marketing: {
    title: "Editorial & SaaS",
    subtitle: "Heroes, bentos & fading CTAs",
    heightClass: "min-h-[192px]",
  },
};

/** Hand-picked so no two cards show the same thing */
const CARD_PREVIEWS: Record<string, string> = {
  "pillar-components": "smart-code-diff",
  "pillar-ai": "ai-prompt-composer",
  "pillar-workflows": "agent-run-pipeline",
  "pillar-blocks": "ai-chatbot-block",
  "pillar-illustrations": "ai-prompt-lens",
  "domain-ios": "dynamic-island",
  "domain-agents": "agent-model-arena",
  "domain-workflows": "agent-waterfall-trace",
  "domain-charts": "analytics-overview-block",
  "domain-hardware": "mechanical-keyboard",
  "domain-marketing": "editorial-bento-block",
};

/**
 * Auto-generates every showcaseable category (all 5 Pillars + active Domain Collections)
 * directly from PILLAR_LIST, DOMAIN_COLLECTIONS, and REGISTRY_MANIFEST.
 */
export function getAutoCollectionCards(): CollectionDirectoryCard[] {
  const pillarCards: CollectionDirectoryCard[] = PILLAR_LIST.map((p) => {
    const matching =
      p.id === "ai"
        ? REGISTRY_MANIFEST.filter(isAiRegistryItem)
        : REGISTRY_MANIFEST.filter((item) => item.pillar === p.id);
    const count = matching.length;
    const singular =
      p.id === "screens"
        ? "Template"
        : p.id === "ai"
          ? "AI Item"
          : p.label.replace(/s$/, "");
    const plural = p.id === "ai" ? "AI Items" : p.label;
    const meta = PILLAR_UI_META[p.id];

    return {
      id: `pillar-${p.id}`,
      kind: "pillar",
      title: p.label,
      subtitle: meta?.subtitle ?? p.description,
      count,
      countLabel:
        count === 0
          ? `0 ${plural} · Ready`
          : `${count} ${count === 1 ? singular : plural}`,
      previewSlug: CARD_PREVIEWS[`pillar-${p.id}`] ?? matching[0]?.slug ?? `pillar:${p.id}`,
      heightClass: meta?.heightClass ?? "min-h-[200px]",
      href: p.href,
    };
  });

  const domainCards: CollectionDirectoryCard[] = DOMAIN_COLLECTIONS.filter(
    (col): col is (typeof DOMAIN_COLLECTIONS)[number] & { id: DomainCollection } =>
      col.id !== "all"
  )
    .map((col) => {
      const matching = REGISTRY_MANIFEST.filter((item) => item.domains.includes(col.id));
      if (matching.length === 0) return null;

      const meta = DOMAIN_UI_META[col.id];

      return {
        id: `domain-${col.id}`,
        kind: "domain" as const,
        title: meta?.title ?? col.label,
        subtitle: meta?.subtitle ?? col.description,
        count: matching.length,
        countLabel: `${matching.length} ${matching.length === 1 ? "Item" : "Items"}`,
        previewSlug: CARD_PREVIEWS[`domain-${col.id}`] ?? matching[0].slug,
        heightClass: meta?.heightClass ?? "min-h-[204px]",
        href: `/library?domain=${col.id}`,
        filterDomain: col.id,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return [...pillarCards, ...domainCards];
}
