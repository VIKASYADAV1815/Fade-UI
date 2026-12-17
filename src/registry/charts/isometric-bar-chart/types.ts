export type ChartRangeId = "7d" | "30d" | "12m";
export type ChartMetricId = "revenue" | "users" | "requests";

export interface IsoDatum {
  label: string;
  value: number;
  prev: number;
  deltaPct: number;
}

export interface IsoDataset {
  totalLabel: string;
  deltaLabel: string;
  unitPrefix: string;
  unitSuffix: string;
  points: IsoDatum[];
}

export interface IsometricBarChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
