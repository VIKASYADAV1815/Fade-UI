"use client";

import { isSoundEnabled, unlockAudio } from "@/lib/sound";

let ctxRef: AudioContext | null = null;
let silkNoiseBuf: AudioBuffer | null = null;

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

function getSilkNoise(ctx: AudioContext): AudioBuffer {
  if (silkNoiseBuf && silkNoiseBuf.sampleRate === ctx.sampleRate) {
    return silkNoiseBuf;
  }
  const len = Math.floor(ctx.sampleRate * 0.35);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // Ultra-soft fine silk air-brush texture
    prev = prev * 0.72 + white * 0.28;
    data[i] = prev;
  }
  silkNoiseBuf = buf;
  return buf;
}

/** Whisper-soft silk sheet unfurl brush when opening dropdown */
export function playSilkUnfurl(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getSilkNoise(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(1650, now);
  bp.frequency.exponentialRampToValueAtTime(920, now + 0.14);
  bp.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0, 0.16);
}

/** Ultra-delicate tactile hover/keyboard step tick */
export function playSilkTick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1020, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.016);

  gain.gain.setValueAtTime(0.016, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.02);
}

/** Crisp confirmation click + soft upward silk fold on option select */
export function playSilkSelect(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(580, now);
  osc.frequency.exponentialRampToValueAtTime(860, now + 0.042);
  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.056);

  playSilkFold();
}

/** Soft upward silk fold brush when closing dropdown */
export function playSilkFold(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getSilkNoise(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(980, now);
  bp.frequency.exponentialRampToValueAtTime(1850, now + 0.11);
  bp.Q.setValueAtTime(1.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.024, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0.05, 0.13);
}
