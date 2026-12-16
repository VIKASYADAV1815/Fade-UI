"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playDiscardFade,
  playRecordSave,
  playRecordStart,
  playScrubTick,
  playStudioTap,
} from "./audio";

export interface VoiceNoteRecorderProps {
  className?: string;
  /** Accent color for active playback waveform bars & highlight */
  accent?: string;
  /** Enables Web Audio tactile studio acoustics */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion when discarding/deleting a note */
  fadeEnabled?: boolean;
  /** Compact mode for tight catalog tiles */
  compact?: boolean;
  /** Fired when user saves a recorded voice note */
  onSave?: (payload: { durationSec: number; transcript: string }) => void;
}

type RecorderPhase = "idle" | "recording" | "review";
type InputSource = "studio" | "mic";

const BAR_COUNT = 52;
const SPEEDS = [1, 1.5, 2] as const;

const STUDIO_TRANSCRIPT_WORDS = [
  "Let's",
  "ship",
  "the",
  "updated",
  "checkout",
  "flow",
  "tonight,",
  "tighten",
  "the",
  "mobile",
  "padding",
  "by",
  "four",
  "pixels,",
  "and",
  "run",
  "a",
  "final",
  "latency",
  "pass",
  "before",
  "deploying",
  "to",
  "production.",
];

const COMPACT_PREVIEW_BARS = [
  0.18, 0.24, 0.42, 0.65, 0.52, 0.34, 0.78, 0.92, 0.74, 0.48, 0.3, 0.56,
  0.84, 0.68, 0.44, 0.28, 0.62, 0.88, 0.95, 0.72, 0.46, 0.35, 0.58, 0.76,
  0.64, 0.38, 0.22, 0.48, 0.82, 0.9, 0.66, 0.42, 0.32, 0.54, 0.74, 0.58,
  0.36, 0.26, 0.62, 0.86, 0.72, 0.48, 0.3, 0.44, 0.6, 0.38, 0.28, 0.46,
  0.64, 0.42, 0.26, 0.16,
];

function formatClock(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${tenths}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [37, 99, 235];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function VoiceNoteRecorder({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onSave,
}: VoiceNoteRecorderProps) {
  const [phase, setPhase] = useState<RecorderPhase>(compact ? "review" : "idle");
  const [source, setSource] = useState<InputSource>("studio");
  const [paused, setPaused] = useState(false);
  const [durationSec, setDurationSec] = useState(compact ? 6.4 : 0);
  const [peakDb, setPeakDb] = useState(-18);
  const [wordCount, setWordCount] = useState(
    compact ? STUDIO_TRANSCRIPT_WORDS.length : 0
  );

  // Playback state (review phase)
  const [playing, setPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(compact ? 0.38 : 0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const recCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const revCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveTrackRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);

  // Smooth sub-pixel waveform buffers (updated at 60fps with ZERO React array re-render jank)
  const barsRef = useRef<number[]>(
    compact ? [...COMPACT_PREVIEW_BARS] : Array(BAR_COUNT).fill(0.1)
  );
  const scrollFracRef = useRef(0);
  const smoothedAmpRef = useRef(0.14);
  const playProgressRef = useRef(playProgress);
  const soundRef = useRef(soundEnabled);
  const fadeRef = useRef(fadeEnabled);
  const accentRef = useRef(accent);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const fftDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    fadeRef.current = fadeEnabled;
  }, [fadeEnabled]);

  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  useEffect(() => {
    playProgressRef.current = playProgress;
  }, [playProgress]);

  const isDarkSurface = useCallback(() => {
    if (typeof document === "undefined") return false;
    return Boolean(
      shellRef.current?.closest(".dark") ||
        document.documentElement.classList.contains("dark")
    );
  }, []);

  // Live theme observer so shimmer & waveform adapt instantaneously to local/global dark mode
  useEffect(() => {
    const sync = () => setIsDark(isDarkSurface());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    let parent = shellRef.current?.parentElement ?? null;
    let hops = 0;
    while (parent && parent !== document.documentElement && hops < 10) {
      mo.observe(parent, { attributes: true, attributeFilter: ["class"] });
      parent = parent.parentElement;
      hops++;
    }
    return () => mo.disconnect();
  }, [isDarkSurface]);

  const stopMicHardware = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    analyserRef.current = null;
    fftDataRef.current = null;
  }, []);

  useEffect(() => stopMicHardware, [stopMicHardware]);

  // Draw crisp 2.5x DPR sub-pixel scrolling waveform during Recording
  const drawRecordingWaveform = useCallback(
    (isPaused: boolean) => {
      const canvas = recCanvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const dark = isDarkSurface();
      const samples = barsRef.current;
      const count = samples.length;
      const pitch = w / (count - 2);
      const barW = Math.max(2, Math.min(3.2, pitch * 0.44));
      const frac = scrollFracRef.current;
      const midY = h * 0.5;

      for (let i = 0; i < count; i++) {
        const x = (i - 1 - frac) * pitch + pitch * 0.5;
        if (x < -barW || x > w + barW) continue;

        // Smooth edge feathering at left & right boundaries
        const normX = x / w;
        const edgeFade =
          Math.min(1, Math.max(0, normX / 0.1)) *
          Math.min(1, Math.max(0, (1 - normX) / 0.08));

        const amp = samples[i] ?? 0.1;
        const barH = Math.max(4, amp * (h * 0.78));

        // Cohesive studio monochrome waveform: quiet bars soft slate, louder peaks crisp deep ink / brushed silver
        const alpha = edgeFade * (0.22 + amp * 0.62);
        ctx.fillStyle = dark
          ? `rgba(244, 244, 248, ${alpha.toFixed(3)})`
          : `rgba(20, 20, 24, ${alpha.toFixed(3)})`;

        ctx.beginPath();
        ctx.roundRect(x - barW * 0.5, midY - barH * 0.5, barW, barH, barW * 0.5);
        ctx.fill();
      }

      ctx.restore();
    },
    [isDarkSurface]
  );

  // Draw crisp 2.5x DPR scrubbable playback waveform with gentle playhead wave lift
  const drawReviewWaveform = useCallback(
    (progressVal: number) => {
      const canvas = revCanvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const dark = isDarkSurface();
      const samples = barsRef.current;
      const count = samples.length;
      const safeHex =
        accentRef.current && accentRef.current !== "#141416"
          ? accentRef.current
          : "#2563eb";
      const [ar, ag, ab] = hexToRgb(safeHex);

      const pitch = w / count;
      const barW = Math.max(2, Math.min(3, pitch * 0.46));
      const midY = h * 0.5;
      const headX = progressVal * w;

      for (let i = 0; i < count; i++) {
        const x = (i + 0.5) * pitch;
        const ratio = i / Math.max(1, count - 1);
        const played = ratio <= progressVal;

        // Subtle optical wave lift right around the playhead needle
        const distToHead = Math.abs(x - headX);
        const headLift = Math.exp(-(distToHead * distToHead) / 140) * 0.16;

        const amp = Math.min(1, (samples[i] ?? 0.16) + headLift);
        const barH = Math.max(5, amp * (h * 0.86));

        if (played) {
          ctx.fillStyle = `rgba(${ar},${ag},${ab},${(0.82 + headLift).toFixed(3)})`;
        } else {
          ctx.fillStyle = dark
            ? "rgba(255,255,255,0.16)"
            : "rgba(20,20,24,0.14)";
        }

        ctx.beginPath();
        ctx.roundRect(x - barW * 0.5, midY - barH * 0.5, barW, barH, barW * 0.5);
        ctx.fill();
      }

      // Razor-sharp magnetic playhead needle
      ctx.fillStyle = `rgb(${ar},${ag},${ab})`;
      ctx.beginPath();
      ctx.roundRect(Math.max(0.75, Math.min(w - 1.5, headX - 0.75)), 2, 1.5, h - 4, 1);
      ctx.fill();

      ctx.restore();
    },
    [isDarkSurface]
  );

  const startRecording = async () => {
    setMicNotice(null);
    let usingMic = source === "mic";

    if (
      usingMic &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new Ctx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        src.connect(analyser);
        micCtxRef.current = ctx;
        analyserRef.current = analyser;
        fftDataRef.current = new Uint8Array(
          new ArrayBuffer(analyser.frequencyBinCount)
        );
      } catch {
        usingMic = false;
        setSource("studio");
        setMicNotice("Mic unavailable — switched to Studio");
      }
    }

    barsRef.current = Array(BAR_COUNT).fill(0.1);
    scrollFracRef.current = 0;
    smoothedAmpRef.current = 0.14;
    setDurationSec(0);
    setWordCount(0);
    setPaused(false);
    setPlaying(false);
    setPlayProgress(0);
    setCopied(false);
    setPhase("recording");
    if (soundRef.current) playRecordStart();
  };

  // 60fps Sub-Pixel Recording Waveform + Streaming Transcript Loop
  useEffect(() => {
    if (phase !== "recording") return;
    if (paused) {
      drawRecordingWaveform(true);
      return;
    }

    let elapsed = durationSec;
    let lastTick = performance.now();
    let uiClockAccum = 0;
    let rafId = 0;
    const barsPerSec = 13.5;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
      lastTick = now;
      elapsed += dt;
      uiClockAccum += dt;

      // Sample continuous energy smoothly every frame
      let rawEnergy = 0.14;
      const analyser = analyserRef.current;
      const fft = fftDataRef.current;
      if (analyser && fft) {
        analyser.getByteFrequencyData(fft);
        let sum = 0;
        for (let i = 1; i < Math.min(28, fft.length); i++) sum += fft[i];
        rawEnergy = Math.min(0.98, Math.max(0.1, (sum / 27 / 255) * 2.0));
      } else {
        const phrase = Math.sin(elapsed * 2.0) * 0.5 + 0.5;
        const syllable = Math.abs(
          Math.sin(elapsed * 9.6 + Math.cos(elapsed * 3.1))
        );
        const breath = Math.sin(elapsed * 0.85) > -0.7 ? 1 : 0.22;
        rawEnergy = Math.min(
          0.95,
          Math.max(0.1, (0.14 + phrase * 0.34 + syllable * 0.46) * breath)
        );
      }

      // Exponential smoothing for silky acoustic dynamics
      smoothedAmpRef.current +=
        (rawEnergy - smoothedAmpRef.current) * Math.min(1, dt * 15);

      // Advance sub-pixel scroll offset seamlessly
      scrollFracRef.current += dt * barsPerSec;
      while (scrollFracRef.current >= 1) {
        scrollFracRef.current -= 1;
        barsRef.current.shift();
        barsRef.current.push(smoothedAmpRef.current);
      }

      drawRecordingWaveform(false);

      // Update React UI clock, dB readout & streamed words cleanly at ~15fps (zero main-thread choke)
      if (uiClockAccum >= 0.065) {
        uiClockAccum = 0;
        setDurationSec(elapsed);
        setPeakDb(Math.round(-42 + smoothedAmpRef.current * 38));
        const targetWords = Math.min(
          STUDIO_TRANSCRIPT_WORDS.length,
          Math.floor(elapsed * 3.05) + 1
        );
        setWordCount(targetWords);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, paused, drawRecordingWaveform]);

  // Keep review waveform crisp on state / theme / resize changes
  useEffect(() => {
    if (phase !== "review") return;
    drawReviewWaveform(playProgress);
    const canvas = revCanvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() =>
      drawReviewWaveform(playProgressRef.current)
    );
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [phase, playProgress, accent, isDark, drawReviewWaveform]);

  // 60fps smooth playback loop during review phase
  useEffect(() => {
    if (phase !== "review" || !playing) return;
    const totalDur = Math.max(1.8, durationSec);
    const rate = SPEEDS[speedIdx];
    let last = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const next = playProgressRef.current + (dt * rate) / totalDur;
      if (next >= 1) {
        playProgressRef.current = 0;
        setPlayProgress(0);
        setPlaying(false);
        drawReviewWaveform(0);
        return;
      }
      playProgressRef.current = next;
      drawReviewWaveform(next);
      setPlayProgress(next);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, playing, durationSec, speedIdx, drawReviewWaveform]);

  const handleSaveRecording = () => {
    stopMicHardware();
    const finalDur = Math.max(1.2, durationSec);
    const finalWords = Math.max(4, wordCount);
    setDurationSec(finalDur);
    setWordCount(finalWords);
    setPaused(false);
    playProgressRef.current = 0;
    setPlayProgress(0);
    setPlaying(false);
    setPhase("review");
    if (soundRef.current) playRecordSave();
    onSave?.({
      durationSec: finalDur,
      transcript: STUDIO_TRANSCRIPT_WORDS.slice(0, finalWords).join(" "),
    });
  };

  const handleDiscardOrDelete = () => {
    stopMicHardware();
    if (soundRef.current) playDiscardFade();
    if (fadeRef.current && shellRef.current) {
      triggerPixelDispersion({
        element: shellRef.current,
        label: "Voice note",
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 680,
      });
    }
    setPlaying(false);
    setPaused(false);
    playProgressRef.current = 0;
    setPlayProgress(0);
    setDurationSec(0);
    setWordCount(0);
    barsRef.current = Array(BAR_COUNT).fill(0.1);
    setPhase("idle");
  };

  const scrubFromPointer = (clientX: number) => {
    const track = waveTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    playProgressRef.current = ratio;
    drawReviewWaveform(ratio);
    setPlayProgress(ratio);
    if (soundRef.current) playScrubTick(ratio);
  };

  const handleCopyTranscript = () => {
    const text = STUDIO_TRANSCRIPT_WORDS.slice(0, Math.max(1, wordCount)).join(" ");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    if (soundRef.current) playStudioTap(840);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const activeAccent =
    accent && accent !== "#141416" ? accent : "#2563eb";
  const visibleWords = STUDIO_TRANSCRIPT_WORDS.slice(0, wordCount);
  const activeSpokenIdx =
    phase === "review" && (playing || playProgress > 0)
      ? Math.min(
          visibleWords.length - 1,
          Math.floor(playProgress * visibleWords.length)
        )
      : -1;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[404px] font-sans select-none",
        className
      )}
    >
      {/* DOUBLE-BEZEL MATTE HARDWARE CHASSIS */}
      <motion.div
        ref={shellRef}
        layout
        transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.85 }}
        className="rounded-[17px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.06] dark:bg-[#0e0e11] dark:ring-0"
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.85 }}
          className="relative overflow-hidden rounded-[13px] bg-white shadow-[0_8px_24px_-14px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.05)] dark:bg-[#141416] dark:shadow-none"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {/* === STATE 1: IDLE TRIGGER DOCK === */}
            {phase === "idle" && (
              <motion.div
                key="phase-idle"
                layout
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between gap-3 px-3.5 py-3"
              >
                <button
                  type="button"
                  onClick={startRecording}
                  className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left outline-none"
                >
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#f4f4f6] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(15,23,42,0.08)] transition-transform duration-150 group-active:translate-y-[1px] dark:bg-[#1c1c22] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <span className="size-3 rounded-full bg-rose-500 transition-transform duration-200 group-hover:scale-110" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium tracking-[-0.015em] text-foreground">
                      Record voice note
                    </div>
                    <div className="truncate text-[11px] font-normal text-muted-foreground/80">
                      {micNotice ??
                        (source === "mic"
                          ? "Live browser microphone FFT"
                          : "Instant studio speech & transcript")}
                    </div>
                  </div>
                </button>

                {/* Gliding Studio vs Mic Switcher */}
                <div className="relative inline-flex shrink-0 items-center rounded-[8px] bg-[#f4f4f6] p-0.5 dark:bg-[#0f0f12]">
                  {(
                    [
                      { id: "studio" as const, label: "Studio" },
                      { id: "mic" as const, label: "Mic" },
                    ] as const
                  ).map((opt) => {
                    const active = source === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSource(opt.id);
                          setMicNotice(null);
                          if (soundRef.current) playStudioTap(740);
                        }}
                        className={cn(
                          "relative inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10.5px] font-medium transition-colors",
                          active
                            ? "text-foreground"
                            : "text-muted-foreground/75 hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="voice-source-pill"
                            transition={{
                              type: "spring",
                              stiffness: 460,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#23232c] dark:shadow-none"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1">
                          {opt.id === "mic" && (
                            <Mic className="size-2.5" strokeWidth={2} />
                          )}
                          <span>{opt.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* === STATE 2: 60FPS SUB-PIXEL RECORDING + METALLIC SHIMMER TRANSCRIPT === */}
            {phase === "recording" && (
              <motion.div
                key="phase-recording"
                layout
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-3 p-3.5"
              >
                {/* Top Status with Calibrated Metallic Text Shimmer */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-2 rounded-full bg-rose-500 transition-opacity",
                        !paused && "animate-pulse"
                      )}
                    />
                    {paused ? (
                      <span className="text-[12px] font-medium tracking-[-0.012em] text-muted-foreground">
                        Paused
                      </span>
                    ) : (
                      <motion.span
                        animate={{
                          backgroundPosition: ["180% 0%", "-180% 0%"],
                        }}
                        transition={{
                          duration: 2.4,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        style={{
                          backgroundImage: isDark
                            ? "linear-gradient(110deg, #8e8e98 32%, #ffffff 50%, #8e8e98 68%)"
                            : "linear-gradient(110deg, #18181b 32%, #a1a1aa 50%, #18181b 68%)",
                          backgroundSize: "240% 100%",
                          WebkitBackgroundClip: "text",
                          backgroundClip: "text",
                          color: "transparent",
                        }}
                        className="text-[12px] font-medium tracking-[-0.012em]"
                      >
                        Listening &amp; transcribing
                      </motion.span>
                    )}
                    <span className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-[#1c1c22]">
                      {peakDb} dB
                    </span>
                  </div>
                  <span className="text-[12.5px] font-medium tracking-[-0.01em] text-foreground tabular-nums">
                    {formatClock(durationSec)}
                  </span>
                </div>

                {/* 60fps Sub-Pixel Scrolling HiDPI Acoustic Waveform Canvas */}
                <div className="relative h-[50px] w-full overflow-hidden rounded-[10px] bg-[#f6f6f8] px-1 dark:bg-[#1b1b21]">
                  <canvas
                    ref={recCanvasRef}
                    className="pointer-events-none block size-full"
                  />
                </div>

                {/* Live Blur-Fade Streaming Transcript with Subtle Traveling Top Shimmer */}
                <div className="relative min-h-[46px] overflow-hidden rounded-[10px] bg-[#f6f6f8]/80 px-3 py-2.5 text-[12px] leading-[1.55] font-normal text-foreground/88 dark:bg-[#18181e]">
                  {!paused && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ x: ["-100%", "220%"] }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      style={{
                        background:
                          "linear-gradient(90deg, transparent 0%, rgba(148,163,184,0.28) 50%, transparent 100%)",
                      }}
                      className="pointer-events-none absolute top-0 left-0 h-px w-[45%]"
                    />
                  )}
                  {visibleWords.length === 0 ? (
                    <span className="text-muted-foreground/65">Listening...</span>
                  ) : (
                    <p className="m-0 flex flex-wrap gap-x-1">
                      {visibleWords.map((w, idx) => (
                        <motion.span
                          key={`rec-w-${idx}`}
                          initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          {w}
                        </motion.span>
                      ))}
                    </p>
                  )}
                </div>

                {/* Hardware Action Footer */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleDiscardOrDelete}
                    title="Discard recording"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-rose-500 dark:hover:bg-[#1c1c22]"
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.8} />
                    <span>Discard</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPaused((p) => !p);
                        if (soundRef.current) playStudioTap(paused ? 720 : 560);
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f4f4f6] px-2.5 text-[11.5px] font-medium text-foreground transition-colors hover:bg-[#eaeaef] dark:bg-[#1c1c22] dark:hover:bg-[#23232c]"
                    >
                      {paused ? (
                        <>
                          <Play className="size-3 fill-current" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="size-3 fill-current" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveRecording}
                      style={{ backgroundColor: activeAccent }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[11.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-opacity hover:opacity-92"
                    >
                      <Square className="size-2.5 fill-current" />
                      <span>Finish</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* === STATE 3: 60FPS SCRUBBABLE WAVEFORM REVIEW + SYNCED TRANSCRIPT === */}
            {phase === "review" && (
              <motion.div
                key="phase-review"
                layout
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-3 p-3.5"
              >
                {/* Playback Header: Play Button + 60fps Scrubbable Canvas Waveform + Clock */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying((p) => !p);
                      if (soundRef.current) playStudioTap(playing ? 580 : 760);
                    }}
                    style={{ backgroundColor: activeAccent }}
                    aria-label={playing ? "Pause voice note" : "Play voice note"}
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform active:scale-95"
                  >
                    {playing ? (
                      <Pause className="size-3.5 fill-current" />
                    ) : (
                      <Play className="size-3.5 translate-x-[0.5px] fill-current" />
                    )}
                  </button>

                  {/* 60fps Drag-to-Scrub HiDPI Canvas Waveform */}
                  <div
                    ref={waveTrackRef}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      scrubbingRef.current = true;
                      scrubFromPointer(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (!scrubbingRef.current) return;
                      scrubFromPointer(e.clientX);
                    }}
                    onPointerUp={() => {
                      scrubbingRef.current = false;
                    }}
                    onPointerCancel={() => {
                      scrubbingRef.current = false;
                    }}
                    className="relative h-[42px] flex-1 cursor-ew-resize touch-none"
                  >
                    <canvas
                      ref={revCanvasRef}
                      className="pointer-events-none block size-full"
                    />
                  </div>

                  <span className="shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                    {formatClock(playProgress * durationSec)}
                  </span>
                </div>

                {/* Synchronized Transcript with Active Word Highlight */}
                {!compact && (
                  <div className="rounded-[10px] bg-[#f6f6f8] px-3 py-2.5 text-[12px] leading-[1.55] font-normal text-muted-foreground dark:bg-[#1b1b21]">
                    <p className="m-0">
                      {visibleWords.map((w, idx) => {
                        const isActiveWord = idx === activeSpokenIdx;
                        const isPassed =
                          activeSpokenIdx >= 0 && idx < activeSpokenIdx;
                        return (
                          <span
                            key={`rev-w-${idx}`}
                            style={
                              isActiveWord ? { color: activeAccent } : undefined
                            }
                            className={cn(
                              "transition-colors duration-150",
                              isActiveWord
                                ? "font-medium"
                                : isPassed || activeSpokenIdx === -1
                                  ? "text-foreground/88"
                                  : "text-muted-foreground/65"
                            )}
                          >
                            {w}
                            {idx < visibleWords.length - 1 ? " " : ""}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                )}

                {/* Clean Utility Bar: Speed · Copy Transcript · Delete (Fade FX) */}
                {!compact && (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSpeedIdx((i) => (i + 1) % SPEEDS.length);
                          if (soundRef.current) playStudioTap(800);
                        }}
                        className="inline-flex h-7 cursor-pointer items-center rounded-[7px] bg-[#f4f4f6] px-2 text-[10.5px] font-medium text-foreground tabular-nums transition-colors hover:bg-[#eaeaef] dark:bg-[#1c1c22] dark:hover:bg-[#23232c]"
                      >
                        {SPEEDS[speedIdx]}×
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyTranscript}
                        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f4f4f6] px-2.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#eaeaef] dark:bg-[#1c1c22] dark:hover:bg-[#23232c]"
                      >
                        {copied ? (
                          <>
                            <Check
                              className="size-3 text-emerald-500"
                              strokeWidth={2.2}
                            />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3 opacity-70" strokeWidth={1.8} />
                            <span>Copy text</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleDiscardOrDelete}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-rose-500 dark:hover:bg-[#1c1c22]"
                    >
                      <Trash2 className="size-3" strokeWidth={1.85} />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}
