import type {
  ComparisonFeatureRow,
  CurrencyCode,
  FeatureCategoryId,
  PlanColumn,
} from "./types";

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string }
> = {
  USD: { symbol: "$", rate: 1, label: "USD" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR" },
  INR: { symbol: "₹", rate: 84, label: "INR" },
};

export const PLAN_COLUMNS: PlanColumn[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Core primitives for personal builds",
    monthlyUsd: 0,
    annualMonthlyUsd: 0,
    ctaLabel: "Start Free",
    ctaSelectedLabel: "Current Plan",
    supportsSeats: false,
  },
  {
    id: "pro",
    name: "Fade Pro",
    tagline: "Full registry, 3D charts & dashboards",
    badge: "Recommended",
    monthlyUsd: 29,
    annualMonthlyUsd: 23,
    ctaLabel: "Select Pro",
    ctaSelectedLabel: "Pro Selected",
    supportsSeats: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Org-wide governance & custom SLA",
    monthlyUsd: 79,
    annualMonthlyUsd: 64,
    ctaLabel: "Select Scale",
    ctaSelectedLabel: "Scale Selected",
    supportsSeats: true,
  },
];

export const CATEGORY_TABS: { id: FeatureCategoryId; label: string }[] = [
  { id: "all", label: "All Features" },
  { id: "registry", label: "Registry & CLI" },
  { id: "physics", label: "Physics & Charts" },
  { id: "security", label: "Security & SLA" },
];

export const COMPARISON_FEATURES: ComparisonFeatureRow[] = [
  {
    id: "f_components",
    label: "Shadcn CLI Registry Access",
    hint: "Install clean source files directly into src/components/ with zero runtime package lock-in.",
    category: "registry",
    starter: "41 free blocks",
    pro: "All 110+ items",
    enterprise: "Unlimited + private",
  },
  {
    id: "f_dashboards",
    label: "Full-Height Workspace Blocks",
    hint: "AI FinOps, MRR Billing, Cloud Edge, Crypto Treasury, Live Orders, and People Ops blocks.",
    category: "registry",
    starter: false,
    pro: true,
    enterprise: true,
  },
  {
    id: "f_figma",
    label: "Figma Variables & Design Tokens",
    hint: "Synced light/obsidian 3-tone surface tokens, spacing grid, and spring easing specs.",
    category: "registry",
    starter: "Basic tokens",
    pro: "Full token sync",
    enterprise: "Multi-brand tokens",
  },
  {
    id: "f_mcp",
    label: "MCP AI Agent Install Prompts",
    hint: "Structured MCP manifests and prompt snippets ready for Cursor, Claude Code & Antigravity.",
    category: "registry",
    starter: true,
    pro: true,
    enterprise: true,
  },
  {
    id: "f_dispersion",
    label: "Fade Dispersion Physics Engine",
    hint: "GPU-accelerated canvas particle dissolve & vapor transition helpers (fade-dispersion.ts).",
    category: "physics",
    starter: "Standard",
    pro: "Full custom physics",
    enterprise: "Custom shaders",
  },
  {
    id: "f_charts",
    label: "3D Isometric & Liquid Spline Charts",
    hint: "Interactive hover scrubbers, range drag deltas, 3D/2D toggles, and odometer numerals.",
    category: "physics",
    starter: "2D basics",
    pro: "All 12 charts",
    enterprise: "All + bespoke",
  },
  {
    id: "f_acoustics",
    label: "Web Audio Micro-Acoustics",
    hint: "Synthesized tactile clicks, ticks, morph sweeps, and confirmation chimes (zero audio MP3s).",
    category: "physics",
    starter: false,
    pro: true,
    enterprise: true,
  },
  {
    id: "f_license",
    label: "Commercial Projects & Client Sites",
    hint: "Deploy unlimited production apps, client deliverables, or internal enterprise consoles.",
    category: "security",
    starter: "Personal only",
    pro: "Unlimited commercial",
    enterprise: "Global multi-org",
  },
  {
    id: "f_sso",
    label: "SAML SSO, Audit Logs & SOC2",
    hint: "Hardware passkey enforcement, org seat provisioning, and signed registry checksums.",
    category: "security",
    starter: false,
    pro: false,
    enterprise: true,
  },
  {
    id: "f_support",
    label: "Priority Slack & Design Reviews",
    hint: "Direct engineering guidance from the Fade UI core maintainers with 4h response SLA.",
    category: "security",
    starter: "Community",
    pro: "48h email",
    enterprise: "Dedicated Slack",
  },
];
