"use client";

import { useEffect, useRef, type RefObject } from "react";

interface FingertipBezelParticlesProps {
  stageRef: RefObject<HTMLDivElement | null>;
  phoneRef: RefObject<HTMLDivElement | null>;
  leftHandRef: RefObject<HTMLDivElement | null>;
  rightHandRef: RefObject<HTMLDivElement | null>;
}

interface ShardParticle {
  side: "left" | "right";
  phase: "flying" | "rebound";
  /** Current position */
  x: number;
  y: number;
  /** Flying trajectory control points */
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  /** Rebound bounce-back + upward evaporation speed (px/sec) */
  vx: number;
  vy: number;
  /** Elapsed age in current phase (sec) */
  age: number;
  duration: number;
  /** Sharp shard geometry: 0 = needle splinter, 1 = sharp triangle shard, 2 = crystal diamond dust */
  kind: 0 | 1 | 2;
  /** Razor-thin size (0.9px - 1.9px) */
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  /** 0 = cobalt/silver-cobalt, 1 = bright crystal highlight */
  tone: 0 | 1;
}

interface StageGeometry {
  w: number;
  h: number;
  active: boolean;
  leftTipX: number;
  leftTipY: number;
  rightTipX: number;
  rightTipY: number;
  phoneLeftX: number;
  phoneRightX: number;
  phoneTopY: number;
  phoneBottomY: number;
  phoneMinY: number;
  phoneMaxY: number;
}

const SHARDS_PER_SIDE = 30;
const PNG_ASPECT = 2160 / 1040;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/**
 * 120fps HiDPI Canvas Sharp Shard Engine (Impact -> Bounce Back -> Evaporate):
 * - Emits razor-sharp micro-shards (needle splinters, micro-triangles, crystal diamonds — ZERO balls!)
 *   directly from both highlighted index fingertips
 * - Shards arc smoothly across the symmetrical gap, strike the iPhone bezel rim,
 *   spark a localized luminous rim glow pulse, then bounce back outward & upward while evaporating into mist
 * - Viewport-gated via IntersectionObserver (0% CPU off-screen)
 */
export function FingertipBezelParticles({
  stageRef,
  phoneRef,
  leftHandRef,
  rightHandRef,
}: FingertipBezelParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let isVisible = true;
    let isDark = document.documentElement.classList.contains("dark");
    let rafId = 0;
    let lastTs = performance.now();

    const geom: StageGeometry = {
      w: 0,
      h: 0,
      active: false,
      leftTipX: 0,
      leftTipY: 0,
      rightTipX: 0,
      rightTipY: 0,
      phoneLeftX: 0,
      phoneRightX: 0,
      phoneTopY: 0,
      phoneBottomY: 0,
      phoneMinY: 0,
      phoneMaxY: 0,
    };

    const shards: ShardParticle[] = [];

    const spawnShard = (side: "left" | "right", prewarm = false): ShardParticle => {
      const dir = side === "left" ? 1 : -1;
      const tipX = side === "left" ? geom.leftTipX : geom.rightTipX;
      const tipY = side === "left" ? geom.leftTipY : geom.rightTipY;

      // Spawn tightly from the highlighted index fingertip
      const sx = tipX + rand(-4, 2) * dir;
      const sy = tipY + rand(-4, 4);

      const spread = (rand(-1, 1) + rand(-1, 1)) * 58;
      const ty = Math.max(geom.phoneMinY, Math.min(geom.phoneMaxY, tipY + spread));
      const tx = side === "left" ? geom.phoneLeftX : geom.phoneRightX;

      const cx = (sx + tx) * 0.5 + rand(-4, 4);
      const cy = (sy + ty) * 0.5 + rand(-14, 12);

      const flyDur = rand(1.65, 2.85);
      const age = prewarm ? rand(0, flyDur) : 0;
      const t = Math.min(1, age / flyDur);
      const mt = 1 - t;

      const rKind = Math.random();
      const kind: 0 | 1 | 2 = rKind < 0.42 ? 0 : rKind < 0.78 ? 1 : 2;

      return {
        side,
        phase: "flying",
        x: mt * mt * sx + 2 * mt * t * cx + t * t * tx,
        y: mt * mt * sy + 2 * mt * t * cy + t * t * ty,
        sx,
        sy,
        cx,
        cy,
        tx,
        ty,
        vx: 0,
        vy: 0,
        age,
        duration: flyDur,
        kind,
        size: kind === 0 ? rand(1.1, 1.75) : kind === 1 ? rand(1.0, 1.65) : rand(0.85, 1.3),
        angle: Math.atan2(ty - sy, tx - sx),
        spin: rand(-5.2, 5.2),
        swayPhase: rand(0, Math.PI * 2),
        tone: Math.random() < 0.38 ? 1 : 0,
      };
    };

    const measure = () => {
      const sr = stage.getBoundingClientRect();
      const pr = phoneRef.current?.getBoundingClientRect();

      const getVisibleImgRect = (container: HTMLDivElement | null) => {
        if (!container) return null;
        const imgs = Array.from(container.querySelectorAll("img"));
        for (const img of imgs) {
          const r = img.getBoundingClientRect();
          if (r.width > 40 && r.height > 20) return r;
        }
        return container.getBoundingClientRect();
      };

      const lr = getVisibleImgRect(leftHandRef.current);
      const rr = getVisibleImgRect(rightHandRef.current);

      const w = Math.max(1, Math.round(sr.width));
      const h = Math.max(1, Math.round(sr.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      geom.w = w;
      geom.h = h;

      if (!pr || !lr || !rr || lr.width < 40 || rr.width < 40) {
        geom.active = false;
        ctx.clearRect(0, 0, w, h);
        return;
      }

      const computeImgRect = (box: DOMRect, align: "right" | "left") => {
        const bw = box.width;
        const bh = box.height;
        const fitW = Math.min(bw, bh * PNG_ASPECT);
        const fitH = fitW / PNG_ASPECT;
        const top = box.top - sr.top + (bh - fitH) * 0.5;
        const left = align === "right" ? box.right - sr.left - fitW : box.left - sr.left;
        return { left, top, width: fitW, height: fitH };
      };

      const lImg = computeImgRect(lr, "right");
      const rImg = computeImgRect(rr, "left");

      // Exact fingertip coordinates from 2160x1040 Retina generator (0.984 / 0.016, y = 0.464)
      geom.leftTipX = lImg.left + lImg.width * 0.984;
      geom.leftTipY = lImg.top + lImg.height * 0.464;
      geom.rightTipX = rImg.left + rImg.width * 0.016;
      geom.rightTipY = rImg.top + rImg.height * 0.464;

      geom.phoneLeftX = pr.left - sr.left;
      geom.phoneRightX = pr.right - sr.left;
      geom.phoneTopY = pr.top - sr.top;
      geom.phoneBottomY = pr.bottom - sr.top;
      geom.phoneMinY = geom.phoneTopY + 54;
      geom.phoneMaxY = geom.phoneBottomY - 54;
      geom.active = true;

      if (shards.length === 0) {
        for (let i = 0; i < SHARDS_PER_SIDE; i++) {
          shards.push(spawnShard("left", true));
          shards.push(spawnShard("right", true));
        }
      } else {
        for (let i = 0; i < shards.length; i++) {
          shards[i] = spawnShard(shards[i].side, true);
        }
      }
    };

    const drawSharpShard = (p: ShardParticle, alpha: number, scale: number) => {
      const sz = p.size * scale;
      if (sz < 0.35 || alpha <= 0.02) return;

      if (isDark) {
        ctx.fillStyle =
          p.tone === 1
            ? `rgba(224, 236, 255, ${alpha.toFixed(3)})`
            : `rgba(136, 174, 255, ${(alpha * 0.95).toFixed(3)})`;
      } else {
        ctx.fillStyle =
          p.tone === 1
            ? `rgba(37, 99, 235, ${alpha.toFixed(3)})`
            : `rgba(48, 88, 198, ${(alpha * 0.9).toFixed(3)})`;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      if (p.kind === 0) {
        // Razor-slender crystal splinter needle
        const len = sz * 2.15;
        const halfH = Math.max(0.42, sz * 0.34);
        ctx.beginPath();
        ctx.moveTo(len * 0.55, 0);
        ctx.lineTo(-len * 0.45, -halfH);
        ctx.lineTo(-len * 0.45, halfH);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 1) {
        // Crisp angular micro-triangle shard
        ctx.beginPath();
        ctx.moveTo(sz * 0.95, 0);
        ctx.lineTo(-sz * 0.65, -sz * 0.72);
        ctx.lineTo(-sz * 0.35, sz * 0.78);
        ctx.closePath();
        ctx.fill();
      } else {
        // Sharp 45-deg rotated sub-pixel crystal diamond dust
        ctx.rotate(Math.PI * 0.25);
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      if (disposed || !isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      ctx.clearRect(0, 0, geom.w, geom.h);

      if (geom.active) {
        for (let i = 0; i < shards.length; i++) {
          const p = shards[i];
          p.age += dt;

          if (p.phase === "flying") {
            const rawT = p.age / p.duration;
            if (rawT >= 1) {
              // Strike iPhone bezel -> clean crisp bounce back & evaporate (zero blurry blobs!)
              const bounceDir = p.side === "left" ? -1 : 1;
              p.phase = "rebound";
              p.x = p.tx;
              p.y = p.ty;
              p.vx = bounceDir * rand(10, 24);
              p.vy = -rand(12, 30);
              p.age = 0;
              p.duration = rand(1.25, 2.15);

              drawSharpShard(p, 0.9, 1.04);
            } else {
              const e = Math.pow(rawT, 1.08);
              const mt = 1 - e;
              const prevX = p.x;
              const prevY = p.y;
              p.x = mt * mt * p.sx + 2 * mt * e * p.cx + e * e * p.tx;
              p.y = mt * mt * p.sy + 2 * mt * e * p.cy + e * e * p.ty;
              p.angle = Math.atan2(p.y - prevY, p.x - prevX);

              const fadeIn = Math.min(1, rawT / 0.18);
              const alpha = fadeIn * (0.56 + 0.36 * e);
              drawSharpShard(p, alpha, 0.9 + 0.12 * e);
            }
          } else {
            // Slow serene bounce-back + gentle upward evaporation
            const rawT = p.age / p.duration;
            if (rawT >= 1) {
              shards[i] = spawnShard(p.side, false);
              continue;
            }

            const drag = Math.pow(0.28, dt);
            p.vx *= drag;
            p.vy = p.vy * Math.pow(0.58, dt) - 8 * dt;
            const sway = Math.sin(now * 0.0038 + p.swayPhase) * 8 * dt;

            p.x += p.vx * dt + sway;
            p.y += p.vy * dt;
            p.angle += p.spin * 0.45 * dt;

            const evapAlpha = Math.pow(1 - rawT, 1.55) * 0.86;
            const evapScale = 1 - rawT * 0.56;
            drawSharpShard(p, evapAlpha, evapScale);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!disposed && isVisible && rafId === 0) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    if (phoneRef.current) ro.observe(phoneRef.current);

    const mo = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
      window.requestAnimationFrame(measure);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          const nextVis = entries[0]?.isIntersecting ?? true;
          if (nextVis === isVisible) return;
          isVisible = nextVis;
          if (isVisible) startLoop();
          else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: "120px 0px" }
      );
      io.observe(stage);
    }

    startLoop();
    return () => {
      disposed = true;
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [stageRef, phoneRef, leftHandRef, rightHandRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 hidden h-full w-full md:block"
    />
  );
}
