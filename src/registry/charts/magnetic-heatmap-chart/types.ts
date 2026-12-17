export type HeatmapDatasetId = "deployments" | "traffic" | "focus";

export interface HeatmapCell {
  row: number;
  col: number;
  day: string;
  week: string;
  value: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HeatmapDataset {
  id: HeatmapDatasetId;
  label: string;
  totalLabel: string;
  unitLabel: string;
  deltaLabel: string;
  peakLabel: string;
  /** 7 rows (Mon..Sun) x 12 columns (W1..W12) of raw values */
  matrix: number[][];
}

export interface MagneticHeatmapChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
