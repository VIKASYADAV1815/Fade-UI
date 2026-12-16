let audioCtx: AudioContext | null = null;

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

function withAudio(fn: (ctx: AudioContext) => void) {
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

/** Warm Siri-inspired harmonic lift when starting a live voice turn */
export function playVoiceStart() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    [440, 659.25].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.042, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  });
}

/** Soft descending chime when ending or interrupting a voice session */
export function playVoiceStop() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    [523.25, 392].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.036, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  });
}

/** Delicate tick for quick-prompt pills and state transitions */
export function playVoiceTick(pitch = 720) {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.56, now + 0.02);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  });
}
