export type RadarPresetId = "craft" | "ai" | "perf";

export interface RadarAxis {
  id: string;
  label: string;
  primary: number; // 0..100
  baseline: number; // 0..100
}

export interface RadarPreset {
  id: RadarPresetId;
  label: string;
  primaryName: string;
  baselineName: string;
  overallScore: number;
  deltaLabel: string;
  axes: RadarAxis[];
}

export interface KineticRadarChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
