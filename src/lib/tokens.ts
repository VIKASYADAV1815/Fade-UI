export type ThemeMode = "light" | "dark";
export type AccentPreset = "mono" | "orange" | "blue" | "emerald" | "violet";

export interface AccentOption {
  id: AccentPreset;
  label: string;
  swatchLight: string;
  swatchDark: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: "mono", label: "Graphite", swatchLight: "#141416", swatchDark: "#f5f5f7" },
  { id: "orange", label: "Ember", swatchLight: "#e85d26", swatchDark: "#f26b35" },
  { id: "blue", label: "Apple Blue", swatchLight: "#007aff", swatchDark: "#0a84ff" },
  { id: "emerald", label: "Signal", swatchLight: "#059669", swatchDark: "#10b981" },
  { id: "violet", label: "Iris", swatchLight: "#5e5ce6", swatchDark: "#7d7aff" },
];

/* Calibrated Motion Spring Constants */
export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 520,
  damping: 36,
  mass: 0.65,
};

export const SPRING_ELASTIC = {
  type: "spring" as const,
  stiffness: 320,
  damping: 24,
  mass: 0.78,
};

export const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 340,
  damping: 32,
  mass: 0.72,
};

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
