import React from "react";

export type InkPreset = "auto" | "cobalt" | "emerald";

export type PadPhase = "idle" | "ready" | "sealing" | "sealed";

export interface SignaturePadProps extends React.HTMLAttributes<HTMLDivElement> {
  onSave?: (dataUrl: string) => void;
  height?: number;
  accent?: string;
  soundEnabled?: boolean;
}

export interface StrokePoint {
  x: number;
  y: number;
  time: number;
  width: number;
}

export interface DrawnStroke {
  color: string;
  points: StrokePoint[];
}

export interface InkDustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  life: number;
  maxLife: number;
  delay: number;
  phase: number;
}
