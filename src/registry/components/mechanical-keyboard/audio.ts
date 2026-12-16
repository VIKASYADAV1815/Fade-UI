let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function runWithAudio(fn: (ctx: AudioContext) => void) {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "running") {
    fn(ctx);
    return;
  }
  void ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") fn(ctx);
    })
    .catch(() => {});
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.pow(1 - i / len, 1.9);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export type SwitchProfile = "alpha" | "mod" | "space";
export type SwitchFeel = "thock" | "tactile" | "linear";

/**
 * Laptop-Speaker-Tuned Mechanical PBT Keyboard Switch Synthesizer
 * Tuned directly in the audible 260Hz-4800Hz mechanical sweet spot so every
 * keystroke has unmistakable physical PBT thock, click-bar snap, and housing clack.
 */
export function playMechanicalSound(
  pitchJitter = 0,
  profile: SwitchProfile = "alpha",
  feel: SwitchFeel = "thock",
  volume = 1
) {
  if (volume <= 0.01) return;

  runWithAudio((ctx) => {
    try {
      const t = ctx.currentTime;
      const sizeMult =
        profile === "space" ? 0.72 : profile === "mod" ? 0.88 : 1.0;
      const feelMult =
        feel === "thock" ? 0.9 : feel === "tactile" ? 1.14 : 0.96;
      const mult = sizeMult * feelMult * (1 + pitchJitter);
      const v = Math.min(1, Math.max(0.15, volume));

      const bottomOffset = feel === "tactile" ? 0.0038 : 0;

      // Crisp pre-travel tactile leaf snap (Holy Panda / Clicky bump)
      if (feel === "tactile") {
        const leaf = ctx.createOscillator();
        const leafGain = ctx.createGain();
        leaf.type = "triangle";
        leaf.frequency.setValueAtTime(4100 * mult, t);
        leaf.frequency.exponentialRampToValueAtTime(1400 * mult, t + 0.007);
        leafGain.gain.setValueAtTime(0.001, t);
        leafGain.gain.linearRampToValueAtTime(0.38 * v, t + 0.0008);
        leafGain.gain.exponentialRampToValueAtTime(0.002, t + 0.009);
        leaf.connect(leafGain);
        leafGain.connect(ctx.destination);
        leaf.start(t);
        leaf.stop(t + 0.011);
      }

      const tb = t + bottomOffset;

      // 1. Marbly Woody PBT Bottom-Out Body (clearly audible on laptop & headphone speakers)
      const body = ctx.createOscillator();
      const bodyFilter = ctx.createBiquadFilter();
      const bodyGain = ctx.createGain();

      body.type = feel === "linear" ? "sine" : "triangle";
      body.frequency.setValueAtTime((feel === "thock" ? 440 : 540) * mult, tb);
      body.frequency.exponentialRampToValueAtTime(145 * mult, tb + 0.036);

      bodyFilter.type = "lowpass";
      bodyFilter.frequency.setValueAtTime((feel === "thock" ? 1600 : 2200) * mult, tb);
      bodyFilter.frequency.exponentialRampToValueAtTime(280, tb + 0.036);
      bodyFilter.Q.value = feel === "thock" ? 4.2 : 2.8;

      const bodyVol =
        (profile === "space" ? 0.68 : feel === "linear" ? 0.44 : 0.6) * v;
      bodyGain.gain.setValueAtTime(0.001, tb);
      bodyGain.gain.linearRampToValueAtTime(bodyVol, tb + 0.0015);
      bodyGain.gain.exponentialRampToValueAtTime(0.003, tb + 0.044);

      body.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(ctx.destination);

      // 2. Crisp Keycap Stem Snap
      const snap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snap.type = "triangle";
      snap.frequency.setValueAtTime(
        (feel === "tactile" ? 3100 : feel === "thock" ? 2150 : 1650) * mult,
        tb
      );
      snap.frequency.exponentialRampToValueAtTime(620 * mult, tb + 0.011);

      const snapVol =
        (feel === "tactile" ? 0.38 : feel === "thock" ? 0.3 : 0.16) * v;
      snapGain.gain.setValueAtTime(0.001, tb);
      snapGain.gain.linearRampToValueAtTime(snapVol, tb + 0.001);
      snapGain.gain.exponentialRampToValueAtTime(0.003, tb + 0.014);

      snap.connect(snapGain);
      snapGain.connect(ctx.destination);

      // 3. Switch Housing Mechanical Clack Noise Burst
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);

      const noiseBand = ctx.createBiquadFilter();
      noiseBand.type = "bandpass";
      noiseBand.frequency.setValueAtTime(
        (feel === "tactile" ? 3500 : feel === "thock" ? 2450 : 1850) * mult,
        tb
      );
      noiseBand.Q.value = 1.6;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(
        (feel === "linear" ? 0.24 : 0.44) * v,
        tb
      );
      noiseGain.gain.exponentialRampToValueAtTime(0.003, tb + 0.022);

      noise.connect(noiseBand);
      noiseBand.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      body.start(tb);
      snap.start(tb);
      noise.start(tb);

      body.stop(tb + 0.05);
      snap.stop(tb + 0.018);
      noise.stop(tb + 0.026);
    } catch {
      // Ignore audio context errors
    }
  });
}

/** Crisp soft PBT upstroke top-out return clack */
export function playMechanicalRelease(volume = 1, feel: SwitchFeel = "thock") {
  if (volume <= 0.01) return;

  runWithAudio((ctx) => {
    try {
      const t = ctx.currentTime;
      const v = Math.min(1, Math.max(0.15, volume));

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(feel === "thock" ? 1350 : 1750, t);
      osc.frequency.exponentialRampToValueAtTime(480, t + 0.011);
      gain.gain.setValueAtTime(0.12 * v, t);
      gain.gain.exponentialRampToValueAtTime(0.002, t + 0.014);
      osc.connect(gain);
      gain.connect(ctx.destination);

      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(feel === "thock" ? 2700 : 3600, t);
      bp.Q.value = 1.8;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.11 * v, t);
      nGain.gain.exponentialRampToValueAtTime(0.002, t + 0.012);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);

      osc.start(t);
      noise.start(t);
      osc.stop(t + 0.016);
      noise.stop(t + 0.015);
    } catch {
      // Ignore audio errors
    }
  });
}

/** Machined CNC aluminum rotary encoder detent click */
export function playEncoderClick(levelNorm: number, volume = 1) {
  if (volume <= 0.01) return;

  runWithAudio((ctx) => {
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const f = 1750 + levelNorm * 850;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.011);
      gain.gain.setValueAtTime(0.22 * Math.max(0.3, volume), t);
      gain.gain.exponentialRampToValueAtTime(0.002, t + 0.014);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.016);
    } catch {
      // Ignore audio errors
    }
  });
}
