"use client";

import { isSoundEnabled, unlockAudio } from "@/lib/sound";

let ctxRef: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundEnabled()) return null;
  unlockAudio();
  if (!ctxRef) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    try {
      ctxRef = new Ctx();
    } catch {
      return null;
    }
  }
  if (ctxRef.state === "suspended") {
    void ctxRef.resume().catch(() => {});
  }
  return ctxRef;
}

/** Delicate crystal glass finger-press micro-tick */
export function playGlassPress(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1420, now);
  osc.frequency.exponentialRampToValueAtTime(920, now + 0.014);

  gain.gain.setValueAtTime(0.018, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.018);
}

/** Layered tactile crystal-glass switch snap (bright harmonic chime ON / damped latch OFF) */
export function playLiquidToggle(turningOn: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Crisp mechanical detent click body
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = "triangle";
  body.frequency.setValueAtTime(turningOn ? 460 : 540, now);
  body.frequency.exponentialRampToValueAtTime(turningOn ? 820 : 280, now + 0.044);

  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.044, now + 0.006);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);

  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.066);

  // 2. Subtle pure crystal glass harmonic overtone
  const chime = ctx.createOscillator();
  const chimeGain = ctx.createGain();
  chime.type = "sine";
  chime.frequency.setValueAtTime(turningOn ? 1860 : 1240, now + 0.004);
  chime.frequency.exponentialRampToValueAtTime(
    turningOn ? 2280 : 940,
    now + 0.055
  );

  chimeGain.gain.setValueAtTime(0.0001, now + 0.004);
  chimeGain.gain.linearRampToValueAtTime(turningOn ? 0.022 : 0.014, now + 0.012);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

  chime.connect(chimeGain);
  chimeGain.connect(ctx.destination);
  chime.start(now + 0.004);
  chime.stop(now + 0.078);
}
