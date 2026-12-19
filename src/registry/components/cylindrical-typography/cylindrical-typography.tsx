"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CylindricalTypographyProps {
  /** Static prefix anchored on the left */
  prefixText?: string;
  /** Revolving words wrapped along the 3D cylinder */
  words?: string[];
  /** Animation playback mode */
  defaultMode?: "continuous" | "spin_to_target";
  /** Target word index for spin_to_target mode */
  targetIndex?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_WORDS = [
  "experiences",
  "identities",
  "campaigns",
  "products",
  "interfaces",
  "systems",
  "brands",
];

// Procedural mechanical micro-ticker (5000Hz bandpass burst + 3200Hz transient)
let tickerAudioCtx: AudioContext | null = null;
let tickerNoiseBuf: AudioBuffer | null = null;

function playCylinderTick(volume = 0.14) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!tickerAudioCtx) tickerAudioCtx = new AudioCtx();
    const ctx = tickerAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    if (!tickerNoiseBuf || tickerNoiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.round(ctx.sampleRate * 0.009);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = 1 - i / len;
        ch[i] = (Math.random() * 2 - 1) * env * env;
      }
      tickerNoiseBuf = buf;
    }

    const now = ctx.currentTime;
    const peak = Math.min(0.6, Math.max(0.08, volume * 1.6));

    const noise = ctx.createBufferSource();
    noise.buffer = tickerNoiseBuf;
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
    // Ignore Web Audio errors when blocked before user gesture
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function CylindricalTypography({
  prefixText = "We animate",
  words = DEFAULT_WORDS,
  defaultMode = "continuous",
  targetIndex = 0,
  soundEnabled = true,
  compact = false,
  className,
}: CylindricalTypographyProps) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<"continuous" | "spin_to_target">(defaultMode);
  const [drumPosition, setDrumPosition] = useState(0);
  const [spinEpoch, setSpinEpoch] = useState(0);

  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const manualPosRef = useRef(0);
  const velocityRef = useRef(0);
  const manualActiveRef = useRef(false);
  const lastSlotRef = useRef<number>(-1);
  const userInteractedRef = useRef(false);

  const N = Math.max(1, words.length);
  const fontSize = compact ? 22 : 38;
  const cylinderRadius = compact ? 150 : 255;
  const linePitch = fontSize * 1.24;
  const angularStepRad = linePitch / cylinderRadius;

  const triggerReplay = useCallback(() => {
    userInteractedRef.current = true;
    manualActiveRef.current = false;
    velocityRef.current = 0;
    lastSlotRef.current = -1;
    setSpinEpoch((e) => e + 1);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      setDrumPosition(targetIndex);
      return;
    }

    let rafId = 0;
    let startTime = performance.now();
    let lastTime = startTime;
    const totalSpinSec = 4.6;
    const totalSlots = N * 3 + (targetIndex % N);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let nextPos = manualPosRef.current;

      if (isDraggingRef.current) {
        nextPos = manualPosRef.current;
      } else if (manualActiveRef.current) {
        // Freewheel inertia then soft detent snap onto nearest integer slot
        if (Math.abs(velocityRef.current) > 0.08) {
          manualPosRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          const snapTarget = Math.round(manualPosRef.current);
          manualPosRef.current +=
            (snapTarget - manualPosRef.current) * Math.min(1, dt * 10);
          if (Math.abs(snapTarget - manualPosRef.current) < 0.002) {
            manualPosRef.current = snapTarget;
            manualActiveRef.current = false;
            startTime = now;
          }
        }
        nextPos = manualPosRef.current;
      } else {
        const elapsed = (now - startTime) / 1000;
        if (mode === "spin_to_target") {
          const cycleSec = totalSpinSec + 2.2;
          const tCycle = elapsed % cycleSec;
          if (tCycle >= totalSpinSec) {
            nextPos = totalSlots;
          } else {
            const u = tCycle / totalSpinSec;
            nextPos = totalSlots * (1 - Math.pow(1 - u, 3.4));
          }
        } else {
          // Step-pause continuous cadence matching slate KineticCylinderTypography
          const pauseSec = 1.25;
          const moveSec = 0.44;
          const stepSec = pauseSec + moveSec;
          const stepIdx = Math.floor(elapsed / stepSec);
          const inStep = elapsed % stepSec;
          if (inStep < pauseSec) {
            nextPos = stepIdx;
          } else {
            const u = (inStep - pauseSec) / moveSec;
            nextPos = stepIdx + (1 - Math.pow(1 - u, 3.2));
          }
        }
        manualPosRef.current = nextPos;
      }

      const slot = Math.floor(nextPos + 0.5);
      if (
        soundEnabled &&
        !compact &&
        userInteractedRef.current &&
        lastSlotRef.current !== -1 &&
        lastSlotRef.current !== slot
      ) {
        playCylinderTick(0.12);
      }
      lastSlotRef.current = slot;

      setDrumPosition(nextPos);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [compact, mode, N, prefersReduced, soundEnabled, spinEpoch, targetIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    userInteractedRef.current = true;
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
    const target = dragStartPosRef.current + dy / linePitch;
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
    userInteractedRef.current = true;
    manualActiveRef.current = true;
    velocityRef.current += clamp(e.deltaY * 0.025, -8, 8);
  };

  const visibleSlots = useMemo(() => {
    const centerSlot = Math.round(drumPosition);
    const slots = [];
    for (let offset = -4; offset <= 4; offset++) {
      const slotIndex = centerSlot + offset;
      const d = slotIndex - drumPosition;
      const wordIdx = ((slotIndex % N) + N) % N;
      const wordText = words[wordIdx];

      const angle = d * angularStepRad;
      const y = cylinderRadius * Math.sin(angle);
      const z = cylinderRadius * (Math.cos(angle) - 1);
      const rotX = -angle * (180 / Math.PI);

      const absD = Math.abs(d);
      const blurPx =
        absD > 0.25
          ? Math.min(
              7,
              (absD - 0.25) * 1.15 + Math.pow(Math.max(0, absD - 1.2), 1.3) * 0.7
            )
          : 0;

      let opacity = 1;
      if (absD <= 0.3) opacity = lerp(1.0, 0.78, absD / 0.3);
      else if (absD <= 1.2) opacity = lerp(0.78, 0.52, (absD - 0.3) / 0.9);
      else if (absD <= 2.2) opacity = lerp(0.52, 0.3, (absD - 1.2) / 1.0);
      else if (absD <= 3.2) opacity = lerp(0.3, 0.12, (absD - 2.2) / 1.0);
      else if (absD <= 4.0) opacity = lerp(0.12, 0.0, (absD - 3.2) / 0.8);
      else opacity = 0;

      const scale = clamp(1.0 - absD * 0.042, 0.74, 1.0);
      const isCenter = absD < 0.45;

      slots.push({
        slotIndex,
        wordText,
        y,
        z,
        rotX,
        blurPx,
        opacity,
        scale,
        isCenter,
      });
    }
    return slots;
  }, [drumPosition, N, words, angularStepRad, cylinderRadius]);

  const maxWordLen = useMemo(
    () => Math.max(...words.map((w) => w.length), 8),
    [words]
  );
  const drumWidth = Math.max(compact ? 140 : 230, maxWordLen * fontSize * 0.58);
  const drumHeight = compact ? 186 : 310;

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center font-sans select-none",
        compact ? "min-h-[190px]" : "min-h-[340px]",
        className
      )}
    >
      {/* 3D Cylindrical Typography Viewport */}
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
        style={{ height: drumHeight }}
      >
        <div
          className="flex flex-row items-center justify-center tracking-[-0.028em]"
          style={{
            fontSize,
            lineHeight: 1.15,
          }}
        >
          {/* Left Static Prefix */}
          <span
            className="shrink-0 whitespace-nowrap font-medium text-zinc-900 dark:text-zinc-100"
            style={{ marginRight: `${fontSize * 0.28}px` }}
          >
            {prefixText}
          </span>

          {/* Right 3D Revolving Cylinder Drum */}
          <div
            style={{
              position: "relative",
              width: drumWidth,
              height: drumHeight,
              perspective: compact ? "720px" : "1150px",
              perspectiveOrigin: "50% 50%",
              transformStyle: "preserve-3d",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 8%, black 18%, black 82%, rgba(0,0,0,0.22) 92%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 8%, black 18%, black 82%, rgba(0,0,0,0.22) 92%, transparent 100%)",
            }}
          >
            {visibleSlots.map((slot) => {
              if (slot.opacity <= 0.002) return null;
              return (
                <div
                  key={slot.slotIndex}
                  className={cn(
                    "pointer-events-none absolute left-0 top-1/2 w-full whitespace-nowrap font-medium",
                    slot.isCenter
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-400 dark:text-zinc-500"
                  )}
                  style={{
                    opacity: slot.opacity,
                    filter:
                      slot.blurPx > 0.1
                        ? `blur(${slot.blurPx.toFixed(1)}px)`
                        : "none",
                    transform: `translateY(-50%) translateY(${slot.y.toFixed(2)}px) translateZ(${slot.z.toFixed(2)}px) rotateX(${slot.rotX.toFixed(2)}deg) scale(${slot.scale.toFixed(3)})`,
                    transformOrigin: "left center",
                    willChange: "transform, filter, opacity",
                  }}
                >
                  {slot.wordText}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiet Borderless Apple Glass Mode Controls */}
      {!compact && (
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[rgba(226,228,234,0.72)] p-1 backdrop-blur-[56px] dark:bg-[#191922]">
          <button
            type="button"
            onClick={() => {
              userInteractedRef.current = true;
              setMode("continuous");
              triggerReplay();
            }}
            className={cn(
              "h-7 cursor-pointer rounded-full px-3 text-[11.5px] font-medium transition-colors",
              mode === "continuous"
                ? "bg-white text-zinc-900 dark:bg-[#2a2a38] dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Step Loop
          </button>
          <button
            type="button"
            onClick={() => {
              userInteractedRef.current = true;
              setMode("spin_to_target");
              triggerReplay();
            }}
            className={cn(
              "h-7 cursor-pointer rounded-full px-3 text-[11.5px] font-medium transition-colors",
              mode === "spin_to_target"
                ? "bg-white text-zinc-900 dark:bg-[#2a2a38] dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Spin Decel
          </button>
          <button
            type="button"
            aria-label="Replay spin"
            onClick={triggerReplay}
            className="grid size-7 cursor-pointer place-items-center rounded-full text-zinc-500 transition-colors hover:bg-white/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#2a2a38] dark:hover:text-white"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export default CylindricalTypography;
