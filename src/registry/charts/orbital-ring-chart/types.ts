export type OrbitalDatasetId = "revenue" | "traffic" | "compute";
export type OrbitalMode = "donut" | "rings";

export interface OrbitalSegment {
  id: string;
  label: string;
  value: number;
  valueLabel: string;
  deltaLabel: string;
  color: string;
}

export interface OrbitalDataset {
  totalLabel: string;
  subtitle: string;
  segments: OrbitalSegment[];
}

export interface OrbitalRingChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
