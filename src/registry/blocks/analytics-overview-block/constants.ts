import type {
  AttributionRow,
  AttributionTab,
  ChartPoint,
  EnvironmentId,
  MetricId,
  MetricSnapshot,
  TelemetryEvent,
  TimeframeKey,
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

export const ENVIRONMENTS: {
  id: EnvironmentId;
  label: string;
  regionHint: string;
  multiplier: number;
  latencyOffset: number;
}[] = [
  {
    id: "production",
    label: "Production",
    regionHint: "Global · 14 PoPs",
    multiplier: 1,
    latencyOffset: 0,
  },
  {
    id: "edge",
    label: "Edge Network",
    regionHint: "Anycast · 38 PoPs",
    multiplier: 0.64,
    latencyOffset: -11,
  },
  {
    id: "staging",
    label: "Staging API",
    regionHint: "US-East · Preview",
    multiplier: 0.18,
    latencyOffset: 14,
  },
];

export const TIMEFRAMES: { id: TimeframeKey; label: string; periodNote: string }[] = [
  { id: "24h", label: "24h", periodNote: "vs previous 24 hours" },
  { id: "7d", label: "7d", periodNote: "vs previous 7 days" },
  { id: "30d", label: "30d", periodNote: "vs previous 30 days" },
];

const LABELS_BY_TIMEFRAME: Record<TimeframeKey, { label: string; timestamp: string }[]> = {
  "24h": [
    { label: "00:00", timestamp: "Today, 00:00 UTC" },
    { label: "02:00", timestamp: "Today, 02:00 UTC" },
    { label: "04:00", timestamp: "Today, 04:00 UTC" },
    { label: "06:00", timestamp: "Today, 06:00 UTC" },
    { label: "08:00", timestamp: "Today, 08:00 UTC" },
    { label: "10:00", timestamp: "Today, 10:00 UTC" },
    { label: "12:00", timestamp: "Today, 12:00 UTC" },
    { label: "14:00", timestamp: "Today, 14:00 UTC" },
    { label: "16:00", timestamp: "Today, 16:00 UTC" },
    { label: "18:00", timestamp: "Today, 18:00 UTC" },
    { label: "20:00", timestamp: "Today, 20:00 UTC" },
    { label: "22:00", timestamp: "Today, 22:00 UTC" },
  ],
  "7d": [
    { label: "Mon", timestamp: "Mon · 09:00" },
    { label: "Mon PM", timestamp: "Mon · 21:00" },
    { label: "Tue", timestamp: "Tue · 09:00" },
    { label: "Tue PM", timestamp: "Tue · 21:00" },
    { label: "Wed", timestamp: "Wed · 09:00" },
    { label: "Wed PM", timestamp: "Wed · 21:00" },
    { label: "Thu", timestamp: "Thu · 09:00" },
    { label: "Thu PM", timestamp: "Thu · 21:00" },
    { label: "Fri", timestamp: "Fri · 09:00" },
    { label: "Fri PM", timestamp: "Fri · 21:00" },
    { label: "Sat", timestamp: "Sat · 12:00" },
    { label: "Sun", timestamp: "Sun · 18:00" },
  ],
  "30d": [
    { label: "Nov 15", timestamp: "Nov 15" },
    { label: "Nov 18", timestamp: "Nov 18" },
    { label: "Nov 21", timestamp: "Nov 21" },
    { label: "Nov 24", timestamp: "Nov 24" },
    { label: "Nov 27", timestamp: "Nov 27" },
    { label: "Nov 30", timestamp: "Nov 30" },
    { label: "Dec 02", timestamp: "Dec 02" },
    { label: "Dec 04", timestamp: "Dec 04" },
    { label: "Dec 07", timestamp: "Dec 07" },
    { label: "Dec 09", timestamp: "Dec 09" },
    { label: "Dec 12", timestamp: "Dec 12" },
    { label: "Dec 14", timestamp: "Dec 14" },
  ],
};

function makeSeries(
  tf: TimeframeKey,
  values: number[],
  prevValues: number[],
  scale = 1,
  offset = 0,
  decimals = 0
): ChartPoint[] {
  const labels = LABELS_BY_TIMEFRAME[tf];
  const factor = Math.pow(10, decimals);
  return labels.map((meta, i) => ({
    label: meta.label,
    timestamp: meta.timestamp,
    value: Math.max(
      1,
      Math.round((values[i] * scale + offset) * factor) / factor
    ),
    previous: Math.max(
      1,
      Math.round((prevValues[i] * scale + offset) * factor) / factor
    ),
  }));
}

const BASE_SERIES: Record<
  TimeframeKey,
  Record<
    MetricId,
    {
      value: number;
      deltaPct: number;
      curr: number[];
      prev: number[];
      caption: string;
    }
  >
> = {
  "24h": {
    revenue: {
      value: 14820,
      deltaPct: 12.4,
      curr: [920, 860, 790, 940, 1180, 1420, 1510, 1390, 1680, 1840, 1720, 1960],
      prev: [840, 810, 770, 860, 1020, 1210, 1310, 1280, 1410, 1520, 1490, 1610],
      caption: "Net settled invoices",
    },
    workspaces: {
      value: 1648,
      deltaPct: 8.6,
      curr: [980, 910, 870, 1040, 1290, 1480, 1560, 1520, 1610, 1690, 1630, 1740],
      prev: [920, 880, 830, 960, 1140, 1320, 1400, 1380, 1460, 1510, 1490, 1550],
      caption: "Active sessions today",
    },
    latency: {
      value: 36,
      deltaPct: -14.2,
      curr: [44, 42, 41, 40, 43, 39, 37, 38, 35, 34, 36, 33],
      prev: [48, 47, 46, 45, 46, 44, 43, 45, 42, 41, 42, 40],
      caption: "Global edge median p99",
    },
    conversion: {
      value: 6.42,
      deltaPct: 4.8,
      curr: [5.4, 5.5, 5.3, 5.7, 6.0, 6.2, 6.1, 6.4, 6.5, 6.7, 6.6, 6.8],
      prev: [5.2, 5.1, 5.2, 5.4, 5.5, 5.7, 5.8, 5.9, 6.0, 6.1, 6.0, 6.2],
      caption: "Free to Pro checkout",
    },
  },
  "7d": {
    revenue: {
      value: 64940,
      deltaPct: 16.8,
      curr: [7400, 7950, 8420, 8180, 9260, 9610, 10120, 9840, 10890, 11420, 10960, 12180],
      prev: [6800, 7100, 7350, 7280, 7920, 8240, 8610, 8480, 9100, 9450, 9120, 9820],
      caption: "Weekly recurring net",
    },
    workspaces: {
      value: 3924,
      deltaPct: 11.3,
      curr: [2840, 2960, 3120, 3090, 3310, 3440, 3580, 3510, 3740, 3880, 3820, 4010],
      prev: [2620, 2690, 2790, 2810, 2940, 3040, 3160, 3120, 3290, 3380, 3360, 3490],
      caption: "Weekly active teams",
    },
    latency: {
      value: 38,
      deltaPct: -9.5,
      curr: [45, 43, 44, 41, 40, 41, 39, 38, 37, 38, 36, 35],
      prev: [47, 46, 46, 45, 44, 45, 44, 43, 42, 43, 41, 41],
      caption: "7-day rolling p99",
    },
    conversion: {
      value: 6.84,
      deltaPct: 7.1,
      curr: [5.9, 6.0, 6.2, 6.1, 6.5, 6.6, 6.8, 6.7, 7.0, 7.2, 7.1, 7.4],
      prev: [5.6, 5.7, 5.8, 5.8, 6.0, 6.1, 6.2, 6.2, 6.4, 6.5, 6.4, 6.6],
      caption: "Trial activation rate",
    },
  },
  "30d": {
    revenue: {
      value: 148920,
      deltaPct: 21.4,
      curr: [9400, 10200, 10850, 11400, 11120, 12350, 13100, 12780, 14120, 14680, 15240, 16480],
      prev: [8200, 8650, 9100, 9450, 9320, 10150, 10680, 10420, 11240, 11790, 12180, 12950],
      caption: "Monthly net volume",
    },
    workspaces: {
      value: 4812,
      deltaPct: 18.2,
      curr: [3380, 3510, 3640, 3780, 3720, 3980, 4160, 4210, 4430, 4590, 4680, 4890],
      prev: [2980, 3060, 3150, 3220, 3250, 3380, 3510, 3590, 3740, 3860, 3940, 4080],
      caption: "Active paying orgs",
    },
    latency: {
      value: 39,
      deltaPct: -12.8,
      curr: [48, 46, 45, 44, 43, 42, 40, 41, 39, 38, 37, 36],
      prev: [52, 50, 49, 48, 48, 47, 46, 46, 45, 44, 44, 43],
      caption: "30-day global p99",
    },
    conversion: {
      value: 7.18,
      deltaPct: 9.4,
      curr: [6.0, 6.2, 6.3, 6.5, 6.4, 6.8, 7.0, 6.9, 7.2, 7.4, 7.5, 7.7],
      prev: [5.6, 5.7, 5.8, 5.9, 6.0, 6.1, 6.2, 6.2, 6.4, 6.5, 6.6, 6.7],
      caption: "30-day Pro conversion",
    },
  },
};

export function getMetricsFor(
  timeframe: TimeframeKey,
  envId: EnvironmentId
): MetricSnapshot[] {
  const env = ENVIRONMENTS.find((e) => e.id === envId) ?? ENVIRONMENTS[0];
  const base = BASE_SERIES[timeframe];

  const revScale = env.multiplier;
  const wsScale = env.multiplier;
  const latOff = env.latencyOffset;
  const convDelta = envId === "edge" ? 0.34 : envId === "staging" ? -1.1 : 0;

  return [
    {
      id: "revenue",
      label: "Gross Revenue",
      shortLabel: "Revenue",
      value: Math.round(base.revenue.value * revScale),
      prefix: "$",
      decimals: 0,
      deltaPct: base.revenue.deltaPct,
      caption: base.revenue.caption,
      sparkline: base.revenue.curr,
      series: makeSeries(timeframe, base.revenue.curr, base.revenue.prev, revScale, 0, 0),
    },
    {
      id: "workspaces",
      label: "Active Workspaces",
      shortLabel: "Workspaces",
      value: Math.max(120, Math.round(base.workspaces.value * wsScale)),
      decimals: 0,
      deltaPct: base.workspaces.deltaPct,
      caption: base.workspaces.caption,
      sparkline: base.workspaces.curr,
      series: makeSeries(timeframe, base.workspaces.curr, base.workspaces.prev, wsScale, 0, 0),
    },
    {
      id: "latency",
      label: "Edge P99 Latency",
      shortLabel: "Latency",
      value: Math.max(18, base.latency.value + latOff),
      suffix: "ms",
      decimals: 0,
      deltaPct: base.latency.deltaPct,
      invertDelta: true,
      caption: base.latency.caption,
      sparkline: base.latency.curr,
      series: makeSeries(timeframe, base.latency.curr, base.latency.prev, 1, latOff, 0),
    },
    {
      id: "conversion",
      label: "Pro Conversion",
      shortLabel: "Conversion",
      value: Math.max(2.1, Number((base.conversion.value + convDelta).toFixed(2))),
      suffix: "%",
      decimals: 2,
      deltaPct: base.conversion.deltaPct,
      caption: base.conversion.caption,
      sparkline: base.conversion.curr,
      series: makeSeries(timeframe, base.conversion.curr, base.conversion.prev, 1, convDelta, 2),
    },
  ];
}

export const ATTRIBUTION_DATA: Record<
  TimeframeKey,
  Record<AttributionTab, AttributionRow[]>
> = {
  "24h": {
    channels: [
      { id: "cli", label: "Direct CLI Registry", sharePct: 44, volume: "1,120", delta: "+14%", positive: true },
      { id: "docs", label: "Organic Documentation", sharePct: 29, volume: "742", delta: "+8%", positive: true },
      { id: "gh", label: "GitHub Repository", sharePct: 17, volume: "438", delta: "+5%", positive: true },
      { id: "mcp", label: "MCP Agent Installs", sharePct: 10, volume: "256", delta: "+22%", positive: true },
    ],
    regions: [
      { id: "use", label: "US-East · Virginia", sharePct: 41, volume: "24ms", delta: "-4ms", positive: true },
      { id: "euw", label: "EU-West · Frankfurt", sharePct: 28, volume: "31ms", delta: "-2ms", positive: true },
      { id: "aps", label: "AP-South · Mumbai", sharePct: 19, volume: "42ms", delta: "-6ms", positive: true },
      { id: "usw", label: "US-West · Oregon", sharePct: 12, volume: "29ms", delta: "+1ms", positive: false },
    ],
  },
  "7d": {
    channels: [
      { id: "cli", label: "Direct CLI Registry", sharePct: 47, volume: "8,420", delta: "+18%", positive: true },
      { id: "docs", label: "Organic Documentation", sharePct: 26, volume: "4,610", delta: "+9%", positive: true },
      { id: "gh", label: "GitHub Repository", sharePct: 16, volume: "2,890", delta: "+4%", positive: true },
      { id: "mcp", label: "MCP Agent Installs", sharePct: 11, volume: "1,940", delta: "+31%", positive: true },
    ],
    regions: [
      { id: "use", label: "US-East · Virginia", sharePct: 39, volume: "25ms", delta: "-3ms", positive: true },
      { id: "euw", label: "EU-West · Frankfurt", sharePct: 30, volume: "32ms", delta: "-5ms", positive: true },
      { id: "aps", label: "AP-South · Mumbai", sharePct: 20, volume: "41ms", delta: "-8ms", positive: true },
      { id: "usw", label: "US-West · Oregon", sharePct: 11, volume: "28ms", delta: "-1ms", positive: true },
    ],
  },
  "30d": {
    channels: [
      { id: "cli", label: "Direct CLI Registry", sharePct: 49, volume: "34.2k", delta: "+24%", positive: true },
      { id: "docs", label: "Organic Documentation", sharePct: 25, volume: "17.4k", delta: "+12%", positive: true },
      { id: "gh", label: "GitHub Repository", sharePct: 15, volume: "10.6k", delta: "+7%", positive: true },
      { id: "mcp", label: "MCP Agent Installs", sharePct: 11, volume: "7.8k", delta: "+46%", positive: true },
    ],
    regions: [
      { id: "use", label: "US-East · Virginia", sharePct: 38, volume: "26ms", delta: "-5ms", positive: true },
      { id: "euw", label: "EU-West · Frankfurt", sharePct: 31, volume: "33ms", delta: "-4ms", positive: true },
      { id: "aps", label: "AP-South · Mumbai", sharePct: 21, volume: "43ms", delta: "-9ms", positive: true },
      { id: "usw", label: "US-West · Oregon", sharePct: 10, volume: "29ms", delta: "-2ms", positive: true },
    ],
  },
};

export const INITIAL_EVENTS: TelemetryEvent[] = [
  {
    id: "evt-101",
    category: "upgrade",
    title: "Studio License · Northstar Labs",
    meta: "$490 annual · 12 engineering seats",
    timeAgo: "2m ago",
    region: "US-East",
    traceId: "tr_8f92c1a",
    impact: "+$490 MRR",
    detail: "Instant Stripe webhook verified and registry token provisioned across 12 seats.",
  },
  {
    id: "evt-102",
    category: "deploy",
    title: "Canary v2.4.8 promoted globally",
    meta: "38 edge nodes · zero cold starts",
    timeAgo: "11m ago",
    region: "Global",
    traceId: "tr_7b40e2d",
    impact: "-6ms p99",
    detail: "Brotli-11 static registry bundles passed synthetic health checks across all PoPs.",
  },
  {
    id: "evt-103",
    category: "alert",
    title: "Brief p99 drift on Frankfurt edge",
    meta: "Peaked at 64ms · auto-rebalanced",
    timeAgo: "24m ago",
    region: "EU-West",
    traceId: "tr_6a18f9b",
    impact: "Resolved",
    detail: "Upstream TLS pool warmed automatically; p99 returned to 31ms baseline in 18s.",
  },
  {
    id: "evt-104",
    category: "upgrade",
    title: "Pro Registry · Studio Kova",
    meta: "$149 lifetime · MCP token active",
    timeAgo: "41m ago",
    region: "EU-West",
    traceId: "tr_5c04a7e",
    impact: "+$149 net",
    detail: "Customer installed 6 blocks via CLI within 4 minutes of license activation.",
  },
  {
    id: "evt-105",
    category: "deploy",
    title: "CDN cache warmed for @fade/blocks",
    meta: "Hit ratio climbed to 99.4%",
    timeAgo: "1h ago",
    region: "AP-South",
    traceId: "tr_4d81c3f",
    impact: "99.4% HIT",
    detail: "Regional manifest snapshots replicated to Mumbai and Singapore edge clusters.",
  },
];

export const SIMULATED_EVENT_QUEUE: Omit<TelemetryEvent, "id">[] = [
  {
    category: "upgrade",
    title: "Pro License · Meridian Design",
    meta: "$149 lifetime · Direct CLI checkout",
    timeAgo: "Just now",
    region: "US-West",
    traceId: "tr_9e22b4a",
    impact: "+$149 net",
    detail: "Verified checkout completed; CLI manifest token issued immediately.",
  },
  {
    category: "alert",
    title: "Webhook retry burst cleared",
    meta: "14 queued payloads delivered cleanly",
    timeAgo: "Just now",
    region: "EU-West",
    traceId: "tr_9d17f0c",
    impact: "0 dropped",
    detail: "Exponential backoff drained backlog in 4.2s with 100% 200-OK acknowledgements.",
  },
  {
    category: "deploy",
    title: "Edge KV snapshot synced · v2.4.9",
    meta: "Manifest hash verified in 190ms",
    timeAgo: "Just now",
    region: "Global",
    traceId: "tr_9c05e8a",
    impact: "Synced",
    detail: "All 38 edge PoPs serving consistent registry schema with zero stale reads.",
  },
  {
    category: "upgrade",
    title: "Team Upgrade · Forma Systems",
    meta: "$490 annual · 8 seats active",
    timeAgo: "Just now",
    region: "AP-South",
    traceId: "tr_9b91a3d",
    impact: "+$490 MRR",
    detail: "Organization SSO enabled and shared design tokens synced via MCP.",
  },
];

export function formatMetricValue(
  value: number,
  prefix = "",
  suffix = "",
  decimals = 0
): string {
  const formatted =
    decimals > 0
      ? value.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(value).toLocaleString("en-US");
  return `${prefix}${formatted}${suffix}`;
}
