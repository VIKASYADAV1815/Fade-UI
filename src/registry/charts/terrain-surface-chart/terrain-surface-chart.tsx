"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Box, Grid3X3, Pin, Rotate3d, RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { TERRAIN_DATASETS, TERRAIN_TABS } from "./constants";
import type {
  TerrainDatasetId,
  TerrainRenderMode,
  TerrainSurfaceChartProps,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };

const CAMERA_PRESETS = [
  { id: "iso", label: "Iso", yaw: -36, pitch: 30 },
  { id: "top", label: "Top", yaw: -45, pitch: 76 },
  { id: "side", label: "Side", yaw: -12, pitch: 14 },
] as const;

type CameraPresetId = (typeof CAMERA_PRESETS)[number]["id"];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Per-digit rolling odometer with deep feathered top/bottom mist fade */
function RollingMetric({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span key={`s-${idx}-${char}`} className="inline-block leading-none">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.42em] w-[0.62em] overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 210, damping: 26, mass: 0.85 }}
              className="absolute left-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.42em] items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

interface ProjectedQuad {
  key: string;
  r: number;
  c: number;
  points: string;
  depth: number;
  avgH: number;
  shade: number;
  centerX: number;
  centerY: number;
  floorX: number;
  floorY: number;
}

function formatExactMetric(datasetId: TerrainDatasetId, normH: number): string {
  if (datasetId === "latency") return `${(8 + normH * 0.24).toFixed(1)}ms`;
  if (datasetId === "throughput") return `${(10 + normH * 0.9).toFixed(1)}k`;
  return `$${Math.round(40 + normH * 1.8)}k`;
}

export default function TerrainSurfaceChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: TerrainSurfaceChartProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isDark, setIsDark] = useState(false);

  const [datasetId, setDatasetId] = useState<TerrainDatasetId>("latency");
  const [renderMode, setRenderMode] = useState<TerrainRenderMode>("surface");
  const [activePreset, setActivePreset] = useState<CameraPresetId | null>("iso");
  const [hoveredQuad, setHoveredQuad] = useState<{ r: number; c: number } | null>(null);
  const [pinnedQuad, setPinnedQuad] = useState<{ r: number; c: number } | null>(null);

  const [yaw, setYaw] = useState<number>(CAMERA_PRESETS[0].yaw);
  const [pitch, setPitch] = useState<number>(CAMERA_PRESETS[0].pitch);
  const targetCameraRef = useRef<{ yaw: number; pitch: number }>({
    yaw: CAMERA_PRESETS[0].yaw,
    pitch: CAMERA_PRESETS[0].pitch,
  });
  const currentCameraRef = useRef<{ yaw: number; pitch: number }>({
    yaw: CAMERA_PRESETS[0].yaw,
    pitch: CAMERA_PRESETS[0].pitch,
  });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
    moved: boolean;
  } | null>(null);

  const dataset = useMemo(() => TERRAIN_DATASETS[datasetId], [datasetId]);
  const [animHeights, setAnimHeights] = useState<number[][]>(() => dataset.heights);
  const currentHeightsRef = useRef<number[][]>(dataset.heights.map((row) => [...row]));
  const targetHeightsRef = useRef<number[][]>(dataset.heights.map((row) => [...row]));

  useEffect(() => {
    targetHeightsRef.current = dataset.heights.map((row) => [...row]);
  }, [dataset]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      setIsDark(
        Boolean(el.closest(".dark")) ||
          document.documentElement.classList.contains("dark")
      );
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  // Smooth rAF interpolation for 3D camera orbit & live terrain morphing
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      let dirty = false;

      const cy = currentCameraRef.current.yaw;
      const cp = currentCameraRef.current.pitch;
      const ty = targetCameraRef.current.yaw;
      const tp = targetCameraRef.current.pitch;
      if (Math.abs(ty - cy) > 0.04 || Math.abs(tp - cp) > 0.04) {
        currentCameraRef.current.yaw = lerp(cy, ty, 0.16);
        currentCameraRef.current.pitch = lerp(cp, tp, 0.16);
        setYaw(currentCameraRef.current.yaw);
        setPitch(currentCameraRef.current.pitch);
        dirty = true;
      }

      const curH = currentHeightsRef.current;
      const tgtH = targetHeightsRef.current;
      let hDirty = false;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const diff = tgtH[r][c] - curH[r][c];
          if (Math.abs(diff) > 0.12) {
            curH[r][c] = lerp(curH[r][c], tgtH[r][c], 0.14);
            hDirty = true;
          } else if (curH[r][c] !== tgtH[r][c]) {
            curH[r][c] = tgtH[r][c];
            hDirty = true;
          }
        }
      }
      if (hDirty) {
        setAnimHeights(curH.map((row) => [...row]));
        dirty = true;
      }

      if (dirty || dragRef.current) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [datasetId, yaw, pitch]);

  const wakeLoop = useCallback(() => {
    setYaw((y) => y + 0.0001);
  }, []);

  const handleSelectPreset = useCallback(
    (preset: (typeof CAMERA_PRESETS)[number]) => {
      setActivePreset(preset.id);
      targetCameraRef.current = { yaw: preset.yaw, pitch: preset.pitch };
      wakeLoop();
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled, wakeLoop]
  );

  const handlePointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startYaw: targetCameraRef.current.yaw,
      startPitch: targetCameraRef.current.pitch,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
        setActivePreset(null);
      }
      targetCameraRef.current.yaw = Math.max(
        -80,
        Math.min(18, dragRef.current.startYaw + dx * 0.35)
      );
      targetCameraRef.current.pitch = Math.max(
        10,
        Math.min(82, dragRef.current.startPitch + dy * 0.3)
      );
      wakeLoop();
    },
    [wakeLoop]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const svgW = 560;
  const svgH = 290;
  const cx = svgW / 2;
  const cy = 178;
  const gridSpan = 224;
  const heightScale = 1.08;

  const project = useCallback(
    (gx: number, gy: number, gz: number) => {
      const yawRad = (yaw * Math.PI) / 180;
      const pitchRad = (pitch * Math.PI) / 180;

      const x1 = gx * Math.cos(yawRad) - gz * Math.sin(yawRad);
      const z1 = gx * Math.sin(yawRad) + gz * Math.cos(yawRad);

      const y2 = gy * Math.cos(pitchRad) - z1 * Math.sin(pitchRad);
      const z2 = gy * Math.sin(pitchRad) + z1 * Math.cos(pitchRad);

      const persp = 720 / (720 + z2);
      return {
        x: cx + x1 * persp,
        y: cy - y2 * persp,
        depth: z2,
      };
    },
    [pitch, yaw]
  );

  // Project floor, 3D X/Z axis ticks, vertical Z-height ruler, and painter-sorted quads
  const { quads, floorPoly, xAxisMarks, zAxisMarks, heightMarks, peakQuad } =
    useMemo(() => {
      const half = gridSpan / 2;
      const step = gridSpan / 6;

      const f0 = project(-half, 0, -half);
      const f1 = project(half, 0, -half);
      const f2 = project(half, 0, half);
      const f3 = project(-half, 0, half);
      const fp = `${f0.x.toFixed(1)},${f0.y.toFixed(1)} ${f1.x.toFixed(1)},${f1.y.toFixed(1)} ${f2.x.toFixed(1)},${f2.y.toFixed(1)} ${f3.x.toFixed(1)},${f3.y.toFixed(1)}`;

      // Evenly spaced 3D X-axis labels along front edge (zero crowding)
      const xMarks = [0, 3, 5].map((cIdx) => {
        const pt = project(-half + (cIdx + 0.5) * step, 0, half + 20);
        return { idx: cIdx, label: dataset.xLabels[cIdx], x: pt.x, y: pt.y };
      });

      // Evenly spaced 3D Z-axis labels along left edge (skip index 0 corner to never collide with height pole)
      const zMarks = [1, 3, 5].map((rIdx) => {
        const pt = project(-half - 24, 0, -half + (rIdx + 0.5) * step);
        return { idx: rIdx, label: dataset.zLabels[rIdx], x: pt.x, y: pt.y };
      });

      // Vertical elevation scale pole at back-left corner (-half, y, -half) — mid & peak labels only for zero base overlap
      const hMarks = [0, 50, 100].map((val) => {
        const pt = project(-half - 12, val * heightScale, -half);
        const pole = project(-half, val * heightScale, -half);
        return {
          val,
          label: val === 0 ? "" : formatExactMetric(datasetId, val),
          x: pt.x,
          y: pt.y,
          poleX: pole.x,
          poleY: pole.y,
        };
      });

      const list: ProjectedQuad[] = [];
      let best: ProjectedQuad | null = null;

      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          const x0 = -half + c * step;
          const x1 = x0 + step;
          const z0 = -half + r * step;
          const z1 = z0 + step;

          const h00 = animHeights[r][c] * heightScale;
          const h10 = animHeights[r][c + 1] * heightScale;
          const h11 = animHeights[r + 1][c + 1] * heightScale;
          const h01 = animHeights[r + 1][c] * heightScale;

          const p00 = project(x0, h00, z0);
          const p10 = project(x1, h10, z0);
          const p11 = project(x1, h11, z1);
          const p01 = project(x0, h01, z1);

          const ux = step;
          const uy = h10 - h00;
          const vz = step;
          const vy = h01 - h00;
          const nx = -uy * vz;
          const ny = ux * vz;
          const nz = -ux * vy;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          const dot =
            (nx / nLen) * -0.42 + (ny / nLen) * 0.84 + (nz / nLen) * 0.34;
          const shade = Math.max(0.28, Math.min(1, dot));

          const avgH = (h00 + h10 + h11 + h01) / (4 * heightScale);
          const centerProj = project(
            (x0 + x1) / 2,
            avgH * heightScale,
            (z0 + z1) / 2
          );
          const floorProj = project((x0 + x1) / 2, 0, (z0 + z1) / 2);

          const quad: ProjectedQuad = {
            key: `${r}-${c}`,
            r,
            c,
            points: `${p00.x.toFixed(1)},${p00.y.toFixed(1)} ${p10.x.toFixed(1)},${p10.y.toFixed(1)} ${p11.x.toFixed(1)},${p11.y.toFixed(1)} ${p01.x.toFixed(1)},${p01.y.toFixed(1)}`,
            depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
            avgH,
            shade,
            centerX: centerProj.x,
            centerY: centerProj.y,
            floorX: floorProj.x,
            floorY: floorProj.y,
          };

          list.push(quad);
          if (!best || quad.avgH > best.avgH) best = quad;
        }
      }

      list.sort((a, b) => b.depth - a.depth);
      return {
        quads: list,
        floorPoly: fp,
        xAxisMarks: xMarks,
        zAxisMarks: zMarks,
        heightMarks: hMarks,
        peakQuad: best,
      };
    }, [animHeights, dataset.xLabels, dataset.zLabels, datasetId, project]);

  const accentRgb = useMemo(() => parseHex(accent), [accent]);

  const facetColor = useCallback(
    (avgH: number, shade: number, isActive: boolean) => {
      if (isActive) return accent;
      const t = Math.max(0, Math.min(1, (avgH - 12) / 84));
      const base: [number, number, number] = isDark ? [34, 34, 48] : [224, 227, 236];
      const r = Math.round(lerp(base[0], accentRgb[0], t * 0.84) * (0.7 + shade * 0.36));
      const g = Math.round(lerp(base[1], accentRgb[1], t * 0.84) * (0.7 + shade * 0.36));
      const b = Math.round(lerp(base[2], accentRgb[2], t * 0.84) * (0.7 + shade * 0.36));
      return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
    },
    [accent, accentRgb, isDark]
  );

  const focusCoords = hoveredQuad ?? pinnedQuad;
  const activeQuad = useMemo(() => {
    if (!focusCoords) return null;
    return quads.find((q) => q.r === focusCoords.r && q.c === focusCoords.c) ?? null;
  }, [focusCoords, quads]);

  const activeDisplay = activeQuad
    ? formatExactMetric(datasetId, activeQuad.avgH)
    : dataset.headline;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative w-full max-w-[640px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
        {/* Top Bar: Dataset Tabs + Mesh/Wire Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {TERRAIN_TABS.map((t) => {
              const active = t.id === datasetId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(t.id);
                    setHoveredQuad(null);
                    setPinnedQuad(null);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`terrain-tab-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {pinnedQuad && (
              <button
                type="button"
                onClick={() => {
                  setPinnedQuad(null);
                  if (soundEnabled) playSound("tick");
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-sky-500/[0.11] px-2 text-[10.5px] font-medium text-sky-700 transition-colors hover:bg-sky-500/[0.18] dark:bg-sky-400/[0.15] dark:text-sky-300"
              >
                <Pin className="size-3" strokeWidth={2} />
                <span>Unpin</span>
              </button>
            )}

            <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
              {(
                [
                  { id: "surface" as const, label: "Mesh", icon: Box },
                  { id: "wireframe" as const, label: "Wire", icon: Grid3X3 },
                ] as const
              ).map((m) => {
                const active = renderMode === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setRenderMode(m.id);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`terrain-mode-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <Icon className="size-3" strokeWidth={1.9} />
                      <span>{m.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rolling Odometer KPI Header */}
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[28px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
                <RollingMetric value={activeDisplay} />
              </span>
              <span className="rounded-[5px] bg-emerald-500/[0.11] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                {dataset.deltaLabel}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-black/45 dark:text-white/45">
              {activeQuad
                ? `${dataset.zLabels[activeQuad.r]} · ${dataset.xLabels[activeQuad.c]}${
                    pinnedQuad && !hoveredQuad ? " (pinned · drag to orbit)" : " · click facet to pin"
                  }`
                : peakQuad
                  ? `Peak ${formatExactMetric(datasetId, peakQuad.avgH)} at ${dataset.zLabels[peakQuad.r]} · ${dataset.xLabels[peakQuad.c]}`
                  : dataset.subtitle}
            </p>
          </div>

          {/* Camera Angle Preset Switcher (Iso · Top · Side) */}
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {CAMERA_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`terrain-cam-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{p.label}</span>
                </button>
              );
            })}
            {activePreset === null && (
              <button
                type="button"
                onClick={() => handleSelectPreset(CAMERA_PRESETS[0])}
                title="Reset angle"
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded-[5px] text-black/50 hover:text-black/90 dark:text-white/50 dark:hover:text-white"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>

        {/* Interactive 3D Orbitable SVG Mesh Canvas with True 3D Axes */}
        <div
          className="relative mt-1 w-full"
          onMouseLeave={() => setHoveredQuad(null)}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-auto w-full cursor-grab touch-none overflow-visible active:cursor-grabbing"
            role="img"
            aria-label="Interactive 3D Terrain Surface Chart"
          >
            {/* Recessed 3D Floor Plane */}
            <polygon
              points={floorPoly}
              fill="currentColor"
              fillOpacity={isDark ? 0.04 : 0.028}
              stroke="currentColor"
              strokeOpacity={0.11}
              strokeWidth={1}
              strokeDasharray="3 3"
            />

            {/* Vertical Z-Height Scale Pole at Back Corner */}
            {heightMarks.length === 3 && (
              <g className="pointer-events-none">
                <line
                  x1={heightMarks[0].poleX}
                  y1={heightMarks[0].poleY}
                  x2={heightMarks[2].poleX}
                  y2={heightMarks[2].poleY}
                  stroke="currentColor"
                  strokeOpacity={0.14}
                  strokeWidth={1}
                />
                {heightMarks.map((hm) => (
                  <g key={hm.val}>
                    <line
                      x1={hm.poleX - 3}
                      y1={hm.poleY}
                      x2={hm.poleX}
                      y2={hm.poleY}
                      stroke="currentColor"
                      strokeOpacity={0.25}
                      strokeWidth={1}
                    />
                    <text
                      x={hm.x}
                      y={hm.y + 3}
                      textAnchor="end"
                      className="fill-current text-[9.5px] font-medium tabular-nums opacity-40"
                    >
                      {hm.label}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Projected 3D X-Axis Labels */}
            {xAxisMarks.map((m) => {
              const lit = activeQuad?.c === m.idx;
              return (
                <text
                  key={`x-${m.idx}`}
                  x={m.x}
                  y={m.y}
                  textAnchor="middle"
                  className={cn(
                    "pointer-events-none text-[9.5px] font-medium tabular-nums transition-opacity duration-150",
                    lit
                      ? "fill-[#141416] opacity-100 dark:fill-[#f4f4f7]"
                      : "fill-current opacity-40"
                  )}
                >
                  {m.label}
                </text>
              );
            })}

            {/* Projected 3D Z-Axis Labels */}
            {zAxisMarks.map((m) => {
              const lit = activeQuad?.r === m.idx;
              return (
                <text
                  key={`z-${m.idx}`}
                  x={m.x}
                  y={m.y}
                  textAnchor="end"
                  className={cn(
                    "pointer-events-none text-[9.5px] font-medium tabular-nums transition-opacity duration-150",
                    lit
                      ? "fill-[#141416] opacity-100 dark:fill-[#f4f4f7]"
                      : "fill-current opacity-40"
                  )}
                >
                  {m.label}
                </text>
              );
            })}

            {/* Painter-Sorted 3D Elevation Quads */}
            {quads.map((q) => {
              const isActive =
                focusCoords?.r === q.r && focusCoords?.c === q.c;
              return (
                <polygon
                  key={q.key}
                  points={q.points}
                  fill={
                    renderMode === "wireframe"
                      ? isActive
                        ? accent
                        : "transparent"
                      : facetColor(q.avgH, q.shade, isActive)
                  }
                  fillOpacity={
                    renderMode === "wireframe"
                      ? isActive
                        ? 0.28
                        : 0
                      : focusCoords && !isActive
                        ? 0.78
                        : 0.96
                  }
                  stroke={
                    renderMode === "wireframe"
                      ? isActive
                        ? accent
                        : isDark
                          ? "rgba(255,255,255,0.22)"
                          : "rgba(20,20,22,0.22)"
                      : isDark
                        ? "rgba(18,18,24,0.45)"
                        : "rgba(255,255,255,0.58)"
                  }
                  strokeWidth={renderMode === "wireframe" ? 1 : 0.7}
                  strokeLinejoin="round"
                  onMouseEnter={() => {
                    setHoveredQuad((prev) => {
                      if (prev?.r === q.r && prev?.c === q.c) return prev;
                      if (soundEnabled) playSound("tick");
                      return { r: q.r, c: q.c };
                    });
                  }}
                  onClick={() => {
                    if (dragRef.current?.moved) return;
                    setPinnedQuad((prev) =>
                      prev?.r === q.r && prev?.c === q.c ? null : { r: q.r, c: q.c }
                    );
                    if (soundEnabled) playSound("toggleOn");
                  }}
                />
              );
            })}

            {/* Vertical Laser Pin & Floating Readout on Active / Pinned Facet */}
            {activeQuad && (
              <g className="pointer-events-none">
                <line
                  x1={activeQuad.centerX}
                  y1={activeQuad.centerY}
                  x2={activeQuad.floorX}
                  y2={activeQuad.floorY}
                  stroke={accent}
                  strokeWidth={1.25}
                  strokeDasharray="2 2"
                  strokeOpacity={0.75}
                />
                <circle
                  cx={activeQuad.floorX}
                  cy={activeQuad.floorY}
                  r={2.5}
                  fill={accent}
                  fillOpacity={0.55}
                />
                <circle
                  cx={activeQuad.centerX}
                  cy={activeQuad.centerY}
                  r={3.5}
                  fill={accent}
                  className="stroke-white dark:stroke-[#14141b]"
                  strokeWidth={1.6}
                />
                <g
                  transform={`translate(${activeQuad.centerX}, ${Math.max(20, activeQuad.centerY - 24)})`}
                >
                  <rect
                    x={-48}
                    y={-11}
                    width={96}
                    height={21}
                    rx={6}
                    className="fill-[#141416] dark:fill-[#f2f2f5]"
                  />
                  <text
                    x={0}
                    y={2.5}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-medium tabular-nums dark:fill-[#0d0d11]"
                  >
                    {dataset.zLabels[activeQuad.r]} · {activeDisplay}
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        {/* Footer Scale Bar + Orbit Coordinates */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] pt-3 text-[10.5px] dark:border-transparent">
          <div className="flex items-center gap-2">
            <span className="text-black/45 dark:text-white/45">Low</span>
            <span
              className="h-[5px] w-24 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${isDark ? "#222230" : "#e0e3ec"} 0%, ${accent} 100%)`,
              }}
            />
            <span className="text-black/45 dark:text-white/45">Peak</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-black/[0.045] px-2 py-0.5 text-[10px] font-medium tabular-nums text-black/60 dark:bg-[#1a1a24] dark:text-white/60">
            <Rotate3d className="size-3 shrink-0" strokeWidth={1.9} />
            <span>360° Drag · {Math.round(yaw)}°/{Math.round(pitch)}°</span>
          </span>
        </div>
      </div>
    </div>
  );
}
