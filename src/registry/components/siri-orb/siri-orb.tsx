"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  SiriIslandEngine,
  SIRI_PARAMS,
  SIRI_WAVE_THEMES,
  SpringPhysics,
  drawSvgShadow,
  interpolateThemes,
  type SiriWaveTheme,
} from "./siriIslandShader";
import { playSiriWake } from "./audio";
import { playSound } from "@/lib/sound";

export type { SiriWaveTheme };
export type SiriOrbMode = "pill" | "listening" | "thinking" | "speaking";

export interface SiriOrbProps {
  /** Current orb mode: resting Dynamic Island pill, Listening, Thinking, or Speaking */
  mode?: SiriOrbMode;
  /** Initial mode when uncontrolled (defaults to "listening") */
  defaultMode?: SiriOrbMode;
  /** Fires whenever the orb mode changes */
  onModeChange?: (mode: SiriOrbMode) => void;
  /** Wave palette preset ("auto" smoothly cycles Intelligence Blue <-> Solar Flare like iOS Siri) */
  theme?: SiriWaveTheme | "auto";
  /** Optional wallpaper/backdrop image URL refracted through the liquid glass */
  wallpaper?: string;
  /** Rendered width of the orb canvas in px (defaults to 184) */
  size?: number;
  /** Playback speed multiplier */
  speed?: number;
  /** Click orb to cycle or toggle active state */
  interactive?: boolean;
  /** Shows minimal frosted dock-glass mode & palette controls below the orb */
  showControls?: boolean;
  /** Plays authentic subtle iOS Siri wake chime on activation */
  soundEnabled?: boolean;
  className?: string;
}

const CANONICAL_W = 275;
const CANONICAL_H = 567;
const CROP_X = 64;
const CROP_Y = 0;
const CROP_W = 147;
const CROP_H = 112;

const MODE_OPTIONS: { id: SiriOrbMode; label: string }[] = [
  { id: "pill", label: "Idle" },
  { id: "listening", label: "Listening" },
  { id: "thinking", label: "Thinking" },
  { id: "speaking", label: "Speaking" },
];

const THEME_DOTS: { id: SiriWaveTheme | "auto"; label: string; bg: string }[] = [
  {
    id: "auto",
    label: "Auto",
    bg: "linear-gradient(135deg, #00e5ff 0%, #ff1075 55%, #ff7700 100%)",
  },
  { id: "intelligence", label: "Intelligence", bg: "#2563eb" },
  { id: "aurora", label: "Aurora", bg: "#00d98b" },
  { id: "solarFlare", label: "Solar", bg: "#ff453a" },
];

function smoothInterp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * (c * c * (3 - 2 * c));
}

/**
 * Standalone iOS Siri Liquid Glass Orb — directly powered by the exact
 * Snell's Law Liquid Glass + 4-Layer Volumetric Spindle Wave WebGL engine
 * from Fade UI's iOS Siri component.
 */
export function SiriOrb({
  mode: controlledMode,
  defaultMode = "listening",
  onModeChange,
  theme: controlledTheme = "auto",
  wallpaper = "/images/siri-wallpaper.webp",
  size = 184,
  speed = 1,
  interactive = true,
  showControls = false,
  soundEnabled = true,
  className,
}: SiriOrbProps) {
  const isControlled = controlledMode !== undefined;
  const [internalMode, setInternalMode] = useState<SiriOrbMode>(defaultMode);
  const [activeTheme, setActiveTheme] = useState<SiriWaveTheme | "auto">(
    controlledTheme
  );

  useEffect(() => {
    setActiveTheme(controlledTheme);
  }, [controlledTheme]);

  const currentMode = isControlled ? controlledMode : internalMode;
  const isExpanded = currentMode !== "pill";

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const modeRef = useRef<SiriOrbMode>(currentMode);
  modeRef.current = currentMode;

  const themeRef = useRef<SiriWaveTheme | "auto">(activeTheme);
  themeRef.current = activeTheme;

  const speedRef = useRef(speed);
  speedRef.current = speed;

  const springRef = useRef<SpringPhysics | null>(null);
  const introRef = useRef(0);

  useEffect(() => {
    const expanded = currentMode !== "pill";
    if (springRef.current) {
      springRef.current.setTarget(expanded ? 1.0 : 0.0, expanded ? 1.15 : -0.85);
    }
    if (!expanded) {
      introRef.current = 0;
    }
  }, [currentMode]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const engine = new SiriIslandEngine();
    const spring = new SpringPhysics(
      SIRI_PARAMS.stiffness,
      SIRI_PARAMS.damping,
      SIRI_PARAMS.mass
    );
    const startExpanded = modeRef.current !== "pill";
    spring.value = 0.0;
    spring.setTarget(startExpanded ? 1.0 : 0.0, startExpanded ? 1.3 : 0);
    springRef.current = spring;
    introRef.current = 0;

    let bgImg: HTMLImageElement | null = null;
    if (wallpaper) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        bgImg = img;
      };
      img.src = wallpaper;
    }

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
    });
    io.observe(root);

    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;
    let curWaveSpeed = 1.0;
    let curWaveAmp = 1.0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const visualH = Math.round((size * CROP_H) / CROP_W);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(visualH * dpr);

    const scaleX = size / CROP_W;
    const scaleY = visualH / CROP_H;
    const fullTargetW = CANONICAL_W * scaleX;
    const fullTargetH = CANONICAL_H * scaleY;
    const offsetX = -CROP_X * scaleX;
    const offsetY = -CROP_Y * scaleY;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const delta = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
      lastTs = now;
      if (!visible) return;

      const m = modeRef.current;
      const expanded = m !== "pill";

      const targetSpeed =
        m === "thinking" ? 1.55 : m === "speaking" ? 1.25 : 1.0;
      const targetAmp =
        m === "speaking" ? 1.22 : m === "thinking" ? 1.08 : 1.0;

      const lerpK = 1 - Math.exp(-delta * 6.0);
      curWaveSpeed += (targetSpeed - curWaveSpeed) * lerpK;
      curWaveAmp += (targetAmp - curWaveAmp) * lerpK;

      const sp = Math.max(0.2, speedRef.current) * curWaveSpeed;
      elapsed += delta * sp;

      const prog = Math.max(0, Math.min(1.08, spring.update(delta)));
      if (expanded && prog > 0.12) {
        introRef.current = Math.min(
          1.0,
          introRef.current + delta / SIRI_PARAMS.waveIntroDuration
        );
      } else if (!expanded) {
        introRef.current = Math.max(0.0, introRef.current - delta * 3.4);
      }

      const waveTime = elapsed * (SIRI_PARAMS.speed * 1.25);

      let customColors: string[] | undefined;
      let waveTheme: SiriWaveTheme = "intelligence";
      if (themeRef.current === "auto") {
        if (m === "speaking") {
          customColors = interpolateThemes(
            SIRI_WAVE_THEMES.intelligence,
            SIRI_WAVE_THEMES.solarFlare,
            0.85 + 0.15 * Math.sin(elapsed * 1.4)
          );
        } else if (m === "thinking") {
          customColors = interpolateThemes(
            SIRI_WAVE_THEMES.intelligence,
            SIRI_WAVE_THEMES.aurora,
            0.55 + 0.45 * Math.sin(elapsed * 1.2)
          );
        } else {
          const cycle = (elapsed % 7.5) / 7.5;
          const blend =
            cycle < 0.35
              ? 0
              : cycle < 0.55
                ? smoothInterp(0, 1, (cycle - 0.35) / 0.2)
                : cycle < 0.85
                  ? 1
                  : smoothInterp(1, 0, (cycle - 0.85) / 0.15);
          customColors = interpolateThemes(
            SIRI_WAVE_THEMES.intelligence,
            SIRI_WAVE_THEMES.solarFlare,
            blend
          );
        }
      } else {
        waveTheme = themeRef.current;
      }

      // Subtle speaking voice cadence modulation on the exact ios-siri wave amplitude
      const speechPulse =
        m === "speaking"
          ? 0.92 + 0.16 * Math.sin(elapsed * 7.4) + 0.1 * Math.cos(elapsed * 11.2)
          : 1.0;

      const islandCanvas = engine.render({
        progress: Math.max(0, Math.min(1, prog)),
        waveActive: prog > 0.1 && introRef.current > 0.01,
        waveIntro: introRef.current,
        time: waveTime,
        waveAmp: curWaveAmp * speechPulse,
        waveTheme,
        customColors,
        bgImage: bgImg,
      });

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, visualH);

      if (prog > 0.02) {
        drawSvgShadow(
          ctx,
          Math.max(0, Math.min(1, prog)),
          offsetX,
          offsetY,
          fullTargetW,
          fullTargetH
        );
      }

      ctx.drawImage(
        islandCanvas,
        CROP_X * 2,
        CROP_Y * 2,
        CROP_W * 2,
        CROP_H * 2,
        0,
        0,
        size,
        visualH
      );
      ctx.restore();
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      springRef.current = null;
      engine.dispose();
    };
  }, [size, wallpaper]);

  const visualH = Math.round((size * CROP_H) / CROP_W);

  const selectMode = (next: SiriOrbMode) => {
    if (!isControlled) setInternalMode(next);
    onModeChange?.(next);
    if (soundEnabled) {
      if (currentMode === "pill" && next !== "pill") playSiriWake();
      else playSound("tick");
    }
  };

  const handleOrbTap = () => {
    if (!interactive) return;
    const next: SiriOrbMode = isExpanded ? "pill" : "listening";
    selectMode(next);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "inline-flex flex-col items-center justify-center gap-5 select-none",
        className
      )}
    >
      <button
        type="button"
        onClick={handleOrbTap}
        aria-pressed={isExpanded}
        aria-label={isExpanded ? "Collapse Siri Orb" : "Activate Siri Orb"}
        className={cn(
          "relative flex items-center justify-center outline-none transition-transform duration-150 active:scale-[0.97]",
          interactive ? "cursor-pointer" : "cursor-default"
        )}
        style={{ width: size, height: visualH }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: size, height: visualH }}
          className="block"
        />
      </button>

      {/* Quiet Borderless Dock-Glass Mode + Palette Controls — wraps cleanly on sm screens */}
      {showControls && (
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-[13px] bg-[rgba(226,228,234,0.72)] p-1 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[rgba(22,22,28,0.84)]">
          <div className="flex items-center gap-0.5">
            {MODE_OPTIONS.map((opt) => {
              const active = opt.id === currentMode;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectMode(opt.id)}
                  className={cn(
                    "h-[26px] rounded-[9px] px-2.5 text-[11.5px] font-medium tracking-[-0.01em] transition-colors",
                    active
                      ? "bg-white text-zinc-950 dark:bg-[#2a2a36] dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="h-3.5 w-px bg-black/[0.09] dark:bg-white/[0.1]"
          />

          <div className="flex items-center gap-1.5 pr-1.5">
            {THEME_DOTS.map((sw) => {
              const active = sw.id === activeTheme;
              return (
                <button
                  key={sw.id}
                  type="button"
                  title={sw.label}
                  aria-label={`${sw.label} palette`}
                  onClick={() => {
                    setActiveTheme(sw.id);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full transition-transform",
                    active ? "scale-110 ring-1.5 ring-zinc-900/35 dark:ring-zinc-100/50" : "opacity-65 hover:opacity-100"
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: sw.bg }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SiriOrb;
