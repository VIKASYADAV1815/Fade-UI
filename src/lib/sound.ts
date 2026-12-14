"use client";

/**
 * Mobile-safe Web Audio micro-acoustics engine.
 * Unlocks AudioContext synchronously on first touch/pointer/keydown gesture
 * so iOS Safari and Android Chrome play crisp tactile ticks without drops.
 */

export type TactileSoundKind = "tap" | "tick" | "toggleOn" | "toggleOff" | "morph" | "copy";

let audioCtx: AudioContext | null = null;
let unlocked = false;
let soundEnabled = true;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

export function unlockAudio(): void {
  if (unlocked && audioCtx?.state === "running") return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0);
    if (ctx.state !== "running") {
      void ctx.resume();
    }
    unlocked = true;
  } catch {
    // Ignore autoplay restriction errors until next user gesture
  }
}

if (typeof window !== "undefined") {
  const handleGesture = () => {
    unlockAudio();
    if (audioCtx?.state === "running") {
      window.removeEventListener("touchstart", handleGesture);
      window.removeEventListener("touchend", handleGesture);
      window.removeEventListener("pointerdown", handleGesture);
      window.removeEventListener("keydown", handleGesture);
    }
  };
  window.addEventListener("touchstart", handleGesture, { passive: true });
  window.addEventListener("touchend", handleGesture, { passive: true });
  window.addEventListener("pointerdown", handleGesture, { passive: true });
  window.addEventListener("keydown", handleGesture, { passive: true });
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function schedule(fn: (ctx: AudioContext, now: number) => void): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    fn(ctx, ctx.currentTime);
    return;
  }

  void ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") {
        fn(ctx, ctx.currentTime);
      }
    })
    .catch(() => {});
}

export function playSound(kind: TactileSoundKind): void {
  schedule((ctx, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (kind) {
      case "tick": {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.018);
        gain.gain.setValueAtTime(0.028, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
        osc.start(now);
        osc.stop(now + 0.022);
        break;
      }
      case "tap": {
        osc.type = "sine";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        osc.start(now);
        osc.stop(now + 0.04);
        break;
      }
      case "toggleOn": {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.055);
        break;
      }
      case "toggleOff": {
        osc.type = "sine";
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.042);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
        osc.start(now);
        osc.stop(now + 0.052);
        break;
      }
      case "morph": {
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(610, now + 0.065);
        gain.gain.setValueAtTime(0.036, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case "copy": {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.045);
        gain.gain.setValueAtTime(0.042, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
    }
  });
}
