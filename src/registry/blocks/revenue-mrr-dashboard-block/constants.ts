import type {
  MrrMonthPoint,
  PayoutRow,
  PlanFilterId,
  PlanMixRow,
  RevenueRangeId,
  SubscriptionEventRow,
  SubscriptionFilterId,
} from "./types";

export const REV_RANGE_LIST: RevenueRangeId[] = ["3m", "6m", "12m"];

export const PLAN_FILTER_LIST: { id: PlanFilterId; label: string }[] = [
  { id: "all", label: "All Plans" },
  { id: "pro", label: "Fade Pro" },
  { id: "team", label: "Team" },
  { id: "enterprise", label: "Enterprise" },
];

export const PLAN_MIX_ROWS: PlanMixRow[] = [
  {
    id: "pro",
    name: "Fade Pro",
    priceLabel: "$149 / yr",
    mrrK: 198,
    customers: 1328,
    sharePct: 49,
    nrrPct: 112,
    color: "#2563eb",
  },
  {
    id: "team",
    name: "Team Seats",
    priceLabel: "$420 / mo",
    mrrK: 126,
    customers: 84,
    sharePct: 31,
    nrrPct: 124,
    color: "#10b981",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceLabel: "$1.8k / mo",
    mrrK: 78,
    customers: 14,
    sharePct: 20,
    nrrPct: 132,
    color: "#8b5cf6",
  },
];

const FULL_12M_SERIES: MrrMonthPoint[] = [
  { month: "Jan", mrrK: 218, newK: 22, expansionK: 9, churnK: 6 },
  { month: "Feb", mrrK: 234, newK: 24, expansionK: 10, churnK: 5 },
  { month: "Mar", mrrK: 251, newK: 26, expansionK: 11, churnK: 6 },
  { month: "Apr", mrrK: 268, newK: 25, expansionK: 12, churnK: 7 },
  { month: "May", mrrK: 284, newK: 28, expansionK: 13, churnK: 6 },
  { month: "Jun", mrrK: 301, newK: 29, expansionK: 14, churnK: 7 },
  { month: "Jul", mrrK: 318, newK: 31, expansionK: 15, churnK: 6 },
  { month: "Aug", mrrK: 334, newK: 30, expansionK: 16, churnK: 8 },
  { month: "Sep", mrrK: 352, newK: 34, expansionK: 17, churnK: 7 },
  { month: "Oct", mrrK: 369, newK: 35, expansionK: 18, churnK: 8 },
  { month: "Nov", mrrK: 386, newK: 36, expansionK: 19, churnK: 7 },
  { month: "Dec", mrrK: 402, newK: 38, expansionK: 21, churnK: 8 },
];

const PLAN_MULT: Record<PlanFilterId, { ratio: number; nrr: number; churn: number }> = {
  all: { ratio: 1, nrr: 118.4, churn: 1.12 },
  pro: { ratio: 0.49, nrr: 112.2, churn: 1.48 },
  team: { ratio: 0.31, nrr: 124.6, churn: 0.84 },
  enterprise: { ratio: 0.2, nrr: 132.8, churn: 0.38 },
};

export function getRevenueData(range: RevenueRangeId, plan: PlanFilterId) {
  const sliceCount = range === "3m" ? 4 : range === "6m" ? 6 : 12;
  const mult = PLAN_MULT[plan];
  const raw = FULL_12M_SERIES.slice(-sliceCount);

  const series: MrrMonthPoint[] = raw.map((pt, i) => {
    const jitter = plan === "all" ? 1 : 0.96 + Math.sin(i * 1.1 + mult.ratio * 7) * 0.06;
    return {
      month: pt.month,
      mrrK: Number((pt.mrrK * mult.ratio * jitter).toFixed(1)),
      newK: Number((pt.newK * mult.ratio * jitter).toFixed(1)),
      expansionK: Number((pt.expansionK * mult.ratio * jitter).toFixed(1)),
      churnK: Number((pt.churnK * mult.ratio * jitter).toFixed(1)),
    };
  });

  const latest = series[series.length - 1];
  const first = series[0];
  const mrrUsd = Math.round(latest.mrrK * 1000);
  const arrM = Number(((mrrUsd * 12) / 1_000_000).toFixed(2));
  const growthPct = Number(
    (((latest.mrrK - first.mrrK) / Math.max(1, first.mrrK)) * 100).toFixed(1)
  );
  const netNewK = Number((latest.newK + latest.expansionK - latest.churnK).toFixed(1));

  return {
    series,
    mrrUsd,
    arrM,
    growthPct,
    netNewK,
    nrrPct: mult.nrr,
    churnPct: mult.churn,
  };
}

export const INITIAL_SUB_EVENTS: SubscriptionEventRow[] = [
  {
    id: "sub-1",
    customer: "Linear Labs",
    planId: "enterprise",
    planLabel: "Enterprise",
    kind: "upgrade",
    deltaMrr: 1850,
    seats: "28 seats",
    timeAgo: "2m ago",
  },
  {
    id: "sub-2",
    customer: "Raycast Studio",
    planId: "team",
    planLabel: "Team Seats",
    kind: "upgrade",
    deltaMrr: 420,
    seats: "+8 seats",
    timeAgo: "19m ago",
  },
  {
    id: "sub-3",
    customer: "Vercel Foundry",
    planId: "pro",
    planLabel: "Fade Pro",
    kind: "new",
    deltaMrr: 149,
    seats: "Annual",
    timeAgo: "42m ago",
  },
  {
    id: "sub-4",
    customer: "Orbital Dev",
    planId: "pro",
    planLabel: "Fade Pro",
    kind: "churn",
    deltaMrr: -149,
    seats: "Canceled",
    timeAgo: "1h ago",
  },
  {
    id: "sub-5",
    customer: "Kinetix AI",
    planId: "team",
    planLabel: "Team Seats",
    kind: "new",
    deltaMrr: 640,
    seats: "12 seats",
    timeAgo: "2h ago",
  },
];

export const SIMULATED_SUB_QUEUE: Omit<SubscriptionEventRow, "id" | "timeAgo">[] = [
  {
    customer: "Cursor Systems",
    planId: "enterprise",
    planLabel: "Enterprise",
    kind: "upgrade",
    deltaMrr: 2200,
    seats: "40 seats",
  },
  {
    customer: "Resend Design",
    planId: "team",
    planLabel: "Team Seats",
    kind: "new",
    deltaMrr: 420,
    seats: "8 seats",
  },
  {
    customer: "Prisma Cloud",
    planId: "pro",
    planLabel: "Fade Pro",
    kind: "new",
    deltaMrr: 149,
    seats: "Annual",
  },
];

export function buildRevenueSpline(pts: { x: number; y: number }[], baseY: number) {
  if (pts.length === 0) return { line: "", area: "" };
  if (pts.length === 1) {
    return {
      line: `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`,
      area: `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baseY} Z`,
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
  return {
    line,
    area: `${line} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`,
  };
}

export const SUBSCRIPTION_FILTER_LIST: { id: SubscriptionFilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "upgrade", label: "Upgrades" },
  { id: "churn", label: "Churn" },
];

export const PAYOUT_ROWS: PayoutRow[] = [
  { id: "po-1", dateLabel: "Dec 20", amountUsd: 38400, status: "scheduled", destination: "Mercury ···· 4821" },
  { id: "po-2", dateLabel: "Dec 18", amountUsd: 41250, status: "in-transit", destination: "Mercury ···· 4821" },
  { id: "po-3", dateLabel: "Dec 11", amountUsd: 36880, status: "paid", destination: "Mercury ···· 4821" },
  { id: "po-4", dateLabel: "Dec 4", amountUsd: 39120, status: "paid", destination: "Mercury ···· 4821" },
  { id: "po-5", dateLabel: "Nov 27", amountUsd: 35640, status: "paid", destination: "Mercury ···· 4821" },
];
