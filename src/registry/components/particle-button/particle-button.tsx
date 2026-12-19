"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Download, Link2, Save } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type ParticleButtonFinish = "graphite" | "titanium" | "anodized";

export interface ParticleButtonProps {
  defaultFinish?: ParticleButtonFinish;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

type ButtonPhase = "idle" | "pulse" | "done";

interface DotCell {
  x: number;
  y: number;
  r: number;
  phase: number;
  /** Elliptical center-bright -> side/corner-fade weight */
  centerWeight: number;
  /** Horizontal normalized distance from center (0 at center, 1 at left/right edge) */
  normX: number;
}

interface FinishSpec {
  name: string;
  label: string;
  pulseLabel: string;
  doneLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  shellStyle: React.CSSProperties;
  shellClass: string;
  textClass: string;
  dotRgb: [number, number, number];
  pulseRgb: [number, number, number];
  doneRgb: [number, number, number];
  glowRgb: [number, number, number];
  isLightSurface: boolean;
}

const FINISHES: Record<ParticleButtonFinish, FinishSpec> = {
  graphite: {
    name: "Graphite",
    label: "Get started",
    pulseLabel: "Confirming",
    doneLabel: "Confirmed",
    icon: ArrowRight,
    shellStyle: {
      background:
        "linear-gradient(180deg, #272933 0%, #16171e 50%, #0f1015 100%)",
      boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.65), 0 12px 26px -12px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.25)",
    },
    shellClass: "ring-1 ring-black/35 dark:ring-0",
    textClass: "text-white",
    dotRgb: [255, 255, 255],
    pulseRgb: [255, 255, 255],
    doneRgb: [110, 231, 183],
    glowRgb: [255, 255, 255],
    isLightSurface: false,
  },
  titanium: {
    name: "Titanium",
    label: "Download app",
    pulseLabel: "Preparing",
    doneLabel: "Ready",
    icon: Download,
    shellStyle: {
      background:
        "linear-gradient(180deg, #f4f5f9 0%, #e1e4ec 52%, #cfd4df 100%)",
      boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(15,23,42,0.14), 0 10px 22px -12px rgba(15,23,42,0.26), 0 1px 2px rgba(15,23,42,0.1)",
    },
    shellClass: "ring-1 ring-black/[0.09] dark:ring-0",
    textClass: "text-zinc-900",
    dotRgb: [255, 255, 255],
    pulseRgb: [255, 255, 255],
    doneRgb: [16, 185, 129],
    glowRgb: [255, 255, 255],
    isLightSurface: true,
  },
  anodized: {
    name: "Anodized",
    label: "Continue",
    pulseLabel: "Continuing",
    doneLabel: "Done",
    icon: ArrowRight,
    shellStyle: {
      background:
        "linear-gradient(180deg, #2e2b28 0%, #1d1b19 50%, #131211 100%)",
      boxShadow:
        "inset 0 1px 0 rgba(255,248,236,0.2), inset 0 -1px 0 rgba(0,0,0,0.7), 0 12px 26px -12px rgba(0,0,0,0.52), 0 1px 2px rgba(0,0,0,0.3)",
    },
    shellClass: "ring-1 ring-black/40 dark:ring-0",
    textClass: "text-[#faf8f5]",
    dotRgb: [255, 250, 242],
    pulseRgb: [255, 252, 246],
    doneRgb: [110, 231, 183],
    glowRgb: [255, 248, 235],
    isLightSurface: false,
  },
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

interface MetallicDotButtonProps {
  label: string;
  pulseLabel: string;
  doneLabel: string;
  finish: ParticleButtonFinish;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  size?: "hero" | "sm";
  soundEnabled?: boolean;
  compact?: boolean;
}

function MetallicDotButton({
  label,
  pulseLabel,
  doneLabel,
  finish,
  icon: Icon,
  size = "hero",
  soundEnabled = true,
  compact = false,
}: MetallicDotButtonProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<ButtonPhase>("idle");

  const btnRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<ButtonPhase>("idle");
  const pulseStartRef = useRef<number>(-9999);
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0, inside: false, energy: 0 });
  const timersRef = useRef<number[]>([]);

  phaseRef.current = phase;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (!canvas || !btn) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 200;
    let height = 48;
    let dots: DotCell[] = [];

    const buildGrid = () => {
      const rect = btn.getBoundingClientRect();
      width = Math.max(1, Math.ceil(rect.width));
      height = Math.max(1, Math.ceil(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      pointerRef.current.sx = width * 0.5;
      pointerRef.current.sy = height * 0.5;

      const step = size === "hero" ? 4.2 : 4.5;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = Math.max(1, width * 0.48);
      const ry = Math.max(1, height * 0.56);

      // Center-aligned grid so left & right margins are 100% symmetrical (zero edge line!)
      const cols = Math.floor((width - 10) / step);
      const rows = Math.floor((height - 8) / step);
      const startX = cx - (cols * step) / 2;
      const startY = cy - (rows * step) / 2;

      const next: DotCell[] = [];
      let seed = 4201;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const x = startX + c * step;
          const y = startY + r * step;
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const distSq = nx * nx + ny * ny;
          // Bright luminous center smoothly fading toward edges & corners
          const centerWeight = Math.exp(-distSq * 1.45);
          const normX = Math.min(1.2, Math.abs(x - cx) / Math.max(1, width * 0.5));

          next.push({
            x,
            y,
            r:
              size === "hero"
                ? 0.72 + centerWeight * 0.34
                : 0.66 + centerWeight * 0.28,
            phase: rand() * Math.PI * 2,
            centerWeight,
            normX,
          });
        }
      }
      dots = next;
    };

    buildGrid();
    const ro = new ResizeObserver(buildGrid);
    ro.observe(btn);

    let raf = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const spec = FINISHES[finish];
      const curPhase = phaseRef.current;
      const ptr = pointerRef.current;

      ptr.energy += ((ptr.inside ? 1 : 0) - ptr.energy) * 0.1;
      ptr.sx += ((ptr.inside ? ptr.x : width * 0.5) - ptr.sx) * 0.14;
      ptr.sy += ((ptr.inside ? ptr.y : height * 0.5) - ptr.sy) * 0.14;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // Elapsed time since click light pulse started (0 -> 1.15s)
      const pulseElapsed = (now - pulseStartRef.current) * 0.001;
      const isPulseActive = pulseElapsed >= 0 && pulseElapsed < 1.3;
      // Front travels smoothly from center (0.0) outward to left & right edges (1.35)
      const waveProgress = isPulseActive
        ? Math.pow(Math.min(1, pulseElapsed / 0.72), 0.78) * 1.38
        : -1;
      const waveFade = isPulseActive
        ? Math.max(0, 1 - Math.max(0, pulseElapsed - 0.55) / 0.75)
        : 0;

      // 1. Soft center-feathered white optical glow + hover spotlight
      const [gr, gg, gb] = spec.glowRgb;
      const baseGlowAlpha = spec.isLightSurface ? 0.52 : 0.13;
      const baseGrad = ctx.createRadialGradient(
        ptr.sx,
        ptr.sy,
        1,
        ptr.sx,
        ptr.sy,
        Math.max(width * 0.52, 56)
      );
      baseGrad.addColorStop(
        0,
        `rgba(${gr},${gg},${gb},${(baseGlowAlpha + ptr.energy * 0.12).toFixed(3)})`
      );
      baseGrad.addColorStop(1, `rgba(${gr},${gg},${gb},0)`);
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Center-to-Sides Luminous Light Wave Halo on Click!
      if (isPulseActive && !prefersReduced) {
        const wavePx = waveProgress * (width * 0.5);
        const haloAlpha = (spec.isLightSurface ? 0.55 : 0.34) * waveFade;

        // Left & right symmetric traveling light crests from center outward
        for (const dir of [-1, 1] as const) {
          const lx = cx + dir * wavePx;
          const lg = ctx.createRadialGradient(lx, cy, 2, lx, cy, 44);
          lg.addColorStop(0, `rgba(${gr},${gg},${gb},${haloAlpha.toFixed(3)})`);
          lg.addColorStop(1, `rgba(${gr},${gg},${gb},0)`);
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // 3. Razor-sharp stationary circular micro-dots with optical light sweep (NO distorted holes!)
      const buckets = new Map<string, { x: number; y: number; r: number }[]>();
      const hoverR = size === "hero" ? 64 : 50;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let lightBoost = 0;
        let radiusBoost = 0;

        // Soft pointer light illumination
        if (ptr.energy > 0.01 && !compact && !prefersReduced) {
          const dist = Math.hypot(d.x - ptr.sx, d.y - ptr.sy);
          if (dist < hoverR) {
            const f = 1 - dist / hoverR;
            const smooth = f * f * (3 - 2 * f);
            lightBoost += smooth * 0.48 * ptr.energy;
            radiusBoost += smooth * 0.28 * ptr.energy;
          }
        }

        // Click light wave sweeping from center (normX = 0) outward to both sides (normX = 1)
        if (isPulseActive && !prefersReduced) {
          const distToFront = Math.abs(d.normX - waveProgress);
          const band = Math.exp(-(distToFront * distToFront) / (0.18 * 0.18));
          // Trailing warm afterglow behind the passing wave
          const trail =
            d.normX < waveProgress
              ? Math.exp(-(waveProgress - d.normX) * 2.8) * 0.32
              : 0;
          const waveIntensity = (band * 0.95 + trail) * waveFade;
          lightBoost += waveIntensity;
          radiusBoost += band * 0.48 * waveFade;
        }

        const twinkle =
          0.5 + 0.5 * Math.sin(t * 1.5 + d.phase + d.normX * 2.2);

        const basePeak = spec.isLightSurface ? 0.54 : 0.42;
        const cornerFloor = spec.isLightSurface ? 0.04 : 0.025;
        // Edge-feathered alpha: bright in center, gently fading out at sides & corners,
        // while the click light wave illuminates all the way from center to both sides!
        const alpha = Math.min(
          0.98,
          cornerFloor +
            d.centerWeight * (basePeak + twinkle * 0.14) +
            lightBoost * 0.88
        );

        const rgb =
          curPhase === "done"
            ? spec.doneRgb
            : isPulseActive && lightBoost > 0.3
            ? spec.pulseRgb
            : spec.dotRgb;

        const qAlpha = Math.round(alpha * 14) / 14;
        if (qAlpha <= 0.02) continue;

        const key = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${qAlpha.toFixed(2)})`;
        let list = buckets.get(key);
        if (!list) {
          list = [];
          buckets.set(key, list);
        }
        list.push({ x: d.x, y: d.y, r: d.r + radiusBoost });
      }

      buckets.forEach((pts, style) => {
        ctx.fillStyle = style;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          ctx.moveTo(p.x + p.r, p.y);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      });

      if (!prefersReduced && !compact) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [compact, finish, prefersReduced, size]);

  const handleClick = () => {
    if (compact || phase !== "idle") return;
    if (soundEnabled) playSound("tick");
    pulseStartRef.current = performance.now();
    setPhase("pulse");

    const t1 = window.setTimeout(() => {
      setPhase("done");
      if (soundEnabled) playSound("copy");
    }, 680);

    const t2 = window.setTimeout(() => {
      setPhase("idle");
    }, 2200);

    timersRef.current.push(t1, t2);
  };

  const spec = FINISHES[finish];
  const displayLabel =
    phase === "pulse" ? pulseLabel : phase === "done" ? doneLabel : label;

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - r.left;
        pointerRef.current.y = e.clientY - r.top;
        pointerRef.current.inside = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.inside = false;
      }}
      style={spec.shellStyle}
      className={cn(
        "group relative inline-flex cursor-pointer items-center justify-center overflow-hidden font-medium transition-transform duration-150 active:scale-[0.975]",
        spec.shellClass,
        spec.textClass,
        size === "hero"
          ? "h-12 min-w-[208px] rounded-[12px] px-6 text-[13.5px] tracking-[-0.014em]"
          : "h-9 min-w-[132px] rounded-[9px] px-4 text-[12px] tracking-[-0.01em]"
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        style={{
          maskImage:
            "radial-gradient(ellipse 92% 94% at 50% 50%, black 58%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 94% at 50% 50%, black 58%, transparent 100%)",
        }}
      />

      <span className="relative z-10 inline-flex items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={phase}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 3, filter: "blur(3px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -3, filter: "blur(2px)" }
            }
            transition={{ duration: 0.16, ease: SILK_EASE }}
            className="inline-flex items-center gap-2"
          >
            <span>{displayLabel}</span>
            {phase === "done" ? (
              <Check
                className={cn(
                  "size-3.5",
                  spec.isLightSurface ? "text-emerald-600" : "text-emerald-400"
                )}
                strokeWidth={2.5}
              />
            ) : phase === "idle" ? (
              <Icon
                className={cn(
                  "transition-transform duration-200 group-hover:translate-x-0.5",
                  size === "hero" ? "size-3.5" : "size-3"
                )}
                strokeWidth={1.9}
              />
            ) : null}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export function ParticleButton({
  defaultFinish = "graphite",
  soundEnabled = true,
  compact = false,
  className,
}: ParticleButtonProps) {
  const [finish, setFinish] = useState<ParticleButtonFinish>(defaultFinish);
  const spec = FINISHES[finish];

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-5 font-sans select-none",
        compact ? "py-3" : "py-6",
        className
      )}
    >
      {/* Metallic Finish Switcher */}
      {!compact && (
        <div className="inline-flex items-center rounded-[9px] bg-black/[0.05] p-[3px] dark:bg-[#191922]">
          {(["graphite", "titanium", "anodized"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFinish(f);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "relative cursor-pointer rounded-[6px] px-3 py-1 text-[11.5px] font-medium transition-colors",
                finish === f
                  ? "text-zinc-950 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              {finish === f && (
                <motion.span
                  layoutId="particle-btn-finish"
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                />
              )}
              <span className="relative z-10">{FINISHES[f].name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Primary Hero Machined Metallic Micro-Dot Button */}
      <MetallicDotButton
        key={`hero-${finish}`}
        label={spec.label}
        pulseLabel={spec.pulseLabel}
        doneLabel={spec.doneLabel}
        finish={finish}
        icon={spec.icon}
        size="hero"
        soundEnabled={soundEnabled}
        compact={compact}
      />

      {/* Companion Utility Metallic Micro-Dot Buttons */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <MetallicDotButton
            label="Save draft"
            pulseLabel="Saving"
            doneLabel="Saved"
            finish="titanium"
            icon={Save}
            size="sm"
            soundEnabled={soundEnabled}
          />
          <MetallicDotButton
            label="Copy link"
            pulseLabel="Copying"
            doneLabel="Copied"
            finish="graphite"
            icon={Link2}
            size="sm"
            soundEnabled={soundEnabled}
          />
        </div>
      )}
    </div>
  );
}

export default ParticleButton;
