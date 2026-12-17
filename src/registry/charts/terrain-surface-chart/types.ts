export type TerrainDatasetId = "latency" | "throughput" | "growth";
export type TerrainRenderMode = "surface" | "wireframe";

export interface TerrainDataset {
  id: TerrainDatasetId;
  label: string;
  headline: string;
  unit: string;
  deltaLabel: string;
  subtitle: string;
  xLabels: string[];
  zLabels: string[];
  /** 7 x 7 elevation grid (0..100 normalized scale) */
  heights: number[][];
}

export interface TerrainSurfaceChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
