"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Box } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type ParticlePieMode = "pie" | "donut" | "exploded";

export interface ParticleWaveChartProps {
  /** Initial geometry mode */
  defaultMode?: ParticlePieMode;
  /** Start in true extruded 3D cylinder perspective */
  default3D?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const MODES: { id: ParticlePieMode; label: string }[] = [
  { id: "pie", label: "Pie" },
  { id: "donut", label: "Donut" },
  { id: "exploded", label: "Exploded" },
];

interface PieSlice {
  id: string;
  label: string;
  share: number;
  value: string;
  delta: string;
  dotClass: string;
  lightRgb: [number, number, number];
  darkRgb: [number, number, number];
}

const SLICES: PieSlice[] = [
  {
    id: "cloud",
    label: "Edge Cloud",
    share: 0.34,
    value: "$45.6k",
    delta: "+24.1%",
    dotClass: "bg-blue-500",
    lightRgb: [28, 114, 245],
    darkRgb: [64, 158, 255],
  },
  {
    id: "ai",
    label: "AI Inference",
    share: 0.26,
    value: "$34.9k",
    delta: "+38.4%",
    dotClass: "bg-cyan-500",
    lightRgb: [0, 172, 212],
    darkRgb: [32, 224, 248],
  },
  {
    id: "studio",
    label: "Studio Pro",
    share: 0.19,
    value: "$25.5k",
    delta: "+16.8%",
    dotClass: "bg-emerald-500",
    lightRgb: [8, 174, 122],
    darkRgb: [34, 232, 168],
  },
  {
    id: "payments",
    label: "Billing API",
    share: 0.13,
    value: "$17.4k",
    delta: "+14.2%",
    dotClass: "bg-amber-500",
    lightRgb: [238, 134, 18],
    darkRgb: [255, 184, 58],
  },
  {
    id: "enterprise",
    label: "Enterprise",
    share: 0.08,
    value: "$10.8k",
    delta: "+11.5%",
    dotClass: "bg-rose-500",
    lightRgb: [234, 52, 92],
    darkRgb: [255, 92, 126],
  },
];

interface SliceDot {
  sliceIdx: number;
  /** Parametric coordinates inside slice for live 3D yaw/pitch/explode reprojection */
  midAngle: number;
  angle: number;
  /** 0 = top cap surface, 1 = outer curved 3D cylinder wall */
  surface: 0 | 1;
  rNorm: number; // 0..1 radial position on top cap
  hNorm: number; // 0..1 vertical wall depth (0 top edge .. 1 bottom edge)
  /** Current animated screen position & velocity */
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  depthZ: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  seed: number;
  seed2: number;
  delay: number;
}

/**
 * True 3D Volumetric Particle Pie & Donut Chart.
 * Every slice is built from thousands of razor-sharp circular micro-dots
 * arranged across both the bright illuminated top surface AND the thick
 * extruded 3D curved outer wall — with interactive drag-to-spin 3D orbit,
 * radial slice explosion on hover/click, slow silky morphs, and wide soft hover wave.
 */
export function ParticleWaveChart({
  defaultMode = "pie",
  default3D = true,
  soundEnabled = true,
  compact = false,
  className,
}: ParticleWaveChartProps) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<ParticlePieMode>(defaultMode);
  const [is3D, setIs3D] = useState<boolean>(default3D);
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const [lockedSlice, setLockedSlice] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<SliceDot[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });

  const modeRef = useRef(mode);
  const is3DRef = useRef(is3D);
  const selectedSliceRef = useRef<number | null>(null);
  const pointerRef = useRef({ active: false, x: -999, y: -999, vx: 0, vy: 0 });
  const dragRef = useRef({ down: false, startX: 0, startYaw: 0, moved: false });
  const yawRef = useRef(-0.35);
  const yawVelRef = useRef(0);
  const pitchAnimRef = useRef(default3D ? 1 : 0); // smooth 0 (2D flat) .. 1 (3D tilted)
  const sliceExplodeRef = useRef<number[]>(SLICES.map(() => 0));
  const rafRef = useRef<number | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  const focusedSlice = activeSlice ?? lockedSlice;
  modeRef.current = mode;
  is3DRef.current = is3D;
  selectedSliceRef.current = focusedSlice;

  // Build deterministic, ultra-dense, evenly packed 3D slice particles (ZERO sparse gaps!)
  const buildSlicePool = useCallback(() => {
    const list: SliceDot[] = [];
    const ringCount = compact ? 15 : 24;
    const wallRows = compact ? 8 : 13;

    let startAngle = -Math.PI * 0.5;
    let seedIdx = 1;

    SLICES.forEach((slice, sIdx) => {
      const span = slice.share * Math.PI * 2;
      const gap = 0.032;
      const usable = Math.max(0.06, span - gap);
      const midAngle = startAngle + span * 0.5;
      const a0 = startAngle + gap * 0.5;

      // 1. Dense Concentric Top Cap Surface (dot density scales cleanly with ring circumference!)
      for (let ri = 0; ri < ringCount; ri++) {
        const rNorm = (ri + 0.5) / ringCount;
        const arcCount = Math.max(
          2,
          Math.round(usable * rNorm * (compact ? 46 : 74))
        );
        for (let ai = 0; ai < arcCount; ai++) {
          const uA = arcCount > 1 ? ai / (arcCount - 1) : 0.5;
          const angle = a0 + uA * usable;
          const s1 = Math.sin(seedIdx * 12.9898 + sIdx * 78.233) * 43758.5453;
          const s2 = Math.cos(seedIdx * 39.3468 + ri * 11.135) * 24634.6345;
          seedIdx++;
          list.push({
            sliceIdx: sIdx,
            midAngle,
            angle,
            surface: 0,
            rNorm,
            hNorm: 0,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            tx: 0,
            ty: 0,
            depthZ: 0,
            r: slice.lightRgb[0],
            g: slice.lightRgb[1],
            b: slice.lightRgb[2],
            alpha: 1,
            seed: s1 - Math.floor(s1),
            seed2: s2 - Math.floor(s2),
            delay: 0,
          });
        }
      }

      // 2. Thick Extruded 3D Curved Outer Cylinder Wall (makes 3D thickness unmistakable!)
      const wallArcCount = Math.max(8, Math.round(usable * (compact ? 48 : 78)));
      for (let wi = 0; wi < wallRows; wi++) {
        const hNorm = (wi + 1) / wallRows;
        for (let ai = 0; ai < wallArcCount; ai++) {
          const uA = wallArcCount > 1 ? ai / (wallArcCount - 1) : 0.5;
          const angle = a0 + uA * usable;
          const s1 = Math.sin(seedIdx * 12.9898 + wi * 31.7) * 43758.5453;
          const s2 = Math.cos(seedIdx * 78.233 + ai * 19.3) * 24634.6345;
          seedIdx++;
          list.push({
            sliceIdx: sIdx,
            midAngle,
            angle,
            surface: 1,
            rNorm: 1,
            hNorm,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            tx: 0,
            ty: 0,
            depthZ: 0,
            r: slice.lightRgb[0],
            g: slice.lightRgb[1],
            b: slice.lightRgb[2],
            alpha: 1,
            seed: s1 - Math.floor(s1),
            seed2: s2 - Math.floor(s2),
            delay: 0,
          });
        }
      }

      startAngle += span;
    });

    dotsRef.current = list;
  }, [compact]);

  // Project a single dot's 3D target screen coordinates given current mode, pitch, yaw & explode offsets
  const projectDotTarget = (
    p: SliceDot,
    w: number,
    h: number,
    curMode: ParticlePieMode,
    pitch3D: number,
    yaw: number,
    explodeOffsets: number[]
  ) => {
    const cx = w * 0.5;
    const baseR = Math.min(w * 0.34, h * (0.42 + (1 - pitch3D) * 0.04));
    const innerR = curMode === "donut" ? baseR * 0.52 : baseR * 0.05;
    const thickness = (compact ? 22 : 38) * pitch3D;
    const cy = h * 0.5 - thickness * 0.28;

    // 3D tilt vertical foreshortening: 1.0 in flat 2D -> 0.56 in true 3D perspective
    const yScale = 1.0 - pitch3D * 0.44;

    const baseExplode = curMode === "exploded" ? (compact ? 11 : 17) : 0;
    const hoverExplode = explodeOffsets[p.sliceIdx] * (compact ? 10 : 18);
    const totalExplode = baseExplode + hoverExplode;

    const midRot = p.midAngle + yaw;
    const angRot = p.angle + yaw;

    const ex = Math.cos(midRot) * totalExplode;
    const ey = Math.sin(midRot) * totalExplode * yScale;
    const liftY = -explodeOffsets[p.sliceIdx] * (compact ? 4 : 8) * pitch3D;

    const radius =
      p.surface === 1 ? baseR : innerR + p.rNorm * (baseR - innerR);
    const x = cx + ex + Math.cos(angRot) * radius;
    const sinA = Math.sin(angRot);
    const yBase = cy + ey + sinA * radius * yScale + liftY;
    const y = p.surface === 1 ? yBase + p.hNorm * thickness : yBase;

    // Wall visibility: outer curved cylinder wall is visible on the front half (sin(angle) > -0.1)
    let wallVis = 1;
    if (p.surface === 1) {
      if (pitch3D < 0.05) {
        wallVis = 0;
      } else {
        wallVis = Math.max(0, Math.min(1, (sinA + 0.14) * 3.5)) * pitch3D;
      }
    }

    return { x, y, sinA, wallVis };
  };

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    buildSlicePool();

    const snapAllImmediate = (w: number, h: number) => {
      const dots = dotsRef.current;
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        const proj = projectDotTarget(
          p,
          w,
          h,
          modeRef.current,
          pitchAnimRef.current,
          yawRef.current,
          sliceExplodeRef.current
        );
        p.x = proj.x;
        p.y = proj.y;
        p.tx = proj.x;
        p.ty = proj.y;
        p.vx = 0;
        p.vy = 0;
      }
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const firstInit = sizeRef.current.w === 0;
      sizeRef.current = { w: rect.width, h: rect.height };
      if (firstInit) snapAllImmediate(rect.width, rect.height);
      wakeRef.current();
    };

    let lastTime = performance.now();
    let running = false;
    const TWO_PI = Math.PI * 2;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) {
        running = false;
        return;
      }

      const isDark = document.documentElement.classList.contains("dark");
      const curMode = modeRef.current;
      const targetPitch = is3DRef.current ? 1 : 0;
      const ptr = pointerRef.current;
      const focused = selectedSliceRef.current;
      const tSec = now * 0.001;

      let activeMotion = ptr.active || dragRef.current.down ? 1 : 0;

      // Smoothly animate 2D <-> 3D tilt pitch
      const dpitch = targetPitch - pitchAnimRef.current;
      if (Math.abs(dpitch) > 0.001) {
        pitchAnimRef.current += dpitch * Math.min(1, dt * 5.2);
        activeMotion++;
      } else {
        pitchAnimRef.current = targetPitch;
      }

      // Smooth 3D orbital drag momentum
      if (!dragRef.current.down && Math.abs(yawVelRef.current) > 0.004) {
        yawRef.current += yawVelRef.current * dt;
        yawVelRef.current *= Math.pow(0.06, dt);
        activeMotion++;
      }

      // Smooth radial slice explode animation per slice
      const explodes = sliceExplodeRef.current;
      for (let s = 0; s < SLICES.length; s++) {
        const tgt = focused === s ? 1 : 0;
        const diff = tgt - explodes[s];
        if (Math.abs(diff) > 0.002) {
          explodes[s] += diff * Math.min(1, dt * 7.5);
          activeMotion++;
        } else {
          explodes[s] = tgt;
        }
      }

      ctx.clearRect(0, 0, w, h);

      const dots = dotsRef.current;
      const repelRadius = 86;
      const repelRadiusSq = repelRadius * repelRadius;
      const dotR = compact ? 0.78 : 0.96;

      // Draw outer 3D cylinder walls first, then crisp illuminated top cap (clean painter depth!)
      const wallBuckets = new Map<string, number[]>();
      const topBuckets = new Map<string, number[]>();

      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        const proj = projectDotTarget(
          p,
          w,
          h,
          curMode,
          pitchAnimRef.current,
          yawRef.current,
          explodes
        );
        p.tx = proj.x;
        p.ty = proj.y;

        // Wide, silky-soft cursor wave distortion
        let hoverEnergy = 0;
        if (ptr.active && !dragRef.current.down && !prefersReduced && proj.wallVis > 0.05) {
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
            const push = (88 + p.seed * 38) * hoverEnergy;
            const swirl = (34 + p.seed2 * 22) * hoverEnergy;
            p.vx += (nx * push + tx * swirl + ptr.vx * 0.22 * hoverEnergy) * dt;
            p.vy +=
              (ny * push + ty * swirl + ptr.vy * 0.22 * hoverEnergy - 12 * hoverEnergy) *
              dt;
            activeMotion++;
          }
        }

        if (prefersReduced || dragRef.current.down) {
          p.x = p.tx;
          p.y = p.ty;
          p.vx = 0;
          p.vy = 0;
        } else if (p.delay > 0) {
          p.delay = Math.max(0, p.delay - dt);
          const curlX = Math.sin(tSec * 2.6 + p.seed * 12) * 16;
          const curlY = Math.cos(tSec * 2.4 + p.seed2 * 12) * 16;
          p.vx += (curlX - p.vx * 1.9) * dt;
          p.vy += (curlY - p.vy * 1.9) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          activeMotion++;
        } else {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          const release = 1 - hoverEnergy * 0.65;
          // Graceful, silky slow spring settle (~1.2s)
          const stiff = 23 * release;
          const damp = 8.8 - hoverEnergy * 2.0;

          p.vx += (dx * stiff - p.vx * damp) * dt;
          p.vy += (dy * stiff - p.vy * damp) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (
            Math.abs(dx) > 0.1 ||
            Math.abs(dy) > 0.1 ||
            Math.abs(p.vx) > 0.28 ||
            Math.abs(p.vy) > 0.28
          ) {
            activeMotion++;
          } else {
            p.x = p.tx;
            p.y = p.ty;
            p.vx = 0;
            p.vy = 0;
          }
        }

        if (proj.wallVis <= 0.02) continue;

        const slice = SLICES[p.sliceIdx];
        const baseRgb = isDark ? slice.darkRgb : slice.lightRgb;
        const dim = focused !== null && focused !== p.sliceIdx ? 0.3 : 1.0;

        let shade: number;
        let alpha: number;
        if (p.surface === 1) {
          // Extruded 3D curved outer wall: directional cylinder shading (bright front, sculpted deep sides + vertical gradient)
          const lightDir = Math.max(0.35, 0.55 + proj.sinA * 0.35);
          shade = lightDir * (0.76 - p.hNorm * 0.28);
          alpha = proj.wallVis * (0.94 - p.hNorm * 0.18) * dim;
        } else {
          // Illuminated top cap: subtle radial rim highlight
          shade = 0.94 + p.rNorm * 0.14;
          alpha = (0.82 + p.rNorm * 0.18) * dim;
        }

        const qa = Math.round(Math.min(1, alpha) * 10) / 10;
        if (qa <= 0) continue;

        const qr = Math.min(255, baseRgb[0] * shade) & 0xf0;
        const qg = Math.min(255, baseRgb[1] * shade) & 0xf0;
        const qb = Math.min(255, baseRgb[2] * shade) & 0xf0;
        const key = `rgba(${qr},${qg},${qb},${qa})`;

        const targetMap = p.surface === 1 ? wallBuckets : topBuckets;
        let arr = targetMap.get(key);
        if (!arr) {
          arr = [];
          targetMap.set(key, arr);
        }
        arr.push(p.x, p.y);
      }

      const drawBuckets = (map: Map<string, number[]>) => {
        map.forEach((coords, fillStyle) => {
          ctx.fillStyle = fillStyle;
          ctx.beginPath();
          for (let k = 0; k < coords.length; k += 2) {
            const gx = coords[k];
            const gy = coords[k + 1];
            ctx.moveTo(gx + dotR, gy);
            ctx.arc(gx, gy, dotR, 0, TWO_PI);
          }
          ctx.fill();
        });
      };

      drawBuckets(wallBuckets);
      drawBuckets(topBuckets);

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

    const mo = new MutationObserver(() => wake());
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
  }, [buildSlicePool, compact, prefersReduced]);

  // Trigger graceful, slow silk scatter -> coalesce when switching Pie / Donut / Exploded
  const prevModeRef = useRef(mode);
  useEffect(() => {
    if (prevModeRef.current !== mode && !prefersReduced) {
      prevModeRef.current = mode;
      const dots = dotsRef.current;
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        const ang = (p.seed - 0.5) * Math.PI * 2;
        const spd = 48 + p.seed2 * 85;
        p.vx += Math.cos(ang) * spd;
        p.vy += Math.sin(ang) * spd;
        p.delay = (p.sliceIdx / SLICES.length) * 0.34 + p.seed * 0.1;
      }
    }
    wakeRef.current();
  }, [mode, prefersReduced]);

  useEffect(() => {
    wakeRef.current();
  }, [is3D, focusedSlice]);

  // Hit-test which pie slice sits under pointer coordinates
  const hitTestSlice = (x: number, y: number, w: number, h: number): number | null => {
    const pitch = pitchAnimRef.current;
    const baseR = Math.min(w * 0.34, h * (0.42 + (1 - pitch) * 0.04));
    const innerR = modeRef.current === "donut" ? baseR * 0.46 : 0;
    const thickness = (compact ? 22 : 38) * pitch;
    const cx = w * 0.5;
    const cy = h * 0.5 - thickness * 0.28;
    const yScale = 1.0 - pitch * 0.44;

    const dx = x - cx;
    const dy = (y - cy) / Math.max(0.2, yScale);
    const dist = Math.hypot(dx, dy);
    if (dist > baseR + 28 || dist < innerR * 0.85) return null;

    let ang = Math.atan2(dy, dx) - yawRef.current;
    const twoPi = Math.PI * 2;
    while (ang < -Math.PI * 0.5) ang += twoPi;
    while (ang >= Math.PI * 1.5) ang -= twoPi;

    let acc = -Math.PI * 0.5;
    for (let s = 0; s < SLICES.length; s++) {
      const next = acc + SLICES[s].share * twoPi;
      if (ang >= acc && ang < next) return s;
      acc = next;
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startYaw: yawRef.current,
      moved: false,
    };
    yawVelRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wakeRef.current();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;

    if (dragRef.current.down) {
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 4) dragRef.current.moved = true;
      const nextYaw = dragRef.current.startYaw + dx * 0.008;
      yawVelRef.current = (nextYaw - yawRef.current) * 20;
      yawRef.current = nextYaw;
      wakeRef.current();
      return;
    }

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prev = pointerRef.current;
    if (prev.active) {
      prev.vx = Math.max(-180, Math.min(180, (x - prev.x) * 14));
      prev.vy = Math.max(-180, Math.min(180, (y - prev.y) * 14));
    } else {
      prev.vx = 0;
      prev.vy = 0;
    }
    prev.active = true;
    prev.x = x;
    prev.y = y;
    wakeRef.current();

    const hit = hitTestSlice(x, y, rect.width, rect.height);
    if (hit !== activeSlice) setActiveSlice(hit);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.down) return;
    const wasDrag = dragRef.current.moved;
    dragRef.current.down = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!wasDrag) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        const hit = hitTestSlice(
          e.clientX - rect.left,
          e.clientY - rect.top,
          rect.width,
          rect.height
        );
        setLockedSlice((prev) => (prev === hit ? null : hit));
        if (soundEnabled) playSound("tick");
      }
    }
    wakeRef.current();
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
    setActiveSlice(null);
    wakeRef.current();
  };

  const activeObj = focusedSlice !== null ? SLICES[focusedSlice] : null;

  return (
    <div
      className={cn(
        "relative mx-auto w-full bg-transparent font-sans select-none",
        compact ? "max-w-[400px]" : "max-w-[640px] px-2",
        className
      )}
    >
      {/* Frameless Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            {activeObj
              ? `${activeObj.label} · ${Math.round(activeObj.share * 100)}% of revenue`
              : "Revenue share · Drag to rotate"}
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeObj ? activeObj.value : "total"}
                initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                transition={{ duration: 0.16 }}
                className="text-[22px] font-semibold tracking-[-0.028em] tabular-nums text-zinc-900 dark:text-zinc-100"
              >
                {activeObj ? activeObj.value : "$134.2k"}
              </motion.span>
            </AnimatePresence>
            <span className="text-[12px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
              {activeObj ? activeObj.delta : "+24.8%"}
            </span>
          </div>
        </div>

        {/* Borderless Glass Controls: Pie / Donut / Exploded + True 3D Toggle */}
        {!compact && (
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 rounded-full bg-[rgba(226,228,234,0.74)] p-1 backdrop-blur-[56px] dark:bg-[#191922]">
              {MODES.map((m) => {
                const isActive = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      if (mode === m.id) return;
                      setMode(m.id);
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
                        layoutId="particle-pie-mode-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#2a2a38]"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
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

      {/* True 3D Volumetric Particle Pie Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "relative mt-3 w-full touch-none",
          compact ? "h-[196px]" : "h-[290px] cursor-grab active:cursor-grabbing"
        )}
      >
        <canvas ref={canvasRef} className="block size-full" />

        {/* Center KPI inside Donut mode */}
        {mode === "donut" && !compact && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-3 text-center">
            <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
              {activeObj ? activeObj.label : "Total"}
            </span>
            <span className="mt-0.5 text-[17px] font-semibold tabular-nums tracking-[-0.02em] text-zinc-900 dark:text-zinc-100">
              {activeObj ? `${Math.round(activeObj.share * 100)}%` : "$134.2k"}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Slice Legend Row */}
      {!compact && (
        <div className="mt-2 grid grid-cols-2 gap-3 border-t border-black/[0.06] pt-3.5 sm:grid-cols-5 dark:border-[#22222c]">
          {SLICES.map((s, idx) => {
            const isFocus = focusedSlice === idx;
            return (
              <button
                key={s.id}
                type="button"
                onMouseEnter={() => setActiveSlice(idx)}
                onMouseLeave={() => setActiveSlice(null)}
                onClick={() => {
                  setLockedSlice((prev) => (prev === idx ? null : idx));
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "cursor-pointer text-left transition-opacity",
                  focusedSlice !== null && !isFocus && "opacity-40"
                )}
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500">
                  <span className={cn("size-1.5 rounded-full", s.dotClass)} />
                  <span className="truncate">{s.label}</span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-[13.5px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {Math.round(s.share * 100)}%
                  </span>
                  <span className="text-[10.5px] font-normal tabular-nums text-zinc-400 dark:text-zinc-500">
                    {s.value}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ParticleWaveChart;
