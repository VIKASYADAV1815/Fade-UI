"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LiquidSwitchRenderer } from "./liquid-switch-shader";
import { playLiquidToggle } from "./audio";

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

const DIMS = {
  sm: { width: 58, height: 30, pad: 3.5 },
  md: { width: 76, height: 38, pad: 4 },
  lg: { width: 92, height: 46, pad: 4.5 },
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
  ariaLabel = "Toggle switch",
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
  const baseR = height * 0.5 - pad;
  const leftX = pad + baseR;
  const rightX = width - pad - baseR;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<LiquidSwitchRenderer | null>(null);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;
  const accentRef = useRef(accent);
  accentRef.current = accent;

  const physRef = useRef({
    mainX: isChecked ? rightX : leftX,
    mainVel: 0,
    trailX: isChecked ? rightX : leftX,
    trailVel: 0,
    targetX: isChecked ? rightX : leftX,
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

  // Render one frame of the GLSL smooth-minimum liquid droplet metaball
  const renderFrame = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const st = physRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const span = Math.max(1, rightX - leftX);
    const sep = Math.abs(st.mainX - st.trailX);
    const stretchNorm = Math.min(1, sep / (span * 0.72));

    // Volume-conserving radius coupling: as the liquid separates into main + trailing drop,
    // both slightly slim so total liquid volume stays physically balanced!
    const mainR = baseR * (1.0 - 0.11 * stretchNorm);
    const trailR = baseR * (0.86 - 0.24 * stretchNorm);
    // Smooth-minimum surface tension neck radius (creates authentic viscous liquid bridge!)
    const mergeK = baseR * (0.95 + 0.35 * (1.0 - stretchNorm));

    renderer.render({
      width,
      height,
      dpr,
      mainX: st.mainX,
      trailX: st.trailX,
      mainR,
      trailR,
      mergeK,
      progress: st.progress,
      isDark: isDarkRef.current,
      accent: accentRef.current,
    });
  }, [width, height, baseR, leftX, rightX]);

  const wakeLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.022, Math.max(0.004, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;
      const st = physRef.current;

      if (prefersReduced) {
        st.mainX = st.targetX;
        st.trailX = st.targetX;
        st.progress = st.targetProgress;
        st.mainVel = 0;
        st.trailVel = 0;
        renderFrame();
        rafRef.current = 0;
        return;
      }

      if (st.dragging) {
        // Main droplet tracks finger closely; trailing droplet clings via surface tension until threshold!
        const kMain = 620;
        const cMain = 36;
        st.mainVel += ((st.dragX - st.mainX) * kMain - st.mainVel * cMain) * dt;
        st.mainX += st.mainVel * dt;

        // Trailing drop clings near origin until main drop stretches past ~55%, then chases smoothly!
        const midX = (leftX + rightX) * 0.5;
        const trailAnchor =
          Math.abs(st.mainX - st.trailX) > (rightX - leftX) * 0.56
            ? st.mainX
            : st.dragX >= midX
              ? leftX + (st.dragX - leftX) * 0.36
              : rightX - (rightX - st.dragX) * 0.36;

        const kTrail = 165;
        const cTrail = 20;
        st.trailVel += ((trailAnchor - st.trailX) * kTrail - st.trailVel * cTrail) * dt;
        st.trailX += st.trailVel * dt;

        const liveProg = Math.max(0, Math.min(1, (st.mainX - leftX) / Math.max(1, rightX - leftX)));
        st.progress += (liveProg - st.progress) * (1 - Math.exp(-dt * 14));
        renderFrame();
        rafRef.current = window.requestAnimationFrame(step);
        return;
      }

      // Asymmetric dual-droplet spring: main droplet darts swiftly, trailing droplet forms a
      // silky liquid bridge and snaps home to coalesce!
      const kMain = 520;
      const cMain = 31;
      const kTrail = 190;
      const cTrail = 21;

      st.mainVel += ((st.targetX - st.mainX) * kMain - st.mainVel * cMain) * dt;
      st.mainX += st.mainVel * dt;

      st.trailVel += ((st.targetX - st.trailX) * kTrail - st.trailVel * cTrail) * dt;
      st.trailX += st.trailVel * dt;

      st.progress += (st.targetProgress - st.progress) * (1 - Math.exp(-dt * 12));

      renderFrame();

      const err =
        Math.abs(st.mainX - st.targetX) +
        Math.abs(st.trailX - st.targetX) +
        Math.abs(st.progress - st.targetProgress) * 10;
      const vel = Math.abs(st.mainVel) + Math.abs(st.trailVel);

      if (err < 0.06 && vel < 0.35) {
        st.mainX = st.targetX;
        st.trailX = st.targetX;
        st.progress = st.targetProgress;
        st.mainVel = 0;
        st.trailVel = 0;
        renderFrame();
        rafRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [leftX, rightX, prefersReduced, renderFrame]);

  // Mount WebGL renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = LiquidSwitchRenderer.create(canvas);
    rendererRef.current = renderer;

    const st = physRef.current;
    const restX = isChecked ? rightX : leftX;
    st.mainX = restX;
    st.trailX = restX;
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

  // Repaint on theme or accent change
  useEffect(() => {
    renderFrame();
  }, [isDark, accent, renderFrame]);

  // Sync physics target whenever checked changes
  useEffect(() => {
    const st = physRef.current;
    st.targetX = isChecked ? rightX : leftX;
    st.targetProgress = isChecked ? 1 : 0;
    // Slight initial forward impulse on main drop to accentuate the liquid meniscus bridge
    if (!st.dragging && !prefersReduced) {
      const dir = isChecked ? 1 : -1;
      st.mainVel += dir * 95;
    }
    wakeLoop();
  }, [isChecked, leftX, rightX, prefersReduced, wakeLoop]);

  const setNext = useCallback(
    (next: boolean) => {
      if (disabled) return;
      if (next !== isChecked) {
        if (!isControlled) setInternalChecked(next);
        onChange?.(next);
        if (soundEnabled) playLiquidToggle(next);
      } else {
        // Snap back cleanly if released on same side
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
    const localX = Math.max(leftX, Math.min(rightX, e.clientX - rect.left));
    physRef.current.dragX = localX;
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

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasDragging) {
      const rect = e.currentTarget.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const next = localX >= width * 0.5;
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
