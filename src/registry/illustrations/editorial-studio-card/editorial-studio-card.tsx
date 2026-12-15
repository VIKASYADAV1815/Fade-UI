"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface EditorialStudioCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type ComputeProfile = "inference" | "cluster" | "edge";

const PROFILES: {
  id: ComputeProfile;
  label: string;
  spec: string;
  color: string;
  activeCores: number[];
  beams: string[];
}[] = [
  {
    id: "inference",
    label: "Inference",
    spec: "14ms · FP8",
    color: "#2563eb",
    activeCores: [5, 6, 9, 10],
    beams: [
      "M 140 76 L 94 52 L 32 52",
      "M 244 76 L 290 52 L 352 52",
      "M 140 108 L 94 132 L 32 132",
    ],
  },
  {
    id: "cluster",
    label: "Cluster",
    spec: "8× H200",
    color: "#6366f1",
    activeCores: [0, 3, 5, 6, 9, 10, 12, 15],
    beams: [
      "M 134 92 L 24 92",
      "M 250 92 L 360 92",
      "M 244 108 L 290 132 L 352 132",
    ],
  },
  {
    id: "edge",
    label: "Edge",
    spec: "Zero Cold",
    color: "#0ea5e9",
    activeCores: [1, 4, 5, 6, 9, 10, 11, 14],
    beams: [
      "M 140 76 L 94 52 L 32 52",
      "M 250 92 L 360 92",
    ],
  },
];

// High-density PCB trace bus radiating from all 4 quadrants of the isometric die
const TRACE_PATHS = [
  "M 152 68 L 116 48 L 54 48",
  "M 140 76 L 94 52 L 32 52",
  "M 134 84 L 78 68 L 26 68",
  "M 134 92 L 24 92",
  "M 134 100 L 78 116 L 26 116",
  "M 140 108 L 94 132 L 32 132",
  "M 152 116 L 116 136 L 54 136",
  "M 232 68 L 268 48 L 330 48",
  "M 244 76 L 290 52 L 352 52",
  "M 250 84 L 306 68 L 358 68",
  "M 250 92 L 360 92",
  "M 250 100 L 306 116 L 358 116",
  "M 244 108 L 290 132 L 352 132",
  "M 232 116 L 268 136 L 330 136",
];

// Precision solder via pads at trace bends
const VIA_PADS: [number, number][] = [
  [116, 48], [94, 52], [78, 68], [78, 116], [94, 132], [116, 136],
  [268, 48], [290, 52], [306, 68], [306, 116], [290, 132], [268, 136],
];

export default function EditorialStudioCard({
  className,
  accent,
  soundEnabled = true,
  interactive = true,
}: EditorialStudioCardProps) {
  const uid = useId().replace(/:/g, "");
  const [profile, setProfile] = useState<ComputeProfile>("inference");

  const active = PROFILES.find((p) => p.id === profile) ?? PROFILES[0];
  const inkColor =
    profile === "inference" && accent && accent !== "#141416"
      ? accent
      : active.color;

  const selectProfile = (next: ComputeProfile) => {
    if (!interactive || next === profile) return;
    setProfile(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* FRAMELESS HIGH-DETAIL ISOMETRIC SILICON DIE & PCB TRACE MATRIX (ZERO BOX, ZERO CAPSULES) */
    <div
      className={cn(
        "relative mx-auto flex w-[384px] max-w-full flex-col items-center font-sans select-none",
        className
      )}
    >
      {/* SUBTLE RADIAL-FADED PCB DOT MATRIX */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[184px] text-black/[0.08] dark:text-white/[0.08]"
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "12px 12px",
          maskImage:
            "radial-gradient(ellipse 74% 72% at 50% 50%, #000 32%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 74% 72% at 50% 50%, #000 32%, transparent 100%)",
        }}
      />

      {/* HIGH-DETAIL VECTOR ISOMETRIC SILICON PROCESSOR + 14 PCB TRACES + LIVE COMET BEAMS */}
      <svg
        viewBox="0 0 384 184"
        className="pointer-events-none relative z-10 h-[184px] w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-chip-fade`} cx="50%" cy="50%" r="52%">
            <stop offset="58%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}-chip-mask`}>
            <rect x="0" y="0" width="384" height="184" fill={`url(#${uid}-chip-fade)`} />
          </mask>
        </defs>

        <g mask={`url(#${uid}-chip-mask)`}>
          {/* 14 high-density PCB circuit traces */}
          {TRACE_PATHS.map((d, i) => (
            <path
              key={i}
              d={d}
              stroke={inkColor}
              strokeOpacity="0.22"
              strokeWidth="0.95"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Micro PCB via pads */}
          {VIA_PADS.map(([cx, cy], i) => (
            <g key={`via-${i}`}>
              <circle
                cx={cx}
                cy={cy}
                r="2.1"
                className="fill-white dark:fill-[#141416]"
                stroke={inkColor}
                strokeOpacity="0.4"
                strokeWidth="0.8"
              />
              <circle cx={cx} cy={cy} r="0.7" fill={inkColor} fillOpacity="0.55" />
            </g>
          ))}

          {/* Live tapered CurvatureBeams pulsing out along active traces */}
          {active.beams.map((d, i) => (
            <CurvatureBeam
              key={`${profile}-${i}`}
              d={d}
              color={inkColor}
              duration={1.2}
              delay={i * 0.24}
              repeatDelay={0.9}
              tailLength={30}
              emphasized
            />
          ))}

          {/* Isometric pin contacts along lower edges of substrate */}
          {Array.from({ length: 7 }).map((_, i) => {
            const lx = 128 + i * 9.2;
            const ly = 104 + i * 5.05;
            const rx = 256 - i * 9.2;
            const ry = 104 + i * 5.05;
            return (
              <g key={`pins-${i}`} stroke={inkColor} strokeOpacity="0.48" strokeWidth="1.2">
                <line x1={lx} y1={ly} x2={lx} y2={ly + 6} />
                <line x1={rx} y1={ry} x2={rx} y2={ry + 6} />
              </g>
            );
          })}

          {/* Lower substrate bevel (3D isometric package thickness) */}
          <path
            d="M 192 146 L 118 106 L 118 96 L 192 136 L 266 96 L 266 106 Z"
            fill={inkColor}
            fillOpacity="0.1"
            stroke={inkColor}
            strokeOpacity="0.38"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Main isometric ceramic substrate diamond */}
          <path
            d="M 192 50 L 266 92 L 192 134 L 118 92 Z"
            className="fill-white/95 dark:fill-[#141416]"
            stroke={inkColor}
            strokeOpacity="0.48"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Corner fiducial alignment markers on substrate */}
          {[
            [192, 57],
            [254, 92],
            [192, 127],
            [130, 92],
          ].map(([cx, cy], i) => (
            <circle
              key={`fid-${i}`}
              cx={cx}
              cy={cy}
              r="1.35"
              fill={inkColor}
              fillOpacity="0.42"
            />
          ))}

          {/* Precision machined heatsink frame */}
          <path
            d="M 192 60 L 248 92 L 192 124 L 136 92 Z"
            fill={inkColor}
            fillOpacity="0.045"
            stroke={inkColor}
            strokeOpacity="0.3"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* Elevated silicon die skirt */}
          <path
            d="M 192 118 L 150 94 L 150 90 L 192 114 L 234 90 L 234 94 Z"
            fill={inkColor}
            fillOpacity="0.16"
          />

          {/* Elevated inner neural silicon die */}
          <path
            d="M 192 66 L 234 90 L 192 114 L 150 90 Z"
            className="fill-white dark:fill-[#141416]"
            stroke={inkColor}
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* High-density 4x4 isometric tensor core array reacting live to ComputeProfile */}
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => {
              const idx = r * 4 + c;
              const u = r - 1.5;
              const v = c - 1.5;
              const cx = 192 + (u - v) * 8.2;
              const cy = 90 + (u + v) * 4.6;
              const isLit = active.activeCores.includes(idx);
              return (
                <path
                  key={`core-${idx}`}
                  d={`M ${cx} ${cy - 3.1} L ${cx + 5.7} ${cy} L ${cx} ${cy + 3.1} L ${cx - 5.7} ${cy} Z`}
                  fill={inkColor}
                  fillOpacity={isLit ? 0.58 : 0.1}
                  stroke={inkColor}
                  strokeOpacity={isLit ? 0.92 : 0.34}
                  strokeWidth="0.65"
                  className="transition-all duration-300"
                />
              );
            })
          )}
        </g>
      </svg>

      {/* FLOATING ARCHITECTURAL PROFILE SWITCHER (CRISP RADIUS, ZERO CAPSULE) */}
      <div className="relative z-10 -mt-1 inline-flex items-center gap-0.5 rounded-[9px] bg-white p-1 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.16),0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {PROFILES.map((item) => {
          const isSelected = profile === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectProfile(item.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[10px] font-medium transition-colors",
                interactive ? "cursor-pointer" : "cursor-default",
                isSelected
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={`${uid}-compute-profile`}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="pointer-events-none absolute inset-0 rounded-[6px] bg-[#f4f4f6] dark:bg-[#23232c]"
                />
              )}
              <span
                className="relative z-10 size-1.5 rounded-[2px]"
                style={{ backgroundColor: item.color }}
              />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}

        <span className="mx-1 h-3 w-px bg-black/[0.08] dark:bg-white/[0.09]" />
        <span className="pr-1.5 text-[9.5px] font-medium text-muted-foreground tabular-nums">
          {active.spec}
        </span>
      </div>
    </div>
  );
}
