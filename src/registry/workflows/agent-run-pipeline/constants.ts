import type { DiagnosticNodeId, NodeDetail } from "./types";

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export const NODE_DETAILS: Record<DiagnosticNodeId, NodeDetail> = {
  root: {
    id: "root",
    title: "Edge p99 spike (+420ms)",
    file: "edge/gateway.ts",
    evidenceFiles: ["edge/gateway.ts", "metrics/p99-trace.json"],
    checkingCopy: "Correlating 3 degraded regions against release v2.4.1...",
    clearedCopy: "Root cause isolated to Zero-TTL overwrite in edge KV writer.",
  },
  "dns-edge": {
    id: "dns-edge",
    title: "TLS handshake lag",
    file: "net/tls-pool.log",
    evidenceFiles: ["logs/tls-pool.log"],
    checkingCopy: "Inspecting keep-alive socket reuse & handshake duration...",
    clearedCopy: "TLS p99 steady at 11ms across all 34 edge POPs — ruled out.",
    clearedTime: "1.2s",
  },
  "db-pool": {
    id: "db-pool",
    title: "Replica pool drift",
    file: "db/read-pool.ts",
    evidenceFiles: ["db/read-pool.ts", "logs/pg-pool.log"],
    checkingCopy: "Sampling read-replica saturation & connection queue depth...",
    clearedCopy: "Read replicas below 18% utilization with 0 queued queries.",
    clearedTime: "1.9s",
  },
  "cache-miss": {
    id: "cache-miss",
    title: "Cold KV hydration",
    file: "cache/kv-edge.ts",
    extraFiles: 1,
    evidenceFiles: ["app/cache/kv-edge.ts", "app/edge/keys.ts"],
    checkingCopy: "Hit rate dropped from 98.4% to 12.1% — tracing write path...",
    clearedCopy: "KV cache misses caused every request to fall back to origin.",
  },
  "ttl-zero": {
    id: "ttl-zero",
    title: "Zero-TTL overwrite",
    file: "cache/kv-edge.ts",
    evidenceFiles: ["app/cache/kv-edge.ts", "app/edge/gateway.ts"],
    checkingCopy: "Tracing write options passed to kv.put() on line 84...",
    clearedCopy: "Verified write options.",
    culpritCopy:
      "kv.put() receives ttl: 0 when env.CACHE_WINDOW is undefined — evicting entries immediately.",
  },
  "stale-key": {
    id: "stale-key",
    title: "Missing region prefix",
    file: "edge/keys.ts",
    extraFiles: 1,
    evidenceFiles: ["app/edge/keys.ts"],
    checkingCopy: "Verifying shard key namespace & region prefix stability...",
    clearedCopy: "Region shard keys match v2.4.0 format with zero hash drift.",
    clearedTime: "2.8s",
  },
};

export const TREE_W = 660;

export const EDGE_PATHS = {
  toCache:
    "M 330 82 L 330 98 Q 330 108 320 108 L 112 108 Q 102 108 102 118 L 102 134",
  toTls: "M 330 82 L 330 134",
  toDb: "M 330 82 L 330 98 Q 330 108 340 108 L 548 108 Q 558 108 558 118 L 558 134",
  toTtl: "M 102 220 L 102 272",
  toKey:
    "M 102 220 L 102 236 Q 102 246 112 246 L 320 246 Q 330 246 330 256 L 330 272",
} as const;
