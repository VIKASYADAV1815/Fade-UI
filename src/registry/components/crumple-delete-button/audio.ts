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

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 0.45);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Crisp high-frequency paper fiber impulse noise
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // Sparse sharp spikes imitate real cellulose crease snaps
    const spike = Math.random() > 0.965 ? (Math.random() * 2 - 1) * 1.9 : 0;
    data[i] = Math.max(-1, Math.min(1, white * 0.55 + spike));
  }
  noiseBuf = buf;
  return buf;
}

/** Realistic cellulose paper crinkle burst scaled by crumple intensity [0..1] */
export function playPaperCrinkle(intensity = 0.6): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const clamped = Math.max(0.15, Math.min(1, intensity));

  // Two slightly staggered micro-creases for authentic multi-fold texture
  const offsets = [0, 0.024];
  offsets.forEach((off, idx) => {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200 + clamped * 2100 + idx * 540, now + off);
    bp.Q.setValueAtTime(1.65 + idx * 0.6, now + off);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1150, now + off);

    const gain = ctx.createGain();
    const peak = (0.045 + clamped * 0.055) * (idx === 0 ? 1 : 0.68);
    gain.gain.setValueAtTime(0.0001, now + off);
    gain.gain.linearRampToValueAtTime(peak, now + off + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.055 + clamped * 0.028);

    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);

    const startOffset = Math.random() * 0.25;
    src.start(now + off, startOffset, 0.095);
  });
}

/** Soft paper unfold recoil when user releases before full crumple */
export function playPaperUncrumple(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const lp = ctx.createBiquadFilter();
  lp.type = "bandpass";
  lp.frequency.setValueAtTime(1700, now);
  lp.frequency.exponentialRampToValueAtTime(750, now + 0.09);
  lp.Q.setValueAtTime(1.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.04, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

  src.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0.04, 0.12);
}

/** Light upward air-flick whoosh when the crumpled ball launches */
export function playPaperToss(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(620, now);
  bp.frequency.exponentialRampToValueAtTime(1950, now + 0.075);
  bp.frequency.exponentialRampToValueAtTime(480, now + 0.15);
  bp.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, 0.1, 0.17);
}

/** Crisp matte hinge lift click when the dustbin lid opens */
export function playBinLidOpen(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(360, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.042);
  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.052);
}

/** Realistic muffled rim-bounce impact when crumpled paper hits open lid / inner wall */
export function playBinRimBounce(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Hollow resonant thump
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(245, now);
  osc.frequency.exponentialRampToValueAtTime(108, now + 0.068);
  gain.gain.setValueAtTime(0.072, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.076);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);

  // Quick paper tap layer
  playPaperCrinkle(0.42);
}

/** Weighted lid snap-shut with tiny secondary micro-bounce */
export function playBinLidClose(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const hits = [
    { off: 0, freq: 185, peak: 0.078, dur: 0.055 },
    { off: 0.082, freq: 220, peak: 0.028, dur: 0.032 },
  ];

  hits.forEach(({ off, freq, peak, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + off);
    osc.frequency.exponentialRampToValueAtTime(76, now + off + dur);
    gain.gain.setValueAtTime(peak, now + off);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + off);
    osc.stop(now + off + dur + 0.005);
  });
}

/** Gentle tactile chime on Undo / Restore */
export function playRestorePop(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(720, now + 0.065);
  gain.gain.setValueAtTime(0.042, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);
}
