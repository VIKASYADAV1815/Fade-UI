"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { drawSiriScreen, type SiriScreenSettings } from "./siriScreenDrawer";
import { SiriPrompt } from "./siri-prompt";
import { SiriControls, type SiriMode } from "./siri-controls";
import { useHeySiri } from "./use-hey-siri";
import { playSiriWake } from "./audio";

export type TitaniumFinish = "natural" | "desert" | "black";

export interface IosSiriProps {
  /** Which card Siri answers with (defaults to "answer") */
  mode?: SiriMode;
  /** Grade-5 brushed titanium chassis finish (defaults to "natural") */
  finish?: TitaniumFinish;
  /** Shows a minimal settings trigger in the top-right corner */
  controls?: boolean;
  /** Enables subtle iOS Siri Web Audio chimes */
  soundEnabled?: boolean;
  /** Called when a question is asked by voice or from the panel. Return text to show it as the answer. */
  onAsk?: (question: string, mode: SiriMode) => string | void | Promise<string | void>;
  question?: string;
  /** Answer card text. Supports "# Heading" and **bold**. */
  answer?: string;
  wallpaper?: string;
  speed?: number;
  /** Device width in px */
  width?: number;
  showQuestion?: boolean;
  className?: string;
}

const DEFAULT_ANSWER = `# Fade UI

Fade UI is a library of React components, workflows and blocks that fade with precision:

1 **You own the code:** Clean TypeScript added straight into your project with the shadcn CLI.

2 **Built for agents:** Install anything from Cursor, Claude Code or Antigravity over MCP...`;

/** The cards use fixed pixel type and radii tuned for this screen size; CSS scales it down. */
const SCREEN_W = 944;
// same ratio as the default wallpaper (853 x 1844), so it fits without cropping
const SCREEN_H = Math.round((SCREEN_W * 1844) / 853);

const DEFAULT_QUESTION = "what is Fade UI and how do I use it?";

const TITANIUM_PALETTES: Record<
  TitaniumFinish,
  {
    railGradient: string;
    rimGlow: string;
    buttonGradient: string;
    buttonShadowLeft: string;
    buttonShadowRight: string;
    antenna: string;
    chamfer: string;
  }
> = {
  natural: {
    railGradient:
      "linear-gradient(142deg, #ebe6de 0%, #c7c1b7 11%, #8e887e 24%, #dfdad1 39%, #b4aea3 53%, #7b756c 68%, #d6d0c6 83%, #9e988e 93%, #e4dfd6 100%)",
    rimGlow:
      "inset 0 1px 1.2px rgba(255,253,248,0.72), inset 0 -1px 1.4px rgba(52,48,43,0.45), inset 1px 0 1px rgba(255,252,246,0.45), inset -1px 0 1px rgba(68,63,56,0.42)",
    buttonGradient:
      "linear-gradient(180deg, #f1ece4 0%, #c8c2b7 24%, #958f85 58%, #d5cfc5 86%, #7f7970 100%)",
    buttonShadowLeft:
      "-1.2px 0 2px rgba(0,0,0,0.22), inset 0 0.75px 0 rgba(255,255,255,0.72), inset 0 -0.75px 0 rgba(45,42,38,0.45)",
    buttonShadowRight:
      "1.2px 0 2px rgba(0,0,0,0.22), inset 0 0.75px 0 rgba(255,255,255,0.72), inset 0 -0.75px 0 rgba(45,42,38,0.45)",
    antenna: "rgba(102,96,88,0.68)",
    chamfer: "rgba(255,252,245,0.42)",
  },
  desert: {
    railGradient:
      "linear-gradient(142deg, #f0e3d3 0%, #d4bfa5 12%, #9f8a71 25%, #e6d5c1 40%, #bfa88d 55%, #89755e 70%, #dfc9b1 84%, #b09a80 94%, #eadacc 100%)",
    rimGlow:
      "inset 0 1px 1.2px rgba(255,250,242,0.72), inset 0 -1px 1.4px rgba(72,56,40,0.42), inset 1px 0 1px rgba(255,248,238,0.45), inset -1px 0 1px rgba(82,66,48,0.38)",
    buttonGradient:
      "linear-gradient(180deg, #f5e9da 0%, #d5c0a6 25%, #a38e75 58%, #e2d0ba 86%, #8e7a63 100%)",
    buttonShadowLeft:
      "-1.2px 0 2px rgba(0,0,0,0.22), inset 0 0.75px 0 rgba(255,252,245,0.7), inset 0 -0.75px 0 rgba(62,48,34,0.42)",
    buttonShadowRight:
      "1.2px 0 2px rgba(0,0,0,0.22), inset 0 0.75px 0 rgba(255,252,245,0.7), inset 0 -0.75px 0 rgba(62,48,34,0.42)",
    antenna: "rgba(122,104,84,0.62)",
    chamfer: "rgba(255,248,236,0.42)",
  },
  black: {
    railGradient:
      "linear-gradient(142deg, #6e6e77 0%, #3a3a41 12%, #1d1d22 25%, #585861 40%, #2c2c32 55%, #17171b 70%, #4d4d56 84%, #26262c 94%, #5e5e67 100%)",
    rimGlow:
      "inset 0 1px 1px rgba(255,255,255,0.32), inset 0 -1px 1.2px rgba(0,0,0,0.65), inset 1px 0 1px rgba(255,255,255,0.2), inset -1px 0 1px rgba(0,0,0,0.5)",
    buttonGradient:
      "linear-gradient(180deg, #74747e 0%, #3e3e46 25%, #232329 58%, #54545d 86%, #1f1f24 100%)",
    buttonShadowLeft:
      "-1.2px 0 2px rgba(0,0,0,0.42), inset 0 0.75px 0 rgba(255,255,255,0.3), inset 0 -0.75px 0 rgba(0,0,0,0.6)",
    buttonShadowRight:
      "1.2px 0 2px rgba(0,0,0,0.42), inset 0 0.75px 0 rgba(255,255,255,0.3), inset 0 -0.75px 0 rgba(0,0,0,0.6)",
    antenna: "rgba(10,10,13,0.75)",
    chamfer: "rgba(255,255,255,0.18)",
  },
};

/**
 * iOS Siri with Apple Intelligence: the Dynamic Island opens into a liquid glass
 * wave, then morphs into a structured answer card. Rendered on a canvas inside a
 * realistic brushed-titanium iPhone 16 Pro frame, paused while off screen.
 */
export function IosSiri({
  mode = "answer",
  finish = "natural",
  controls = false,
  soundEnabled = true,
  onAsk,
  question: initialQuestion,
  answer: initialAnswer = DEFAULT_ANSWER,
  wallpaper = "https://fadeui.com/images/siri-wallpaper.webp",
  speed = 1,
  width = 280,
  showQuestion = true,
  className,
}: IosSiriProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [time, setTime] = useState(0);
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState(initialAnswer);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  // waiting: idle until "Hey Siri"; id: bumping it replays the animation from the start
  const run = useRef({ id: 0, waiting: false, once: false });

  useEffect(() => setQuestion(initialQuestion), [initialQuestion]);
  useEffect(() => setAnswer(initialAnswer), [initialAnswer]);

  const ask = async (text: string) => {
    const asked = text.trim() || DEFAULT_QUESTION;
    setQuestion(asked);
    try {
      const reply = await onAsk?.(asked, mode);
      if (reply) setAnswer(reply);
    } catch {
      setMessage("Could not get an answer.");
    }
    run.current = { id: run.current.id + 1, waiting: false, once: listening };
  };

  const voiceSupported = useHeySiri(
    controls && listening,
    (spoken) => {
      setMessage("");
      if (soundEnabled) playSiriWake();
      void ask(spoken);
    },
    (error) => {
      setListening(false);
      setMessage(error);
    }
  );

  useEffect(() => {
    run.current = { id: run.current.id + 1, waiting: listening, once: listening };
  }, [listening]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const settings: SiriScreenSettings = {
      wallpaperUrl: wallpaper,
      speed,
      answerPrompt: answer,
      siriMode: mode === "answer" ? "normal" : mode,
      messagesHeading: "Vikas sent you this about Fade UI:",
      messagesBody: "Fade UI is live on fadeui.com. Try the new components and tell me what you think.",
    };

    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let runId = run.current.id;
    let visible = true;

    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
    });
    io.observe(root);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!visible) return;
      if (runId !== run.current.id) {
        runId = run.current.id;
        elapsed = 0;
      }
      if (run.current.waiting) elapsed = 0;
      else elapsed += delta;
      if (run.current.once) elapsed = Math.min(elapsed, 9.6 / Math.max(0.2, speed));

      if (canvas.width !== SCREEN_W || canvas.height !== SCREEN_H) {
        canvas.width = SCREEN_W;
        canvas.height = SCREEN_H;
      }
      drawSiriScreen(ctx, SCREEN_W, SCREEN_H, { x: 0, y: 0, w: SCREEN_W, h: SCREEN_H }, elapsed, settings);
      setTime(elapsed);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [mode, answer, wallpaper, speed]);

  const outerRadius = width * 0.178;
  const innerRadius = width * 0.163;
  const screenRadius = width * 0.141;
  const ti = TITANIUM_PALETTES[finish];

  const device = (
    <div ref={rootRef} className={cn("flex flex-col items-center gap-4", !controls && className)}>
      {showQuestion && (
        <SiriPrompt time={time} speed={speed} question={question ?? DEFAULT_QUESTION} />
      )}

      {/* Authentic Grade-5 Brushed Titanium iPhone 16 Pro Chassis */}
      <div className="relative" style={{ width }}>
        {/* Left Machined Titanium Buttons: Action, Volume Up, Volume Down */}
        <span
          aria-hidden
          className="absolute -left-[3px] top-[16.2%] h-[4.1%] w-[3.2px] rounded-l-[2px]"
          style={{ background: ti.buttonGradient, boxShadow: ti.buttonShadowLeft }}
        />
        <span
          aria-hidden
          className="absolute -left-[3px] top-[23.4%] h-[7.8%] w-[3.2px] rounded-l-[2px]"
          style={{ background: ti.buttonGradient, boxShadow: ti.buttonShadowLeft }}
        />
        <span
          aria-hidden
          className="absolute -left-[3px] top-[33.2%] h-[7.8%] w-[3.2px] rounded-l-[2px]"
          style={{ background: ti.buttonGradient, boxShadow: ti.buttonShadowLeft }}
        />
        {/* Right Machined Titanium Buttons: Power/Side + Recessed Camera Control */}
        <span
          aria-hidden
          className="absolute -right-[3px] top-[26.8%] h-[12.6%] w-[3.2px] rounded-r-[2px]"
          style={{ background: ti.buttonGradient, boxShadow: ti.buttonShadowRight }}
        />
        <span
          aria-hidden
          className="absolute -right-[1.8px] top-[60.5%] h-[8.2%] w-[2px] rounded-r-[1.5px]"
          style={{
            background: ti.buttonGradient,
            boxShadow: ti.buttonShadowRight,
            opacity: 0.92,
          }}
        />

        {/* Layer 1: Grade-5 Machined Brushed Titanium Rail + Studio Reflections */}
        <div
          className="relative p-[4px]"
          style={{
            borderRadius: outerRadius,
            background: ti.railGradient,
            boxShadow: `${ti.rimGlow}, 0 28px 56px -22px rgba(15,15,20,0.42), 0 10px 22px -10px rgba(15,15,20,0.22), 0 0 0 0.5px rgba(0,0,0,0.16)`,
          }}
        >
          {/* Micro-brushed Grade-5 Titanium directional metal grain */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              borderRadius: outerRadius,
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 0.5px, rgba(0,0,0,0.07) 1px, transparent 1.75px)",
            }}
          />

          {/* Authentic Matte Polymer Antenna Break Bands */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 top-[10.8%] h-[3px] w-[4px]"
            style={{ background: ti.antenna }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 top-[10.8%] h-[3px] w-[4px]"
            style={{ background: ti.antenna }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 bottom-[10.8%] h-[3px] w-[4px]"
            style={{ background: ti.antenna }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-[10.8%] h-[3px] w-[4px]"
            style={{ background: ti.antenna }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-[20%] top-0 h-[4px] w-[3px]"
            style={{ background: ti.antenna }}
          />

          {/* Layer 2: Diamond-Cut Specular Chamfer + Ultra-Thin Ceramic Shield Obsidian Bezel */}
          <div
            className="relative bg-[#050507]"
            style={{
              padding: width * 0.024,
              borderRadius: innerRadius,
              boxShadow: `0 0 0 0.75px ${ti.chamfer}, inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 2px rgba(255,255,255,0.12)`,
            }}
          >
            {/* Precision Recessed Top Earpiece Speaker Micro-Mesh */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[2.5px] h-[2px] w-[14.5%] -translate-x-1/2 rounded-full bg-white/[0.11] shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.85)]"
            />

            {/* Layer 3: Edge-to-Edge ProMotion OLED Display */}
            <div
              className="relative overflow-hidden bg-black shadow-[inset_0_0_0_0.65px_rgba(255,255,255,0.07)]"
              style={{ borderRadius: screenRadius }}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="iPhone running an animated Siri demo"
                className="block w-full bg-black"
                style={{ aspectRatio: "853 / 1844" }}
              />
              {/* Subtle Curved Ceramic Shield Specular Reflection */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  borderRadius: screenRadius,
                  background:
                    "linear-gradient(128deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.0) 28%, rgba(255,255,255,0.0) 84%, rgba(255,255,255,0.025) 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!controls) return device;

  /* iPhone stays 100% DEAD-CENTER; whisper-minimal Settings button sits cleanly in the top-right corner */
  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center pt-1",
        className
      )}
    >
      <SiriControls
        question={question ?? DEFAULT_QUESTION}
        onQuestionChange={setQuestion}
        answer={answer}
        onAnswerChange={setAnswer}
        onAsk={() => void ask(question ?? "")}
        listening={listening}
        onListeningChange={(next) => {
          setMessage("");
          setListening(next);
        }}
        voiceSupported={voiceSupported}
        soundEnabled={soundEnabled}
        message={message}
        className="absolute right-0 top-0"
      />

      <div
        onClick={() => {
          if (soundEnabled) playSiriWake();
          run.current = { id: run.current.id + 1, waiting: false, once: false };
        }}
        title="Tap phone to replay Siri"
        className="relative z-10 flex cursor-pointer justify-center"
      >
        {device}
      </div>
    </div>
  );
}

export default IosSiri;
