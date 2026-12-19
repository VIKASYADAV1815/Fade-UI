"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatementDrumProps {
  /** Statements wrapped around the 3D drum */
  statements?: string[];
  /** Playback mode */
  defaultMode?: "spin_to_target" | "step_pause" | "continuous";
  /** Target statement index for spin_to_target mode */
  targetIndex?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_STATEMENTS = [
  "Built for tactile interfaces.",
  "Sub-frame spring motion.",
  "Optical depth & blur physics.",
  "Borderless matte dark surfaces.",
  "Procedural Web Audio ticks.",
  "HiDPI pixel dispersion FX.",
  "Zero layout shift precision.",
  "Crafted with Fade UI.",
];

let drumAudioCtx: AudioContext | null = null;
let drumNoiseBuf: AudioBuffer | null = null;

function playDrumTick(volume = 0.14) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!drumAudioCtx) drumAudioCtx = new AudioCtx();
    const ctx = drumAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    if (!drumNoiseBuf || drumNoiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.round(ctx.sampleRate * 0.009);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = 1 - i / len;
        ch[i] = (Math.random() * 2 - 1) * env * env;
      }
      drumNoiseBuf = buf;
    }

    const now = ctx.currentTime;
    const peak = Math.min(0.6, Math.max(0.08, volume * 1.6));

    const noise = ctx.createBufferSource();
    noise.buffer = drumNoiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(5000, now);
    filter.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.009);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.003);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(peak * 0.35, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.003);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.003);
  } catch {
    // Ignore audio context blocks
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function StatementDrum({
  statements = DEFAULT_STATEMENTS,
  defaultMode = "spin_to_target",
  targetIndex = 7,
  soundEnabled = true,
  compact = false,
  className,
}: StatementDrumProps) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<"spin_to_target" | "step_pause" | "continuous">(
    defaultMode
  );
  const [rotIndex, setRotIndex] = useState(0);
  const [epoch, setEpoch] = useState(0);

  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const manualPosRef = useRef(0);
  const velocityRef = useRef(0);
  const manualActiveRef = useRef(false);
  const lastSlotRef = useRef<number>(-1);
  const interactedRef = useRef(false);

  const N = Math.max(1, statements.length);
  const safeTarget = ((targetIndex % N) + N) % N;
  const fontSize = compact ? 17 : 29;
  const lineHeight = fontSize * 1.38;
  const cylinderRadius = compact ? 180 : 320;
  const anglePerItemRad = lineHeight / cylinderRadius;

  const replay = useCallback(() => {
    interactedRef.current = true;
    manualActiveRef.current = false;
    velocityRef.current = 0;
    lastSlotRef.current = -1;
    setEpoch((e) => e + 1);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      setRotIndex(safeTarget);
      return;
    }

    let rafId = 0;
    let startTime = performance.now();
    let lastTime = startTime;
    const spinDurationSec = 4.8;
    const pauseAtEndSec = 2.4;
    const totalSlots = N * 3 + safeTarget;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let nextPos = manualPosRef.current;

      if (isDraggingRef.current) {
        nextPos = manualPosRef.current;
      } else if (manualActiveRef.current) {
        if (Math.abs(velocityRef.current) > 0.08) {
          manualPosRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          const snap = Math.round(manualPosRef.current);
          manualPosRef.current +=
            (snap - manualPosRef.current) * Math.min(1, dt * 10);
          if (Math.abs(snap - manualPosRef.current) < 0.002) {
            manualPosRef.current = snap;
            manualActiveRef.current = false;
            startTime = now;
          }
        }
        nextPos = manualPosRef.current;
      } else {
        const elapsed = (now - startTime) / 1000;
        if (mode === "spin_to_target") {
          const cycle = spinDurationSec + pauseAtEndSec;
          const tCycle = elapsed % cycle;
          if (tCycle >= spinDurationSec) {
            nextPos = totalSlots;
          } else {
            const u = tCycle / spinDurationSec;
            nextPos = totalSlots * (1 - Math.pow(1 - u, 3.4));
          }
        } else if (mode === "continuous") {
          nextPos = elapsed * 1.45;
        } else {
          const pauseSec = 1.3;
          const moveSec = 0.52;
          const cycleSec = pauseSec + moveSec;
          const idx = Math.floor(elapsed / cycleSec);
          const inCycle = elapsed % cycleSec;
          nextPos =
            inCycle <= pauseSec
              ? idx
              : idx + easeInOutCubic((inCycle - pauseSec) / moveSec);
        }
        manualPosRef.current = nextPos;
      }

      const slot =
        mode === "step_pause" ? Math.floor(nextPos + 0.5) : Math.floor(nextPos);
      if (
        soundEnabled &&
        !compact &&
        interactedRef.current &&
        lastSlotRef.current !== -1 &&
        lastSlotRef.current !== slot
      ) {
        playDrumTick(0.12);
      }
      lastSlotRef.current = slot;

      setRotIndex(nextPos);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [compact, epoch, mode, N, prefersReduced, safeTarget, soundEnabled]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    interactedRef.current = true;
    isDraggingRef.current = true;
    manualActiveRef.current = true;
    dragStartYRef.current = e.clientY;
    dragStartPosRef.current = manualPosRef.current;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dy = dragStartYRef.current - e.clientY;
    const target = dragStartPosRef.current + dy / lineHeight;
    velocityRef.current = (target - manualPosRef.current) * 28;
    manualPosRef.current = target;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (compact) return;
    interactedRef.current = true;
    manualActiveRef.current = true;
    velocityRef.current += clamp(e.deltaY * 0.025, -8, 8);
  };

  const renderedItems = useMemo(() => {
    const centerBaseIdx = Math.round(rotIndex);
    const items = [];
    for (let offset = -5; offset <= 5; offset++) {
      const normalizedIdx = (((centerBaseIdx + offset) % N) + N) % N;
      const dist = centerBaseIdx + offset - rotIndex;
      items.push({
        key: `${centerBaseIdx + offset}`,
        text: statements[normalizedIdx],
        dist,
      });
    }
    return items;
  }, [N, rotIndex, statements]);

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center font-sans select-none",
        compact ? "min-h-[200px]" : "min-h-[370px]",
        className
      )}
    >
      {/* 3D Statement Drum Viewport */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden touch-none",
          !compact && "cursor-ns-resize"
        )}
        style={{
          height: compact ? 200 : 320,
          perspective: compact ? "860px" : "1400px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          className="relative flex size-full items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {renderedItems.map(({ key, text, dist }) => {
            const absDist = Math.abs(dist);
            const thetaRad = dist * anglePerItemRad;
            const thetaDeg = (thetaRad * 180) / Math.PI;

            const y = cylinderRadius * Math.sin(thetaRad);
            const z = cylinderRadius * (Math.cos(thetaRad) - 1);
            const rotateX = -thetaDeg;

            const blurPx = Math.max(0, absDist * 1.12);
            const maxVisibleOffset = 4.2;
            const opacity =
              absDist >= maxVisibleOffset
                ? 0
                : clamp(Math.pow(1 - absDist / maxVisibleOffset, 1.35), 0, 1);

            if (opacity <= 0.005) return null;

            const isFocal = absDist < 0.45;
            const scale = lerp(0.95, 1.0, clamp(1 - absDist / 5, 0, 1));

            return (
              <div
                key={key}
                className={cn(
                  "pointer-events-none absolute w-full px-4 text-center font-medium tracking-[-0.026em]",
                  isFocal
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-400 dark:text-zinc-500"
                )}
                style={{
                  fontSize,
                  lineHeight: 1.25,
                  opacity,
                  filter:
                    blurPx > 0.12 ? `blur(${blurPx.toFixed(1)}px)` : "none",
                  transform: `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  willChange: "transform, opacity, filter",
                }}
              >
                {text}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiet Borderless Apple Glass Mode Controls */}
      {!compact && (
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[rgba(226,228,234,0.72)] p-1 backdrop-blur-[56px] dark:bg-[#191922]">
          {(
            [
              { id: "spin_to_target", label: "Spin Target" },
              { id: "step_pause", label: "Step" },
              { id: "continuous", label: "Drift" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                interactedRef.current = true;
                setMode(opt.id);
                replay();
              }}
              className={cn(
                "h-7 cursor-pointer rounded-full px-3 text-[11.5px] font-medium transition-colors",
                mode === opt.id
                  ? "bg-white text-zinc-900 dark:bg-[#2a2a38] dark:text-white"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            aria-label="Replay drum"
            onClick={replay}
            className="grid size-7 cursor-pointer place-items-center rounded-full text-zinc-500 transition-colors hover:bg-white/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#2a2a38] dark:hover:text-white"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export default StatementDrum;
