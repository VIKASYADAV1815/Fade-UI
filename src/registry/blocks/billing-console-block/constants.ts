import type {
  ApiKeyItem,
  ApiKeyScope,
  BillingCycle,
  InvoiceItem,
  PlanId,
  UsageMeterItem,
} from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 500,
  damping: 34,
  mass: 0.72,
};

export const SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

export const PLANS: Record<
  PlanId,
  {
    name: string;
    badge: string;
    monthlySeatPrice: number;
    annualSeatPrice: number;
    reqLimitMillion: number;
    bandwidthGb: number;
    includedSeats: number;
  }
> = {
  pro: {
    name: "Pro Registry",
    badge: "Pro",
    monthlySeatPrice: 24,
    annualSeatPrice: 19,
    reqLimitMillion: 2.5,
    bandwidthGb: 500,
    includedSeats: 10,
  },
  studio: {
    name: "Studio Team",
    badge: "Studio",
    monthlySeatPrice: 36,
    annualSeatPrice: 29,
    reqLimitMillion: 10.0,
    bandwidthGb: 2000,
    includedSeats: 25,
  },
};

export function computeMonthlyTotal(
  planId: PlanId,
  cycle: BillingCycle,
  seats: number
): number {
  const plan = PLANS[planId];
  const perSeat =
    cycle === "annual" ? plan.annualSeatPrice : plan.monthlySeatPrice;
  return perSeat * seats;
}

export function computeUsageMeters(
  planId: PlanId,
  seats: number
): UsageMeterItem[] {
  const plan = PLANS[planId];
  const reqUsed = planId === "studio" ? 4.82 : 1.74;
  const reqPct = Math.min(98, Math.round((reqUsed / plan.reqLimitMillion) * 100));

  const bwUsed = planId === "studio" ? 640 : 342;
  const bwPct = Math.min(98, Math.round((bwUsed / plan.bandwidthGb) * 100));

  const seatCap = Math.max(plan.includedSeats, seats);
  const seatPct = Math.min(100, Math.round((seats / seatCap) * 100));

  return [
    {
      id: "requests",
      label: "Registry API requests",
      usedLabel: `${reqUsed.toFixed(2)}M`,
      limitLabel: `${plan.reqLimitMillion.toFixed(1)}M`,
      pct: reqPct,
      warnThreshold: 82,
    },
    {
      id: "bandwidth",
      label: "Edge CDN bandwidth",
      usedLabel: `${bwUsed} GB`,
      limitLabel: `${plan.bandwidthGb} GB`,
      pct: bwPct,
      warnThreshold: 82,
    },
    {
      id: "seats",
      label: "Provisioned team seats",
      usedLabel: `${seats} active`,
      limitLabel: `${seatCap} cap`,
      pct: seatPct,
      warnThreshold: 90,
    },
  ];
}

export const SCOPE_META: Record<
  ApiKeyScope,
  { dot: string; badgeClass: string }
> = {
  "Read + Write": {
    dot: "#2563eb",
    badgeClass:
      "bg-blue-500/[0.1] text-blue-700 dark:bg-blue-400/[0.13] dark:text-blue-300",
  },
  "Read-only": {
    dot: "#10b981",
    badgeClass:
      "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/[0.13] dark:text-emerald-300",
  },
  MCP: {
    dot: "#d97706",
    badgeClass:
      "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.14] dark:text-amber-300",
  },
};

export const INITIAL_API_KEYS: ApiKeyItem[] = [
  {
    id: "key-1",
    name: "Production Registry",
    prefix: "fd_live_98a4",
    secretTail: "3f1c",
    fullToken: "fd_live_98a4k29m7x1q4v8b3f1c",
    scope: "Read + Write",
    lastUsed: "2m ago",
    requests24h: "41.2k",
  },
  {
    id: "key-2",
    name: "GitHub CI Pipeline",
    prefix: "fd_live_42c1",
    secretTail: "9a0e",
    fullToken: "fd_live_42c1p80n5r2d6w3z9a0e",
    scope: "Read-only",
    lastUsed: "18m ago",
    requests24h: "12.8k",
  },
  {
    id: "key-3",
    name: "Local MCP Agent Bridge",
    prefix: "fd_mcp_71d8",
    secretTail: "6b4f",
    fullToken: "fd_mcp_71d8t33k9h4m2c8v6b4f",
    scope: "MCP",
    lastUsed: "4m ago",
    requests24h: "6.4k",
  },
  {
    id: "key-4",
    name: "Staging Edge Preview",
    prefix: "fd_test_15e2",
    secretTail: "8d2a",
    fullToken: "fd_test_15e2y66j1p9s4n7r8d2a",
    scope: "Read-only",
    lastUsed: "3h ago",
    requests24h: "1.9k",
  },
];

export const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: "inv-2026-12",
    code: "INV-2026-12",
    period: "Dec 14 – Jan 14",
    issuedAt: "Dec 14, 2026",
    status: "pending",
    amount: 228,
    cardLast4: "4242",
    lines: [
      { label: "Pro Registry · 12 seats (Annual)", amount: 228 },
      { label: "Edge CDN Bandwidth (Included)", amount: 0 },
    ],
  },
  {
    id: "inv-2026-11",
    code: "INV-2026-11",
    period: "Nov 14 – Dec 14",
    issuedAt: "Nov 14, 2026",
    status: "paid",
    amount: 228,
    cardLast4: "4242",
    lines: [
      { label: "Pro Registry · 12 seats (Annual)", amount: 228 },
      { label: "Edge CDN Bandwidth (Included)", amount: 0 },
    ],
  },
  {
    id: "inv-2026-10",
    code: "INV-2026-10",
    period: "Oct 14 – Nov 14",
    issuedAt: "Oct 14, 2026",
    status: "paid",
    amount: 190,
    cardLast4: "4242",
    lines: [
      { label: "Pro Registry · 10 seats (Annual)", amount: 190 },
      { label: "MCP Agent Bridge Add-on", amount: 0 },
    ],
  },
  {
    id: "inv-2026-09",
    code: "INV-2026-09",
    period: "Sep 14 – Oct 14",
    issuedAt: "Sep 14, 2026",
    status: "paid",
    amount: 190,
    cardLast4: "4242",
    lines: [
      { label: "Pro Registry · 10 seats (Annual)", amount: 190 },
      { label: "Edge CDN Bandwidth (Included)", amount: 0 },
    ],
  },
  {
    id: "inv-2026-08",
    code: "INV-2026-08",
    period: "Aug 14 – Sep 14",
    issuedAt: "Aug 14, 2026",
    status: "paid",
    amount: 152,
    cardLast4: "4242",
    lines: [
      { label: "Pro Registry · 8 seats (Annual)", amount: 152 },
      { label: "Edge CDN Bandwidth (Included)", amount: 0 },
    ],
  },
];

export function generateApiKey(name: string, scope: ApiKeyScope): ApiKeyItem {
  const chars = "abcdef0123456789";
  const rand = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const kind = scope === "MCP" ? "fd_mcp_" : "fd_live_";
  const head = `${kind}${rand(4)}`;
  const tail = rand(4);
  return {
    id: `key-${Date.now()}`,
    name,
    prefix: head,
    secretTail: tail,
    fullToken: `${head}${rand(12)}${tail}`,
    scope,
    lastUsed: "Just now",
    requests24h: "0",
  };
}
