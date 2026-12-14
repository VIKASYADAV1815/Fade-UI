let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.pow(1 - i / len, 1.8);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export type SwitchProfile = "alpha" | "mod" | "space";
export type SwitchFeel = "thock" | "tactile" | "linear";

/**
 * Multi-Profile Mechanical Switch Synthesizer
 * - thock: deep woody PBT Boba U4T bottom-out
 * - tactile: crisp Holy Panda click-bump + snappy transient
 * - linear: muted silky lubed cream switch
 */
export function playMechanicalSound(
  pitchJitter = 0,
  profile: SwitchProfile = "alpha",
  feel: SwitchFeel = "thock",
  volume = 1
) {
  const ctx = getCtx();
  if (!ctx || volume <= 0.01) return;

  try {
    const t = ctx.currentTime;
    const sizeMult =
      profile === "space" ? 0.66 : profile === "mod" ? 0.84 : 1.0;
    const feelMult =
      feel === "thock" ? 0.86 : feel === "tactile" ? 1.15 : 0.94;
    const mult = sizeMult * feelMult * (1 + pitchJitter);
    const v = Math.min(1, Math.max(0.1, volume));

    // 1. Resonant Bottom-Out Body
    const thockOsc = ctx.createOscillator();
    const thockFilter = ctx.createBiquadFilter();
    const thockGain = ctx.createGain();

    thockOsc.type = feel === "linear" ? "sine" : "triangle";
    thockOsc.frequency.setValueAtTime(290 * mult, t);
    thockOsc.frequency.exponentialRampToValueAtTime(54 * mult, t + 0.042);

    thockFilter.type = "lowpass";
    thockFilter.frequency.setValueAtTime(
      (feel === "thock" ? 820 : 1200) * mult,
      t
    );
    thockFilter.frequency.exponentialRampToValueAtTime(135, t + 0.042);
    thockFilter.Q.value = feel === "thock" ? 5.2 : 3.2;

    const bodyVol =
      (profile === "space" ? 0.62 : feel === "linear" ? 0.28 : 0.48) * v;
    thockGain.gain.setValueAtTime(0.001, t);
    thockGain.gain.linearRampToValueAtTime(bodyVol, t + 0.002);
    thockGain.gain.exponentialRampToValueAtTime(0.004, t + 0.052);

    thockOsc.connect(thockFilter);
    thockFilter.connect(thockGain);
    thockGain.connect(ctx.destination);

    // 2. Tactile Leaf Click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();

    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(
      (feel === "tactile" ? 3100 : 2100) * mult,
      t
    );
    clickOsc.frequency.exponentialRampToValueAtTime(580 * mult, t + 0.011);

    const clickVol =
      (feel === "tactile" ? 0.36 : feel === "thock" ? 0.2 : 0.08) * v;
    clickGain.gain.setValueAtTime(0.001, t);
    clickGain.gain.linearRampToValueAtTime(clickVol, t + 0.001);
    clickGain.gain.exponentialRampToValueAtTime(0.003, t + 0.014);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);

    // 3. Keycap Stem Transient Noise
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const noiseBand = ctx.createBiquadFilter();
    noiseBand.type = "bandpass";
    noiseBand.frequency.setValueAtTime(
      (feel === "tactile" ? 3400 : 2200) * mult,
      t
    );
    noiseBand.Q.value = 1.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(
      (feel === "linear" ? 0.14 : 0.3) * v,
      t
    );
    noiseGain.gain.exponentialRampToValueAtTime(0.004, t + 0.026);

    noise.connect(noiseBand);
    noiseBand.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    thockOsc.start(t);
    clickOsc.start(t);
    noise.start(t);

    thockOsc.stop(t + 0.06);
    clickOsc.stop(t + 0.02);
    noise.stop(t + 0.032);
  } catch {
    // Ignore audio context errors
  }
}

export function playMechanicalRelease(volume = 1) {
  const ctx = getCtx();
  if (!ctx || volume <= 0.01) return;

  try {
    const t = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(3400, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065 * volume, t);
    gain.gain.exponentialRampToValueAtTime(0.003, t + 0.014);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);

    noise.start(t);
    noise.stop(t + 0.018);
  } catch {
    // Ignore audio errors
  }
}
