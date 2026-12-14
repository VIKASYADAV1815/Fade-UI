export interface EditorialBentoBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export type RegionKey = "us-east" | "eu-central" | "ap-south";

export type FrameworkKey = "next" | "astro" | "remix";

export interface RegionTelemetry {
  label: string;
  code: string;
  city: string;
  p99: string;
  delta: string;
  hitRate: string;
  points: { x: number; y: number; ms: number; time: string }[];
  lineD: string;
  areaD: string;
}
