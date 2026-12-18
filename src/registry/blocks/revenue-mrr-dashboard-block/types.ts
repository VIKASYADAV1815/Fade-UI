export type RevenueRangeId = "3m" | "6m" | "12m";

export type PlanFilterId = "all" | "pro" | "team" | "enterprise";

export type RevenueNavId = "overview" | "subscriptions" | "expansion" | "payouts";

export type RevenueChartMode = "mrr" | "movements";

export interface MrrMonthPoint {
  month: string;
  mrrK: number;
  newK: number;
  expansionK: number;
  churnK: number;
}

export interface PlanMixRow {
  id: Exclude<PlanFilterId, "all">;
  name: string;
  priceLabel: string;
  mrrK: number;
  customers: number;
  sharePct: number;
  nrrPct: number;
  color: string;
}

export interface SubscriptionEventRow {
  id: string;
  customer: string;
  planId: Exclude<PlanFilterId, "all">;
  planLabel: string;
  kind: "upgrade" | "new" | "churn";
  deltaMrr: number;
  seats: string;
  timeAgo: string;
}

export type SubscriptionFilterId = "all" | SubscriptionEventRow["kind"];

export interface PayoutRow {
  id: string;
  dateLabel: string;
  amountUsd: number;
  status: "paid" | "in-transit" | "scheduled";
  destination: string;
}

export interface RevenueMrrDashboardBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
