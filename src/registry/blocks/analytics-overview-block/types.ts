export type TimeframeKey = "24h" | "7d" | "30d";

export type MetricId = "revenue" | "workspaces" | "latency" | "conversion";

export type EnvironmentId = "production" | "edge" | "staging";

export type AttributionTab = "channels" | "regions";

export type StreamCategory = "alert" | "deploy" | "upgrade";

export type StreamFilter = "all" | StreamCategory;

export interface ChartPoint {
  label: string;
  timestamp: string;
  value: number;
  previous: number;
}

export interface MetricSnapshot {
  id: MetricId;
  label: string;
  shortLabel: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  deltaPct: number;
  /** True when a lower delta is better (e.g. latency) */
  invertDelta?: boolean;
  caption: string;
  sparkline: number[];
  series: ChartPoint[];
}

export interface AttributionRow {
  id: string;
  label: string;
  sharePct: number;
  volume: string;
  delta: string;
  positive: boolean;
}

export interface TelemetryEvent {
  id: string;
  category: StreamCategory;
  title: string;
  meta: string;
  timeAgo: string;
  region: string;
  traceId: string;
  impact: string;
  detail: string;
}

export interface AnalyticsOverviewBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
