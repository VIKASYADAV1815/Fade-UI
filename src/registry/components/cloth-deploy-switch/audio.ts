"use client";

import { isSoundEnabled, unlockAudio } from "@/lib/sound";

let ctxRef: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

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

function getFabricNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 0.3);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // Soft pink-ish woven cloth rustle
    last = last * 0.62 + white * 0.38;
    data[i] = last;
  }
  noiseBuf = buf;
  return buf;
}

/** Soft woven grip touch when grabbing the cloth pull-tab */
export function playFabricGrab(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getFabricNoise(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(1450, now);
  bp.Q.setValueAtTime(1.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.036, now + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0, 0.055);
}

/** Progressive Swiss mechanical detent notch click (stage 1=Build, 2=Verify, 3=Ship armed) */
export function playDetentClick(stage: 1 | 2 | 3): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const baseFreq = stage === 1 ? 680 : stage === 2 ? 860 : 1080;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.42, now + 0.026);

  gain.gain.setValueAtTime(0.046 + stage * 0.008, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.034);
}

/** Soft elastic fabric whip-back swoosh when released before threshold */
export function playClothSnapBack(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getFabricNoise(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(980, now);
  bp.frequency.exponentialRampToValueAtTime(2150, now + 0.055);
  bp.frequency.exponentialRampToValueAtTime(640, now + 0.13);
  bp.Q.setValueAtTime(1.5, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.052, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0.02, 0.15);
}

/** Satisfying mechanical latch unhook + upward reel retract */
export function playLatchRelease(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Crisp metallic latch unhook
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.058);

  // Quick upward cloth zip-retract
  const src = ctx.createBufferSource();
  src.buffer = getFabricNoise(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.setValueAtTime(1200, now + 0.02);
  hp.frequency.exponentialRampToValueAtTime(2900, now + 0.16);
  hp.Q.setValueAtTime(1.9, now + 0.02);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, now + 0.02);
  nGain.gain.linearRampToValueAtTime(0.042, now + 0.06);
  nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
  src.connect(hp);
  hp.connect(nGain);
  nGain.connect(ctx.destination);
  src.start(now + 0.02, 0.04, 0.2);
}

/** Calm dual-harmonic confirmation chord when deployment goes Live */
export function playDeployLiveChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [
    { freq: 523.25, off: 0, dur: 0.18 },
    { freq: 659.25, off: 0.065, dur: 0.24 },
  ];
  notes.forEach(({ freq, off, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + off);
    gain.gain.setValueAtTime(0.0001, now + off);
    gain.gain.linearRampToValueAtTime(0.042, now + off + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + off);
    osc.stop(now + off + dur + 0.01);
  });
}
