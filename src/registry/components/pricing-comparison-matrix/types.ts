export type BillingCycle = "monthly" | "annual";

export type CurrencyCode = "USD" | "EUR" | "INR";

export type PlanTierId = "starter" | "pro" | "enterprise";

export type FeatureCategoryId = "all" | "registry" | "physics" | "security";

export type FeatureCellValue = boolean | string;

export interface PlanColumn {
  id: PlanTierId;
  name: string;
  tagline: string;
  badge?: string;
  monthlyUsd: number;
  annualMonthlyUsd: number;
  ctaLabel: string;
  ctaSelectedLabel: string;
  supportsSeats: boolean;
}

export interface ComparisonFeatureRow {
  id: string;
  label: string;
  hint: string;
  category: Exclude<FeatureCategoryId, "all">;
  starter: FeatureCellValue;
  pro: FeatureCellValue;
  enterprise: FeatureCellValue;
}

export interface PricingComparisonMatrixProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
