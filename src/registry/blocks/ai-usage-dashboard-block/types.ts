export type DashboardRangeId = "24h" | "7d" | "30d";

export type ModelFilterId = "all" | "claude" | "gemini" | "openai";

export type DashboardNavId = "overview" | "models" | "requests" | "budgets";

export type ChartSeriesMode = "tokens" | "spend";

export interface TimeSeriesPoint {
  label: string;
  tokensM: number;
  spendUsd: number;
  cachePct: number;
}

export interface ModelBreakdownItem {
  id: Exclude<ModelFilterId, "all">;
  name: string;
  provider: string;
  sharePct: number;
  tokensM: number;
  spendUsd: number;
  avgTtftMs: number;
  cacheHitPct: number;
  color: string;
}

export interface InferenceLogRow {
  id: string;
  endpoint: string;
  modelId: Exclude<ModelFilterId, "all">;
  modelLabel: string;
  inputTok: number;
  outputTok: number;
  cachePct: number;
  latencyMs: number;
  costUsd: number;
  status: "ok" | "cached" | "slow";
  timestamp: string;
}

export interface AiUsageDashboardBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
