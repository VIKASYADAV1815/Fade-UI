"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface RangeFilterSliderProps {
  /** Absolute minimum value */
  min?: number;
  /** Absolute maximum value */
  max?: number;
  /** Step increment */
  step?: number;
  /** Initial [low, high] range */
  defaultValue?: [number, number];
  /** Currency or unit prefix */
  prefix?: string;
  onValueChange?: (range: [number, number]) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

// 24 distribution buckets across [$0 .. $500]
const HISTOGRAM_BUCKETS = [
  8, 13, 19, 27, 36, 45, 55, 66, 75, 84, 88, 82, 74, 65, 56, 48, 40, 33, 27,
  21, 16, 12, 9, 6,
] as const;

const PRESETS: { id: string; label: string; range: [number, number] }[] = [
  { id: "all", label: "All", range: [0, 500] },
  { id: "value", label: "Value", range: [0, 170] },
  { id: "core", label: "Core", range: [140, 350] },
  { id: "studio", label: "Studio", range: [320, 500] },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function getTierInfo(price: number, min: number, max: number) {
  const ratio = (price - min) / Math.max(1, max - min);
  if (ratio < 0.34) return { label: "Value", dot: "bg-emerald-400" };
  if (ratio < 0.68) return { label: "Core", dot: "bg-sky-400" };
  return { label: "Studio", dot: "bg-amber-400" };
}

/** Smoothly blend RGB color across logical price tiers: Value (Mint) -> Core (Sky) -> Studio (Warm Amber) */
function sampleTierRgb(xNorm: number, yNorm: number, isDark: boolean): [number, number, number] {
  // Light mode uses slightly richer pastel luminance so dots read crisply on white;
  // Dark mode uses airy luminous pastel tones.
  const c0: [number, number, number] = isDark ? [110, 231, 183] : [46, 196, 146]; // Value: Mint Emerald
  const c1: [number, number, number] = isDark ? [103, 212, 250] : [56, 172, 242]; // Core: Airy Sky
  const c2: [number, number, number] = isDark ? [252, 200, 118] : [242, 162, 68]; // Studio: Soft Amber

  let r: number;
  let g: number;
  let b: number;
  if (xNorm <= 0.5) {
    const t = xNorm * 2;
    const smooth = t * t * (3 - 2 * t);
    r = c0[0] + (c1[0] - c0[0]) * smooth;
    g = c0[1] + (c1[1] - c0[1]) * smooth;
    b = c0[2] + (c1[2] - c0[2]) * smooth;
  } else {
    const t = (xNorm - 0.5) * 2;
    const smooth = t * t * (3 - 2 * t);
    r = c1[0] + (c2[0] - c1[0]) * smooth;
    g = c1[1] + (c2[1] - c1[1]) * smooth;
    b = c1[2] + (c2[2] - c1[2]) * smooth;
  }

  // Lift top rows slightly brighter for an airy luminous depth gradient
  const lift = isDark ? 1 + yNorm * 0.14 : 1 - (1 - yNorm) * 0.08 + yNorm * 0.08;
  return [
    Math.min(255, r * lift),
    Math.min(255, g * lift),
    Math.min(255, b * lift),
  ];
}

function RollingNumber({
  value,
  prefix = "",
}: {
  value: number;
  prefix?: string;
}) {
  const str = String(Math.max(0, Math.round(value)));
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {prefix && <span>{prefix}</span>}
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`digit-${str.length - idx}`}
            className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.15em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.15em]">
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

interface DotParticle {
  col: number;
  xNorm: number;
  yNorm: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  seed: number;
  seed2: number;
  life: number;
  delay: number;
  wasIn: boolean;
}

interface ParticleHistogramProps {
  min: number;
  max: number;
  range: [number, number];
  hoveredBucket: number | null;
  onHoverBucket: (idx: number | null) => void;
  reducedMotion: boolean;
  compact: boolean;
}

/**
 * High-density HiDPI micro-particle matrix histogram.
 * Logical 3-tier color gradient (Mint Value -> Sky Core -> Warm Amber Studio)
 * with silky curl-drift stardust dissolve and staggered magnetic re-coalescence.
 */
function ParticleHistogram({
  min,
  max,
  range,
  hoveredBucket,
  onHoverBucket,
  reducedMotion,
  compact,
}: ParticleHistogramProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DotParticle[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const rangeRef = useRef(range);
  const hoveredRef = useRef(hoveredBucket);
  const pointerRef = useRef({ active: false, x: -999, y: -999, vx: 0, vy: 0 });
  const rafRef = useRef<number | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  rangeRef.current = range;
  hoveredRef.current = hoveredBucket;

  const span = max - min;
  const maxBucketVal = Math.max(...HISTOGRAM_BUCKETS);

  const buildParticles = useCallback(
    (w: number, h: number) => {
      const cols = HISTOGRAM_BUCKETS.length;
      const colGap = 3.5;
      const colW = (w - colGap * (cols - 1)) / cols;
      // High-density micro-grain pitch (~5-6 cols x up to 34 rows per bar)
      const dotPitchX = Math.max(1.85, Math.min(2.25, colW / 5.4));
      const dotPitchY = 2.15;
      const dotsPerRow = Math.max(4, Math.floor((colW - 0.5) / dotPitchX));
      const innerSpanX = (dotsPerRow - 1) * dotPitchX;
      const bucketWidth = span / cols;
      const [lo, hi] = rangeRef.current;

      const list: DotParticle[] = [];
      let n = 1;

      for (let c = 0; c < cols; c++) {
        const val = HISTOGRAM_BUCKETS[c];
        const colH = Math.max(12, (val / maxBucketVal) * (h - 8));
        const rows = Math.max(5, Math.floor(colH / dotPitchY));
        const colLeft = c * (colW + colGap) + (colW - innerSpanX) * 0.5;
        const centerVal = min + (c + 0.5) * bucketWidth;
        const inRange = centerVal >= lo && centerVal <= hi;
        const xNorm = cols > 1 ? c / (cols - 1) : 0.5;

        for (let r = 0; r < rows; r++) {
          const yNorm = rows > 1 ? r / (rows - 1) : 0.5;
          const hy = h - 2 - r * dotPitchY;
          for (let d = 0; d < dotsPerRow; d++) {
            const hx = colLeft + d * dotPitchX;
            const s1 = Math.sin(n * 12.9898 + c * 78.233) * 43758.5453;
            const s2 = Math.cos(n * 39.3468 + r * 11.135) * 24634.6345;
            const seed = s1 - Math.floor(s1);
            const seed2 = s2 - Math.floor(s2);
            n++;

            list.push({
              col: c,
              xNorm,
              yNorm,
              hx,
              hy,
              x: hx,
              y: hy,
              vx: 0,
              vy: 0,
              seed,
              seed2,
              life: inRange ? 1 : 0,
              delay: 0,
              wasIn: inRange,
            });
          }
        }
      }

      particlesRef.current = list;
    },
    [maxBucketVal, min, span]
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w: rect.width, h: rect.height };
      buildParticles(rect.width, rect.height);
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
      const cols = HISTOGRAM_BUCKETS.length;
      const bucketWidth = span / cols;
      const [lo, hi] = rangeRef.current;
      const hov = hoveredRef.current;
      const ptr = pointerRef.current;
      const tSec = now * 0.001;

      ctx.clearRect(0, 0, w, h);

      let activeMotion = ptr.active ? 1 : 0;
      const particles = particlesRef.current;
      const repelRadius = 74;
      const repelRadiusSq = repelRadius * repelRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const centerVal = min + (p.col + 0.5) * bucketWidth;
        const inRange = centerVal >= lo && centerVal <= hi;

        // Wide, silky-soft hover wave distortion
        let hoverEnergy = 0;
        if (ptr.active && !reducedMotion) {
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
            const radialPush = (130 + p.seed * 55) * hoverEnergy;
            const swirlPush = (48 + p.seed2 * 28) * hoverEnergy;
            p.vx +=
              (nx * radialPush +
                tx * swirlPush +
                ptr.vx * 0.28 * hoverEnergy) *
              dt;
            p.vy +=
              (ny * radialPush +
                ty * swirlPush +
                ptr.vy * 0.28 * hoverEnergy -
                20 * hoverEnergy) *
              dt;
            activeMotion++;
          }
        }

        if (inRange !== p.wasIn) {
          p.wasIn = inRange;
          if (!reducedMotion) {
            const angle = (p.seed - 0.5) * Math.PI * 1.6 - Math.PI * 0.5;
            if (!inRange) {
              // Leaving range: silky low-gravity upward mist scatter
              const speed = 18 + p.seed * 36 + p.yNorm * 22;
              p.vx += Math.cos(angle) * speed * 0.65;
              p.vy += Math.sin(angle) * speed - 6;
              p.delay = 0;
            } else {
              // Entering range: airy cloud -> smooth wave-staggered magnetic coalesce
              const spread = 12 + p.seed * 22;
              p.x = p.hx + Math.cos(angle) * spread;
              p.y = p.hy - 9 - p.seed2 * 20;
              p.vx = (p.seed - 0.5) * 10;
              p.vy = -8 * p.seed2;
              p.delay = (p.col / cols) * 0.095 + p.seed * 0.07;
            }
          }
        }

        if (reducedMotion) {
          p.x = p.hx;
          p.y = p.hy;
          p.life = inRange ? 1 : 0;
        } else if (inRange) {
          if (p.delay > 0) {
            p.delay = Math.max(0, p.delay - dt);
            activeMotion++;
          } else {
            // Smooth slow silk spring back into grid
            const dx = p.hx - p.x;
            const dy = p.hy - p.y;
            const springRelease = 1 - hoverEnergy * 0.65;
            const stiff = 26 * springRelease;
            const damp = 9.4 - hoverEnergy * 2.2;
            const distSq = dx * dx + dy * dy;
            const swirl = distSq > 4 ? Math.sin(tSec * 3.2 + p.seed * 12) * 10 : 0;
            p.vx += (dx * stiff - p.vx * damp + swirl) * dt;
            p.vy += (dy * stiff - p.vy * damp) * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life += (1 - p.life) * Math.min(1, dt * 5.2);

            if (
              Math.abs(dx) > 0.08 ||
              Math.abs(dy) > 0.08 ||
              Math.abs(p.vx) > 0.3 ||
              Math.abs(p.vy) > 0.3 ||
              p.life < 0.994
            ) {
              activeMotion++;
            } else {
              p.x = p.hx;
              p.y = p.hy;
              p.vx = 0;
              p.vy = 0;
              p.life = 1;
            }
          }
        } else {
          // Out-of-range: curl-drifting dust settling into soft low-opacity ghost matrix
          const swirlX = Math.sin(tSec * 2.2 + p.seed * 10) * 1.8 * p.life;
          const swirlY = Math.cos(tSec * 1.9 + p.seed2 * 10) * 1.5 * p.life;
          const restX = p.hx + (p.seed - 0.5) * 3.5 + swirlX;
          const restY = p.hy - (0.25 + p.yNorm * 0.75) * 2.2 + swirlY;
          p.vx += ((restX - p.x) * 5.2 - p.vx * 2.6) * dt;
          p.vy += ((restY - p.y) * 5.2 - p.vy * 2.6) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life += (0 - p.life) * Math.min(1, dt * 4.6);

          if (
            Math.abs(p.vx) > 0.22 ||
            Math.abs(p.vy) > 0.22 ||
            p.life > 0.012
          ) {
            activeMotion++;
          } else {
            p.life = 0;
          }
        }

        const isHov = hov === p.col;
        const [ar, ag, ab] = sampleTierRgb(p.xNorm, p.yNorm, isDark);
        const gr = isDark ? 88 : 182;
        const gg = isDark ? 96 : 188;
        const gb = isDark ? 114 : 198;

        const r = gr + (ar - gr) * p.life;
        const g = gg + (ag - gg) * p.life;
        const b = gb + (ab - gb) * p.life;

        const disp = Math.hypot(p.x - p.hx, p.y - p.hy);
        const dispBoost = Math.min(1, disp / 14);
        const grainVar = 0.78 + p.seed * 0.3;
        const alpha =
          ((isDark ? 0.14 : 0.18) +
            p.life * (0.36 + p.yNorm * 0.48) +
            dispBoost * 0.22) *
          grainVar *
          (isHov ? 1.15 : 1);

        const radius = (p.life > 0.15 ? 0.82 : 0.65) + dispBoost * 0.2;
        ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${Math.min(1, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Decay stored cursor velocity smoothly between frames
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
    ro.observe(wrap);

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
  }, [buildParticles, min, reducedMotion, span]);

  useEffect(() => {
    wakeRef.current();
  }, [range, hoveredBucket]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prev = pointerRef.current;
    if (prev.active) {
      prev.vx = Math.max(-240, Math.min(240, (x - prev.x) * 18));
      prev.vy = Math.max(-240, Math.min(240, (y - prev.y) * 18));
    } else {
      prev.vx = 0;
      prev.vy = 0;
    }
    prev.active = true;
    prev.x = x;
    prev.y = y;
    wakeRef.current();

    const ratio = x / rect.width;
    const idx = Math.max(
      0,
      Math.min(HISTOGRAM_BUCKETS.length - 1, Math.floor(ratio * HISTOGRAM_BUCKETS.length))
    );
    onHoverBucket(idx);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
    wakeRef.current();
    onHoverBucket(null);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-[92px] w-full"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

export function RangeFilterSlider({
  min = 0,
  max = 500,
  step = 10,
  defaultValue = [90, 380],
  prefix = "$",
  onValueChange,
  soundEnabled = true,
  compact = false,
  className,
}: RangeFilterSliderProps) {
  const prefersReduced = useReducedMotion();
  const [range, setRange] = useState<[number, number]>(defaultValue);
  const [dragging, setDragging] = useState<"low" | "high" | null>(null);
  const [hoveredBucket, setHoveredBucket] = useState<number | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const lastStepTickRef = useRef<string>(`${defaultValue[0]}-${defaultValue[1]}`);

  const minGap = step * 2;
  const span = max - min;
  const lowPct = ((range[0] - min) / span) * 100;
  const highPct = ((range[1] - min) / span) * 100;

  const matchingCount = useMemo(() => {
    const bucketWidth = span / HISTOGRAM_BUCKETS.length;
    let total = 0;
    HISTOGRAM_BUCKETS.forEach((count, i) => {
      const center = min + (i + 0.5) * bucketWidth;
      if (center >= range[0] && center <= range[1]) {
        total += count;
      }
    });
    return total;
  }, [min, span, range]);

  const activePresetId = useMemo(() => {
    return (
      PRESETS.find((p) => p.range[0] === range[0] && p.range[1] === range[1])
        ?.id ?? null
    );
  }, [range]);

  const valueFromClientX = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return min;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const raw = min + ratio * span;
      return Math.round(raw / step) * step;
    },
    [min, span, step]
  );

  const updateThumb = useCallback(
    (thumb: "low" | "high", nextVal: number) => {
      setRange((prev) => {
        const clamped: [number, number] =
          thumb === "low"
            ? [Math.max(min, Math.min(nextVal, prev[1] - minGap)), prev[1]]
            : [prev[0], Math.min(max, Math.max(nextVal, prev[0] + minGap))];

        const key = `${clamped[0]}-${clamped[1]}`;
        if (key !== lastStepTickRef.current) {
          lastStepTickRef.current = key;
          if (soundEnabled) playSound("tick");
          onValueChange?.(clamped);
        }
        return clamped;
      });
    },
    [max, min, minGap, onValueChange, soundEnabled]
  );

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    const val = valueFromClientX(e.clientX);
    const distLow = Math.abs(val - range[0]);
    const distHigh = Math.abs(val - range[1]);
    const target: "low" | "high" = distLow <= distHigh ? "low" : "high";
    setDragging(target);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateThumb(target, val);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || compact) return;
    const val = valueFromClientX(e.clientX);
    updateThumb(dragging, val);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const applyPreset = (presetRange: [number, number]) => {
    if (compact) return;
    setRange(presetRange);
    lastStepTickRef.current = `${presetRange[0]}-${presetRange[1]}`;
    if (soundEnabled) playSound("tick");
    onValueChange?.(presetRange);
  };

  const isModified =
    range[0] !== defaultValue[0] || range[1] !== defaultValue[1];

  const hoveredInfo =
    hoveredBucket !== null
      ? (() => {
          const bLo = Math.round(
            min + (hoveredBucket * span) / HISTOGRAM_BUCKETS.length
          );
          const bHi = Math.round(
            min + ((hoveredBucket + 1) * span) / HISTOGRAM_BUCKETS.length
          );
          const tier = getTierInfo((bLo + bHi) / 2, min, max);
          return { bLo, bHi, count: HISTOGRAM_BUCKETS[hoveredBucket], tier };
        })()
      : null;

  return (
    <div
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[366px]" : "max-w-[440px]",
        className
      )}
    >
      {/* Double-Boxed Architectural SaaS Frame */}
      <div className="rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0">
        <div className="overflow-hidden rounded-[13px] bg-white p-4 ring-1 ring-black/[0.045] dark:bg-[#16161d] dark:ring-0">
          {/* Header with Rolling Fade Min–Max Readout */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                Price Range
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5 text-[18px] font-semibold tracking-[-0.024em] text-zinc-900 dark:text-zinc-100">
                <RollingNumber value={range[0]} prefix={prefix} />
                <span className="text-[13px] font-normal text-zinc-400">–</span>
                <RollingNumber value={range[1]} prefix={prefix} />
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-[24px] items-center gap-1 rounded-[7px] bg-zinc-100 px-2 text-[11px] font-medium tabular-nums text-zinc-600 dark:bg-[#22222c] dark:text-zinc-300">
                <RollingNumber value={matchingCount} />
                <span className="font-normal text-zinc-400 dark:text-zinc-500">
                  items
                </span>
              </span>
              {!compact && isModified && (
                <button
                  type="button"
                  aria-label="Reset range"
                  onClick={() => applyPreset(defaultValue)}
                  className="grid size-[24px] cursor-pointer place-items-center rounded-[7px] bg-zinc-100 text-zinc-500 transition-colors hover:bg-zinc-200/80 hover:text-zinc-900 dark:bg-[#22222c] dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  <RotateCcw className="size-3" />
                </button>
              )}
            </div>
          </div>

          {/* High-Density Multi-Tier Micro-Particle Histogram */}
          <div className="relative mt-4 px-0.5">
            <div className="mb-1.5 flex h-4 items-center justify-between text-[10.5px] text-zinc-400 dark:text-zinc-500">
              <AnimatePresence mode="wait" initial={false}>
                {hoveredInfo ? (
                  <motion.span
                    key={hoveredBucket}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.12 }}
                    className="inline-flex items-center gap-1.5 tabular-nums text-zinc-600 dark:text-zinc-300"
                  >
                    <span className={cn("size-1.5 rounded-full", hoveredInfo.tier.dot)} />
                    <span>{hoveredInfo.tier.label}</span>
                    <span className="opacity-40">·</span>
                    <span>
                      {prefix}
                      {hoveredInfo.bLo}–{prefix}
                      {hoveredInfo.bHi} ({hoveredInfo.count})
                    </span>
                  </motion.span>
                ) : (
                  <motion.div
                    key="legend"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3 text-[10px]"
                  >
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                      Value
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-sky-400" />
                      Core
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-amber-400" />
                      Studio
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="tabular-nums">
                {prefix}
                {min} – {prefix}
                {max}
              </span>
            </div>

            <ParticleHistogram
              min={min}
              max={max}
              range={range}
              hoveredBucket={hoveredBucket}
              onHoverBucket={setHoveredBucket}
              reducedMotion={Boolean(prefersReduced)}
              compact={compact}
            />

            {/* Precision Dual-Thumb Slider Track */}
            <div
              ref={trackRef}
              onPointerDown={handleTrackPointerDown}
              onPointerMove={handleTrackPointerMove}
              onPointerUp={handleTrackPointerUp}
              onPointerCancel={handleTrackPointerUp}
              className={cn(
                "relative mt-1 flex h-7 touch-none items-center",
                !compact && "cursor-pointer"
              )}
            >
              {/* Base Hairline Rail */}
              <div className="h-[3px] w-full rounded-full bg-zinc-200/80 dark:bg-[#252532]" />

              {/* Active Multi-Tier Gradient Span */}
              <div
                style={{
                  left: `${lowPct}%`,
                  width: `${Math.max(0, highPct - lowPct)}%`,
                  background:
                    "linear-gradient(90deg, #34d399 0%, #38bdf8 50%, #fbbf24 100%)",
                }}
                className="pointer-events-none absolute h-[3px] rounded-full opacity-85"
              />

              {/* Low Machined Thumb */}
              <motion.div
                role="slider"
                tabIndex={compact ? -1 : 0}
                aria-label="Minimum price"
                aria-valuemin={min}
                aria-valuemax={range[1] - minGap}
                aria-valuenow={range[0]}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    updateThumb("low", range[0] - step);
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    updateThumb("low", range[0] + step);
                  }
                }}
                animate={{ scale: dragging === "low" ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 460, damping: 30 }}
                style={{ left: `${lowPct}%` }}
                className={cn(
                  "absolute -ml-[9px] grid size-[18px] place-items-center rounded-[6px] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.12] outline-none dark:bg-[#e8e8ee] dark:ring-0",
                  dragging === "low" && "z-20"
                )}
              >
                <span className="h-2 w-[2px] rounded-full bg-emerald-400 dark:bg-zinc-600" />
              </motion.div>

              {/* High Machined Thumb */}
              <motion.div
                role="slider"
                tabIndex={compact ? -1 : 0}
                aria-label="Maximum price"
                aria-valuemin={range[0] + minGap}
                aria-valuemax={max}
                aria-valuenow={range[1]}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    updateThumb("high", range[1] - step);
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    updateThumb("high", range[1] + step);
                  }
                }}
                animate={{ scale: dragging === "high" ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 460, damping: 30 }}
                style={{ left: `${highPct}%` }}
                className={cn(
                  "absolute -ml-[9px] grid size-[18px] place-items-center rounded-[6px] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.12] outline-none dark:bg-[#e8e8ee] dark:ring-0",
                  dragging === "high" && "z-20"
                )}
              >
                <span className="h-2 w-[2px] rounded-full bg-amber-400 dark:bg-zinc-600" />
              </motion.div>
            </div>
          </div>

          {/* Recessed Preset Bar */}
          {!compact && (
            <div className="mt-3 grid grid-cols-4 gap-1 rounded-[10px] bg-[#f4f4f6] p-[3px] dark:bg-[#111117]">
              {PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.range)}
                    className={cn(
                      "relative h-7 cursor-pointer rounded-[7px] text-[10.5px] font-medium tabular-nums transition-colors",
                      isActive
                        ? "text-zinc-900 dark:text-white"
                        : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="range-preset-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[7px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#23232f]"
                      />
                    )}
                    <span className="relative z-10">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RangeFilterSlider;
