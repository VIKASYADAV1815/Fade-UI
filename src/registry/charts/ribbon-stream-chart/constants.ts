import type { RibbonDataset, RibbonRangeId } from "./types";

export const RIBBON_RANGES: { id: RibbonRangeId; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

export const RIBBON_DATASETS: Record<RibbonRangeId, RibbonDataset> = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    totalLabel: "64.8k",
    deltaLabel: "+18.4%",
    layers: [
      {
        id: "cli",
        label: "CLI Installs",
        color: "#2563eb",
        unitSuffix: "k",
        deltaLabel: "+22%",
        values: [4.2, 5.6, 5.1, 7.4, 8.2, 6.4, 7.8],
      },
      {
        id: "ai",
        label: "AI Primitives",
        color: "#10b981",
        unitSuffix: "k",
        deltaLabel: "+31%",
        values: [2.8, 3.9, 4.4, 5.2, 6.1, 5.0, 6.5],
      },
      {
        id: "pro",
        label: "Pro Downloads",
        color: "#8b5cf6",
        unitSuffix: "k",
        deltaLabel: "+14%",
        values: [1.6, 2.2, 2.5, 3.1, 3.8, 3.2, 4.1],
      },
    ],
  },
  "30d": {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
    totalLabel: "248.4k",
    deltaLabel: "+26.2%",
    layers: [
      {
        id: "cli",
        label: "CLI Installs",
        color: "#2563eb",
        unitSuffix: "k",
        deltaLabel: "+28%",
        values: [14.2, 18.4, 16.8, 22.6, 24.1, 21.8, 27.4],
      },
      {
        id: "ai",
        label: "AI Primitives",
        color: "#10b981",
        unitSuffix: "k",
        deltaLabel: "+36%",
        values: [9.4, 12.1, 14.5, 16.2, 19.8, 18.4, 22.9],
      },
      {
        id: "pro",
        label: "Pro Downloads",
        color: "#8b5cf6",
        unitSuffix: "k",
        deltaLabel: "+19%",
        values: [5.8, 7.4, 8.2, 10.6, 11.4, 12.2, 14.8],
      },
    ],
  },
  "90d": {
    labels: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"],
    totalLabel: "812.6k",
    deltaLabel: "+41.8%",
    layers: [
      {
        id: "cli",
        label: "CLI Installs",
        color: "#2563eb",
        unitSuffix: "k",
        deltaLabel: "+44%",
        values: [38, 48, 54, 62, 74, 86, 98],
      },
      {
        id: "ai",
        label: "AI Primitives",
        color: "#10b981",
        unitSuffix: "k",
        deltaLabel: "+52%",
        values: [24, 31, 39, 48, 58, 69, 82],
      },
      {
        id: "pro",
        label: "Pro Downloads",
        color: "#8b5cf6",
        unitSuffix: "k",
        deltaLabel: "+34%",
        values: [14, 19, 24, 30, 38, 46, 56],
      },
    ],
  },
};
