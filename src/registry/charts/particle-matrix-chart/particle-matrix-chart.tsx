"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Box } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type ParticleChartView = "average" | "ranked" | "distribution";

export interface ParticleMatrixChartProps {
  /** Initial chart mode */
  defaultView?: ParticleChartView;
  /** Start in isometric 3D volumetric mode */
  default3D?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

interface MonthDatum {
  month: string;
  avgReturn: number;
  winRate: number;
  positiveYears: number;
  totalYears: number;
}

const MONTHLY_DATA: MonthDatum[] = [
  { month: "Jan", avgReturn: 0.72, winRate: 0.61, positiveYears: 22, totalYears: 36 },
  { month: "Feb", avgReturn: 0.22, winRate: 0.56, positiveYears: 20, totalYears: 36 },
  { month: "Mar", avgReturn: 0.92, winRate: 0.67, positiveYears: 24, totalYears: 36 },
  { month: "Apr", avgReturn: 1.78, winRate: 0.75, positiveYears: 27, totalYears: 36 },
  { month: "May", avgReturn: 1.02, winRate: 0.72, positiveYears: 26, totalYears: 36 },
  { month: "Jun", avgReturn: 0.34, winRate: 0.58, positiveYears: 21, totalYears: 36 },
  { month: "Jul", avgReturn: 1.48, winRate: 0.64, positiveYears: 23, totalYears: 36 },
  { month: "Aug", avgReturn: -0.32, winRate: 0.53, positiveYears: 19, totalYears: 36 },
  { month: "Sep", avgReturn: -0.84, winRate: 0.44, positiveYears: 16, totalYears: 36 },
  { month: "Oct", avgReturn: 1.38, winRate: 0.67, positiveYears: 24, totalYears: 36 },
  { month: "Nov", avgReturn: 1.96, winRate: 0.78, positiveYears: 28, totalYears: 36 },
  { month: "Dec", avgReturn: 1.12, winRate: 0.72, positiveYears: 26, totalYears: 36 },
];

const VIEW_TABS: { id: ParticleChartView; label: string }[] = [
  { id: "average", label: "Average" },
  { id: "ranked", label: "Ranked" },
  { id: "distribution", label: "Distribution" },
];

interface Particle {
  col: number;
  row: number;
  subCol: number;
  /** 0 = front face, 1 = isometric side face, 2 = isometric top cap */
  face: 0 | 1 | 2;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  r: number;
  g: number;
  b: number;
  tr: number;
  tg: number;
  tb: number;
  alpha: number;
  tAlpha: number;
  seed: number;
  seed2: number;
  delay: number;
}

/**
 * Rich, saturated high-contrast palette tuned separately for Light & Dark modes:
 * - Strong positive: rich Emerald -> bright Mint
 * - Moderate positive: vivid Azure-Sky -> Cyan
 * - Negative: vivid Ruby-Rose -> Crimson Coral
 */
function sampleVibrantColor(
  val: number,
  yRatio: number,
  faceShade: number,
  isDark: boolean
): [number, number, number] {
  let r: number;
  let g: number;
  let b: number;

  if (val < 0) {
    // Rich vivid ruby-coral (high saturation on white, luminous rose on dark)
    const mag = Math.min(1, Math.abs(val) / 0.9);
    if (isDark) {
      r = 255;
      g = 64 + (1 - yRatio) * 38;
      b = 104 + (1 - yRatio) * 32;
    } else {
      r = 228 + mag * 18;
      g = 36 + (1 - yRatio) * 40;
      b = 78 + (1 - yRatio) * 32;
    }
  } else {
    const norm = Math.min(1, val / 1.95);
    if (norm < 0.42) {
      // Vivid electric sky / cobalt-cyan for modest gains
      const u = norm / 0.42;
      if (isDark) {
        r = 56 - u * 24;
        g = 198 + u * 36;
        b = 255 - u * 28;
      } else {
        r = 14 + (1 - u) * 24;
        g = 132 + u * 44;
        b = 240 - u * 48;
      }
    } else {
      // Rich designer emerald -> crisp mint crest
      const u = (norm - 0.42) / 0.58;
      if (isDark) {
        r = 18 + yRatio * 46;
        g = 228 + yRatio * 24;
        b = 188 - u * 42;
      } else {
        r = 4 + yRatio * 14;
        g = 166 + yRatio * 34;
        b = 138 - u * 34;
      }
    }
  }

  return [
    Math.max(0, Math.min(255, r * faceShade)),
    Math.max(0, Math.min(255, g * faceShade)),
    Math.max(0, Math.min(255, b * faceShade)),
  ];
}

export function ParticleMatrixChart({
  defaultView = "average",
  default3D = false,
  soundEnabled = true,
  compact = false,
  className,
}: ParticleMatrixChartProps) {
  const prefersReduced = useReducedMotion();
  const [view, setView] = useState<ParticleChartView>(defaultView);
  const [is3D, setIs3D] = useState<boolean>(default3D);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const cellPitchRef = useRef({ px: 3, py: 3 });
  const viewRef = useRef<ParticleChartView>(view);
  const is3DRef = useRef<boolean>(is3D);
  const hoveredColRef = useRef<number | null>(null);
  const pointerRef = useRef({ active: false, x: -999, y: -999, vx: 0, vy: 0 });
  const rafRef = useRef<number | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  viewRef.current = view;
  is3DRef.current = is3D;
  hoveredColRef.current = hoveredCol;

  const orderedData = useMemo(() => {
    if (view === "ranked") {
      return [...MONTHLY_DATA].sort((a, b) => b.avgReturn - a.avgReturn);
    }
    return MONTHLY_DATA;
  }, [view]);

  const computeTargets = useCallback(
    (
      w: number,
      h: number,
      targetView: ParticleChartView,
      target3D: boolean,
      burstScatter: boolean
    ) => {
      const isDark =
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");
      const data =
        targetView === "ranked"
          ? [...MONTHLY_DATA].sort((a, b) => b.avgReturn - a.avgReturn)
          : MONTHLY_DATA;

      const cols = 12;
      const extrudeX = target3D ? (compact ? 7 : 12) : 0;
      const extrudeY = target3D ? (compact ? -5 : -9) : 0;

      const padLeft = 4;
      const padRight = target3D ? extrudeX + 8 : 4;
      const padTop = target3D ? 18 : 10;
      const padBottom = 10;

      const plotW = Math.max(80, w - padLeft - padRight);
      const plotH = Math.max(60, h - padTop - padBottom);
      const colGap = compact ? 6 : target3D ? 14 : 10;
      const colW = (plotW - colGap * (cols - 1)) / cols;

      // Ultra-fine high-density micro-dot grid (14 front + 4 side x 64 rows = ~13,824 fine dots)
      const frontCols = compact ? 9 : 14;
      const sideCols = compact ? 2 : 4;
      const totalSubCols = frontCols + sideCols;
      const totalRows = compact ? 38 : 64;

      const pitchX = colW / frontCols;
      const pitchY = plotH / totalRows;
      cellPitchRef.current = { px: pitchX, py: pitchY };

      const maxPosPct = 2.15;
      const maxNegPct = 1.05;
      const zeroY = padTop + plotH * (maxPosPct / (maxPosPct + maxNegPct));

      const existing = particlesRef.current;
      const needed = cols * totalSubCols * totalRows;
      const nextList: Particle[] =
        existing.length === needed ? existing : new Array<Particle>(needed);

      let idx = 0;
      for (let c = 0; c < cols; c++) {
        const d = data[c];
        const colLeft = padLeft + c * (colW + colGap);
        const winRows = Math.round(d.winRate * totalRows);

        for (let r = 0; r < totalRows; r++) {
          const yNorm = r / Math.max(1, totalRows - 1);

          for (let sc = 0; sc < totalSubCols; sc++) {
            let p = existing.length === needed ? existing[idx] : undefined;
            if (!p) {
              const s1 =
                Math.sin((idx + 1) * 12.9898 + c * 78.233) * 43758.5453;
              const s2 =
                Math.cos((idx + 1) * 39.3468 + r * 11.135) * 24634.6345;
              const seed = s1 - Math.floor(s1);
              const seed2 = s2 - Math.floor(s2);
              p = {
                col: c,
                row: r,
                subCol: sc,
                face: 0,
                x: colLeft + (sc % frontCols) * pitchX,
                y: padTop + plotH - r * pitchY,
                vx: 0,
                vy: 0,
                tx: colLeft + (sc % frontCols) * pitchX,
                ty: padTop + plotH - r * pitchY,
                r: 12,
                g: 185,
                b: 145,
                tr: 12,
                tg: 185,
                tb: 145,
                alpha: 0,
                tAlpha: 0,
                seed,
                seed2,
                delay: 0,
              };
              nextList[idx] = p;
            }

            const isSideSlot = sc >= frontCols;
            const sideIdx = sc - frontCols + 1; // 1..sideCols
            const sideT = sideIdx / sideCols;

            // In 2D mode, side slots hide cleanly; in 3D mode they extrude into the crisp right isometric wall
            let targetX: number;
            let yOffset = 0;
            let face: 0 | 1 | 2 = 0;
            let faceShade = 1.0;

            if (isSideSlot) {
              if (target3D) {
                targetX = colLeft + colW + sideT * extrudeX;
                yOffset = sideT * extrudeY;
                face = 1;
                // Distinct darker sculpted 3D side wall so prism geometry pops unmistakably
                faceShade = isDark ? 0.72 - sideT * 0.14 : 0.76 - sideT * 0.14;
              } else {
                targetX = colLeft + colW - pitchX * 0.5;
                face = 1;
              }
            } else {
              targetX = colLeft + (sc + 0.5) * pitchX;
            }

            let targetY = padTop + plotH - (r + 0.5) * pitchY + yOffset;
            let tr: number;
            let tg: number;
            let tb: number;
            let tAlpha = 1;

            if (isSideSlot && !target3D) {
              // Unused 3D side dots vanish cleanly in 2D mode
              [tr, tg, tb] = sampleVibrantColor(d.avgReturn, yNorm, 1, isDark);
              tAlpha = 0;
            } else if (targetView === "distribution") {
              const negRows = totalRows - winRows;
              const isPos = r >= negRows;
              // Top 2 rows of 3D prism shift onto the bright illuminated top cap
              if (target3D && !isSideSlot && r >= totalRows - 2) {
                const capT = (r - (totalRows - 3)) / 2;
                targetX += capT * extrudeX * 0.55;
                targetY += capT * extrudeY * 0.55;
                face = 2;
                faceShade = isDark ? 1.2 : 1.12;
              }

              if (isPos) {
                const posNorm = (r - negRows) / Math.max(1, winRows);
                [tr, tg, tb] = sampleVibrantColor(
                  0.65 + posNorm * 1.35,
                  posNorm,
                  faceShade,
                  isDark
                );
                tAlpha = 0.78 + posNorm * 0.22;
              } else {
                const negNorm = 1 - r / Math.max(1, negRows);
                [tr, tg, tb] = sampleVibrantColor(
                  -(0.35 + negNorm * 0.65),
                  1 - negNorm,
                  faceShade,
                  isDark
                );
                tAlpha = 0.74 + negNorm * 0.26;
              }
            } else {
              const isPos = d.avgReturn >= 0;
              const barH = isPos
                ? (d.avgReturn / maxPosPct) * (zeroY - padTop)
                : (Math.abs(d.avgReturn) / maxNegPct) *
                  (padTop + plotH - zeroY);

              const activeRows = Math.max(3, Math.round(barH / pitchY));

              if (r < activeRows) {
                const localYNorm = r / Math.max(1, activeRows - 1);
                targetY =
                  (isPos
                    ? zeroY - (r + 0.5) * pitchY
                    : zeroY + (r + 0.5) * pitchY) + yOffset;

                if (target3D && !isSideSlot && isPos && r >= activeRows - 2) {
                  const capT = (r - (activeRows - 3)) / 2;
                  targetX += capT * extrudeX * 0.55;
                  targetY += capT * extrudeY * 0.55;
                  face = 2;
                  faceShade = isDark ? 1.22 : 1.14;
                }

                [tr, tg, tb] = sampleVibrantColor(
                  d.avgReturn,
                  localYNorm,
                  faceShade,
                  isDark
                );
                tAlpha = 0.84 + localYNorm * 0.16;
              } else {
                targetY =
                  (isPos ? zeroY - barH - 18 : zeroY + barH + 18) +
                  (p.seed - 0.5) * 16;
                [tr, tg, tb] = sampleVibrantColor(
                  d.avgReturn,
                  yNorm,
                  faceShade,
                  isDark
                );
                tAlpha = 0;
              }
            }

            p.col = c;
            p.face = face;
            p.tx = targetX;
            p.ty = targetY;
            p.tr = tr;
            p.tg = tg;
            p.tb = tb;
            p.tAlpha = tAlpha;

            if (burstScatter && !prefersReduced) {
              const ang = (p.seed - 0.5) * Math.PI * 2;
              const boost = 55 + p.seed2 * 95;
              p.vx += Math.cos(ang) * boost;
              p.vy += Math.sin(ang) * boost - 18;
              p.delay = (c / cols) * 0.42 + p.seed * 0.14;
            } else if (existing.length !== needed) {
              p.x = targetX;
              p.y = targetY;
              p.r = tr;
              p.g = tg;
              p.b = tb;
              p.alpha = tAlpha;
              p.delay = 0;
            }

            idx++;
          }
        }
      }

      particlesRef.current = nextList;
    },
    [compact, prefersReduced]
  );

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w: rect.width, h: rect.height };
      particlesRef.current = [];
      computeTargets(rect.width, rect.height, viewRef.current, is3DRef.current, false);
      wakeRef.current();
    };

    let lastTime = performance.now();
    let running = false;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) {
        running = false;
        return;
      }

      const isDark = document.documentElement.classList.contains("dark");
      const curView = viewRef.current;
      const cur3D = is3DRef.current;
      const hovCol = hoveredColRef.current;
      const ptr = pointerRef.current;
      const tSec = now * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Clean 0% baseline hairline in Average & Ranked views
      const padTop = cur3D ? 18 : 10;
      const padBottom = 10;
      const plotH = Math.max(60, h - padTop - padBottom);
      const zeroY = padTop + plotH * (2.15 / (2.15 + 1.05));

      if (curView !== "distribution") {
        ctx.strokeStyle = isDark
          ? "rgba(255,255,255,0.1)"
          : "rgba(15,15,20,0.1)";
        ctx.lineWidth = 1;
        const yLine = Math.round(zeroY) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, yLine);
        ctx.lineTo(w, yLine);
        ctx.stroke();
      }

      // Ultra-sharp small circular micro-dot radius (batched by color bucket for locked 60fps!)
      const { px, py } = cellPitchRef.current;
      const dotR = Math.max(0.72, Math.min(1.08, Math.min(px, py) * 0.34));
      const TWO_PI = Math.PI * 2;
      const colorBuckets = new Map<string, number[]>();

      let activeMotion = ptr.active ? 1 : 0;
      const particles = particlesRef.current;
      const repelRadius = 86;
      const repelRadiusSq = repelRadius * repelRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Wide, dreamy, ultra-soft hover wave (zero harsh snap)
        let hoverEnergy = 0;
        if (ptr.active && !prefersReduced && p.alpha > 0.04) {
          const mdx = p.x - ptr.x;
          const mdy = p.y - ptr.y;
          const dSq = mdx * mdx + mdy * mdy;
          if (dSq < repelRadiusSq && dSq > 0.001) {
            const dist = Math.sqrt(dSq);
            const f = 1 - dist / repelRadius;
            hoverEnergy = f * f * f;
            const nx = mdx / dist;
            const ny = mdy / dist;
            const tx = -ny * (p.seed > 0.5 ? 1 : -1);
            const ty = nx * (p.seed > 0.5 ? 1 : -1);
            const push = (92 + p.seed * 42) * hoverEnergy;
            const swirl = (38 + p.seed2 * 22) * hoverEnergy;
            p.vx += (nx * push + tx * swirl + ptr.vx * 0.24 * hoverEnergy) * dt;
            p.vy +=
              (ny * push + ty * swirl + ptr.vy * 0.24 * hoverEnergy - 14 * hoverEnergy) *
              dt;
            activeMotion++;
          }
        }

        if (prefersReduced) {
          p.x = p.tx;
          p.y = p.ty;
          p.r = p.tr;
          p.g = p.tg;
          p.b = p.tb;
          p.alpha = p.tAlpha;
        } else if (p.delay > 0) {
          p.delay = Math.max(0, p.delay - dt);
          const curlX = Math.sin(tSec * 2.8 + p.seed * 12) * 18;
          const curlY = Math.cos(tSec * 2.5 + p.seed2 * 12) * 18;
          p.vx += (curlX - p.vx * 1.9) * dt;
          p.vy += (curlY - p.vy * 1.9) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.r += (p.tr - p.r) * Math.min(1, dt * 3.5);
          p.g += (p.tg - p.g) * Math.min(1, dt * 3.5);
          p.b += (p.tb - p.b) * Math.min(1, dt * 3.5);
          p.alpha += (Math.max(p.tAlpha, 0.28) - p.alpha) * Math.min(1, dt * 3.2);
          activeMotion++;
        } else {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          const release = 1 - hoverEnergy * 0.65;
          // Slow, graceful critically-damped silk flow (~1.2s smooth settle)
          const stiff = 22 * release;
          const damp = 8.6 - hoverEnergy * 2.0;

          p.vx += (dx * stiff - p.vx * damp) * dt;
          p.vy += (dy * stiff - p.vy * damp) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const colorLerp = Math.min(1, dt * 4.5);
          p.r += (p.tr - p.r) * colorLerp;
          p.g += (p.tg - p.g) * colorLerp;
          p.b += (p.tb - p.b) * colorLerp;
          p.alpha += (p.tAlpha - p.alpha) * Math.min(1, dt * 4.2);

          if (
            Math.abs(dx) > 0.08 ||
            Math.abs(dy) > 0.08 ||
            Math.abs(p.vx) > 0.3 ||
            Math.abs(p.vy) > 0.3 ||
            Math.abs(p.alpha - p.tAlpha) > 0.008
          ) {
            activeMotion++;
          } else {
            p.x = p.tx;
            p.y = p.ty;
            p.vx = 0;
            p.vy = 0;
            p.r = p.tr;
            p.g = p.tg;
            p.b = p.tb;
            p.alpha = p.tAlpha;
          }
        }

        if (p.alpha <= 0.015) continue;

        const colDim = hovCol !== null && hovCol !== p.col ? 0.32 : 1.0;
        const drawAlpha = Math.min(1, p.alpha * colDim);

        // Quantize color/alpha into clean buckets so ~14,000 true circles render in <2ms!
        const qr = (p.r & 0xf0);
        const qg = (p.g & 0xf0);
        const qb = (p.b & 0xf0);
        const qa = Math.round(drawAlpha * 10) / 10;
        if (qa <= 0) continue;
        const key = `rgba(${qr},${qg},${qb},${qa})`;
        let arr = colorBuckets.get(key);
        if (!arr) {
          arr = [];
          colorBuckets.set(key, arr);
        }
        arr.push(p.x, p.y);
      }

      colorBuckets.forEach((coords, fillStyle) => {
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        for (let k = 0; k < coords.length; k += 2) {
          const cx = coords[k];
          const cy = coords[k + 1];
          ctx.moveTo(cx + dotR, cy);
          ctx.arc(cx, cy, dotR, 0, TWO_PI);
        }
        ctx.fill();
      });

      ptr.vx *= Math.pow(0.04, dt);
      ptr.vy *= Math.pow(0.04, dt);

      if (activeMotion > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        running = false;
        rafRef.current = null;
      }
    };

    const wake = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      rafRef.current = window.requestAnimationFrame(step);
    };
    wakeRef.current = wake;

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const mo = new MutationObserver(() => {
      const { w, h } = sizeRef.current;
      if (w > 0 && h > 0) {
        computeTargets(w, h, viewRef.current, is3DRef.current, false);
        wake();
      }
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      ro.disconnect();
      mo.disconnect();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      running = false;
    };
  }, [compact, computeTargets, prefersReduced]);

  const prevStateRef = useRef({ view, is3D });
  useEffect(() => {
    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) return;
    const viewChanged = prevStateRef.current.view !== view;
    prevStateRef.current = { view, is3D };
    computeTargets(w, h, view, is3D, viewChanged);
    wakeRef.current();
  }, [computeTargets, is3D, view]);

  useEffect(() => {
    wakeRef.current();
  }, [hoveredCol]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prev = pointerRef.current;
    if (prev.active) {
      prev.vx = Math.max(-260, Math.min(260, (x - prev.x) * 18));
      prev.vy = Math.max(-260, Math.min(260, (y - prev.y) * 18));
    } else {
      prev.vx = 0;
      prev.vy = 0;
    }
    prev.active = true;
    prev.x = x;
    prev.y = y;
    wakeRef.current();

    const col = Math.max(0, Math.min(11, Math.floor((x / rect.width) * 12)));
    setHoveredCol(col);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
    setHoveredCol(null);
    wakeRef.current();
  };

  const hoveredDatum = hoveredCol !== null ? orderedData[hoveredCol] : null;

  const headlineLabel = hoveredDatum
    ? `${hoveredDatum.month} · ${hoveredDatum.positiveYears} of ${hoveredDatum.totalYears} years positive`
    : view === "average"
      ? "Average monthly return"
      : view === "ranked"
        ? "Ranked strongest to weakest"
        : "Win distribution · 36 years";

  const headlineValue = hoveredDatum
    ? `${hoveredDatum.avgReturn >= 0 ? "+" : ""}${hoveredDatum.avgReturn.toFixed(2)}%`
    : view === "average"
      ? "+0.82%"
      : view === "ranked"
        ? "Nov +1.96%"
        : "64% positive";

  return (
    <div
      className={cn(
        "relative mx-auto w-full bg-transparent font-sans select-none",
        compact ? "max-w-[400px]" : "max-w-[650px] px-2",
        className
      )}
    >
      {/* Frameless Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            {headlineLabel}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={headlineValue}
              initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
              transition={{ duration: 0.14 }}
              className={cn(
                "mt-0.5 text-[22px] font-semibold tracking-[-0.028em] tabular-nums",
                hoveredDatum && hoveredDatum.avgReturn < 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-zinc-900 dark:text-zinc-100"
              )}
            >
              {headlineValue}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Borderless Glass Controls: Views + True Volumetric 3D Toggle */}
        {!compact && (
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 rounded-full bg-[rgba(226,228,234,0.74)] p-1 backdrop-blur-[56px] dark:bg-[#191922]">
              {VIEW_TABS.map((tab) => {
                const isActive = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (view === tab.id) return;
                      setView(tab.id);
                      if (soundEnabled) playSound("morph");
                    }}
                    className={cn(
                      "relative h-7 cursor-pointer rounded-full px-3 text-[11px] font-medium transition-colors",
                      isActive
                        ? "text-zinc-900 dark:text-white"
                        : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="particle-matrix-view-pill"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#2a2a38]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={is3D}
              onClick={() => {
                setIs3D((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium transition-colors",
                is3D
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-[rgba(226,228,234,0.74)] text-zinc-600 hover:text-zinc-900 dark:bg-[#191922] dark:text-zinc-300 dark:hover:text-white"
              )}
            >
              <Box className="size-3.5" strokeWidth={1.9} />
              <span>3D</span>
            </button>
          </div>
        )}
      </div>

      {/* Rock-Solid Stationary HiDPI Particle Matrix Stage */}
      <div className="mt-5 flex gap-2.5">
        {!compact && (
          <div className="flex w-7 shrink-0 flex-col justify-between py-2 text-right text-[10px] font-normal tabular-nums text-zinc-400 dark:text-zinc-500">
            {view === "distribution" ? (
              <>
                <span>Best</span>
                <span>50%</span>
                <span>Worst</span>
              </>
            ) : (
              <>
                <span>+2%</span>
                <span>+1%</span>
                <span>0%</span>
                <span>-1%</span>
              </>
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className={cn(
              "relative w-full",
              compact ? "h-[164px]" : "h-[264px] cursor-crosshair"
            )}
          >
            <canvas ref={canvasRef} className="block size-full" />
          </div>

          {/* X-Axis Month Labels */}
          <div className="mt-2 grid grid-cols-12 text-center text-[10.5px] font-medium">
            {orderedData.map((d, i) => (
              <span
                key={`${view}-${d.month}`}
                className={cn(
                  "transition-colors",
                  hoveredCol === i
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-400 dark:text-zinc-500"
                )}
              >
                {d.month}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Frameless Minimal Bottom Telemetry */}
      {!compact && (
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-black/[0.06] pt-3.5 sm:grid-cols-4 dark:border-[#22222c]">
          {[
            { label: "Months rose", value: "64%", tone: "default" },
            { label: "Strongest · Nov", value: "+1.96%", tone: "pos" },
            { label: "Weakest · Sep", value: "-0.84%", tone: "neg" },
            { label: "Nov–Apr gain", value: "+6.4%", tone: "pos" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500">
                {stat.label}
              </div>
              <div
                className={cn(
                  "mt-0.5 text-[14px] font-semibold tabular-nums",
                  stat.tone === "pos"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : stat.tone === "neg"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-zinc-900 dark:text-zinc-100"
                )}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ParticleMatrixChart;
