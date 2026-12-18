import type {
  DeploymentRow,
  DeployFilterId,
  EdgeEnvFilterId,
  EdgeRangeId,
  EdgeRegionMetric,
  EdgeRequestTrace,
  EdgeTimePoint,
  PipelineStage,
  RegionId,
} from "./types";

export const EDGE_RANGE_LIST: EdgeRangeId[] = ["1h", "24h", "7d"];

export const EDGE_ENV_LIST: { id: EdgeEnvFilterId; label: string }[] = [
  { id: "all", label: "All Envs" },
  { id: "production", label: "Production" },
  { id: "preview", label: "Preview" },
];

export const DEPLOY_FILTER_LIST: { id: DeployFilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ready", label: "Ready" },
  { id: "building", label: "Building" },
  { id: "degraded", label: "Alert" },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  { id: "push", label: "Git Commit", sublabel: "main · a94f21c", durationLabel: "0.4s" },
  { id: "build", label: "Turbopack", sublabel: "106 routes", durationLabel: "11.2s" },
  { id: "bundle", label: "Edge Wasm", sublabel: "42.8 KB gzip", durationLabel: "2.4s" },
  { id: "sync", label: "Anycast Sync", sublabel: "4 global PoPs", durationLabel: "1.8s" },
  { id: "live", label: "Production", sublabel: "Zero-downtime", durationLabel: "Live" },
];

export const EDGE_REGIONS: EdgeRegionMetric[] = [
  {
    id: "iad1",
    code: "iad1",
    city: "Ashburn",
    countryCode: "US",
    p50Ms: 14,
    p95Ms: 26,
    p99Ms: 38,
    sharePct: 38,
    cacheHitPct: 96.4,
    rpsK: 1.9,
    color: "#2563eb",
    topColor: "#60a5fa",
    sideColor: "#1d4ed8",
  },
  {
    id: "fra1",
    code: "fra1",
    city: "Frankfurt",
    countryCode: "EU",
    p50Ms: 19,
    p95Ms: 33,
    p99Ms: 46,
    sharePct: 27,
    cacheHitPct: 94.8,
    rpsK: 1.3,
    color: "#10b981",
    topColor: "#34d399",
    sideColor: "#059669",
  },
  {
    id: "bom1",
    code: "bom1",
    city: "Mumbai",
    countryCode: "IN",
    p50Ms: 22,
    p95Ms: 39,
    p99Ms: 54,
    sharePct: 21,
    cacheHitPct: 93.1,
    rpsK: 1.0,
    color: "#8b5cf6",
    topColor: "#a78bfa",
    sideColor: "#7c3aed",
  },
  {
    id: "sin1",
    code: "sin1",
    city: "Singapore",
    countryCode: "SG",
    p50Ms: 28,
    p95Ms: 48,
    p99Ms: 68,
    sharePct: 14,
    cacheHitPct: 91.2,
    rpsK: 0.7,
    color: "#f59e0b",
    topColor: "#fbbf24",
    sideColor: "#d97706",
  },
];

// 32 micro uptime bars (30-day heartbeat strip in left sidebar)
export const UPTIME_BARS: ("ok" | "warm" | "incident")[] = [
  "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok",
  "ok", "ok", "warm", "ok", "ok", "ok", "ok", "ok",
  "ok", "ok", "ok", "ok", "ok", "ok", "incident", "ok",
  "ok", "ok", "ok", "ok", "ok", "warm", "ok", "ok",
];

const BASE_SERIES: Record<EdgeRangeId, EdgeTimePoint[]> = {
  "1h": [
    { label: "-50m", p50Ms: 19.2, p95Ms: 44, requestsK: 41.2, cachePct: 93.8 },
    { label: "-40m", p50Ms: 18.4, p95Ms: 42, requestsK: 44.8, cachePct: 94.2 },
    { label: "-30m", p50Ms: 20.1, p95Ms: 49, requestsK: 48.1, cachePct: 93.5 },
    { label: "-20m", p50Ms: 17.6, p95Ms: 39, requestsK: 52.6, cachePct: 94.9 },
    { label: "-10m", p50Ms: 18.1, p95Ms: 41, requestsK: 56.4, cachePct: 95.1 },
    { label: "Now", p50Ms: 16.8, p95Ms: 37, requestsK: 61.2, cachePct: 95.6 },
  ],
  "24h": [
    { label: "00:00", p50Ms: 17.4, p95Ms: 38, requestsK: 182, cachePct: 94.1 },
    { label: "04:00", p50Ms: 16.2, p95Ms: 35, requestsK: 148, cachePct: 95.0 },
    { label: "08:00", p50Ms: 18.9, p95Ms: 43, requestsK: 294, cachePct: 94.4 },
    { label: "12:00", p50Ms: 21.4, p95Ms: 51, requestsK: 412, cachePct: 93.6 },
    { label: "16:00", p50Ms: 19.8, p95Ms: 45, requestsK: 386, cachePct: 94.7 },
    { label: "20:00", p50Ms: 18.1, p95Ms: 40, requestsK: 328, cachePct: 95.2 },
    { label: "Now", p50Ms: 17.2, p95Ms: 38, requestsK: 354, cachePct: 95.5 },
  ],
  "7d": [
    { label: "Mon", p50Ms: 19.6, p95Ms: 44, requestsK: 2140, cachePct: 93.2 },
    { label: "Tue", p50Ms: 18.8, p95Ms: 42, requestsK: 2380, cachePct: 94.0 },
    { label: "Wed", p50Ms: 20.4, p95Ms: 48, requestsK: 2510, cachePct: 93.6 },
    { label: "Thu", p50Ms: 18.2, p95Ms: 40, requestsK: 2790, cachePct: 94.8 },
    { label: "Fri", p50Ms: 17.9, p95Ms: 39, requestsK: 2940, cachePct: 95.1 },
    { label: "Sat", p50Ms: 16.5, p95Ms: 36, requestsK: 2210, cachePct: 95.7 },
    { label: "Sun", p50Ms: 17.1, p95Ms: 37, requestsK: 2460, cachePct: 95.4 },
  ],
};

const ENV_MULT: Record<EdgeEnvFilterId, { lat: number; req: number; err: number; cache: number }> = {
  all: { lat: 1, req: 1, err: 0.02, cache: 94.8 },
  production: { lat: 0.94, req: 0.82, err: 0.01, cache: 96.2 },
  preview: { lat: 1.24, req: 0.18, err: 0.06, cache: 84.5 },
};

const REGION_MULT: Record<RegionId, { lat: number; share: number; cache: number }> = {
  all: { lat: 1, share: 1, cache: 0 },
  iad1: { lat: 0.78, share: 0.38, cache: 1.4 },
  fra1: { lat: 1.04, share: 0.27, cache: 0.2 },
  bom1: { lat: 1.18, share: 0.21, cache: -1.1 },
  sin1: { lat: 1.38, share: 0.14, cache: -2.4 },
};

export function getCloudEdgeData(range: EdgeRangeId, env: EdgeEnvFilterId, region: RegionId) {
  const eMult = ENV_MULT[env];
  const rMult = REGION_MULT[region];

  const series: EdgeTimePoint[] = BASE_SERIES[range].map((pt, i) => {
    const wave = 1 + Math.sin(i * 1.35 + rMult.lat * 4) * 0.06;
    return {
      label: pt.label,
      p50Ms: Number((pt.p50Ms * eMult.lat * rMult.lat * wave).toFixed(1)),
      p95Ms: Math.round(pt.p95Ms * eMult.lat * rMult.lat * wave),
      requestsK: Number((pt.requestsK * eMult.req * rMult.share * wave).toFixed(1)),
      cachePct: Number(
        Math.max(72, Math.min(99.4, pt.cachePct + (eMult.cache - 94.8) * 0.4 + rMult.cache)).toFixed(1)
      ),
    };
  });

  const avgP50 = Number(
    (series.reduce((acc, p) => acc + p.p50Ms, 0) / Math.max(1, series.length)).toFixed(1)
  );
  const avgP95 = Math.round(
    series.reduce((acc, p) => acc + p.p95Ms, 0) / Math.max(1, series.length)
  );
  const totalReqK = Number(series.reduce((acc, p) => acc + p.requestsK, 0).toFixed(1));
  const cacheHitPct = Number(
    (series.reduce((acc, p) => acc + p.cachePct, 0) / Math.max(1, series.length)).toFixed(1)
  );

  return {
    series,
    avgP50,
    avgP95,
    totalReqK,
    cacheHitPct,
    errorRatePct: eMult.err,
    blockedK: Number((14.2 * eMult.req * rMult.share).toFixed(1)),
    bandwidthTb: Number((1.42 * eMult.req * rMult.share).toFixed(2)),
  };
}

export const INITIAL_DEPLOYMENTS: DeploymentRow[] = [
  {
    id: "dep-101",
    service: "fade-web-edge",
    runtime: "nextjs",
    commitSha: "a94f21c",
    branch: "main",
    env: "production",
    region: "iad1",
    buildSec: 28,
    latencyMs: 14,
    status: "ready",
    timeAgo: "3m ago",
  },
  {
    id: "dep-102",
    service: "registry-worker",
    runtime: "worker",
    commitSha: "7e1b09d",
    branch: "feat/edge-cache",
    env: "preview",
    region: "fra1",
    buildSec: 19,
    latencyMs: 21,
    status: "building",
    timeAgo: "Just now",
  },
  {
    id: "dep-103",
    service: "mcp-gateway",
    runtime: "node",
    commitSha: "f12d60b",
    branch: "fix/cold-boot",
    env: "preview",
    region: "sin1",
    buildSec: 42,
    latencyMs: 64,
    status: "degraded",
    timeAgo: "21m ago",
  },
  {
    id: "dep-104",
    service: "og-renderer",
    runtime: "edge",
    commitSha: "3c88e4a",
    branch: "main",
    env: "production",
    region: "bom1",
    buildSec: 16,
    latencyMs: 22,
    status: "ready",
    timeAgo: "48m ago",
  },
];

export const SIMULATED_DEPLOY_QUEUE: Omit<DeploymentRow, "id" | "timeAgo">[] = [
  {
    service: "fade-web-edge",
    runtime: "nextjs",
    commitSha: "d42e88a",
    branch: "feat/anycast-v2",
    env: "preview",
    region: "iad1",
    buildSec: 15,
    latencyMs: 13,
    status: "ready",
  },
  {
    service: "registry-worker",
    runtime: "worker",
    commitSha: "b19c04f",
    branch: "main",
    env: "production",
    region: "fra1",
    buildSec: 18,
    latencyMs: 17,
    status: "ready",
  },
  {
    service: "mcp-gateway",
    runtime: "node",
    commitSha: "6a77e12",
    branch: "perf/wasm-zip",
    env: "preview",
    region: "bom1",
    buildSec: 24,
    latencyMs: 22,
    status: "ready",
  },
];

export const INITIAL_REQUEST_TRACES: EdgeRequestTrace[] = [
  { id: "tr-1", method: "GET", path: "/r/cloud-edge.json", region: "iad1", statusCode: 200, cacheState: "HIT", ms: 11 },
  { id: "tr-2", method: "POST", path: "/api/mcp/resolve", region: "fra1", statusCode: 200, cacheState: "MISS", ms: 34 },
  { id: "tr-3", method: "GET", path: "/og/components", region: "bom1", statusCode: 304, cacheState: "HIT", ms: 16 },
  { id: "tr-4", method: "POST", path: "/api/bot-probe", region: "sin1", statusCode: 403, cacheState: "WAF", ms: 2 },
  { id: "tr-5", method: "GET", path: "/components/charts", region: "iad1", statusCode: 200, cacheState: "HIT", ms: 13 },
];

export const SIMULATED_TRACES: Omit<EdgeRequestTrace, "id">[] = [
  { method: "GET", path: "/r/manifest.json", region: "iad1", statusCode: 200, cacheState: "HIT", ms: 9 },
  { method: "POST", path: "/api/ai/stream", region: "fra1", statusCode: 200, cacheState: "MISS", ms: 41 },
  { method: "GET", path: "/images/dehradun.jpg", region: "bom1", statusCode: 304, cacheState: "HIT", ms: 14 },
  { method: "GET", path: "/wp-login.php", region: "sin1", statusCode: 403, cacheState: "WAF", ms: 1 },
];
