export type EdgeRangeId = "1h" | "24h" | "7d";

export type EdgeEnvFilterId = "all" | "production" | "preview";

export type CloudNavId = "overview" | "deployments" | "regions" | "incidents";

export type RegionId = "all" | "iad1" | "fra1" | "bom1" | "sin1";

export type DeployStatus = "ready" | "building" | "degraded";

export type DeployFilterId = "all" | DeployStatus;

export type RuntimeKind = "nextjs" | "worker" | "node" | "edge";

export interface EdgeTimePoint {
  label: string;
  p50Ms: number;
  p95Ms: number;
  requestsK: number;
  cachePct: number;
}

export interface EdgeRegionMetric {
  id: Exclude<RegionId, "all">;
  code: string;
  city: string;
  countryCode: string;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  sharePct: number;
  cacheHitPct: number;
  rpsK: number;
  color: string;
  topColor: string;
  sideColor: string;
}

export interface PipelineStage {
  id: "push" | "build" | "bundle" | "sync" | "live";
  label: string;
  sublabel: string;
  durationLabel: string;
}

export interface DeploymentRow {
  id: string;
  service: string;
  runtime: RuntimeKind;
  commitSha: string;
  branch: string;
  env: Exclude<EdgeEnvFilterId, "all">;
  region: Exclude<RegionId, "all">;
  buildSec: number;
  latencyMs: number;
  status: DeployStatus;
  timeAgo: string;
}

export interface EdgeRequestTrace {
  id: string;
  method: "GET" | "POST";
  path: string;
  region: Exclude<RegionId, "all">;
  statusCode: 200 | 304 | 403 | 504;
  cacheState: "HIT" | "MISS" | "WAF";
  ms: number;
}

export interface CloudEdgeDashboardBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
