import type {
  DashboardRangeId,
  InferenceLogRow,
  ModelBreakdownItem,
  ModelFilterId,
  TimeSeriesPoint,
} from "./types";

export const RANGE_LIST: DashboardRangeId[] = ["24h", "7d", "30d"];

export const MODEL_FILTER_LIST: { id: ModelFilterId; label: string }[] = [
  { id: "all", label: "All Models" },
  { id: "claude", label: "Claude" },
  { id: "gemini", label: "Gemini" },
  { id: "openai", label: "GPT-5" },
];

export const MODEL_BREAKDOWN: ModelBreakdownItem[] = [
  {
    id: "claude",
    name: "Claude Opus 4",
    provider: "Anthropic",
    sharePct: 44,
    tokensM: 37.2,
    spendUsd: 894.2,
    avgTtftMs: 214,
    cacheHitPct: 72,
    color: "#d97706",
  },
  {
    id: "gemini",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    sharePct: 33,
    tokensM: 27.9,
    spendUsd: 492.8,
    avgTtftMs: 148,
    cacheHitPct: 68,
    color: "#2563eb",
  },
  {
    id: "openai",
    name: "GPT-5 Codex",
    provider: "OpenAI",
    sharePct: 23,
    tokensM: 19.5,
    spendUsd: 455.6,
    avgTtftMs: 192,
    cacheHitPct: 54,
    color: "#10b981",
  },
];

const BASE_SERIES: Record<DashboardRangeId, TimeSeriesPoint[]> = {
  "24h": [
    { label: "00:00", tokensM: 1.8, spendUsd: 38, cachePct: 61 },
    { label: "03:00", tokensM: 1.4, spendUsd: 29, cachePct: 64 },
    { label: "06:00", tokensM: 2.3, spendUsd: 48, cachePct: 66 },
    { label: "09:00", tokensM: 4.9, spendUsd: 102, cachePct: 70 },
    { label: "12:00", tokensM: 6.4, spendUsd: 134, cachePct: 68 },
    { label: "15:00", tokensM: 5.8, spendUsd: 121, cachePct: 65 },
    { label: "18:00", tokensM: 7.2, spendUsd: 149, cachePct: 71 },
    { label: "21:00", tokensM: 4.6, spendUsd: 96, cachePct: 67 },
    { label: "Now", tokensM: 5.9, spendUsd: 124, cachePct: 72 },
  ],
  "7d": [
    { label: "Mon", tokensM: 9.4, spendUsd: 204, cachePct: 59 },
    { label: "Tue", tokensM: 11.8, spendUsd: 256, cachePct: 63 },
    { label: "Wed", tokensM: 10.6, spendUsd: 229, cachePct: 65 },
    { label: "Thu", tokensM: 13.9, spendUsd: 298, cachePct: 68 },
    { label: "Fri", tokensM: 15.2, spendUsd: 326, cachePct: 71 },
    { label: "Sat", tokensM: 11.1, spendUsd: 238, cachePct: 66 },
    { label: "Sun", tokensM: 12.6, spendUsd: 291, cachePct: 70 },
  ],
  "30d": [
    { label: "Nov 20", tokensM: 21.2, spendUsd: 462, cachePct: 54 },
    { label: "Nov 24", tokensM: 24.8, spendUsd: 538, cachePct: 57 },
    { label: "Nov 28", tokensM: 23.4, spendUsd: 504, cachePct: 60 },
    { label: "Dec 02", tokensM: 28.9, spendUsd: 620, cachePct: 63 },
    { label: "Dec 06", tokensM: 31.6, spendUsd: 678, cachePct: 65 },
    { label: "Dec 10", tokensM: 29.4, spendUsd: 632, cachePct: 67 },
    { label: "Dec 14", tokensM: 35.8, spendUsd: 764, cachePct: 70 },
    { label: "Dec 18", tokensM: 38.4, spendUsd: 818, cachePct: 72 },
  ],
};

const MODEL_MULTIPLIER: Record<ModelFilterId, { tok: number; spend: number; ttft: number; cache: number }> = {
  all: { tok: 1, spend: 1, ttft: 186, cache: 66.8 },
  claude: { tok: 0.44, spend: 0.48, ttft: 214, cache: 72.1 },
  gemini: { tok: 0.33, spend: 0.27, ttft: 148, cache: 68.4 },
  openai: { tok: 0.23, spend: 0.25, ttft: 192, cache: 54.2 },
};

export function getDashboardData(range: DashboardRangeId, model: ModelFilterId) {
  const mult = MODEL_MULTIPLIER[model];
  const series = BASE_SERIES[range].map((pt, i) => {
    const wave = model === "all" ? 1 : 0.92 + Math.sin(i * 1.4 + mult.tok * 9) * 0.12;
    return {
      label: pt.label,
      tokensM: Number((pt.tokensM * mult.tok * wave).toFixed(1)),
      spendUsd: Number((pt.spendUsd * mult.spend * wave).toFixed(0)),
      cachePct: Math.min(94, Math.round(pt.cachePct + (mult.cache - 66.8) * 0.4)),
    };
  });

  const totalTokensM = Number(series.reduce((acc, p) => acc + p.tokensM, 0).toFixed(1));
  const totalSpendUsd = Number(series.reduce((acc, p) => acc + p.spendUsd, 0).toFixed(2));
  const savedUsd = Math.round(totalSpendUsd * (mult.cache / 100) * 0.48);

  return {
    series,
    totalTokensM,
    totalSpendUsd,
    savedUsd,
    avgTtftMs: mult.ttft,
    cacheHitPct: mult.cache,
  };
}

export const INITIAL_INFERENCE_LOGS: InferenceLogRow[] = [
  {
    id: "req-901",
    endpoint: "POST /v1/agent/review",
    modelId: "claude",
    modelLabel: "Claude Opus 4",
    inputTok: 6420,
    outputTok: 1280,
    cachePct: 86,
    latencyMs: 198,
    costUsd: 0.024,
    status: "cached",
    timestamp: "Just now",
  },
  {
    id: "req-902",
    endpoint: "POST /v1/search/ground",
    modelId: "gemini",
    modelLabel: "Gemini 2.5 Pro",
    inputTok: 12840,
    outputTok: 940,
    cachePct: 74,
    latencyMs: 136,
    costUsd: 0.011,
    status: "ok",
    timestamp: "14s ago",
  },
  {
    id: "req-903",
    endpoint: "POST /v1/code/patch",
    modelId: "openai",
    modelLabel: "GPT-5 Codex",
    inputTok: 4890,
    outputTok: 2140,
    cachePct: 42,
    latencyMs: 384,
    costUsd: 0.031,
    status: "slow",
    timestamp: "38s ago",
  },
  {
    id: "req-904",
    endpoint: "POST /v1/ui/generate",
    modelId: "claude",
    modelLabel: "Claude Opus 4",
    inputTok: 8120,
    outputTok: 1860,
    cachePct: 91,
    latencyMs: 164,
    costUsd: 0.019,
    status: "cached",
    timestamp: "1m ago",
  },
  {
    id: "req-905",
    endpoint: "POST /v1/docs/summarize",
    modelId: "gemini",
    modelLabel: "Gemini 2.5 Pro",
    inputTok: 9400,
    outputTok: 620,
    cachePct: 68,
    latencyMs: 122,
    costUsd: 0.008,
    status: "ok",
    timestamp: "2m ago",
  },
];

export const SIMULATED_INFERENCE_QUEUE: Omit<InferenceLogRow, "id" | "timestamp">[] = [
  {
    endpoint: "POST /v1/agent/plan",
    modelId: "claude",
    modelLabel: "Claude Opus 4",
    inputTok: 5240,
    outputTok: 1490,
    cachePct: 89,
    latencyMs: 172,
    costUsd: 0.021,
    status: "cached",
  },
  {
    endpoint: "POST /v1/vision/parse",
    modelId: "gemini",
    modelLabel: "Gemini 2.5 Pro",
    inputTok: 14200,
    outputTok: 780,
    cachePct: 79,
    latencyMs: 141,
    costUsd: 0.013,
    status: "ok",
  },
  {
    endpoint: "POST /v1/tests/autofix",
    modelId: "openai",
    modelLabel: "GPT-5 Codex",
    inputTok: 7150,
    outputTok: 2410,
    cachePct: 58,
    latencyMs: 342,
    costUsd: 0.036,
    status: "slow",
  },
];

export function buildSmoothAreaPath(pts: { x: number; y: number }[], baseY: number) {
  if (pts.length === 0) return { line: "", area: "" };
  if (pts.length === 1) {
    const p = pts[0];
    return {
      line: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
      area: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${p.x.toFixed(1)} ${baseY} Z`,
    };
  }
  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    line += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
  return { line, area };
}
