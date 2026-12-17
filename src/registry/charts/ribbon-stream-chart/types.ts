export type RibbonRangeId = "7d" | "30d" | "90d";

export interface RibbonLayer {
  id: string;
  label: string;
  color: string;
  unitSuffix: string;
  deltaLabel: string;
  values: number[];
}

export interface RibbonDataset {
  labels: string[];
  totalLabel: string;
  deltaLabel: string;
  layers: RibbonLayer[];
}

export interface RibbonStreamChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
