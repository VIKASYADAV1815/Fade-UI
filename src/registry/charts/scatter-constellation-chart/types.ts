export type ScatterDatasetId = "models" | "registry";

export type NodeBrandId =
  | "claude"
  | "openai"
  | "gemini"
  | "grok"
  | "deepseek"
  | "meta"
  | "mistral"
  | "fade";

export interface ScatterNode {
  id: string;
  label: string;
  brand: NodeBrandId;
  cluster: string;
  color: string;
  /** Well-distributed normalized 0..100 coordinates across the full 3D cube */
  x: number;
  y: number;
  z: number;
  metricLabel: string;
  shortStat: string;
  detailLabel: string;
}

export interface ScatterDataset {
  id: ScatterDatasetId;
  label: string;
  headline: string;
  deltaLabel: string;
  xAxisLabel: string;
  yAxisLabel: string;
  zAxisLabel: string;
  clusters: { id: string; label: string; color: string }[];
  nodes: ScatterNode[];
}

export interface ScatterConstellationChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
