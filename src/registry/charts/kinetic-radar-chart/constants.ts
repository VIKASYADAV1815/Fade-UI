import type { RadarPreset, RadarPresetId } from "./types";

export const RADAR_TABS: { id: RadarPresetId; label: string }[] = [
  { id: "craft", label: "Fade UI Craft" },
  { id: "ai", label: "AI Registry" },
  { id: "perf", label: "Production" },
];

export const RADAR_PRESETS: Record<RadarPresetId, RadarPreset> = {
  craft: {
    id: "craft",
    label: "Fade UI Craft",
    primaryName: "Fade UI",
    baselineName: "Typical UI Kit",
    overallScore: 97,
    deltaLabel: "+26 vs avg",
    axes: [
      { id: "physics", label: "Physics", primary: 98, baseline: 66 },
      { id: "motion", label: "Motion", primary: 96, baseline: 70 },
      { id: "dark", label: "Dark Matte", primary: 99, baseline: 72 },
      { id: "speed", label: "60fps", primary: 95, baseline: 76 },
      { id: "sound", label: "Acoustics", primary: 94, baseline: 48 },
      { id: "dx", label: "CLI DX", primary: 97, baseline: 78 },
    ],
  },
  ai: {
    id: "ai",
    label: "AI Registry",
    primaryName: "Fade AI",
    baselineName: "Generic Chat",
    overallScore: 95,
    deltaLabel: "+22 vs avg",
    axes: [
      { id: "prompt", label: "Composer", primary: 97, baseline: 74 },
      { id: "stream", label: "Streaming", primary: 95, baseline: 78 },
      { id: "ground", label: "Grounding", primary: 94, baseline: 64 },
      { id: "orb", label: "Voice Orb", primary: 99, baseline: 58 },
      { id: "diff", label: "Code Diff", primary: 96, baseline: 72 },
      { id: "agents", label: "Workflows", primary: 92, baseline: 68 },
    ],
  },
  perf: {
    id: "perf",
    label: "Production",
    primaryName: "Fade Build",
    baselineName: "Target Budget",
    overallScore: 98,
    deltaLabel: "+14 vs budget",
    axes: [
      { id: "lh", label: "Lighthouse", primary: 99, baseline: 86 },
      { id: "bundle", label: "Tree-Shake", primary: 94, baseline: 80 },
      { id: "fps", label: "Frame Rate", primary: 98, baseline: 85 },
      { id: "cls", label: "Zero CLS", primary: 97, baseline: 84 },
      { id: "types", label: "TS Strict", primary: 100, baseline: 88 },
      { id: "ssr", label: "Next 15 SSR", primary: 96, baseline: 82 },
    ],
  },
};
