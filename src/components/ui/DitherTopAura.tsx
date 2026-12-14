"use client";

import React, { useEffect, useRef } from "react";

interface DitherTopAuraProps {
  /** Monotonic trigger counter incremented on toggle (0 = calm initial state with zero beam!) */
  stamp: number;
  accentColor: string;
  /** Optional rounded class matching host card */
  roundedClassName?: string;
}

// Authentic 4x4 Bayer ordered dither threshold matrix (0..15 normalized to 0..1)
const BAYER_4X4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 37,
      parseInt(clean[1] + clean[1], 16) || 99,
      parseInt(clean[2] + clean[2], 16) || 235,
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 37,
      parseInt(clean.slice(2, 4), 16) || 99,
      parseInt(clean.slice(4, 6), 16) || 235,
    ];
  }
  return [37, 99, 235];
}

/**
 * Fade UI — Refined 1.1px HiDPI Canvas Bayer Dithered Silky Wave Aura:
 * - Always keeps its lightweight canvas ref mounted so EVERY toggle fires reliably with zero race!
 * - Initial state (`stamp === 0`): completely transparent, zero beam, zero CPU loop.
 * - On toggle (`stamp > 0`): delicate, ultra-fine 1.1px Bayer 4x4 micro-pixels ripple smoothly
 *   in a silky damped elastic wave from the top edge, concentrated along the rim and feathering
 *   gracefully into lighter mist before dissolving back to rest.
 */
export function DitherTopAura({
  stamp,
  accentColor,
  roundedClassName = "rounded-[10px]",
}: DitherTopAuraProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (stamp <= 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const isDark =
      Boolean(canvas.closest(".dark")) ||
      document.documentElement.classList.contains("dark");

    const [ar, ag, ab] = parseHexRgb(accentColor);
    const rimR = isDark ? Math.min(255, Math.round(ar * 1.12 + 24)) : Math.round(ar * 0.76);
    const rimG = isDark ? Math.min(255, Math.round(ag * 1.12 + 24)) : Math.round(ag * 0.76);
    const rimB = isDark ? Math.min(255, Math.round(ab * 1.1 + 18)) : Math.round(ab * 0.88);

    const lightR = Math.min(255, Math.round(ar + (isDark ? 68 : 48)));
    const lightG = Math.min(255, Math.round(ag + (isDark ? 68 : 48)));
    const lightB = Math.min(255, Math.round(ab + (isDark ? 52 : 34)));

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(140, Math.round(canvas.clientWidth || rect.width || 320));
    const h = Math.max(66, Math.round(canvas.clientHeight || rect.height || 72));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Ultra-fine dense micro-pitch grid (1.1px crisp grain every 2.05px!)
    const pitch = 2.05;
    const pixelSize = 1.1;
    const cols = Math.ceil(w / pitch);
    const maxRows = Math.ceil(h / pitch);

    const startTs = performance.now();
    const totalDurationMs = 2100;
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTs;
      if (elapsed >= totalDurationMs) {
        ctx.clearRect(0, 0, w, h);
        return;
      }

      const globalT = elapsed / totalDurationMs;
      ctx.clearRect(0, 0, w, h);

      // Silky velvet entrance -> gentle buoyant sustain -> smooth exponential dissolve
      const masterFade =
        globalT < 0.14
          ? Math.sin((globalT / 0.14) * Math.PI * 0.5)
          : Math.pow(Math.max(0, 1 - (globalT - 0.14) / 0.86), 1.75);

      // 1. Subtle blended lighter mist wash (zero hard edge!)
      const mistHeight = h * (0.64 + 0.28 * Math.sin(Math.min(1, globalT * 2.1) * Math.PI * 0.5));
      const grad = ctx.createLinearGradient(0, 0, 0, mistHeight);
      const mistAlpha = (isDark ? 0.2 : 0.15) * masterFade;
      grad.addColorStop(0, `rgba(${rimR},${rimG},${rimB},${(mistAlpha * 1.15).toFixed(3)})`);
      grad.addColorStop(0.36, `rgba(${lightR},${lightG},${lightB},${(mistAlpha * 0.48).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${lightR},${lightG},${lightB},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, mistHeight);

      // 2. Silky Traveling Bayer 4x4 Micro-Pixel Elastic Wave
      const sec = elapsed / 1000;

      for (let c = 0; c < cols; c++) {
        const u = c / Math.max(1, cols - 1);
        const radialDist = Math.abs(u - 0.5) * 2;
        const colDelay = radialDist * 0.14;
        const localSec = Math.max(0, sec - colDelay);
        if (localSec <= 0) continue;

        // Smooth refined damped spring + graceful horizontal silk ripple
        const springEnv = Math.exp(-3.2 * localSec);
        const bounceOsc = 1 - springEnv * Math.cos(11.8 * localSec);
        const silkRipple =
          Math.sin(u * Math.PI * 3.4 - sec * 6.8) * 4.4 * Math.exp(-1.85 * localSec);

        const arch = 0.78 + 0.22 * Math.sin(u * Math.PI);
        const reachPx = Math.max(6, (30 * bounceOsc + silkRipple) * arch);

        const x = c * pitch;
        const rowLimit = Math.min(maxRows, Math.ceil((reachPx + 10) / pitch));

        for (let r = 0; r < rowLimit; r++) {
          const baseY = r * pitch;
          const v = baseY / Math.max(1, reachPx);
          if (v > 1.04) continue;

          const density = Math.pow(Math.max(0, 1 - v), 1.48) * 0.96 * masterFade;
          const threshold = BAYER_4X4[r & 3][c & 3];
          if (density <= threshold) continue;

          // Gentle elastic vertical wave bob per pixel (subtly smoother than before)
          const pixelBob =
            Math.sin(10.8 * localSec - r * 0.34) *
            springEnv *
            (1.1 + v * 2.6);
          const py = baseY + pixelBob;
          if (py < 0 || py > h) continue;

          const colorBlend = Math.min(1, Math.pow(v, 0.75));
          const pr = Math.round(rimR + (lightR - rimR) * colorBlend);
          const pg = Math.round(rimG + (lightG - rimG) * colorBlend);
          const pb = Math.round(rimB + (lightB - rimB) * colorBlend);

          const alpha = Math.min(
            0.78,
            (0.72 - v * 0.44) * masterFade * (isDark ? 1.12 : 0.92)
          );
          if (alpha < 0.018) continue;

          ctx.fillStyle = `rgba(${pr},${pg},${pb},${alpha.toFixed(2)})`;
          ctx.fillRect(x, py, pixelSize, pixelSize);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, w, h);
    };
  }, [stamp, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[2] h-[72px] w-full ${roundedClassName}`}
    />
  );
}
