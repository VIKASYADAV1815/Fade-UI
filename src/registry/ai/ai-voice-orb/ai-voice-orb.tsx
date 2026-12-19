"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Mic, Square, Terminal, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playVoiceStart, playVoiceStop, playVoiceTick } from "./audio";
import { hexToNormalizedRgb, VoiceOrbGL } from "./orb-shader";

export type VoiceOrbPhase = "idle" | "listening" | "thinking" | "speaking";

export interface AiVoiceOrbProps {
  accent?: string;
  fadeEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onTranscript?: (payload: { user: string; reply: string }) => void;
  className?: string;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const STREAM_EASE = [0.16, 1, 0.3, 1] as const;

const SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 290,
  damping: 26,
  mass: 0.85,
};

const DITHER_3X3 = [0, 0.14, 0.28, 0.42, 0.1, 0.56, 0.24, 0.48, 0.34];

function PixelDitherPulse({
  color,
  size = 9,
}: {
  color: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid shrink-0 grid-cols-3 gap-[1.2px]"
    >
      {DITHER_3X3.map((delay, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.16, 0.96, 0.16] }}
          transition={{
            duration: 1.0,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ backgroundColor: color }}
          className="rounded-[0.6px]"
        />
      ))}
    </span>
  );
}

function CalibratedShimmer({
  text,
  isDark,
}: {
  text: string;
  isDark: boolean;
}) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.65, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #6b7280 28%, #f8fafc 50%, #6b7280 72%)"
          : "linear-gradient(100deg, #94a3b8 28%, #0f172a 50%, #94a3b8 72%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className="text-[12px] font-medium tracking-[-0.01em]"
    >
      {text}
    </motion.span>
  );
}

/** Silky per-word blur-fade reveal (quotes stick to first/last word so they never float) */
function StreamCaption({
  id,
  text,
  wordStep = 0.036,
  quoted = false,
}: {
  id: string;
  text: string;
  wordStep?: number;
  quoted?: boolean;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  return (
    <>
      {words.map((word, idx) => {
        const display =
          quoted && idx === 0 && words.length === 1
            ? `“${word}”`
            : quoted && idx === 0
              ? `“${word}`
              : quoted && idx === words.length - 1
                ? `${word}”`
                : word;
        return (
          <React.Fragment key={`${id}-${idx}`}>
            <motion.span
              initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                duration: 0.34,
                delay: idx * wordStep,
                ease: STREAM_EASE,
              }}
              className="inline-block"
            >
              {display}
            </motion.span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </>
  );
}

type AnswerSegment =
  | { type: "text"; value: string }
  | { type: "highlight"; value: string; swatch?: string }
  | {
      type: "command";
      prefix: string;
      args: string;
      pkg: string;
      raw: string;
    };

interface VoiceScenario {
  id: string;
  chip: string;
  userSpeech: string;
  plainReply: string;
  segments: AnswerSegment[];
}

const VOICE_SCENARIOS: VoiceScenario[] = [
  {
    id: "install",
    chip: "Install via CLI",
    userSpeech: "How do I add Fade UI's AI components to my Next.js project?",
    plainReply:
      "Run npx shadcn add @fade/ai-prompt-composer to drop self-contained React, Tailwind, and Fade FX files directly into your repo with zero runtime lock-in.",
    segments: [
      { type: "text", value: "Run this command in your project root:" },
      {
        type: "command",
        prefix: "npx",
        args: "shadcn add",
        pkg: "@fade/ai-prompt-composer",
        raw: "npx shadcn add @fade/ai-prompt-composer",
      },
      {
        type: "text",
        value: "It drops self-contained React, Tailwind, and",
      },
      { type: "highlight", value: "Fade FX" },
      {
        type: "text",
        value: "files straight into your repo with zero runtime lock-in.",
      },
    ],
  },
  {
    id: "darkmode",
    chip: "Dark mode craft",
    userSpeech: "Why does Fade UI avoid white borders in dark mode?",
    plainReply:
      "Borderless three-tone matte surfaces (#141416) separate cards by luminance instead of harsh rings, keeping dense AI interfaces calm and legible at night.",
    segments: [
      { type: "text", value: "Borderless" },
      { type: "highlight", value: "three-tone matte surfaces" },
      { type: "text", value: "anchored around" },
      { type: "highlight", value: "#141416", swatch: "#141416" },
      {
        type: "text",
        value:
          "separate cards by luminance instead of harsh rings, keeping dense AI interfaces calm and legible at night.",
      },
    ],
  },
  {
    id: "fadefx",
    chip: "Fade FX engine",
    userSpeech: "How does the pixel dispersion fade work on dismiss?",
    plainReply:
      "Calling triggerPixelDispersion() samples the element onto a HiDPI canvas and dissolves it upward into crisp micro-particles.",
    segments: [
      { type: "text", value: "Calling" },
      {
        type: "command",
        prefix: "fn",
        args: "triggerPixelDispersion",
        pkg: "({ direction: 'up' })",
        raw: "triggerPixelDispersion({ direction: 'up' })",
      },
      { type: "text", value: "samples the element onto a" },
      { type: "highlight", value: "HiDPI canvas" },
      {
        type: "text",
        value: "and dissolves it upward into crisp micro-particles.",
      },
    ],
  },
];

function CommandPill({
  prefix,
  args,
  pkg,
  raw,
  isDark,
  accent,
  delay,
}: {
  prefix: string;
  args: string;
  pkg: string;
  raw: string;
  isDark: boolean;
  accent: string;
  delay: number;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(raw).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.34, delay, ease: STREAM_EASE }}
      className="my-2 flex justify-center"
    >
      <button
        type="button"
        onClick={handleCopy}
        className={`group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-[11px] px-3 py-1.5 text-[12.5px] font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.98] ${
          isDark
            ? "bg-[#15151d] text-neutral-200 hover:bg-[#1c1c26]"
            : "bg-black/[0.045] text-neutral-800 hover:bg-black/[0.075]"
        }`}
      >
        <Terminal
          className={`size-3.5 shrink-0 ${
            isDark ? "text-neutral-500" : "text-neutral-400"
          }`}
          strokeWidth={1.9}
        />
        <span className="truncate">
          <span
            className={isDark ? "text-violet-400" : "text-violet-600"}
          >
            {prefix}
          </span>{" "}
          <span className={isDark ? "text-neutral-300" : "text-neutral-700"}>
            {args}
          </span>{" "}
          <span
            style={{ color: isDark ? "#7dd3fc" : accent }}
            className="font-medium"
          >
            {pkg}
          </span>
        </span>
        <span
          className={`ml-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md transition-colors ${
            copied
              ? "text-emerald-500"
              : isDark
                ? "text-neutral-500 group-hover:bg-white/[0.06] group-hover:text-neutral-200"
                : "text-neutral-400 group-hover:bg-black/[0.06] group-hover:text-neutral-800"
          }`}
          aria-label={copied ? "Copied command" : "Copy command"}
        >
          {copied ? (
            <Check className="size-3" strokeWidth={2.2} />
          ) : (
            <Copy className="size-3" strokeWidth={1.9} />
          )}
        </span>
      </button>
    </motion.div>
  );
}

/** Rich frameless streamed answer with highlighted commands & inline tokens */
function RichStreamAnswer({
  turnId,
  segments,
  isDark,
  accent,
}: {
  turnId: number;
  segments: AnswerSegment[];
  isDark: boolean;
  accent: string;
}) {
  // Split into inline runs separated by block command pills
  const blocks = useMemo(() => {
    const out: Array<
      | { kind: "inline"; items: Array<Exclude<AnswerSegment, { type: "command" }>> }
      | { kind: "command"; seg: Extract<AnswerSegment, { type: "command" }> }
    > = [];

    for (const seg of segments) {
      if (seg.type === "command") {
        out.push({ kind: "command", seg });
      } else {
        const last = out[out.length - 1];
        if (last && last.kind === "inline") {
          last.items.push(seg);
        } else {
          out.push({ kind: "inline", items: [seg] });
        }
      }
    }
    return out;
  }, [segments]);

  let wordCursor = 0;

  return (
    <div className="space-y-1">
      {blocks.map((block, bIdx) => {
        if (block.kind === "command") {
          const cmdDelay = wordCursor * 0.036 + 0.06;
          wordCursor += 4;
          return (
            <CommandPill
              key={`cmd-${turnId}-${bIdx}`}
              prefix={block.seg.prefix}
              args={block.seg.args}
              pkg={block.seg.pkg}
              raw={block.seg.raw}
              isDark={isDark}
              accent={accent}
              delay={cmdDelay}
            />
          );
        }

        return (
          <p
            key={`p-${turnId}-${bIdx}`}
            className={`text-[13.5px] font-normal leading-[1.65] tracking-[-0.012em] ${
              isDark ? "text-neutral-300" : "text-neutral-700"
            }`}
          >
            {block.items.map((item, iIdx) => {
              if (item.type === "highlight") {
                const delay = wordCursor * 0.036;
                wordCursor += 2;
                return (
                  <React.Fragment key={`hl-${turnId}-${bIdx}-${iIdx}`}>
                    <motion.span
                      initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.34,
                        delay,
                        ease: STREAM_EASE,
                      }}
                      className={`mx-0.5 inline-flex items-center gap-1.5 rounded-[7px] px-1.5 py-[1px] align-baseline text-[12.5px] font-medium ${
                        isDark
                          ? "bg-sky-400/[0.11] text-sky-300"
                          : "bg-blue-600/[0.08] text-blue-700"
                      }`}
                    >
                      {item.swatch && (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: item.swatch }}
                          className={`inline-block size-2.5 rounded-[3px] ${
                            isDark ? "ring-1 ring-white/15" : "ring-1 ring-black/15"
                          }`}
                        />
                      )}
                      {item.value}
                    </motion.span>
                    {iIdx < block.items.length - 1 ? " " : ""}
                  </React.Fragment>
                );
              }

              const words = item.value.split(" ");
              const startCursor = wordCursor;
              wordCursor += words.length;
              return (
                <React.Fragment key={`txt-${turnId}-${bIdx}-${iIdx}`}>
                  {words.map((w, wIdx) => (
                    <React.Fragment key={`${turnId}-${bIdx}-${iIdx}-${wIdx}`}>
                      <motion.span
                        initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{
                          duration: 0.32,
                          delay: (startCursor + wIdx) * 0.036,
                          ease: STREAM_EASE,
                        }}
                        className="inline-block"
                      >
                        {w}
                      </motion.span>
                      {wIdx < words.length - 1 ? " " : ""}
                    </React.Fragment>
                  ))}
                  {iIdx < block.items.length - 1 ? " " : ""}
                </React.Fragment>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function AiVoiceOrb({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onTranscript,
  className = "",
}: AiVoiceOrbProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);

  const [isDark, setIsDark] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const [phase, setPhase] = useState<VoiceOrbPhase>("idle");
  const [usingRealMic, setUsingRealMic] = useState(false);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [turnId, setTurnId] = useState(0);
  const [activeScenario, setActiveScenario] = useState<VoiceScenario | null>(
    null
  );
  const [showReply, setShowReply] = useState(false);

  // Phase-integrated shader state (smooth speed ramp: slow idle -> faster vibrant active)
  const phaseRef = useRef<VoiceOrbPhase>(phase);
  const isDarkRef = useRef<boolean>(isDark);
  const accentRef = useRef<string>(accent);
  const pulseImpulseRef = useRef<number>(0);
  const smoothRef = useRef({
    flow: 0.0,
    swirl: 0.0,
    colorShift: 0.0,
    amp: 0,
    active: 0,
    pulse: 0,
    think: 0,
  });

  phaseRef.current = phase;
  isDarkRef.current = isDark;
  accentRef.current = accent;

  const triggerOrbPulse = useCallback(() => {
    pulseImpulseRef.current = 1.0;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const stopMicStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    analyserRef.current = null;
    if (micCtxRef.current && micCtxRef.current.state !== "closed") {
      micCtxRef.current.close().catch(() => {});
    }
    micCtxRef.current = null;
    setUsingRealMic(false);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopMicStream();
    };
  }, [clearTimers, stopMicStream]);

  // Detect nearest `.dark` ancestor
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      const dark =
        Boolean(el.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  // Track container width so sm/mobile device frames respond cleanly
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const sync = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setIsNarrow(w < 420);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 60fps Phase-Integrated Iridescent WebGL Orb Loop (resizes cleanly on sm devices)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCss = compact ? 108 : isNarrow ? 124 : 160;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxW = Math.round(sizeCss * dpr);
    const pxH = Math.round(sizeCss * dpr);
    canvas.width = pxW;
    canvas.height = pxH;

    let glRenderer: VoiceOrbGL | null = null;
    try {
      glRenderer = new VoiceOrbGL(canvas);
    } catch {
      glRenderer = null;
    }

    const freqData = new Uint8Array(64);
    let lastNow = performance.now();
    let elapsed = 0;
    let raf = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      elapsed += dt;

      const curPhase = phaseRef.current;
      const isLive = curPhase !== "idle";

      // Acoustic energy envelope (drives internal gradient vibrancy & speed, never distorts shape)
      let targetAmp = 0.0;
      if (curPhase === "listening") {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 2; i < 28; i++) sum += freqData[i];
          targetAmp = Math.max(0.28, Math.min(1, sum / (26 * 100)));
        } else {
          targetAmp =
            0.42 +
            0.32 * Math.abs(Math.sin(elapsed * 3.8)) +
            0.18 * Math.abs(Math.sin(elapsed * 7.1 + 0.8));
        }
      } else if (curPhase === "thinking") {
        targetAmp = 0.34 + 0.14 * Math.sin(elapsed * 3.6);
      } else if (curPhase === "speaking") {
        targetAmp =
          0.42 +
          0.36 *
            Math.abs(Math.sin(elapsed * 4.9)) *
            Math.abs(Math.cos(elapsed * 2.2)) +
          0.16 * Math.abs(Math.sin(elapsed * 8.4));
      }

      const s = smoothRef.current;
      const stateAlpha = 1 - Math.exp(-dt * 4.2);
      const ampAlpha = 1 - Math.exp(-dt * 8.5);
      const pulseDecay = Math.exp(-dt * 3.0);

      s.amp += (targetAmp - s.amp) * ampAlpha;
      s.active += ((isLive ? 1 : 0) - s.active) * stateAlpha;
      s.think += ((curPhase === "thinking" ? 1 : 0) - s.think) * stateAlpha;

      pulseImpulseRef.current *= pulseDecay;
      s.pulse += (pulseImpulseRef.current - s.pulse) * (1 - Math.exp(-dt * 11));

      // Idle = slow hypnotic sweep | Active = faster, brighter animated gradient flow
      s.flow += dt * (0.26 + s.active * 0.96 + s.amp * 0.65 + s.think * 0.32);
      s.swirl += dt * (0.14 + s.active * 0.74 + s.think * 0.55 + s.amp * 0.22);
      s.colorShift += dt * (0.04 + s.active * 0.16 + s.amp * 0.08);

      const rgb = hexToNormalizedRgb(accentRef.current);

      if (glRenderer) {
        glRenderer.render(pxW, pxH, {
          flow: s.flow,
          swirl: s.swirl,
          colorShift: s.colorShift,
          amp: s.amp,
          active: s.active,
          pulse: s.pulse,
          think: s.think,
          isDark: isDarkRef.current ? 1 : 0,
          accentRgb: rgb,
        });
      } else {
        const ctx2d = canvas.getContext("2d");
        if (ctx2d) {
          ctx2d.clearRect(0, 0, pxW, pxH);
          const cx = pxW / 2;
          const cy = pxH / 2;
          const rad = pxW * 0.39;
          const g = ctx2d.createRadialGradient(
            cx - rad * 0.3,
            cy - rad * 0.3,
            rad * 0.05,
            cx,
            cy,
            rad
          );
          g.addColorStop(0, "#38bdf8");
          g.addColorStop(0.5, "#1e1b4b");
          g.addColorStop(1, "#7c3aed");
          ctx2d.fillStyle = g;
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx2d.fill();
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      glRenderer?.destroy();
    };
  }, [compact, isNarrow]);

  const tryAttachMic = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      streamRef.current = stream;
      micCtxRef.current = ctx;
      analyserRef.current = analyser;
      setUsingRealMic(true);
    } catch {
      setUsingRealMic(false);
    }
  }, []);

  const runVoiceTurn = useCallback(
    (scenarioOverrideIdx?: number, requestMic = false) => {
      clearTimers();
      stopMicStream();

      const idx =
        scenarioOverrideIdx !== undefined
          ? scenarioOverrideIdx
          : scenarioIdx % VOICE_SCENARIOS.length;
      const scen = VOICE_SCENARIOS[idx];
      setScenarioIdx((idx + 1) % VOICE_SCENARIOS.length);

      if (soundEnabled) playVoiceStart();
      triggerOrbPulse();
      setPhase("listening");
      setActiveScenario(scen);
      setShowReply(false);
      setTurnId((n) => n + 1);

      if (requestMic) {
        void tryAttachMic();
      }

      const listenDuration = Math.max(
        1500,
        scen.userSpeech.split(" ").length * 90 + 480
      );

      const tThink = window.setTimeout(() => {
        stopMicStream();
        triggerOrbPulse();
        setPhase("thinking");
        if (soundEnabled) playVoiceTick(760);
      }, listenDuration);

      const tSpeak = window.setTimeout(() => {
        triggerOrbPulse();
        setPhase("speaking");
        setShowReply(true);
        onTranscript?.({ user: scen.userSpeech, reply: scen.plainReply });
      }, listenDuration + 920);

      const tSettle = window.setTimeout(() => {
        setPhase("idle");
      }, listenDuration + 920 + scen.plainReply.split(" ").length * 95 + 900);

      timersRef.current.push(tThink, tSpeak, tSettle);
    },
    [
      clearTimers,
      stopMicStream,
      scenarioIdx,
      soundEnabled,
      triggerOrbPulse,
      tryAttachMic,
      onTranscript,
    ]
  );

  const handleStopOrInterrupt = useCallback(() => {
    clearTimers();
    stopMicStream();
    if (soundEnabled) playVoiceStop();
    setPhase("idle");
  }, [clearTimers, stopMicStream, soundEnabled]);

  const handleClearTranscript = useCallback(() => {
    clearTimers();
    stopMicStream();
    if (soundEnabled) playVoiceStop();
    if (fadeEnabled && captionRef.current && activeScenario) {
      triggerPixelDispersion({
        element: captionRef.current,
        label: (showReply
          ? activeScenario.plainReply
          : activeScenario.userSpeech
        ).slice(0, 48),
        direction: "up",
        durationScale: 0.72,
        intensity: "subtle",
      });
    }
    setPhase("idle");
    setActiveScenario(null);
    setShowReply(false);
  }, [
    clearTimers,
    stopMicStream,
    soundEnabled,
    fadeEnabled,
    activeScenario,
    showReply,
  ]);

  // Spacebar toggles live voice session
  useEffect(() => {
    if (compact) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "BUTTON"
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (phaseRef.current === "idle") runVoiceTurn(undefined, false);
        else handleStopOrInterrupt();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, runVoiceTurn, handleStopOrInterrupt]);

  const isLive = phase !== "idle";
  const statusText =
    phase === "listening"
      ? usingRealMic
        ? "Listening via microphone..."
        : "Listening..."
      : phase === "thinking"
        ? "Thinking..."
        : phase === "speaking"
          ? "Speaking"
          : "Tap orb to talk";

  return (
    /* Frameless, top-pinned voice assistant presence — container-responsive on sm screens */
    <div
      ref={rootRef}
      className={`relative flex w-full max-w-full flex-col items-center justify-between overflow-x-clip select-none ${
        compact
          ? "py-1"
          : isNarrow
            ? "min-h-[300px] px-3 py-2"
            : "min-h-[388px] px-2 py-2"
      } ${className}`}
    >
      {/* 1. Razor-Crisp Iridescent Obsidian-Glass WebGL Voice Orb (Zero Outer Circle Ring) */}
      <div className="relative flex flex-col items-center">
        <motion.button
          type="button"
          aria-label={
            phase === "idle" ? "Start voice conversation" : "Interrupt voice"
          }
          animate={{ scale: isLive ? 1.03 : 1 }}
          whileHover={compact ? undefined : { scale: isLive ? 1.05 : 1.025 }}
          whileTap={compact ? undefined : { scale: 0.965 }}
          transition={SPRING_SOFT}
          onClick={() => {
            if (compact) return;
            if (phase === "idle") runVoiceTurn(undefined, false);
            else handleStopOrInterrupt();
          }}
          className="relative grid cursor-pointer place-items-center bg-transparent focus-visible:outline-none"
        >
          <canvas
            ref={canvasRef}
            style={{
              width: compact ? 108 : isNarrow ? 124 : 160,
              height: compact ? 108 : isNarrow ? 124 : 160,
            }}
            className="block"
          />
        </motion.button>

        {/* Silky Crossfading Live Status Readout */}
        <div className="mt-1.5 flex h-6 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 3, filter: "blur(2.5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -3, filter: "blur(2.5px)" }}
              transition={{ duration: 0.24, ease: SILK_EASE }}
              className="flex items-center gap-2"
            >
              {phase === "listening" || phase === "thinking" ? (
                <>
                  <PixelDitherPulse
                    color={phase === "thinking" ? "#f59e0b" : "#38bdf8"}
                    size={8}
                  />
                  <CalibratedShimmer text={statusText} isDark={isDark} />
                </>
              ) : (
                <span
                  className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  <span
                    className="size-1.5 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor:
                        phase === "speaking"
                          ? "#38bdf8"
                          : isDark
                            ? "rgba(255,255,255,0.28)"
                            : "rgba(15,23,42,0.26)",
                    }}
                  />
                  <span>{statusText}</span>
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 2. Rich Frameless Live Captions & Highlighted Reply Area */}
      {!compact && (
        <div
          ref={captionRef}
          className="my-2.5 flex min-h-[88px] w-full max-w-[476px] flex-col items-center justify-center px-2 text-center sm:min-h-[108px]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeScenario && showReply ? (
              <motion.div
                key={`reply-${turnId}`}
                initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={{ duration: 0.3, ease: SILK_EASE }}
                className="w-full space-y-2"
              >
                <p
                  className={`text-[11.5px] font-medium ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  “{activeScenario.userSpeech}”
                </p>
                <RichStreamAnswer
                  turnId={turnId}
                  segments={activeScenario.segments}
                  isDark={isDark}
                  accent={accent}
                />
              </motion.div>
            ) : activeScenario ? (
              <motion.p
                key={`user-${turnId}`}
                initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -3, filter: "blur(3px)" }}
                transition={{ duration: 0.28, ease: SILK_EASE }}
                className={`text-[14px] font-normal leading-[1.6] tracking-[-0.012em] ${
                  isDark ? "text-neutral-200" : "text-neutral-800"
                }`}
              >
                <StreamCaption
                  id={`usr-${turnId}`}
                  text={activeScenario.userSpeech}
                  wordStep={0.072}
                  quoted
                />
              </motion.p>
            ) : (
              <motion.div
                key="idle-prompts"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="flex flex-wrap items-center justify-center gap-1.5"
              >
                {VOICE_SCENARIOS.map((s, idx) => (
                  <motion.button
                    key={s.id}
                    type="button"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: idx * 0.04,
                      ease: SILK_EASE,
                    }}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => runVoiceTurn(idx, false)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors duration-200 ${
                      isDark
                        ? "bg-[#17171f] text-neutral-300 hover:bg-[#22222d] hover:text-white"
                        : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.08] hover:text-neutral-900"
                    }`}
                  >
                    {s.chip}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 3. Ultra-Clean Spring-Morphing Floating Voice Control Bar */}
      {!compact && (
        <motion.div
          layout
          transition={SPRING_SOFT}
          className={`inline-flex items-center gap-1 rounded-full p-1 transition-colors duration-300 ${
            isDark
              ? "bg-[#15151c] shadow-[0_10px_26px_-10px_rgba(0,0,0,0.75)]"
              : "bg-white shadow-[0_4px_16px_-6px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.06]"
          }`}
        >
          <motion.button
            layout
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SOFT}
            onClick={() =>
              isLive ? handleStopOrInterrupt() : runVoiceTurn(undefined, true)
            }
            className={`relative inline-flex h-[32px] cursor-pointer items-center justify-center overflow-hidden rounded-full px-3.5 text-[12px] font-medium transition-colors duration-200 ${
              isLive
                ? isDark
                  ? "bg-rose-500/16 text-rose-300 hover:bg-rose-500/24"
                  : "bg-rose-500/12 text-rose-600 hover:bg-rose-500/18"
                : isDark
                  ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                  : "bg-[#18191e] text-white hover:bg-[#101114]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isLive ? (
                <motion.span
                  key={phase === "speaking" ? "btn-interrupt" : "btn-stop"}
                  initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="inline-flex items-center gap-2"
                >
                  <Square className="size-2.5 fill-current" />
                  <span>{phase === "speaking" ? "Interrupt" : "Stop"}</span>
                </motion.span>
              ) : (
                <motion.span
                  key="btn-start"
                  initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="inline-flex items-center gap-2"
                >
                  <Mic className="size-3.5" strokeWidth={2} />
                  <span>Start Voice</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <AnimatePresence initial={false}>
            {usingRealMic && (
              <motion.span
                key="live-mic-pill"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className={`inline-flex h-[32px] items-center overflow-hidden whitespace-nowrap px-2 text-[11px] font-medium ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`}
              >
                Live Mic
              </motion.span>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {activeScenario && (
              <motion.button
                key="clear-btn"
                type="button"
                aria-label="Clear transcript"
                initial={{ opacity: 0, scale: 0.72, width: 0 }}
                animate={{ opacity: 1, scale: 1, width: 32 }}
                exit={{ opacity: 0, scale: 0.72, width: 0 }}
                transition={SPRING_SOFT}
                whileTap={{ scale: 0.9 }}
                onClick={handleClearTranscript}
                className={`grid h-[32px] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full transition-colors ${
                  isDark
                    ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                    : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-900"
                }`}
              >
                <X className="size-3.5" strokeWidth={2} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
