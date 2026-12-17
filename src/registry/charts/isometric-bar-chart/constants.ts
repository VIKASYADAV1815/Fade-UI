import type { ChartMetricId, ChartRangeId, IsoDataset } from "./types";

export const METRIC_OPTIONS: { id: ChartMetricId; label: string }[] = [
  { id: "revenue", label: "Revenue" },
  { id: "users", label: "Active Users" },
  { id: "requests", label: "API Calls" },
];

export const RANGE_OPTIONS: { id: ChartRangeId; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "12m", label: "12M" },
];

export const ISO_DATASETS: Record<ChartMetricId, Record<ChartRangeId, IsoDataset>> = {
  revenue: {
    "7d": {
      totalLabel: "$48.6k",
      deltaLabel: "+14.2%",
      unitPrefix: "$",
      unitSuffix: "k",
      points: [
        { label: "Mon", value: 5.4, prev: 4.8, deltaPct: 12.5 },
        { label: "Tue", value: 6.8, prev: 5.9, deltaPct: 15.2 },
        { label: "Wed", value: 6.1, prev: 6.3, deltaPct: -3.1 },
        { label: "Thu", value: 8.4, prev: 7.0, deltaPct: 20.0 },
        { label: "Fri", value: 9.2, prev: 7.8, deltaPct: 17.9 },
        { label: "Sat", value: 5.9, prev: 5.1, deltaPct: 15.6 },
        { label: "Sun", value: 6.8, prev: 5.6, deltaPct: 21.4 },
      ],
    },
    "30d": {
      totalLabel: "$184.2k",
      deltaLabel: "+18.6%",
      unitPrefix: "$",
      unitSuffix: "k",
      points: [
        { label: "W1", value: 21.4, prev: 18.2, deltaPct: 17.6 },
        { label: "W2", value: 24.8, prev: 21.0, deltaPct: 18.1 },
        { label: "W3", value: 22.6, prev: 23.1, deltaPct: -2.2 },
        { label: "W4", value: 29.4, prev: 24.5, deltaPct: 20.0 },
        { label: "W5", value: 27.1, prev: 22.8, deltaPct: 18.9 },
        { label: "W6", value: 31.8, prev: 25.4, deltaPct: 25.2 },
        { label: "W7", value: 27.1, prev: 23.0, deltaPct: 17.8 },
      ],
    },
    "12m": {
      totalLabel: "$1.42M",
      deltaLabel: "+31.4%",
      unitPrefix: "$",
      unitSuffix: "k",
      points: [
        { label: "Jan", value: 92, prev: 74, deltaPct: 24.3 },
        { label: "Mar", value: 118, prev: 91, deltaPct: 29.7 },
        { label: "May", value: 134, prev: 104, deltaPct: 28.8 },
        { label: "Jul", value: 126, prev: 112, deltaPct: 12.5 },
        { label: "Sep", value: 162, prev: 120, deltaPct: 35.0 },
        { label: "Nov", value: 188, prev: 138, deltaPct: 36.2 },
        { label: "Dec", value: 204, prev: 149, deltaPct: 36.9 },
      ],
    },
  },
  users: {
    "7d": {
      totalLabel: "18.4k",
      deltaLabel: "+11.8%",
      unitPrefix: "",
      unitSuffix: "k",
      points: [
        { label: "Mon", value: 2.3, prev: 2.0, deltaPct: 15.0 },
        { label: "Tue", value: 2.7, prev: 2.4, deltaPct: 12.5 },
        { label: "Wed", value: 2.9, prev: 2.5, deltaPct: 16.0 },
        { label: "Thu", value: 3.1, prev: 2.8, deltaPct: 10.7 },
        { label: "Fri", value: 2.8, prev: 2.6, deltaPct: 7.7 },
        { label: "Sat", value: 2.1, prev: 1.9, deltaPct: 10.5 },
        { label: "Sun", value: 2.5, prev: 2.2, deltaPct: 13.6 },
      ],
    },
    "30d": {
      totalLabel: "64.9k",
      deltaLabel: "+16.4%",
      unitPrefix: "",
      unitSuffix: "k",
      points: [
        { label: "W1", value: 7.8, prev: 6.9, deltaPct: 13.0 },
        { label: "W2", value: 8.6, prev: 7.4, deltaPct: 16.2 },
        { label: "W3", value: 9.2, prev: 8.0, deltaPct: 15.0 },
        { label: "W4", value: 10.4, prev: 8.7, deltaPct: 19.5 },
        { label: "W5", value: 9.6, prev: 8.4, deltaPct: 14.3 },
        { label: "W6", value: 10.1, prev: 8.6, deltaPct: 17.4 },
        { label: "W7", value: 9.2, prev: 7.9, deltaPct: 16.5 },
      ],
    },
    "12m": {
      totalLabel: "248k",
      deltaLabel: "+42.1%",
      unitPrefix: "",
      unitSuffix: "k",
      points: [
        { label: "Jan", value: 24, prev: 18, deltaPct: 33.3 },
        { label: "Mar", value: 29, prev: 21, deltaPct: 38.1 },
        { label: "May", value: 34, prev: 25, deltaPct: 36.0 },
        { label: "Jul", value: 38, prev: 27, deltaPct: 40.7 },
        { label: "Sep", value: 41, prev: 29, deltaPct: 41.4 },
        { label: "Nov", value: 44, prev: 30, deltaPct: 46.7 },
        { label: "Dec", value: 49, prev: 33, deltaPct: 48.5 },
      ],
    },
  },
  requests: {
    "7d": {
      totalLabel: "4.28M",
      deltaLabel: "+22.4%",
      unitPrefix: "",
      unitSuffix: "M",
      points: [
        { label: "Mon", value: 0.52, prev: 0.44, deltaPct: 18.2 },
        { label: "Tue", value: 0.64, prev: 0.52, deltaPct: 23.1 },
        { label: "Wed", value: 0.69, prev: 0.56, deltaPct: 23.2 },
        { label: "Thu", value: 0.74, prev: 0.59, deltaPct: 25.4 },
        { label: "Fri", value: 0.68, prev: 0.55, deltaPct: 23.6 },
        { label: "Sat", value: 0.48, prev: 0.41, deltaPct: 17.1 },
        { label: "Sun", value: 0.53, prev: 0.43, deltaPct: 23.3 },
      ],
    },
    "30d": {
      totalLabel: "19.6M",
      deltaLabel: "+26.8%",
      unitPrefix: "",
      unitSuffix: "M",
      points: [
        { label: "W1", value: 2.2, prev: 1.8, deltaPct: 22.2 },
        { label: "W2", value: 2.6, prev: 2.1, deltaPct: 23.8 },
        { label: "W3", value: 2.9, prev: 2.3, deltaPct: 26.1 },
        { label: "W4", value: 3.1, prev: 2.4, deltaPct: 29.2 },
        { label: "W5", value: 2.8, prev: 2.2, deltaPct: 27.3 },
        { label: "W6", value: 3.2, prev: 2.5, deltaPct: 28.0 },
        { label: "W7", value: 2.8, prev: 2.2, deltaPct: 27.3 },
      ],
    },
    "12m": {
      totalLabel: "162M",
      deltaLabel: "+54.0%",
      unitPrefix: "",
      unitSuffix: "M",
      points: [
        { label: "Jan", value: 14, prev: 10, deltaPct: 40.0 },
        { label: "Mar", value: 18, prev: 12, deltaPct: 50.0 },
        { label: "May", value: 21, prev: 14, deltaPct: 50.0 },
        { label: "Jul", value: 24, prev: 16, deltaPct: 50.0 },
        { label: "Sep", value: 27, prev: 17, deltaPct: 58.8 },
        { label: "Nov", value: 29, prev: 18, deltaPct: 61.1 },
        { label: "Dec", value: 32, prev: 20, deltaPct: 60.0 },
      ],
    },
  },
};
