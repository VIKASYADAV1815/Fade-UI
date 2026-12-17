import type {
  LatencyBucket,
  LatencyEndpointConfig,
  LatencyEndpointId,
} from "./types";

export const ENDPOINT_LIST: LatencyEndpointId[] = ["ai-stream", "checkout", "registry"];

export const LATENCY_ENDPOINTS: Record<LatencyEndpointId, LatencyEndpointConfig> = {
  "ai-stream": {
    id: "ai-stream",
    label: "/ai/stream",
    subtitle: "Claude & Gemini SSE time-to-first-token distribution",
    slaMs: 300,
    seed: 1.4,
    // 20 buckets (0..400ms, 20ms each) — peaks around 100-140ms with a realistic LLM tail
    baseCounts: [
      18, 46, 94, 168, 265, 342, 318, 254, 192, 146,
      108, 82, 64, 48, 36, 28, 22, 16, 12, 9,
    ],
  },
  checkout: {
    id: "checkout",
    label: "/checkout",
    subtitle: "Stripe PaymentIntent + Postgres commit latency",
    slaMs: 280,
    seed: 2.9,
    // Tighter peak around 60-100ms
    baseCounts: [
      34, 112, 248, 386, 354, 242, 164, 108, 72, 48,
      32, 22, 16, 12, 9, 7, 5, 4, 3, 2,
    ],
  },
  registry: {
    id: "registry",
    label: "/registry",
    subtitle: "Edge CDN + R2 manifest cache-miss tail latency",
    slaMs: 240,
    seed: 4.1,
    // Bimodal: fast Edge cache hits (20-60ms) + origin cold-start bump (240-320ms)
    baseCounts: [
      142, 324, 286, 174, 96, 54, 38, 30, 26, 28,
      36, 52, 74, 86, 72, 54, 38, 26, 18, 14,
    ],
  },
};

export function generateLiveBuckets(
  cfg: LatencyEndpointConfig,
  tick: number
): {
  buckets: LatencyBucket[];
  totalReqs: number;
  p50Idx: number;
  p95Idx: number;
  p99Idx: number;
  slaPct: number;
} {
  const counts = cfg.baseCounts.map((base, i) => {
    const wave =
      Math.sin(tick * 0.8 + i * 0.65 + cfg.seed) * 0.08 +
      Math.cos(tick * 0.45 + i * 1.1) * 0.05;
    return Math.max(1, Math.round(base * (1 + wave)));
  });

  const totalReqs = counts.reduce((a, b) => a + b, 0);
  let running = 0;
  let p50Idx = 0;
  let p95Idx = 0;
  let p99Idx = 0;
  let found50 = false;
  let found95 = false;
  let found99 = false;
  let withinSla = 0;

  const buckets: LatencyBucket[] = counts.map((count, i) => {
    running += count;
    const msFrom = i * 20;
    const msTo = msFrom + 20;
    const cdfPct = (running / Math.max(1, totalReqs)) * 100;
    if (msTo <= cfg.slaMs) withinSla += count;
    if (!found50 && cdfPct >= 50) {
      p50Idx = i;
      found50 = true;
    }
    if (!found95 && cdfPct >= 95) {
      p95Idx = i;
      found95 = true;
    }
    if (!found99 && cdfPct >= 99) {
      p99Idx = i;
      found99 = true;
    }
    return { msFrom, msTo, count, cdfPct };
  });

  return {
    buckets,
    totalReqs,
    p50Idx,
    p95Idx,
    p99Idx,
    slaPct: (withinSla / Math.max(1, totalReqs)) * 100,
  };
}

/** Smooth Catmull-Rom spline path through (x, y) points */
export function buildSmoothSpline(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}
