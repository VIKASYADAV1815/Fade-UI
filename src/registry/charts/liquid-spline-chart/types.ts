export type SplineRangeId = "1w" | "1m" | "3m" | "1y";

export interface SplinePoint {
  label: string;
  value: number;
  baseline: number;
}

export interface SplineSeries {
  headline: string;
  deltaPct: number;
  points: SplinePoint[];
}

export interface LiquidSplineChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
