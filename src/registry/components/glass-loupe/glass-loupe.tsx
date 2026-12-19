"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sound";
import { GlassLoupeRenderer } from "./glass-loupe-shader";

export interface GlassLoupeItem {
  id: string;
  label: string;
  subtitle: string;
  src: string;
}

export const DEFAULT_LOUPE_ITEMS: GlassLoupeItem[] = [
  {
    id: "footwear",
    label: "Footwear",
    subtitle: "Aero Runner Bone · Woven mesh",
    src: "/images/navbar/footwear.jpg",
  },
  {
    id: "bags",
    label: "Bags",
    subtitle: "Obsidian Transit · Ballistic nylon",
    src: "/images/navbar/bags.jpg",
  },
  {
    id: "objects",
    label: "Objects",
    subtitle: "Titanium Carry · Brushed alloy",
    src: "/images/navbar/objects.jpg",
  },
];

export interface GlassLoupeProps {
  /** Single image URL (overrides items switcher when provided) */
  src?: string;
  /** Optional alt text */
  alt?: string;
  /** Curated gallery items with minimal dock-glass switcher */
  items?: GlassLoupeItem[];
  /** Resting hover magnification (defaults to 1.85x) */
  zoom?: number;
  /** Press-and-hold deep magnification (defaults to 2.65x) */
  holdZoom?: number;
  /** Optical glass lens radius in px (defaults to 64) */
  lensRadius?: number;
  /** Enables subtle crystal glass tap audio on zoom press */
  soundEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  className?: string;
}

export function GlassLoupe({
  src,
  alt = "Product detail view",
  items = DEFAULT_LOUPE_ITEMS,
  zoom = 1.85,
  holdZoom = 2.65,
  lensRadius = 64,
  soundEnabled = true,
  compact = false,
  className,
}: GlassLoupeProps) {
  const prefersReduced = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [imgLoadedTick, setImgLoadedTick] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<GlassLoupeRenderer | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const activeItem = items[selectedIdx] ?? items[0];
  const activeSrc = src ?? activeItem.src;

  const lensStateRef = useRef({
    targetX: 210,
    targetY: 145,
    x: 210,
    y: 145,
    vx: 0,
    vy: 0,
    active: 0,
    targetActive: 0,
    zoom: zoom,
    targetZoom: zoom,
  });

  // Load image and upload directly to WebGL texture
  useEffect(() => {
    if (typeof window === "undefined") return;
    let alive = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!alive) return;
      imgRef.current = img;
      rendererRef.current?.uploadImage(img);
      setImgLoadedTick((t) => t + 1);
    };
    img.src = activeSrc;
    return () => {
      alive = false;
    };
  }, [activeSrc]);

  // WebGL Snell's Law Optical Lens Render Loop
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const renderer = GlassLoupeRenderer.create(canvas);
    rendererRef.current = renderer;
    if (!renderer) return;

    if (imgRef.current && imgRef.current.complete) {
      renderer.uploadImage(imgRef.current);
    }

    let rafId = 0;
    let lastTs = performance.now();
    const startTs = lastTs;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.033, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const rect = stage.getBoundingClientRect();
      const w = Math.max(100, Math.round(rect.width));
      const h = Math.max(80, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const st = lensStateRef.current;

      // In compact catalog preview, gently float the crystal loupe in a calm figure-8 inspection path
      if (compact && !prefersReduced) {
        const t = (now - startTs) / 1000;
        st.targetActive = 1;
        st.targetX = w * (0.5 + 0.16 * Math.sin(t * 0.75));
        st.targetY = h * (0.5 + 0.1 * Math.cos(t * 1.1));
        st.targetZoom = zoom;
      }

      const posK = 1 - Math.exp(-dt * 18);
      const actK = 1 - Math.exp(-dt * 11);
      const zoomK = 1 - Math.exp(-dt * 12);

      const prevX = st.x;
      const prevY = st.y;
      st.x += (st.targetX - st.x) * posK;
      st.y += (st.targetY - st.y) * posK;
      st.vx = (st.x - prevX) / Math.max(0.004, dt) * 0.04;
      st.vy = (st.y - prevY) / Math.max(0.004, dt) * 0.04;

      st.active += (st.targetActive - st.active) * actK;
      st.zoom += (st.targetZoom - st.zoom) * zoomK;

      renderer.render({
        width: w,
        height: h,
        dpr,
        lensX: st.x,
        lensY: st.y,
        velX: st.vx,
        velY: st.vy,
        lensRadius: compact ? lensRadius * 0.72 : lensRadius,
        lensActive: prefersReduced ? (st.targetActive > 0.5 ? 1 : 0) : st.active,
        zoom: st.zoom,
        cornerRadius: 16,
      });
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [compact, lensRadius, zoom, prefersReduced, imgLoadedTick]);

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    lensStateRef.current.targetX = clientX - rect.left;
    lensStateRef.current.targetY = clientY - rect.top;
  };

  const liveZoomLabel = isHolding
    ? `${holdZoom.toFixed(1)}×`
    : `${zoom.toFixed(1)}×`;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3.5 select-none",
        compact ? "w-[320px]" : "w-full max-w-[440px]",
        className
      )}
    >
      {/* Frameless Rounded Editorial Image Viewport with Live WebGL Crystal Loupe */}
      <div
        ref={stageRef}
        onPointerEnter={(e) => {
          if (compact) return;
          const rect = stageRef.current?.getBoundingClientRect();
          if (rect) {
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            lensStateRef.current.x = x;
            lensStateRef.current.y = y;
            lensStateRef.current.targetX = x;
            lensStateRef.current.targetY = y;
          }
          lensStateRef.current.targetActive = 1;
          setIsHovering(true);
        }}
        onPointerMove={(e) => {
          if (compact) return;
          updatePointer(e.clientX, e.clientY);
          lensStateRef.current.targetActive = 1;
        }}
        onPointerDown={(e) => {
          if (compact) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          updatePointer(e.clientX, e.clientY);
          lensStateRef.current.targetActive = 1;
          lensStateRef.current.targetZoom = holdZoom;
          setIsHolding(true);
          if (soundEnabled) playSound("tick");
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          lensStateRef.current.targetZoom = zoom;
          setIsHolding(false);
        }}
        onPointerCancel={() => {
          lensStateRef.current.targetZoom = zoom;
          setIsHolding(false);
        }}
        onPointerLeave={() => {
          if (compact) return;
          lensStateRef.current.targetActive = 0;
          lensStateRef.current.targetZoom = zoom;
          setIsHolding(false);
          setIsHovering(false);
        }}
        className={cn(
          "relative w-full overflow-hidden rounded-[16px] touch-none",
          compact ? "aspect-[4/3]" : "aspect-[4/3] cursor-none"
        )}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={src ? alt : activeItem.subtitle}
          className="block h-full w-full"
        />

        {/* Subtle quiet zoom indicator pill */}
        {!compact && (
          <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[rgba(18,18,22,0.48)] px-2.5 py-1 text-[10.5px] font-medium tabular-nums text-white/90 backdrop-blur-xl transition-opacity duration-200">
            <span>{isHovering ? liveZoomLabel : "Hover to inspect"}</span>
            {isHovering && (
              <span className="text-white/60">
                {isHolding ? "· Deep" : "· Hold"}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Minimal Borderless Frosted Dock-Glass Product Switcher */}
      {!src && !compact && items.length > 1 && (
        <div className="inline-flex items-center gap-0.5 rounded-[13px] bg-[rgba(226,228,234,0.72)] p-1 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[rgba(22,22,28,0.84)]">
          {items.map((item, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "h-[28px] rounded-[9px] px-3 text-[12px] font-medium tracking-[-0.01em] transition-colors",
                  active
                    ? "bg-white text-zinc-950 dark:bg-[#2a2a36] dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default GlassLoupe;
