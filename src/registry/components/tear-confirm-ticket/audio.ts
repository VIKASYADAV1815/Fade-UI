let audioCtx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
let lastSnapTime = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function runWithAudio(fn: (ctx: AudioContext) => void) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx
      .resume()
      .then(() => fn(ctx))
      .catch(() => {});
    return;
  }
  fn(ctx);
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  // Crisp paper-fiber granular noise (subtle micro-impulses layered over white noise)
  for (let i = 0; i < len; i++) {
    const grain = Math.random() > 0.72 ? 1.35 : 0.7;
    ch[i] = (Math.random() * 2 - 1) * grain;
  }
  noiseBuf = buf;
  return buf;
}

/**
 * Single micro-perforation tooth snapping open as user drags along the seam.
 * Uses dual-bandpass filtered noise bursts tuned to crisp heavy cardstock (1.6kHz–4.6kHz).
 */
export function playFiberSnap(progress: number, velocity = 1) {
  const nowMs = performance.now();
  if (nowMs - lastSnapTime < 22) return;
  lastSnapTime = nowMs;

  runWithAudio((ctx) => {
    const now = ctx.currentTime;
    const clampedP = Math.max(0, Math.min(1, progress));
    const velGain = Math.max(0.55, Math.min(1.25, velocity));

    // Layer 1: Crisp cardstock fiber tear burst
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    // Pitch subtly tightens as fewer perforation bridges remain under tension
    bp.frequency.setValueAtTime(
      2100 + clampedP * 1150 + (Math.random() - 0.5) * 280,
      now
    );
    bp.Q.setValueAtTime(1.65, now);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(950, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.32 * velGain, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    src.connect(bp);
    bp.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(now, Math.random() * 0.06, 0.032);

    // Layer 2: Tiny tactile bridge pop
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520 + clampedP * 180, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.014);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.085 * velGain, now + 0.0012);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.018);
  });
}

/**
 * Clean final detachment rip + calm crystalline confirmation resonance.
 */
export function playFinalTear() {
  runWithAudio((ctx) => {
    const now = ctx.currentTime;

    // Sharp final rip sweep
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1850, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.075);
    bp.Q.setValueAtTime(1.2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.42, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);

    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now, 0, 0.095);

    // Subtle two-note harmonic seal chime right after separation
    const notes = [659.25, 987.77]; // E5 -> B5 open fifth
    notes.forEach((freq, i) => {
      const t = now + 0.055 + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(i === 0 ? 0.075 : 0.06, t + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      osc.connect(ng);
      ng.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  });
}

/**
 * Soft elastic cardstock flex-back when released before tear threshold.
 */
export function playPaperRecoil() {
  runWithAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.065);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  });
}

/**
 * Crisp ticket re-issue micro-tick.
 */
export function playPassReset() {
  runWithAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.05);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  });
}
