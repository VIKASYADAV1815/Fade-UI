"use client";

import { isSoundEnabled, unlockAudio } from "@/lib/sound";

let ctxRef: AudioContext | null = null;
let shredNoiseBuf: AudioBuffer | null = null;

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

function getShredBuffer(ctx: AudioContext): AudioBuffer {
  if (shredNoiseBuf && shredNoiseBuf.sampleRate === ctx.sampleRate) {
    return shredNoiseBuf;
  }
  const len = Math.floor(ctx.sampleRate * 0.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Crisp micro-serrated cellulose fiber cutting texture
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    const teeth = Math.sin((i / ctx.sampleRate) * Math.PI * 2 * 52) * 0.28 + 0.72;
    const snap = Math.random() > 0.96 ? (Math.random() * 2 - 1) * 1.6 : 0;
    data[i] = Math.max(-1, Math.min(1, (white * 0.62 + snap * 0.5) * teeth));
  }
  shredNoiseBuf = buf;
  return buf;
}

/** Mechanical start click + subtle low-frequency shredder motor engagement */
export function playShredStart(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Tactile switch detent click
  const click = ctx.createOscillator();
  const cGain = ctx.createGain();
  click.type = "triangle";
  click.frequency.setValueAtTime(920, now);
  click.frequency.exponentialRampToValueAtTime(310, now + 0.022);
  cGain.gain.setValueAtTime(0.055, now);
  cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
  click.connect(cGain);
  cGain.connect(ctx.destination);
  click.start(now);
  click.stop(now + 0.03);

  // Whisper-quiet precision motor hum (1.3s envelope)
  const motor = ctx.createOscillator();
  const mFilter = ctx.createBiquadFilter();
  const mGain = ctx.createGain();
  motor.type = "sawtooth";
  motor.frequency.setValueAtTime(64, now);
  motor.frequency.linearRampToValueAtTime(106, now + 0.14);
  motor.frequency.setValueAtTime(104, now + 1.15);
  motor.frequency.exponentialRampToValueAtTime(52, now + 1.48);

  mFilter.type = "lowpass";
  mFilter.frequency.setValueAtTime(240, now);

  mGain.gain.setValueAtTime(0.0001, now);
  mGain.gain.linearRampToValueAtTime(0.028, now + 0.12);
  mGain.gain.setValueAtTime(0.024, now + 1.18);
  mGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

  motor.connect(mFilter);
  mFilter.connect(mGain);
  mGain.connect(ctx.destination);
  motor.start(now);
  motor.stop(now + 1.52);
}

/** Crisp cellulose paper slicing burst synced to blade feed progress */
export function playShredSliceGrain(progress: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getShredBuffer(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2400 + progress * 1100 + Math.random() * 450, now);
  bp.Q.setValueAtTime(1.5, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.048, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, Math.random() * 0.35, 0.14);
}

/** Soft airy vapor-complete chime once key is fully revoked */
export function playShredComplete(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(587.33, now);
  osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.036, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

/** Clean ascending pop on Restore */
export function playKeyRestore(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(660, now + 0.075);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}
