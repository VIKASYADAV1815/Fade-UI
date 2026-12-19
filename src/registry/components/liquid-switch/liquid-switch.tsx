"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LiquidSwitchRenderer } from "./liquid-switch-shader";
import { playGlassPress, playLiquidToggle } from "./audio";

export interface LiquidSwitchProps {
  /** Controlled checked state */
  checked?: boolean;
  /** Initial checked state when uncontrolled */
  defaultChecked?: boolean;
  /** Fires whenever toggle state changes via click, drag, or keyboard */
  onChange?: (checked: boolean) => void;
  /** Active track accent hex color (defaults to Apple emerald #22c55e) */
  accent?: string;
  /** Optional accessible label */
  ariaLabel?: string;
  /** Size preset */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  soundEnabled?: boolean;
  className?: string;
}

// Balanced inner gap around the true circular crystal glass knob
const DIMS = {
  sm: { width: 60, height: 32, pad: 4 },
  md: { width: 78, height: 40, pad: 4.5 },
  lg: { width: 92, height: 46, pad: 5 },
};

function useIsDarkMode(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () =>
      setDark(document.documentElement.classList.contains("dark"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  return dark;
}

export function LiquidSwitch({
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  accent = "#22c55e",
  ariaLabel = "Crystal Glass Switch",
  size = "md",
  disabled = false,
  soundEnabled = true,
  className,
}: LiquidSwitchProps) {
  const prefersReduced = useReducedMotion();
  const isDark = useIsDarkMode();

  const isControlled = controlledChecked !== undefined;
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isChecked = isControlled ? controlledChecked : internalChecked;
  const [isDragging, setIsDragging] = useState(false);

  const { width, height, pad } = DIMS[size];
  const knobR = height * 0.5 - pad;
  const leftX = pad + knobR;
  const rightX = width - pad - knobR;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<LiquidSwitchRenderer | null>(null);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;
  const accentRef = useRef(accent);
  accentRef.current = accent;

  const physRef = useRef({
    knobX: isChecked ? rightX : leftX,
    knobVel: 0,
    targetX: isChecked ? rightX : leftX,
    glassness: 0,
    targetGlassness: 0,
    progress: isChecked ? 1 : 0,
    targetProgress: isChecked ? 1 : 0,
    dragging: false,
    dragX: isChecked ? rightX : leftX,
  });

  const dragMetaRef = useRef({
    down: false,
    dragging: false,
    startX: 0,
  });

  const renderFrame = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const st = physRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Motion automatically makes the circular knob turn crystal-clear mid-glide!
    const motionGlass = Math.min(1, Math.abs(st.knobVel) / 140);
    const liveGlass = Math.max(st.glassness, motionGlass * 0.92);

    renderer.render({
      width,
      height,
      dpr,
      knobX: st.knobX,
      knobR,
      glassness: liveGlass,
      progress: st.progress,
      velX: st.knobVel,
      isDark: isDarkRef.current,
      accent: accentRef.current,
    });
  }, [width, height, knobR]);

  const wakeLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.02, Math.max(0.004, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;
      const st = physRef.current;

      if (prefersReduced) {
        st.knobX = st.targetX;
        st.knobVel = 0;
        st.glassness = st.targetGlassness;
        st.progress = st.targetProgress;
        renderFrame();
        rafRef.current = 0;
        return;
      }

      const span = Math.max(1, rightX - leftX);
      const goalX = st.dragging ? st.dragX : st.targetX;
      const k = st.dragging ? 640 : 460;
      const c = st.dragging ? 38 : 31;

      st.knobVel += ((goalX - st.knobX) * k - st.knobVel * c) * dt;
      st.knobX = Math.max(leftX - 1.5, Math.min(rightX + 1.5, st.knobX + st.knobVel * dt));

      const glassLerp = 1 - Math.exp(-dt * 15);
      st.glassness += (st.targetGlassness - st.glassness) * glassLerp;

      const progGoal = st.dragging
        ? Math.max(0, Math.min(1, (st.knobX - leftX) / span))
        : st.targetProgress;
      st.progress += (progGoal - st.progress) * (1 - Math.exp(-dt * 14));

      renderFrame();

      const err =
        Math.abs(st.knobX - goalX) +
        Math.abs(st.glassness - st.targetGlassness) * 10 +
        Math.abs(st.progress - progGoal) * 10;

      if (!st.dragging && err < 0.06 && Math.abs(st.knobVel) < 0.35) {
        st.knobX = st.targetX;
        st.knobVel = 0;
        st.glassness = st.targetGlassness;
        st.progress = st.targetProgress;
        renderFrame();
        rafRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [leftX, rightX, prefersReduced, renderFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = LiquidSwitchRenderer.create(canvas);
    rendererRef.current = renderer;

    const st = physRef.current;
    const restX = isChecked ? rightX : leftX;
    st.knobX = restX;
    st.targetX = restX;
    st.progress = isChecked ? 1 : 0;
    st.targetProgress = isChecked ? 1 : 0;
    renderFrame();

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      renderer?.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  useEffect(() => {
    renderFrame();
  }, [isDark, accent, renderFrame]);

  useEffect(() => {
    const st = physRef.current;
    st.targetX = isChecked ? rightX : leftX;
    st.targetProgress = isChecked ? 1 : 0;
    wakeLoop();
  }, [isChecked, leftX, rightX, wakeLoop]);

  const setNext = useCallback(
    (next: boolean) => {
      if (disabled) return;
      if (next !== isChecked) {
        if (!isControlled) setInternalChecked(next);
        onChange?.(next);
        if (soundEnabled) playLiquidToggle(next);
      } else {
        physRef.current.targetX = next ? rightX : leftX;
        physRef.current.targetProgress = next ? 1 : 0;
        wakeLoop();
      }
    },
    [disabled, isChecked, isControlled, onChange, soundEnabled, leftX, rightX, wakeLoop]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragMetaRef.current = {
      down: true,
      dragging: false,
      startX: e.clientX,
    };
    // Pressing immediately turns the circular knob into clear refractive crystal glass!
    physRef.current.targetGlassness = 1;
    if (soundEnabled) playGlassPress();
    wakeLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const dm = dragMetaRef.current;
    if (!dm.down || disabled) return;
    if (!dm.dragging && Math.abs(e.clientX - dm.startX) > 4) {
      dm.dragging = true;
      setIsDragging(true);
      physRef.current.dragging = true;
    }
    if (!dm.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    physRef.current.dragX = Math.max(leftX, Math.min(rightX, e.clientX - rect.left));
    wakeLoop();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const dm = dragMetaRef.current;
    if (!dm.down) return;
    const wasDragging = dm.dragging;
    dm.down = false;
    dm.dragging = false;
    setIsDragging(false);
    physRef.current.dragging = false;
    physRef.current.targetGlassness = 0;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasDragging) {
      const rect = e.currentTarget.getBoundingClientRect();
      const next = e.clientX - rect.left >= width * 0.5;
      setNext(next);
    } else {
      setNext(!isChecked);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          setNext(!isChecked);
        }
      }}
      style={{ width, height }}
      className={cn(
        "relative inline-flex shrink-0 touch-none select-none items-center justify-center rounded-full outline-none transition-opacity",
        "focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-zinc-100/25",
        disabled
          ? "cursor-not-allowed opacity-45"
          : isDragging
            ? "cursor-grabbing"
            : "cursor-pointer",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        className="block rounded-full"
      />
    </button>
  );
}

export default LiquidSwitch;
