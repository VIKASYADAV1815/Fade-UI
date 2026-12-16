"use client";

/**
 * Clean, single-voice thin micrometer tick audio engine for Usage Tier Slider.
 * Zero overlapping bass thocks, 26ms debounce guard against double triggers,
 * crisp high-clarity Leica/Digital-Crown metallic click.
 */

let audioCtx: AudioContext | null = null;
let cachedNoiseBuf: AudioBuffer | null = null;
let lastPlayAt = 0;

function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuf(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuf && cachedNoiseBuf.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuf;
  }
  const len = Math.floor(ctx.sampleRate * 0.014);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  cachedNoiseBuf = buf;
  return buf;
}

export function unlockSliderAudio(): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore autoplay errors
  }
}

function fireCleanTick(pitch: number, gainPeak: number, dur: number): void {
  const ctx = ensureAudio();
  if (!ctx) return;

  const nowMs = performance.now();
  if (nowMs - lastPlayAt < 26) return;
  lastPlayAt = nowMs;

  try {
    const t = ctx.currentTime;

    // Single crystal-clear thin metallic impulse
    const osc = ctx.createOscillator();
    const hp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, t + dur);

    hp.type = "highpass";
    hp.frequency.setValueAtTime(680, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.0008);
    gain.gain.exponentialRampToValueAtTime(0.0015, t + dur + 0.003);

    osc.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);

    // Subtle crisp air-snap transient for physical clarity
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3600, t);
    bp.Q.value = 2.0;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(gainPeak * 0.48, t);
    nGain.gain.exponentialRampToValueAtTime(0.0015, t + 0.009);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);

    osc.start(t);
    noise.start(t);
    osc.stop(t + dur + 0.006);
    noise.stop(t + 0.012);
  } catch {
    // Ignore audio errors
  }
}

/** Crisp major detent tick (same thin voice, slightly clearer & firmer at tier notches) */
export function playDetentSnap(index: number, total: number): void {
  const ratio = total > 1 ? index / (total - 1) : 0.5;
  fireCleanTick(1950 + ratio * 750, 0.22, 0.012);
}

/** Subtle crystal-clear thin micrometer tick between notches */
export function playMicroTick(normPos: number): void {
  fireCleanTick(1680 + normPos * 620, 0.14, 0.009);
}

/** Clean single switch tick on Monthly <-> Annual toggle */
export function playBillingToggle(annual: boolean): void {
  fireCleanTick(annual ? 2350 : 1780, 0.17, 0.011);
}
