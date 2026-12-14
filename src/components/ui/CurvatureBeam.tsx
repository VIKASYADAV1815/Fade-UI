"use client";

import React, { useEffect, useId, useRef } from "react";

export interface CurvatureBeamProps {
  /** Exact SVG path string (supports straight lines, cubic/quadratic Béziers, rounded orthogonal bends, arcs) */
  d: string;
  /** Primary optical tint of the comet filament */
  color: string;
  /** Full transit duration in seconds (default 1.55s) */
  duration?: number;
  /** Initial start delay in seconds */
  delay?: number;
  /** Pause between cycles in seconds */
  repeatDelay?: number;
  /** Number of extra repeats (Infinity for continuous loop, 0 for one-shot) */
  repeat?: number;
  /** Slightly crisper/brighter highlight when hovered or active */
  emphasized?: boolean;
  /** How strongly the comet decelerates around curves & bends (higher = slower in corners) */
  curveSlowdown?: number;
  /** Maximum tapered tail length in SVG user units */
  tailLength?: number;
}

interface PathTable {
  totalLen: number;
  n: number;
  x: Float32Array;
  y: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  /** Normalized cumulative traversal time [0..1] accounting for curvature slowdown */
  u: Float32Array;
}

function samplePointAtArc(table: PathTable, s: number): { x: number; y: number; tx: number; ty: number } {
  const clamped = Math.max(0, Math.min(table.totalLen, s));
  const f = (clamped / table.totalLen) * table.n;
  const i0 = Math.min(table.n - 1, Math.floor(f));
  const i1 = i0 + 1;
  const t = f - i0;
  return {
    x: table.x[i0] + (table.x[i1] - table.x[i0]) * t,
    y: table.y[i0] + (table.y[i1] - table.y[i0]) * t,
    tx: table.tx[i0] + (table.tx[i1] - table.tx[i0]) * t,
    ty: table.ty[i0] + (table.ty[i1] - table.ty[i0]) * t,
  };
}

function timeToArcLength(table: PathTable, normTime: number): number {
  if (normTime <= 0) return 0;
  if (normTime >= 1) return table.totalLen;
  // Binary search monotonic cumulative time table
  let lo = 0;
  let hi = table.n;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (table.u[mid] <= normTime) lo = mid;
    else hi = mid;
  }
  const u0 = table.u[lo];
  const u1 = table.u[hi];
  const frac = u1 > u0 ? (normTime - u0) / (u1 - u0) : 0;
  return ((lo + frac) / table.n) * table.totalLen;
}

/**
 * Curvature-Aware Sharp Tapered SVG Comet Beam:
 * - Samples the actual SVG path geometry via `getPointAtLength`
 * - Travels at crisp cruising speed on straight segments and physically decelerates around curves/bends
 * - Renders a true geometric tapered polygon with a normal crisp head tapering down to a razor-thin needle tail
 */
export function CurvatureBeam({
  d,
  color,
  duration = 1.55,
  delay = 0,
  repeatDelay = 0.9,
  repeat = Infinity,
  emphasized = false,
  curveSlowdown = 16,
  tailLength,
}: CurvatureBeamProps) {
  const uid = useId();
  const gradId = `${uid}-cbeam`;
  const coreGradId = `${uid}-cbeam-core`;

  const measureRef = useRef<SVGPathElement | null>(null);
  const outerPolyRef = useRef<SVGPathElement | null>(null);
  const corePolyRef = useRef<SVGPathElement | null>(null);
  const headDotRef = useRef<SVGCircleElement | null>(null);
  const gradRef = useRef<SVGLinearGradientElement | null>(null);
  const coreGradRef = useRef<SVGLinearGradientElement | null>(null);

  useEffect(() => {
    const pathEl = measureRef.current;
    if (!pathEl || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const totalLen = pathEl.getTotalLength();
    if (!Number.isFinite(totalLen) || totalLen < 4) return;

    // 1. Pre-sample uniform arc-length points, unit tangents, and smoothed local curvature
    const N = 110;
    const x = new Float32Array(N + 1);
    const y = new Float32Array(N + 1);
    const tx = new Float32Array(N + 1);
    const ty = new Float32Array(N + 1);
    const kappa = new Float32Array(N + 1);

    for (let i = 0; i <= N; i++) {
      const pt = pathEl.getPointAtLength((i / N) * totalLen);
      x[i] = pt.x;
      y[i] = pt.y;
    }

    for (let i = 0; i <= N; i++) {
      const iPrev = Math.max(0, i - 1);
      const iNext = Math.min(N, i + 1);
      const dx = x[iNext] - x[iPrev];
      const dy = y[iNext] - y[iPrev];
      const mag = Math.hypot(dx, dy) || 1;
      tx[i] = dx / mag;
      ty[i] = dy / mag;
    }

    // Measure angular deflection across a short window so curves & 90° corners register cleanly
    for (let i = 1; i < N; i++) {
      const a = Math.max(0, i - 2);
      const b = Math.min(N, i + 2);
      const dot = Math.max(-1, Math.min(1, tx[a] * tx[b] + ty[a] * ty[b]));
      kappa[i] = Math.acos(dot);
    }

    // Smooth curvature with 5-tap Gaussian-like pass for fluid acceleration into/out of curves
    const smoothK = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) {
      let sum = 0;
      let wSum = 0;
      for (let k = -2; k <= 2; k++) {
        const idx = Math.max(0, Math.min(N, i + k));
        const w = 3 - Math.abs(k);
        sum += kappa[idx] * w;
        wSum += w;
      }
      smoothK[i] = sum / wSum;
    }

    // Integrate time table: straight line = normal cruising speed (1.0), curves = noticeably slower!
    const u = new Float32Array(N + 1);
    u[0] = 0;
    for (let i = 1; i <= N; i++) {
      const kAvg = (smoothK[i - 1] + smoothK[i]) * 0.5;
      const localSpeed = 1 / (1 + kAvg * curveSlowdown);
      u[i] = u[i - 1] + 1 / localSpeed;
    }
    const maxU = u[N] || 1;
    for (let i = 0; i <= N; i++) {
      u[i] /= maxU;
    }

    const table: PathTable = { totalLen, n: N, x, y, tx, ty, u };

    const effectiveTail = tailLength ?? Math.min(totalLen * 0.48, emphasized ? 52 : 42);
    const headRadius = emphasized ? 1.15 : 0.92;
    const coreRadius = emphasized ? 0.56 : 0.44;
    const segments = 18;

    const durMs = Math.max(250, duration * 1000);
    const delayMs = Math.max(0, delay * 1000);
    const pauseMs = Math.max(0, repeatDelay * 1000);
    const cycleMs = durMs + pauseMs;
    const maxCycles = repeat === Infinity ? Infinity : repeat + 1;

    // Extend time horizon smoothly so the tail finishes entering & exiting without snapping
    const exitTailFrac = Math.min(0.45, effectiveTail / (totalLen + effectiveTail));

    const startTime = performance.now() + delayMs;
    let rafId = 0;
    let isVisible = true;
    let disposed = false;

    const hideBeam = () => {
      outerPolyRef.current?.setAttribute("d", "");
      corePolyRef.current?.setAttribute("d", "");
      headDotRef.current?.setAttribute("opacity", "0");
    };

    const tick = (now: number) => {
      if (disposed || !isVisible) {
        rafId = 0;
        return;
      }
      const elapsed = now - startTime;
      if (elapsed < 0) {
        hideBeam();
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const cycleIndex = Math.floor(elapsed / cycleMs);
      if (cycleIndex >= maxCycles) {
        hideBeam();
        return;
      }

      const inCycle = elapsed - cycleIndex * cycleMs;
      if (inCycle > durMs) {
        hideBeam();
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // Raw progress [0..1] across full head-enter + tail-exit transit
      const p = inCycle / durMs;
      const headTime = p / (1 - exitTailFrac);

      const sHead = headTime <= 1 ? timeToArcLength(table, headTime) : totalLen;

      // Subtle aerodynamic tail compression inside tight curves, stretching back out on straights
      const headIdx = Math.min(N, Math.round((sHead / totalLen) * N));
      const headLocalSpeed = 1 / (1 + smoothK[headIdx] * curveSlowdown);
      const dynamicTail = effectiveTail * (0.76 + 0.24 * headLocalSpeed);

      // Cleanly compute tail arc-length both during transit and while tail finishes docking
      const actualTail =
        headTime <= 1
          ? Math.max(0, sHead - dynamicTail)
          : Math.min(
              totalLen,
              totalLen -
                dynamicTail *
                  (1 - (p - (1 - exitTailFrac)) / Math.max(0.001, exitTailFrac))
            );

      const span = sHead - actualTail;
      if (span < 1.2) {
        hideBeam();
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // Build razor-sharp tapered polygon from tail tip (0px needle) -> normal crisp head
      const leftOuter: string[] = [];
      const rightOuter: string[] = [];
      const leftCore: string[] = [];
      const rightCore: string[] = [];

      let tailPt = samplePointAtArc(table, actualTail);
      let headPt = samplePointAtArc(table, sHead);

      for (let i = 0; i <= segments; i++) {
        const f = i / segments; // 0 = sharp needle tail tip, 1 = crisp normal head
        const s = actualTail + span * f;
        const pt = samplePointAtArc(table, s);
        if (i === 0) tailPt = pt;
        if (i === segments) headPt = pt;

        // Unit perpendicular normal
        const nx = -pt.ty;
        const ny = pt.tx;

        // Steep sharpness power curve: razor-thin long needle tail, crisp clean head!
        const taper = Math.pow(f, 2.25);
        // Subtle nose pinch at the very leading tip so head looks sleek and aerodynamic
        const noseCap = f > 0.92 ? 1 - ((f - 0.92) / 0.08) * 0.28 : 1;
        const rOut = Math.max(0.03, headRadius * taper * noseCap);
        const rCore = Math.max(0.02, coreRadius * Math.pow(f, 2.6) * noseCap);

        const lx = (pt.x + nx * rOut).toFixed(2);
        const ly = (pt.y + ny * rOut).toFixed(2);
        const rx = (pt.x - nx * rOut).toFixed(2);
        const ry = (pt.y - ny * rOut).toFixed(2);

        leftOuter.push(`${i === 0 ? "M" : "L"} ${lx} ${ly}`);
        rightOuter.unshift(`L ${rx} ${ry}`);

        const clx = (pt.x + nx * rCore).toFixed(2);
        const cly = (pt.y + ny * rCore).toFixed(2);
        const crx = (pt.x - nx * rCore).toFixed(2);
        const cry = (pt.y - ny * rCore).toFixed(2);

        leftCore.push(`${i === 0 ? "M" : "L"} ${clx} ${cly}`);
        rightCore.unshift(`L ${crx} ${cry}`);
      }

      // Fade opacity cleanly right at entry (first 6%) and exit (last 8%)
      const edgeFade =
        p < 0.06 ? p / 0.06 : p > 0.92 ? Math.max(0, (1 - p) / 0.08) : 1;

      const outerD = `${leftOuter.join(" ")} ${rightOuter.join(" ")} Z`;
      const coreD = `${leftCore.join(" ")} ${rightCore.join(" ")} Z`;

      outerPolyRef.current?.setAttribute("d", outerD);
      outerPolyRef.current?.setAttribute("opacity", edgeFade.toFixed(3));
      corePolyRef.current?.setAttribute("d", coreD);
      corePolyRef.current?.setAttribute("opacity", (edgeFade * 0.92).toFixed(3));

      // Align SVG gradients precisely from tail -> head in user space
      if (gradRef.current) {
        gradRef.current.setAttribute("x1", tailPt.x.toFixed(2));
        gradRef.current.setAttribute("y1", tailPt.y.toFixed(2));
        gradRef.current.setAttribute("x2", headPt.x.toFixed(2));
        gradRef.current.setAttribute("y2", headPt.y.toFixed(2));
      }
      if (coreGradRef.current) {
        coreGradRef.current.setAttribute("x1", tailPt.x.toFixed(2));
        coreGradRef.current.setAttribute("y1", tailPt.y.toFixed(2));
        coreGradRef.current.setAttribute("x2", headPt.x.toFixed(2));
        coreGradRef.current.setAttribute("y2", headPt.y.toFixed(2));
      }

      // Tiny crisp specular pinpoint right at the leading head (hides as head docks at destination)
      if (headDotRef.current) {
        const headVisible = headTime <= 1 ? edgeFade : Math.max(0, 1 - (headTime - 1) * 5);
        headDotRef.current.setAttribute("cx", headPt.x.toFixed(2));
        headDotRef.current.setAttribute("cy", headPt.y.toFixed(2));
        headDotRef.current.setAttribute("opacity", (headVisible * 0.95).toFixed(3));
      }

      if (!disposed && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!disposed && isVisible && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let io: IntersectionObserver | null = null;
    const observeTarget = pathEl.ownerSVGElement ?? pathEl;
    if (typeof IntersectionObserver !== "undefined" && observeTarget) {
      io = new IntersectionObserver(
        (entries) => {
          const nextVis = entries[0]?.isIntersecting ?? true;
          if (nextVis === isVisible) return;
          isVisible = nextVis;
          if (isVisible) {
            startLoop();
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: "100px 0px" }
      );
      io.observe(observeTarget);
    }

    startLoop();
    return () => {
      disposed = true;
      io?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [d, duration, delay, repeatDelay, repeat, emphasized, curveSlowdown, tailLength]);

  return (
    <g>
      <defs>
        <linearGradient ref={gradRef} id={gradId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="42%" stopColor={color} stopOpacity="0.22" />
          <stop offset="78%" stopColor={color} stopOpacity="0.82" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
        <linearGradient ref={coreGradRef} id={coreGradId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="62%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Hidden geometry measurement path */}
      <path ref={measureRef} d={d} fill="none" stroke="none" />

      {/* Tapered geometric colored comet body */}
      <path ref={outerPolyRef} d="" fill={`url(#${gradId})`} />

      {/* Razor-sharp inner white-hot needle core */}
      <path ref={corePolyRef} d="" fill={`url(#${coreGradId})`} />

      {/* Crisp normal-sized leading optical head dot */}
      <circle
        ref={headDotRef}
        r={emphasized ? 1.1 : 0.9}
        fill={color}
        opacity="0"
      />
    </g>
  );
}
