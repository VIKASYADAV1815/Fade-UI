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

/** Crisp tactile tick for sentence selection and rewrite tone clicks */
export function playRewriteTick(pitch = 780) {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.58, now + 0.018);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.048, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.025);
  });
}

/** Warm open-fifth settle chime when accepting a rewrite */
export function playRewriteAccept() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.042, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  });
}

/** Soft low breath when discarding or undoing a draft */
export function playRewriteDiscard() {
  withAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(295, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.072);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.048, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.078);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  });
}
