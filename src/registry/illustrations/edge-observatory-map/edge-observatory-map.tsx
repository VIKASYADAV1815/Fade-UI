"use client";

import { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { CITY_COORDS, WORLD_MAP_DOTS } from "./world-dots";

export interface EdgeObservatoryMapProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface RelayNode {
  id: keyof typeof CITY_COORDS;
  code: string;
  city: string;
  coords: string;
  latency: string;
  uptime: string;
  x: number;
  y: number;
  arcPath: string;
}

const [SFO_X, SFO_Y] = CITY_COORDS.sfo;
const [FRA_X, FRA_Y] = CITY_COORDS.fra;
const [BOM_X, BOM_Y] = CITY_COORDS.bom;
const [NRT_X, NRT_Y] = CITY_COORDS.nrt;

const RELAYS: RelayNode[] = [
  {
    id: "sfo",
    code: "SFO",
    city: "San Francisco",
    coords: "37.77°N · 122.42°W",
    latency: "14ms",
    uptime: "99.99%",
    x: SFO_X,
    y: SFO_Y,
    arcPath: `M ${SFO_X} ${SFO_Y} Q 126 24, ${FRA_X} ${FRA_Y}`,
  },
  {
    id: "fra",
    code: "FRA",
    city: "Frankfurt",
    coords: "50.11°N · 8.68°E",
    latency: "22ms",
    uptime: "99.98%",
    x: FRA_X,
    y: FRA_Y,
    arcPath: `M ${FRA_X} ${FRA_Y} Q 236 52, ${BOM_X} ${BOM_Y}`,
  },
  {
    id: "bom",
    code: "BOM",
    city: "Mumbai",
    coords: "19.07°N · 72.88°E",
    latency: "18ms",
    uptime: "99.99%",
    x: BOM_X,
    y: BOM_Y,
    arcPath: `M ${BOM_X} ${BOM_Y} Q 302 68, ${NRT_X} ${NRT_Y}`,
  },
  {
    id: "nrt",
    code: "NRT",
    city: "Tokyo",
    coords: "35.68°N · 139.65°E",
    latency: "31ms",
    uptime: "99.99%",
    x: NRT_X,
    y: NRT_Y,
    arcPath: `M ${FRA_X} ${FRA_Y} Q 268 22, ${NRT_X} ${NRT_Y}`,
  },
];

// Single ultra-fast GPU SVG path for all 1,731 Natural Earth 110m micro-dots
const BASE_MAP_PATH = WORLD_MAP_DOTS.map(([x, y]) => `M${x} ${y}h.01`).join("");

export default function EdgeObservatoryMap({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: EdgeObservatoryMapProps) {
  const uid = useId().replace(/:/g, "");
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeId, setActiveId] = useState<RelayNode["id"]>("fra");

  const active = RELAYS.find((r) => r.id === activeId) ?? RELAYS[1];

  const activeRegionPath = useMemo(() => {
    let d = "";
    for (let i = 0; i < WORLD_MAP_DOTS.length; i++) {
      const [x, y] = WORLD_MAP_DOTS[i];
      const dx = x - active.x;
      const dy = y - active.y;
      if (dx * dx + dy * dy <= 21 * 21) {
        d += `M${x} ${y}h.01`;
      }
    }
    return d;
  }, [active.x, active.y]);

  const selectRelay = (id: RelayNode["id"]) => {
    if (!interactive || id === activeId) return;
    setActiveId(id);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* FRAMELESS NATURAL EARTH FLAT DOTTED WORLD MAP WITH WITHOUT-BOX EDITORIAL TELEMETRY */
    <div
      className={cn(
        "relative mx-auto h-[220px] w-[384px] max-w-full font-sans select-none",
        className
      )}
    >
      {/* HIGH-RESOLUTION 1,731-DOT NATURAL EARTH WORLD MAP + GEODESIC ARCS */}
      <svg
        viewBox="0 0 384 220"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-map-fade`} cx="50%" cy="48%" r="56%">
            <stop offset="72%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}-map-mask`}>
            <rect x="0" y="0" width="384" height="220" fill={`url(#${uid}-map-fade)`} />
          </mask>
        </defs>

        <g mask={`url(#${uid}-map-mask)`}>
          {/* Equator reference hairline */}
          <line
            x1="12"
            y1="119"
            x2="372"
            y2="119"
            className="stroke-black/[0.06] dark:stroke-white/[0.06]"
            strokeWidth="0.7"
            strokeDasharray="2 4"
          />

          {/* 1,731 crisp micro-dots */}
          <path
            d={BASE_MAP_PATH}
            strokeLinecap="round"
            strokeWidth="1.5"
            className="stroke-black/[0.26] dark:stroke-white/[0.24]"
          />

          {/* Active region micro-dot illumination */}
          <path
            d={activeRegionPath}
            stroke={primaryColor}
            strokeOpacity="0.85"
            strokeLinecap="round"
            strokeWidth="1.75"
          />

          {/* Intercontinental geodesic routes */}
          {RELAYS.map((r) => (
            <path
              key={`arc-${r.id}`}
              d={r.arcPath}
              stroke={r.id === activeId ? primaryColor : undefined}
              strokeOpacity={r.id === activeId ? 0.5 : undefined}
              strokeWidth={r.id === activeId ? 1.15 : 0.8}
              strokeDasharray={r.id === activeId ? undefined : "2 3"}
              className={cn(
                "transition-all duration-200",
                r.id !== activeId && "stroke-black/[0.14] dark:stroke-white/[0.15]"
              )}
            />
          ))}

          {/* Live curvature-aware comet along active route */}
          <CurvatureBeam
            key={active.id}
            d={active.arcPath}
            color={primaryColor}
            duration={1.3}
            repeatDelay={0.85}
            curveSlowdown={14}
            tailLength={30}
            emphasized
          />

          {/* Exact city beacons + subtle vertical leader tick */}
          {RELAYS.map((r) => {
            const isSel = r.id === activeId;
            return (
              <g key={`city-${r.id}`}>
                <line
                  x1={r.x}
                  y1={r.y}
                  x2={r.x}
                  y2={r.y - 10}
                  stroke={isSel ? primaryColor : undefined}
                  strokeOpacity={isSel ? 0.65 : undefined}
                  className={!isSel ? "stroke-black/20 dark:stroke-white/20" : undefined}
                  strokeWidth="0.85"
                />
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={isSel ? 6.5 : 3.6}
                  fill={primaryColor}
                  fillOpacity={isSel ? 0.18 : 0.1}
                />
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={isSel ? 2.3 : 1.65}
                  fill={primaryColor}
                  fillOpacity={isSel ? 1 : 0.6}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* FRAMELESS ZERO-BOX CITY CALLOUT LABELS */}
      {RELAYS.map((node) => {
        const isSelected = node.id === activeId;
        return (
          <button
            key={node.id}
            type="button"
            onClick={() => selectRelay(node.id)}
            onMouseEnter={() => selectRelay(node.id)}
            style={{
              left: `${(node.x / 384) * 100}%`,
              top: `${((node.y - 16) / 220) * 100}%`,
            }}
            className={cn(
              "absolute z-10 -translate-x-1/2 -translate-y-1/2 px-1 py-0.5 text-[9px] tracking-[0.04em] tabular-nums transition-colors focus:outline-none",
              interactive ? "cursor-pointer" : "cursor-default",
              isSelected
                ? "font-semibold text-foreground"
                : "font-medium text-muted-foreground/75 hover:text-foreground"
            )}
          >
            {node.code}
          </button>
        );
      })}

      {/* WITHOUT-BOX PRECISION EDITORIAL TELEMETRY (BOTTOM-LEFT OVER OPEN OCEAN) */}
      <div className="pointer-events-none absolute bottom-1.5 left-2.5 z-10 flex items-stretch gap-2.5">
        <span
          className="w-[2px] rounded-full"
          style={{ backgroundColor: primaryColor }}
        />
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex flex-col"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-[11.5px] font-medium leading-none tracking-[-0.015em] text-foreground">
              {active.city}
            </span>
            <span
              className="text-[10.5px] font-medium leading-none tabular-nums"
              style={{ color: primaryColor }}
            >
              {active.latency}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[9.5px] leading-none text-muted-foreground tabular-nums">
            <span>{active.coords}</span>
            <span className="opacity-40">·</span>
            <span>{active.uptime}</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
