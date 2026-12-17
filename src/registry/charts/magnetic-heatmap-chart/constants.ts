import type { HeatmapDataset, HeatmapDatasetId } from "./types";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const WEEKS = [
  "W1",
  "W2",
  "W3",
  "W4",
  "W5",
  "W6",
  "W7",
  "W8",
  "W9",
  "W10",
  "W11",
  "W12",
] as const;

export const HEATMAP_TABS: { id: HeatmapDatasetId; label: string }[] = [
  { id: "deployments", label: "Deployments" },
  { id: "traffic", label: "API Traffic" },
  { id: "focus", label: "Deep Work" },
];

export const HEATMAP_DATASETS: Record<HeatmapDatasetId, HeatmapDataset> = {
  deployments: {
    id: "deployments",
    label: "Deployments",
    totalLabel: "842",
    unitLabel: "deploys",
    deltaLabel: "+19.4%",
    peakLabel: "Thu W9 · 26 deploys",
    matrix: [
      [4, 8, 12, 6, 15, 11, 9, 18, 14, 16, 12, 20],
      [7, 14, 10, 16, 19, 13, 15, 22, 17, 21, 18, 24],
      [9, 11, 18, 14, 21, 16, 12, 19, 23, 18, 22, 19],
      [6, 15, 13, 20, 17, 14, 21, 24, 26, 20, 23, 25],
      [5, 9, 11, 8, 14, 10, 13, 16, 15, 12, 17, 14],
      [1, 3, 2, 4, 2, 5, 1, 3, 4, 2, 3, 6],
      [0, 2, 1, 0, 3, 2, 4, 1, 2, 3, 1, 4],
    ],
  },
  traffic: {
    id: "traffic",
    label: "API Traffic",
    totalLabel: "4.82M",
    unitLabel: "k reqs",
    deltaLabel: "+28.1%",
    peakLabel: "Wed W10 · 94k reqs",
    matrix: [
      [34, 42, 48, 51, 56, 49, 62, 68, 72, 76, 71, 82],
      [40, 46, 54, 58, 63, 60, 70, 74, 79, 86, 84, 88],
      [44, 52, 59, 64, 68, 66, 75, 82, 88, 94, 89, 91],
      [38, 48, 55, 60, 62, 58, 69, 78, 84, 88, 85, 90],
      [30, 36, 42, 46, 50, 48, 56, 61, 65, 69, 66, 74],
      [18, 22, 24, 21, 26, 28, 30, 32, 35, 34, 38, 41],
      [14, 16, 19, 18, 22, 20, 25, 28, 30, 31, 33, 36],
    ],
  },
  focus: {
    id: "focus",
    label: "Deep Work",
    totalLabel: "168h",
    unitLabel: "hrs",
    deltaLabel: "+12.6%",
    peakLabel: "Tue W8 · 7.5 hrs",
    matrix: [
      [3.5, 4.0, 5.5, 4.5, 6.0, 5.0, 5.5, 6.5, 6.0, 5.5, 6.5, 7.0],
      [4.5, 5.5, 6.0, 5.0, 6.5, 6.0, 7.0, 7.5, 6.5, 7.0, 6.5, 7.2],
      [4.0, 5.0, 5.5, 6.5, 5.5, 4.5, 6.0, 6.5, 7.0, 6.5, 6.0, 6.8],
      [3.0, 4.5, 5.0, 5.5, 6.0, 5.5, 6.5, 6.0, 6.5, 5.5, 6.0, 6.5],
      [2.5, 3.5, 4.0, 3.0, 4.5, 4.0, 4.5, 5.0, 4.5, 4.0, 5.0, 4.5],
      [1.0, 0.5, 1.5, 0.0, 2.0, 1.0, 1.5, 2.0, 1.0, 1.5, 2.0, 2.5],
      [0.5, 1.0, 0.0, 1.5, 1.0, 0.5, 1.0, 1.5, 0.5, 1.0, 1.5, 1.0],
    ],
  },
};
