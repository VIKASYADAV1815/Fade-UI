export type AssetPillar =
  | "components"
  | "ai"
  | "charts"
  | "workflows"
  | "blocks"
  | "illustrations"
  | "screens";

export type AiSubCategory =
  | "all"
  | "components"
  | "blocks"
  | "workflows"
  | "illustrations";

export type DomainCollection =
  | "ios"
  | "agents"
  | "workflows"
  | "charts"
  | "hardware"
  | "marketing";

export type IllustrationCategory =
  | "ai"
  | "messaging"
  | "billing"
  | "tasks"
  | "flows"
  | "security"
  | "growth";

export type AccessTier = "free" | "pro";

export interface RegistryItem {
  slug: string;
  name: string;
  summary: string;
  pillar: AssetPillar;
  domains: DomainCollection[];
  illustrationCategory?: IllustrationCategory;
  tier: AccessTier;
  hasSound?: boolean;
  hasPhysics?: boolean;
  isNew?: boolean;
  cliCommand: string;
  mcpPrompt: string;
  dependencies?: string[];
  files: string[];
}

export interface RegistryFilterState {
  pillar: AssetPillar | "all";
  domain: DomainCollection | "all";
  tier: AccessTier | "all";
  onlySound?: boolean;
  onlyPhysics?: boolean;
  query?: string;
}

export interface PillarMeta {
  id: AssetPillar | "all";
  label: string;
  href: string;
  heading: string;
  description: string;
}

export const ASSET_PILLARS: PillarMeta[] = [
  {
    id: "all",
    label: "All",
    href: "/library",
    heading: "Fade UI Library",
    description:
      "Every interactive component, branching workflow, page block, illustration, and template in one unified workspace.",
  },
  {
    id: "components",
    label: "Components",
    href: "/components",
    heading: "Components",
    description:
      "Apple-grade interactive primitives, silky fade transitions, vapor dissolve, and micro-widgets built for React 19.",
  },
  {
    id: "ai",
    label: "AI",
    href: "/ai",
    heading: "AI",
    description:
      "Prompt composers, model switchers, streaming inputs, agent workflows, and AI chat surfaces unified in one category.",
  },
  {
    id: "charts",
    label: "Charts & Graphs",
    href: "/charts",
    heading: "Charts & Graphs",
    description:
      "Minimal, physics-driven 2D and 3D interactive charts, spatial graphs, and telemetry visualizations with tactile micro-acoustics.",
  },
  {
    id: "workflows",
    label: "Workflows",
    href: "/workflows",
    heading: "Workflows",
    description:
      "Interactive node canvases, branching model fallback traces, and physics-tuned SVG circuit flows.",
  },
  {
    id: "blocks",
    label: "Blocks",
    href: "/blocks",
    heading: "Blocks",
    description:
      "Editorial hero sections, product showcases, and high-craft marketing blocks ready to drop into any layout.",
  },
  {
    id: "illustrations",
    label: "Illustrations",
    href: "/illustrations",
    heading: "Illustrations",
    description:
      "Lightweight, code-driven animated product illustrations built in React and SVG — zero heavy video assets.",
  },
  {
    id: "screens",
    label: "Templates",
    href: "/templates",
    heading: "Templates",
    description:
      "Complete multi-pane application shells and studio screens wired with consistent elevation and keyboard flows.",
  },
];

export const PILLAR_LIST = ASSET_PILLARS.filter(
  (p): p is PillarMeta & { id: AssetPillar } => p.id !== "all"
);

export function getPillarMeta(id: AssetPillar | "all"): PillarMeta {
  return ASSET_PILLARS.find((p) => p.id === id) ?? ASSET_PILLARS[0];
}

export const DOMAIN_COLLECTIONS: {
  id: DomainCollection | "all";
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: "all",
    label: "All Collections",
    shortLabel: "All",
    description: "Everything across the studio",
  },
  {
    id: "ios",
    label: "iOS & Apple",
    shortLabel: "iOS",
    description: "Dynamic Island, Spatial Glass, Spotlight, Docks & Widgets",
  },
  {
    id: "agents",
    label: "AI & Agents",
    shortLabel: "AI Agents",
    description: "Run traces, tool approvals, reasoning streams & orbits",
  },
  {
    id: "workflows",
    label: "Workflows & Flows",
    shortLabel: "Workflows",
    description: "Pan/zoom node canvases, circuit beams & git graphs",
  },
  {
    id: "charts",
    label: "Data & Charts",
    shortLabel: "Charts",
    description: "Dithered area plots, crosshair milestones & tick meters",
  },
  {
    id: "hardware",
    label: "Hardware & Controls",
    shortLabel: "Hardware",
    description: "Keycap detent controls, tick meters & subtle Web Audio",
  },
  {
    id: "marketing",
    label: "SaaS & Marketing",
    shortLabel: "Marketing",
    description: "Editorial heroes, living bentos & spring pricing",
  },
];

export const ILLUSTRATION_CATEGORIES: {
  id: IllustrationCategory | "all";
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "All Illustrations", shortLabel: "All" },
  { id: "ai", label: "AI & Prompts", shortLabel: "AI" },
  { id: "messaging", label: "Messaging", shortLabel: "Messaging" },
  { id: "billing", label: "Docs & Billing", shortLabel: "Billing" },
  { id: "tasks", label: "Tasks & Schedule", shortLabel: "Tasks" },
  { id: "flows", label: "Flows & Systems", shortLabel: "Flows" },
  { id: "security", label: "Security & Auth", shortLabel: "Security" },
  { id: "growth", label: "Growth & Metrics", shortLabel: "Growth" },
];

export const AI_SUBCATEGORIES: {
  id: AiSubCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "All AI", shortLabel: "All" },
  { id: "components", label: "AI Components", shortLabel: "Components" },
  { id: "blocks", label: "AI Blocks", shortLabel: "Blocks" },
  { id: "workflows", label: "AI Workflows", shortLabel: "Workflows" },
  { id: "illustrations", label: "AI Illustrations", shortLabel: "Illustrations" },
];

export function isAiRegistryItem(item: RegistryItem): boolean {
  return (
    item.pillar === "ai" ||
    item.domains.includes("agents") ||
    item.illustrationCategory === "ai"
  );
}

export function getAiSubCategory(
  item: RegistryItem
): Exclude<AiSubCategory, "all"> {
  if (item.pillar === "ai" || item.pillar === "components") return "components";
  if (item.pillar === "blocks") return "blocks";
  if (item.pillar === "workflows") return "workflows";
  return "illustrations";
}
