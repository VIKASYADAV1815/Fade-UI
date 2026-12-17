export type LatencyEndpointId = "ai-stream" | "checkout" | "registry";

export interface LatencyBucket {
  /** Start of bucket in ms (e.g. 0, 20, 40...) */
  msFrom: number;
  /** End of bucket in ms */
  msTo: number;
  /** Request count in this bucket */
  count: number;
  /** Cumulative percentile 0..100 at end of this bucket */
  cdfPct: number;
}

export interface LatencyEndpointConfig {
  id: LatencyEndpointId;
  label: string;
  subtitle: string;
  slaMs: number;
  seed: number;
  /** Base 20-bucket request distribution (0ms..400ms, 20ms step) */
  baseCounts: number[];
}

export interface ApiLatencyWaterfallProps {
  className?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
