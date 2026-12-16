"use client";

/**
 * Pure Web Audio API tension, ratchet & vapor-shatter synthesizer
 * for Kinetic Hold-to-Delete. Zero external audio files.
 */

let ctxRef: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctxRef) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctxRef = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctxRef.state === "suspended") {
    void ctxRef.resume().catch(() => {});
  }
  return ctxRef;
}

/** Mechanical Swiss-watch ratchet click that pitches smoothly upward with hold progress (0..1) */
export function playRatchetTick(progress: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";

  const baseFreq = 460 + progress * 780;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, now + 0.018);

  const vol = 0.02 + progress * 0.022;
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.025);
}

/** Soft descending unwind click when user releases early */
export function playSpringRecoil(progress: number): void {
  const ctx = getCtx();
  if (!ctx || progress < 0.06) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520 + progress * 240, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.09);

  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}

/** Resonant sub-thud + fine crystalline vapor hiss on 100% disintegration */
export function playVaporDetonate(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Tight muted sub-bass detent thud
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(155, now);
  sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);
  subGain.gain.setValueAtTime(0.095, now);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.2);

  // 2. Band-pass filtered micro-grain vapor hiss (pixel dispersion sound)
  const bufLen = Math.floor(ctx.sampleRate * 0.24);
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.8);
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(920, now + 0.22);
  filter.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.055, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);

  src.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  src.start(now);
}

/** Soft ascending harmonic shimmer when restoring a deleted resource */
export function playRestoreChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  [523.25, 659.25].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const t0 = now + idx * 0.045;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.036, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.15);
  });
}
