import type { OrbitalDataset, OrbitalDatasetId } from "./types";

export const ORBITAL_TABS: { id: OrbitalDatasetId; label: string }[] = [
  { id: "revenue", label: "Revenue" },
  { id: "traffic", label: "Traffic" },
  { id: "compute", label: "Compute" },
];

export const ORBITAL_DATASETS: Record<OrbitalDatasetId, OrbitalDataset> = {
  revenue: {
    totalLabel: "$142.8k",
    subtitle: "Monthly recurring mix",
    segments: [
      { id: "pro", label: "Pro Licenses", value: 48, valueLabel: "$68.5k", deltaLabel: "+22%", color: "#2563eb" },
      { id: "team", label: "Team Seats", value: 27, valueLabel: "$38.6k", deltaLabel: "+16%", color: "#10b981" },
      { id: "enterprise", label: "Enterprise", value: 16, valueLabel: "$22.8k", deltaLabel: "+31%", color: "#8b5cf6" },
      { id: "addons", label: "Templates", value: 9, valueLabel: "$12.9k", deltaLabel: "+8%", color: "#f59e0b" },
    ],
  },
  traffic: {
    totalLabel: "284.2k",
    subtitle: "Unique studio visitors",
    segments: [
      { id: "direct", label: "Direct & Bookmarks", value: 42, valueLabel: "119.4k", deltaLabel: "+19%", color: "#2563eb" },
      { id: "social", label: "X & Community", value: 31, valueLabel: "88.1k", deltaLabel: "+44%", color: "#8b5cf6" },
      { id: "search", label: "Organic Search", value: 19, valueLabel: "54.0k", deltaLabel: "+12%", color: "#10b981" },
      { id: "github", label: "GitHub Referrals", value: 8, valueLabel: "22.7k", deltaLabel: "+27%", color: "#f59e0b" },
    ],
  },
  compute: {
    totalLabel: "1.84M",
    subtitle: "Edge requests / day",
    segments: [
      { id: "registry", label: "Registry CDN", value: 52, valueLabel: "956k", deltaLabel: "+14%", color: "#2563eb" },
      { id: "api", label: "Auth & License", value: 24, valueLabel: "441k", deltaLabel: "+9%", color: "#10b981" },
      { id: "ai", label: "MCP & Agents", value: 16, valueLabel: "294k", deltaLabel: "+61%", color: "#8b5cf6" },
      { id: "assets", label: "Media & Fonts", value: 8, valueLabel: "147k", deltaLabel: "+5%", color: "#f59e0b" },
    ],
  },
};
