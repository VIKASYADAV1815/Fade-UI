"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  createMetaballRenderer,
  type MetaballPillUniform,
  type MetaballRenderer,
} from "./metaball-shader";

export interface MetaballNavItem {
  id: string;
  label: string;
}

export type MetaballAccent = "cobalt" | "emerald" | "coral";

export interface MetaballNavbarProps {
  items?: MetaballNavItem[];
  defaultAccent?: MetaballAccent;
  onSelect?: (id: string) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: MetaballNavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "releases", label: "Releases" },
  { id: "studio", label: "Studio" },
  { id: "contact", label: "Contact" },
];

const ACCENT_RGB: Record<
  MetaballAccent,
  { name: string; rgb: [number, number, number]; swatch: string }
> = {
  cobalt: {
    name: "Cobalt",
    rgb: [0.09, 0.47, 0.99],
    swatch: "bg-[#1778fc]",
  },
  emerald: {
    name: "Emerald",
    rgb: [0.06, 0.69, 0.46],
    swatch: "bg-[#10b075]",
  },
  coral: {
    name: "Coral",
    rgb: [0.93, 0.35, 0.16],
    swatch: "bg-[#ed5929]",
  },
};

// Soft jelly-droplet pinch & merge Web Audio pop
let liquidAudioCtx: AudioContext | null = null;
function playLiquidPop(detaching: boolean) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!liquidAudioCtx) liquidAudioCtx = new AudioCtx();
    const ctx = liquidAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(detaching ? 290 : 460, now);
    osc.frequency.exponentialRampToValueAtTime(
      detaching ? 560 : 250,
      now + 0.07
    );
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  } catch {
    // Ignore audio blocks prior to user gesture
  }
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const PILL_HEIGHT = 40;
const OUTER_RADIUS = 13;
const FUSED_OVERLAP = -1.5; // Flush overlap when fused -> 100% seamless straight bar
const DETACH_GAP = 22; // Crisp separated resting gap when hovered
const MAX_BRIDGE_K = 28; // Lush jelly meniscus radius mid-separation

export function MetaballNavbar({
  items = DEFAULT_ITEMS,
  defaultAccent = "cobalt",
  onSelect,
  soundEnabled = true,
  compact = false,
  className,
}: MetaballNavbarProps) {
  const prefersReduced = useReducedMotion();
  const visibleItems = items.slice(0, 6);
  const count = visibleItems.length;

  // Starts 100% fused as one clean rectangular bar; detaches smoothly on hover, blends back on leave
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [accent, setAccent] = useState<MetaballAccent>(defaultAccent);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const widthsRef = useRef<number[]>(visibleItems.map(() => 90));
  const stageSizeRef = useRef({ w: 480, h: 84 });

  // Per-boundary gap springs (count - 1) and per-pill color blend (count)
  const gapPosRef = useRef<number[]>(Array(Math.max(0, count - 1)).fill(0));
  const gapVelRef = useRef<number[]>(Array(Math.max(0, count - 1)).fill(0));
  const colorPosRef = useRef<number[]>(Array(count).fill(0));

  const hoveredIdx = visibleItems.findIndex((i) => i.id === hoveredId);
  const hoveredIdxRef = useRef(hoveredIdx);
  hoveredIdxRef.current = hoveredIdx;

  const accentRef = useRef(accent);
  accentRef.current = accent;

  useLayoutEffect(() => {
    const measure = () => {
      const next = visibleItems.map((_, idx) => {
        const el = btnRefs.current[idx];
        return el ? Math.ceil(el.offsetWidth) : 90;
      });
      widthsRef.current = next;

      const st = stageRef.current;
      if (st) {
        const r = st.getBoundingClientRect();
        stageSizeRef.current = {
          w: Math.max(1, Math.round(r.width)),
          h: Math.max(1, Math.round(r.height)),
        };
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [count, visibleItems]);

  // Frame-rate independent viscous jelly spring + WebGL flat-bar metaball loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const renderer: MetaballRenderer | null = createMetaballRenderer(canvas);
    if (!renderer) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const syncCanvas = () => {
      const r = stage.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      stageSizeRef.current = { w, h };
      renderer.resize(w, h, dpr);
    };
    syncCanvas();

    const ro = new ResizeObserver(syncCanvas);
    ro.observe(stage);

    let raf = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastNow) * 0.001));
      lastNow = now;

      const idx = hoveredIdxRef.current;
      const gaps = gapPosRef.current;
      const vels = gapVelRef.current;
      const cols = colorPosRef.current;
      const widths = widthsRef.current;
      const { w: stageW, h: stageH } = stageSizeRef.current;

      // 1. Slow, lush jelly-elastic spring (~550ms organic stretch & subtle jelly settle)
      const stiffness = 44;
      const damping = 9.2;
      for (let i = 0; i < count - 1; i++) {
        const shouldSplit = idx >= 0 && (i === idx - 1 || i === idx);
        const target = shouldSplit ? DETACH_GAP : 0;

        if (prefersReduced) {
          gaps[i] = target;
          vels[i] = 0;
        } else {
          const acc = (target - gaps[i]) * stiffness - vels[i] * damping;
          vels[i] += acc * dt;
          gaps[i] = Math.max(0, gaps[i] + vels[i] * dt);
        }
      }

      // 2. Smooth color transition synced with jelly detachment & re-fusion
      const colRate = prefersReduced ? 1 : 1 - Math.exp(-dt * 4.4);
      for (let i = 0; i < count; i++) {
        const targetCol = i === idx ? 1 : 0;
        cols[i] += (targetCol - cols[i]) * colRate;
      }

      // 3. Optically center bar on every frame
      let totalW = 0;
      for (let i = 0; i < count; i++) {
        totalW += widths[i];
        if (i < count - 1) totalW += FUSED_OVERLAP + gaps[i];
      }

      let cursorX = (stageW - totalW) * 0.5;
      const cy = stageH * 0.5;
      const isDark = document.documentElement.classList.contains("dark");
      const baseRgb: [number, number, number] = isDark
        ? [0.12, 0.125, 0.16]
        : [0.025, 0.025, 0.032];
      const actRgb = ACCENT_RGB[accentRef.current].rgb;

      const pillUniforms: MetaballPillUniform[] = [];

      for (let i = 0; i < count; i++) {
        const pw = widths[i];
        const cx = cursorX + pw * 0.5;
        const tCol = cols[i];

        // Outer ends always keep crisp OUTER_RADIUS; inner edges stay 0px (razor-flat bar!)
        // when fused and smoothly round to OUTER_RADIUS as the gap opens!
        const leftGap = i > 0 ? gaps[i - 1] : DETACH_GAP;
        const rightGap = i < count - 1 ? gaps[i] : DETACH_GAP;

        const rLeft =
          i === 0
            ? OUTER_RADIUS
            : OUTER_RADIUS * smoothstep(0.4, 11, leftGap);
        const rRight =
          i === count - 1
            ? OUTER_RADIUS
            : OUTER_RADIUS * smoothstep(0.4, 11, rightGap);

        // Dynamic jelly bridge radius for seam between pill (i-1) and pill i:
        // 0 when completely fused (zero bumps!), swells to MAX_BRIDGE_K mid-stretch,
        // then smoothly snaps cleanly apart once gap exceeds ~16px!
        let bridgeK = 0;
        if (i > 0 && leftGap > 0.2 && leftGap < 21) {
          const u = Math.min(1, leftGap / 21);
          bridgeK = MAX_BRIDGE_K * Math.sin(Math.PI * Math.pow(u, 0.72));
        }

        pillUniforms.push({
          cx,
          cy,
          hw: pw * 0.5,
          hh: PILL_HEIGHT * 0.5,
          rLeft,
          rRight,
          color: [
            baseRgb[0] + (actRgb[0] - baseRgb[0]) * tCol,
            baseRgb[1] + (actRgb[1] - baseRgb[1]) * tCol,
            baseRgb[2] + (actRgb[2] - baseRgb[2]) * tCol,
          ],
          bridgeK,
        });

        const btnEl = btnRefs.current[i];
        if (btnEl) {
          btnEl.style.transform = `translate3d(${(cx - pw * 0.5).toFixed(2)}px, ${(cy - PILL_HEIGHT * 0.5).toFixed(2)}px, 0)`;
        }

        cursorX += pw;
        if (i < count - 1) cursorX += FUSED_OVERLAP + gaps[i];
      }

      renderer.render({
        pills: pillUniforms,
        centerY: cy,
        halfH: PILL_HEIGHT * 0.5,
      });

      if (!compact) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.destroy();
    };
  }, [compact, count, prefersReduced]);

  const handleEnter = (id: string) => {
    if (compact) return;
    if (hoveredId !== id && soundEnabled) {
      playLiquidPop(true);
    }
    setHoveredId(id);
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center bg-transparent font-sans select-none",
        compact ? "py-2" : "py-8",
        className
      )}
    >
      {/* Frameless Flat-Bar Jelly Metaball Navigation */}
      <nav
        ref={stageRef}
        aria-label="Liquid metaball navigation"
        onMouseLeave={() => {
          if (compact) return;
          if (hoveredId && soundEnabled) {
            playLiquidPop(false);
          }
          setHoveredId(null);
        }}
        className={cn(
          "relative w-full overflow-visible",
          compact ? "h-[64px] max-w-[390px]" : "h-[84px] max-w-[540px]"
        )}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 size-full"
        />

        {visibleItems.map((item, idx) => {
          const isHovered = hoveredId === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => handleEnter(item.id)}
              onFocus={() => handleEnter(item.id)}
              onClick={() => {
                if (compact) return;
                if (soundEnabled) playLiquidPop(true);
                onSelect?.(item.id);
              }}
              style={{ height: PILL_HEIGHT }}
              className={cn(
                "absolute left-0 top-0 z-10 inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[13px] px-[20px] text-[13.5px] font-medium tracking-[-0.012em] text-white transition-opacity focus:outline-none",
                isHovered ? "opacity-100" : "opacity-88 hover:opacity-100"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Quiet Accent Swatches */}
      {!compact && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/[0.045] px-2.5 py-1.5 dark:bg-white/[0.06]">
          {(["cobalt", "emerald", "coral"] as const).map((a) => (
            <button
              key={a}
              type="button"
              aria-label={`${ACCENT_RGB[a].name} accent`}
              onClick={() => {
                setAccent(a);
                if (soundEnabled) playLiquidPop(true);
              }}
              className={cn(
                "size-3.5 cursor-pointer rounded-full transition-all",
                ACCENT_RGB[a].swatch,
                accent === a
                  ? "scale-115 opacity-100"
                  : "scale-90 opacity-45 hover:opacity-85"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MetaballNavbar;
