import type { TerrainDataset, TerrainDatasetId } from "./types";

export const TERRAIN_TABS: { id: TerrainDatasetId; label: string }[] = [
  { id: "latency", label: "Registry CDN" },
  { id: "throughput", label: "CLI Installs" },
  { id: "growth", label: "Fade Pro" },
];

export const TERRAIN_DATASETS: Record<TerrainDatasetId, TerrainDataset> = {
  latency: {
    id: "latency",
    label: "Registry CDN",
    headline: "18.4ms",
    unit: "ms",
    deltaLabel: "-14.2%",
    subtitle: "fadeui.com/r edge latency · drag to orbit",
    xLabels: ["00h", "04h", "08h", "12h", "16h", "20h", "24h"],
    zLabels: ["US-E", "US-W", "EU-C", "EU-W", "AP-S", "AP-N", "SA-E"],
    heights: [
      [14, 18, 24, 28, 22, 16, 12],
      [18, 28, 42, 48, 36, 24, 16],
      [22, 38, 66, 78, 54, 34, 20],
      [26, 46, 82, 96, 68, 42, 24],
      [20, 34, 58, 70, 52, 32, 18],
      [15, 22, 36, 44, 34, 22, 14],
      [10, 14, 20, 24, 18, 14, 10],
    ],
  },
  throughput: {
    id: "throughput",
    label: "CLI Installs",
    headline: "84.2k",
    unit: "adds",
    deltaLabel: "+26.8%",
    subtitle: "npx shadcn add @fade/* · drag to orbit",
    xLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    zLabels: ["UI", "AI", "Charts", "Flows", "Blocks", "Illus", "Tmpl"],
    heights: [
      [18, 32, 46, 30, 22, 18, 14],
      [28, 62, 86, 54, 34, 28, 20],
      [24, 54, 74, 48, 38, 42, 26],
      [18, 34, 44, 36, 56, 72, 40],
      [14, 22, 28, 42, 78, 94, 58],
      [12, 18, 22, 34, 60, 74, 44],
      [10, 14, 16, 22, 34, 40, 26],
    ],
  },
  growth: {
    id: "growth",
    label: "Fade Pro",
    headline: "$194k",
    unit: "k",
    deltaLabel: "+38.5%",
    subtitle: "Fade UI Pro license expansion · drag to orbit",
    xLabels: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"],
    zLabels: ["Indie", "Team", "Studio", "Agency", "Scale", "Ent", "Plus"],
    heights: [
      [10, 14, 18, 24, 30, 38, 46],
      [14, 20, 26, 34, 42, 52, 60],
      [18, 26, 34, 44, 54, 64, 74],
      [22, 32, 42, 54, 66, 76, 86],
      [26, 38, 50, 62, 74, 84, 92],
      [30, 42, 54, 68, 80, 90, 96],
      [34, 46, 58, 72, 84, 92, 98],
    ],
  },
};
