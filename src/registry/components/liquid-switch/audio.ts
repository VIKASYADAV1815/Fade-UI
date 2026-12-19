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

/** Crisp resonant liquid droplet snap-merge acoustic */
export function playLiquidToggle(turningOn: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";

  if (turningOn) {
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.052);
  } else {
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.055);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.042, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.078);
}
