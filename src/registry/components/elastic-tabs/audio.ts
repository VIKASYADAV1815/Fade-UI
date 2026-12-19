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

/** Crisp damped elastomer snap when the stretched pill whips into a new tab */
export function playElasticSnap(spanTabs = 1): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const pitchBoost = Math.min(1.45, 1 + (Math.max(1, spanTabs) - 1) * 0.14);

  // Subtle taut rubber pluck transient
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(240 * pitchBoost, now);
  osc.frequency.exponentialRampToValueAtTime(520 * pitchBoost, now + 0.036);
  osc.frequency.exponentialRampToValueAtTime(340 * pitchBoost, now + 0.095);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.036, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.105);

  // Clean tactile landing thump
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(165, now + 0.02);
  sub.frequency.exponentialRampToValueAtTime(92, now + 0.085);

  subGain.gain.setValueAtTime(0.0001, now + 0.02);
  subGain.gain.linearRampToValueAtTime(0.028, now + 0.03);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now + 0.02);
  sub.stop(now + 0.095);
}

/** Whisper-soft silicone stretch tension pulse while dragging across tabs */
export function playElasticStretchTick(tension = 0.4): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const f = 560 + Math.min(1, Math.max(0, tension)) * 420;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(f, now);
  osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.022);

  gain.gain.setValueAtTime(0.015, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.026);
}

/** Soft rubber-band recoil boing if released before crossing the snap point */
export function playElasticRebound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(290, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
  osc.frequency.exponentialRampToValueAtTime(245, now + 0.11);

  gain.gain.setValueAtTime(0.026, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.125);
}
