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

/** Subtle iOS Taptic UI click for opening settings or toggling the mic switch */
export function playSiriTick(pitch = 920) {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.54, now + 0.016);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  });
}

/** Delicate iOS Siri-inspired ascending two-tone glass chime on Ask / Wake */
export function playSiriWake() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    const notes = [
      { freq: 466.16, delay: 0, peak: 0.034 }, // Bb4
      { freq: 622.25, delay: 0.075, peak: 0.038 }, // Eb5
    ];

    notes.forEach(({ freq, delay, peak }) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const overtone = ctx.createOscillator();
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, t);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(peak, t + 0.014);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.linearRampToValueAtTime(peak * 0.22, t + 0.01);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g1);
      overtone.connect(g2);
      g1.connect(ctx.destination);
      g2.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.3);
      overtone.stop(t + 0.18);
    });
  });
}

/** Soft descending settle tone when turning off mic or closing */
export function playSiriSettle() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    [523.25, 392.0].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.026, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  });
}
