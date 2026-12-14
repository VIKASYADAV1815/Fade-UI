"use client";

import { useEffect, useRef, type RefObject } from "react";

interface FingertipBezelParticlesProps {
  stageRef: RefObject<HTMLDivElement | null>;
  phoneRef: RefObject<HTMLDivElement | null>;
  leftHandRef: RefObject<HTMLDivElement | null>;
  rightHandRef: RefObject<HTMLDivElement | null>;
}

interface BezelParticle {
  side: "left" | "right";
  state: "flying" | "stuck";
  /** Start position (fingertip cluster) */
  sx: number;
  sy: number;
  /** Control point for graceful curved magnetic arc */
  cx: number;
  cy: number;
  /** Target dock point directly on the iPhone outer bezel */
  tx: number;
  ty: number;
  /** Current position */
  x: number;
  y: number;
  /** Elapsed age in current state (sec) */
  age: number;
  /** Total duration of current state (sec) */
  duration: number;
  /** Subtle vertical creep while magnetized to bezel (px/sec) */
  creepVy: number;
  /** Crisp particle diameter (px) */
  size: number;
  /** 0 = standard cobalt mote, 1 = brighter specular crystal speck */
  tone: 0 | 1;
  /** Subtle twinkle phase */
  phase: number;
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
  phoneMinY: number;
  phoneMaxY: number;
}

const PARTICLES_PER_SIDE = 34;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/**
 * 120fps HiDPI Canvas Magnetic Particle Stream:
 * - Emits razor-sharp crystal micro-particles continuously from both highlighted
 *   index fingertips across the symmetrical air gap
 * - Particles arc smoothly toward the centered iPhone mockup and magnetically
 *   stick & gently shimmer along its left & right bezels before softly dissolving
 * - Viewport-gated via IntersectionObserver (0% CPU when scrolled off-screen)
 * - Auto-syncs Light Mode cobalt & Dark Mode silver-cobalt periwinkle tones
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
      phoneMinY: 0,
      phoneMaxY: 0,
    };

    const spawnParticle = (
      side: "left" | "right",
      prewarm = false
    ): BezelParticle => {
      const tipX = side === "left" ? geom.leftTipX : geom.rightTipX;
      const tipY = side === "left" ? geom.leftTipY : geom.rightTipY;

      // Spawn tightly from the highlighted index fingertip cluster
      const sx = tipX + rand(-5, 3) * (side === "left" ? 1 : -1);
      const sy = tipY + rand(-4.5, 4.5);

      // Gaussian-like vertical distribution along the bezel centered near the fingertip height
      const spread = (rand(-1, 1) + rand(-1, 1)) * 68;
      const ty = Math.max(
        geom.phoneMinY,
        Math.min(geom.phoneMaxY, tipY + spread)
      );
      // Dock precisely on the titanium bezel outer rim
      const tx =
        side === "left"
          ? geom.phoneLeftX + rand(-0.6, 1.2)
          : geom.phoneRightX + rand(-1.2, 0.6);

      // Gentle magnetic arc control point
      const cx = (sx + tx) * 0.5 + rand(-6, 6);
      const cy = (sy + ty) * 0.5 + rand(-18, 14);

      const flyDur = rand(0.95, 1.75);
      const stickDur = rand(1.9, 3.4);

      if (prewarm && Math.random() < 0.52) {
        // Pre-populate some particles already stuck & sparkling on the iPhone bezel at frame 0
        return {
          side,
          state: "stuck",
          sx,
          sy,
          cx,
          cy,
          tx,
          ty,
          x: tx,
          y: ty,
          age: rand(0, stickDur * 0.85),
          duration: stickDur,
          creepVy: rand(-4.5, 4.5),
          size: rand(1.15, 2.05),
          tone: Math.random() < 0.36 ? 1 : 0,
          phase: rand(0, Math.PI * 2),
        };
      }

      const age = prewarm ? rand(0, flyDur) : 0;
      const t = Math.min(1, age / flyDur);
      const mt = 1 - t;
      return {
        side,
        state: "flying",
        sx,
        sy,
        cx,
        cy,
        tx,
        ty,
        x: mt * mt * sx + 2 * mt * t * cx + t * t * tx,
        y: mt * mt * sy + 2 * mt * t * cy + t * t * ty,
        age,
        duration: flyDur,
        creepVy: rand(-4.2, 4.2),
        size: rand(1.1, 2.0),
        tone: Math.random() < 0.34 ? 1 : 0,
        phase: rand(0, Math.PI * 2),
      };
    };

    const particles: BezelParticle[] = [];

    const measure = () => {
      const sr = stage.getBoundingClientRect();
      const pr = phoneRef.current?.getBoundingClientRect();
      const lr = leftHandRef.current?.getBoundingClientRect();
      const rr = rightHandRef.current?.getBoundingClientRect();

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

      // Compute exact rendered 1080x520 PNG rect inside each hand wrapper
      const imgAspect = 1080 / 520;
      const computeImgRect = (box: DOMRect, align: "right" | "left") => {
        const bw = box.width;
        const bh = box.height;
        const fitW = Math.min(bw, bh * imgAspect);
        const fitH = fitW / imgAspect;
        const top = box.top - sr.top + (bh - fitH) * 0.5;
        const left =
          align === "right"
            ? box.right - sr.left - fitW
            : box.left - sr.left;
        return { left, top, width: fitW, height: fitH };
      };

      const lImg = computeImgRect(lr, "right");
      const rImg = computeImgRect(rr, "left");

      // Exact fingertip coordinates verified from make_particle_hands.py (0.985 / 0.015, y = 0.460)
      geom.leftTipX = lImg.left + lImg.width * 0.985;
      geom.leftTipY = lImg.top + lImg.height * 0.46;
      geom.rightTipX = rImg.left + rImg.width * 0.015;
      geom.rightTipY = rImg.top + rImg.height * 0.46;

      geom.phoneLeftX = pr.left - sr.left;
      geom.phoneRightX = pr.right - sr.left;
      geom.phoneMinY = pr.top - sr.top + 56;
      geom.phoneMaxY = pr.bottom - sr.top - 56;
      geom.active = true;

      if (particles.length === 0) {
        for (let i = 0; i < PARTICLES_PER_SIDE; i++) {
          particles.push(spawnParticle("left", true));
          particles.push(spawnParticle("right", true));
        }
      } else {
        // Re-anchor existing particles cleanly on resize
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          particles[i] = spawnParticle(p.side, true);
        }
      }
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
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.age += dt;

          let alpha = 0;
          let drawSize = p.size;

          if (p.state === "flying") {
            const rawT = p.age / p.duration;
            if (rawT >= 1) {
              p.state = "stuck";
              p.x = p.tx;
              p.y = p.ty;
              p.age = 0;
              p.duration = rand(2.0, 3.5);
              alpha = 0.92;
            } else {
              // Smooth ease-out magnetic pull toward the iPhone bezel
              const e = 1 - Math.pow(1 - rawT, 2.15);
              const mt = 1 - e;
              p.x = mt * mt * p.sx + 2 * mt * e * p.cx + e * e * p.tx;
              p.y = mt * mt * p.sy + 2 * mt * e * p.cy + e * e * p.ty;

              // Crisp entrance at fingertip -> steady clarity across gap -> bright dock moment
              const fadeIn = Math.min(1, rawT / 0.14);
              alpha = fadeIn * (0.62 + 0.34 * e);
              drawSize = p.size * (0.88 + 0.18 * (1 - e));
            }
          } else {
            // Stuck magnetically to iPhone titanium bezel edge!
            const rawT = p.age / p.duration;
            if (rawT >= 1) {
              particles[i] = spawnParticle(p.side, false);
              continue;
            }

            // Subtle vertical micro-glide along the bezel rim
            p.y = Math.max(
              geom.phoneMinY,
              Math.min(geom.phoneMaxY, p.y + p.creepVy * dt)
            );
            p.x = p.tx;

            // Delicate docking glint -> serene hold -> gentle Fade dissolve
            const glint = rawT < 0.14 ? 1 + (1 - rawT / 0.14) * 0.25 : 1;
            const twinkle = 0.84 + 0.16 * Math.sin(now * 0.0055 + p.phase);
            const fadeOut =
              rawT > 0.65 ? Math.pow(1 - (rawT - 0.65) / 0.35, 1.45) : 1;
            alpha = Math.min(0.95, 0.82 * glint * twinkle * fadeOut);
            drawSize = p.size * (rawT < 0.12 ? 1.12 : 0.96);
          }

          if (alpha <= 0.02) continue;

          // Crystal-clear pixel micro-particle (matches exact stipple grain of hands!)
          if (isDark) {
            ctx.fillStyle =
              p.tone === 1
                ? `rgba(218, 232, 255, ${alpha.toFixed(3)})`
                : `rgba(136, 172, 252, ${(alpha * 0.94).toFixed(3)})`;
          } else {
            ctx.fillStyle =
              p.tone === 1
                ? `rgba(37, 99, 235, ${alpha.toFixed(3)})`
                : `rgba(52, 92, 198, ${(alpha * 0.88).toFixed(3)})`;
          }

          // Sharp sub-pixel aligned square grain (crisp crystal feel, zero blurry fog!)
          const half = drawSize * 0.5;
          ctx.fillRect(p.x - half, p.y - half, drawSize, drawSize);

          // Tiny crisp core sparkle on newly docked hero motes along the bezel
          if (p.state === "stuck" && p.tone === 1 && p.age < 0.45) {
            ctx.fillStyle = isDark
              ? `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`
              : `rgba(147, 197, 253, ${(alpha * 0.8).toFixed(3)})`;
            ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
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
