import type { ScatterDataset, ScatterDatasetId } from "./types";

export const SCATTER_TABS: { id: ScatterDatasetId; label: string }[] = [
  { id: "models", label: "AI Frontier" },
  { id: "registry", label: "Fade Registry" },
];

export const SCATTER_DATASETS: Record<ScatterDatasetId, ScatterDataset> = {
  models: {
    id: "models",
    label: "AI Frontier",
    headline: "10 models",
    deltaLabel: "3D Pareto",
    xAxisLabel: "Speed",
    yAxisLabel: "Quality",
    zAxisLabel: "Context",
    clusters: [
      { id: "frontier", label: "Frontier", color: "#2563eb" },
      { id: "fast", label: "Fast", color: "#10b981" },
      { id: "open", label: "Open", color: "#8b5cf6" },
    ],
    nodes: [
      { id: "claude", label: "Claude 3.7", brand: "claude", cluster: "frontier", color: "#D97757", x: 56, y: 94, z: 74, metricLabel: "96.4 pts", shortStat: "96.4 · 1.2s", detailLabel: "200k ctx · 1.2s TTFT" },
      { id: "gpt", label: "GPT 5.2", brand: "openai", cluster: "frontier", color: "#2563eb", x: 30, y: 88, z: 64, metricLabel: "94.8 pts", shortStat: "94.8 · 1.4s", detailLabel: "256k ctx · 1.4s TTFT" },
      { id: "gemini-pro", label: "Gemini 2.5 Pro", brand: "gemini", cluster: "frontier", color: "#4285F4", x: 76, y: 90, z: 92, metricLabel: "95.2 pts", shortStat: "95.2 · 1.0s", detailLabel: "1M ctx · 1.0s TTFT" },
      { id: "grok", label: "Grok 3", brand: "grok", cluster: "frontier", color: "#141416", x: 46, y: 74, z: 16, metricLabel: "90.1 pts", shortStat: "90.1 · 1.3s", detailLabel: "128k ctx · 1.3s TTFT" },
      { id: "flash", label: "Gemini Flash", brand: "gemini", cluster: "fast", color: "#10b981", x: 92, y: 66, z: 82, metricLabel: "84.2 pts", shortStat: "84.2 · 0.3s", detailLabel: "1M ctx · 0.3s TTFT" },
      { id: "haiku", label: "Claude Haiku", brand: "claude", cluster: "fast", color: "#10b981", x: 74, y: 54, z: 36, metricLabel: "82.1 pts", shortStat: "82.1 · 0.4s", detailLabel: "200k ctx · 0.4s TTFT" },
      { id: "mini", label: "GPT Mini", brand: "openai", cluster: "fast", color: "#10b981", x: 92, y: 30, z: 18, metricLabel: "80.5 pts", shortStat: "80.5 · 0.3s", detailLabel: "128k ctx · 0.3s TTFT" },
      { id: "r1", label: "DeepSeek R1", brand: "deepseek", cluster: "open", color: "#8b5cf6", x: 16, y: 68, z: 42, metricLabel: "90.3 pts", shortStat: "90.3 · 1.9s", detailLabel: "128k ctx · 1.9s TTFT" },
      { id: "llama", label: "Llama 4", brand: "meta", cluster: "open", color: "#8b5cf6", x: 44, y: 40, z: 80, metricLabel: "83.7 pts", shortStat: "83.7 · 0.7s", detailLabel: "512k ctx · 0.7s TTFT" },
      { id: "mistral", label: "Mistral Large", brand: "mistral", cluster: "open", color: "#8b5cf6", x: 18, y: 24, z: 18, metricLabel: "79.4 pts", shortStat: "79.4 · 0.9s", detailLabel: "128k ctx · 0.9s TTFT" },
    ],
  },
  registry: {
    id: "registry",
    label: "Fade Registry",
    headline: "100 items",
    deltaLabel: "60fps avg",
    xAxisLabel: "Lightness",
    yAxisLabel: "Craft",
    zAxisLabel: "Installs",
    clusters: [
      { id: "ai", label: "AI", color: "#2563eb" },
      { id: "charts", label: "Charts", color: "#10b981" },
      { id: "ui", label: "UI", color: "#8b5cf6" },
    ],
    nodes: [
      { id: "orb", label: "AI Voice Orb", brand: "gemini", cluster: "ai", color: "#2563eb", x: 56, y: 94, z: 84, metricLabel: "18.4k", shortStat: "18.4k · 6.2kB", detailLabel: "WebGL · 6.2 kB · 60fps" },
      { id: "composer", label: "Prompt Composer", brand: "claude", cluster: "ai", color: "#2563eb", x: 76, y: 86, z: 92, metricLabel: "21.2k", shortStat: "21.2k · 5.4kB", detailLabel: "Soft-dock · 5.4 kB" },
      { id: "reviewer", label: "AI Code Review", brand: "openai", cluster: "ai", color: "#2563eb", x: 24, y: 82, z: 54, metricLabel: "12.8k", shortStat: "12.8k · 3-pane", detailLabel: "3-pane · Multi-model" },
      { id: "terrain", label: "3D Terrain", brand: "fade", cluster: "charts", color: "#10b981", x: 64, y: 90, z: 48, metricLabel: "16.1k", shortStat: "16.1k · 4.1kB", detailLabel: "Pure SVG 3D · 4.1 kB" },
      { id: "ribbon", label: "3D Ribbon Stream", brand: "fade", cluster: "charts", color: "#10b981", x: 40, y: 64, z: 22, metricLabel: "14.3k", shortStat: "14.3k · 3.9kB", detailLabel: "Multi-plane · 3.9 kB" },
      { id: "spline", label: "Liquid Spline", brand: "fade", cluster: "charts", color: "#10b981", x: 88, y: 70, z: 74, metricLabel: "17.9k", shortStat: "17.9k · 3.1kB", detailLabel: "Range drag · 3.1 kB" },
      { id: "siri", label: "iOS Siri Frame", brand: "fade", cluster: "ui", color: "#8b5cf6", x: 30, y: 50, z: 78, metricLabel: "15.7k", shortStat: "15.7k · SFX", detailLabel: "Titanium · iOS SFX" },
      { id: "dock", label: "macOS Dock", brand: "fade", cluster: "ui", color: "#8b5cf6", x: 84, y: 42, z: 36, metricLabel: "19.6k", shortStat: "19.6k · 2.8kB", detailLabel: "Spring mag · 2.8 kB" },
      { id: "tag", label: "Tag Input", brand: "fade", cluster: "ui", color: "#8b5cf6", x: 92, y: 26, z: 18, metricLabel: "12.0k", shortStat: "12.0k · 2.4kB", detailLabel: "Pixel fade · 2.4 kB" },
    ],
  },
};
