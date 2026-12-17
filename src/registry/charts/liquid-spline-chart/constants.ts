import type { SplineRangeId, SplineSeries } from "./types";

export const SPLINE_RANGES: { id: SplineRangeId; label: string }[] = [
  { id: "1w", label: "1W" },
  { id: "1m", label: "1M" },
  { id: "3m", label: "3M" },
  { id: "1y", label: "1Y" },
];

export const SPLINE_SERIES: Record<SplineRangeId, SplineSeries> = {
  "1w": {
    headline: "$34,820",
    deltaPct: 8.4,
    points: [
      { label: "Mon", value: 31200, baseline: 30100 },
      { label: "Tue", value: 32150, baseline: 30400 },
      { label: "Wed", value: 31840, baseline: 30900 },
      { label: "Thu", value: 33400, baseline: 31200 },
      { label: "Fri", value: 33100, baseline: 31600 },
      { label: "Sat", value: 34250, baseline: 31900 },
      { label: "Sun", value: 34820, baseline: 32100 },
    ],
  },
  "1m": {
    headline: "$48,640",
    deltaPct: 18.6,
    points: [
      { label: "Mar 1", value: 41000, baseline: 38200 },
      { label: "Mar 5", value: 42400, baseline: 38900 },
      { label: "Mar 9", value: 41900, baseline: 39400 },
      { label: "Mar 13", value: 44600, baseline: 40100 },
      { label: "Mar 17", value: 46200, baseline: 40900 },
      { label: "Mar 21", value: 45400, baseline: 41600 },
      { label: "Mar 25", value: 47800, baseline: 42100 },
      { label: "Mar 30", value: 48640, baseline: 42800 },
    ],
  },
  "3m": {
    headline: "$142,900",
    deltaPct: 27.2,
    points: [
      { label: "Jan 1", value: 112400, baseline: 98000 },
      { label: "Jan 15", value: 118900, baseline: 102000 },
      { label: "Feb 1", value: 121500, baseline: 106500 },
      { label: "Feb 15", value: 129800, baseline: 110200 },
      { label: "Mar 1", value: 132400, baseline: 114000 },
      { label: "Mar 15", value: 138600, baseline: 118400 },
      { label: "Mar 31", value: 142900, baseline: 121800 },
    ],
  },
  "1y": {
    headline: "$584,200",
    deltaPct: 44.8,
    points: [
      { label: "Apr", value: 403000, baseline: 340000 },
      { label: "Jun", value: 438000, baseline: 362000 },
      { label: "Aug", value: 452000, baseline: 385000 },
      { label: "Oct", value: 496000, baseline: 412000 },
      { label: "Dec", value: 534000, baseline: 440000 },
      { label: "Feb", value: 561000, baseline: 468000 },
      { label: "Mar", value: 584200, baseline: 492000 },
    ],
  },
};
