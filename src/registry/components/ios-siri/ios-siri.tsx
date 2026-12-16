"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { drawSiriScreen, type SiriScreenSettings } from "./siriScreenDrawer";
import { SiriPrompt } from "./siri-prompt";
import { SiriControls, type SiriMode } from "./siri-controls";
import { useHeySiri } from "./use-hey-siri";
import { playSiriWake } from "./audio";

export interface IosSiriProps {
  /** Which card Siri answers with (defaults to "answer") */
  mode?: SiriMode;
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

/**
 * iOS Siri with Apple Intelligence: the Dynamic Island opens into a liquid glass
 * wave, then morphs into a structured answer card. Rendered on a canvas inside a
 * realistic brushed-titanium iPhone 16 Pro frame, paused while off screen.
 */
export function IosSiri({
  mode = "answer",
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
  const innerRadius = width * 0.166;
  const screenRadius = width * 0.138;

  const device = (
    <div ref={rootRef} className={cn("flex flex-col items-center gap-4", !controls && className)}>
      {showQuestion && (
        <SiriPrompt time={time} speed={speed} question={question ?? DEFAULT_QUESTION} />
      )}

      {/* Realistic iPhone 16 Pro Brushed Titanium Chassis */}
      <div className="relative" style={{ width }}>
        {/* Sculpted Titanium Side Hardware Buttons (Action, Vol+, Vol-, Side/Power) */}
        <span
          aria-hidden
          className="absolute -left-[2.5px] top-[16.5%] h-[4.4%] w-[3px] rounded-l-[2px] bg-[linear-gradient(180deg,#5b5b63_0%,#26262b_52%,#48484f_100%)] shadow-[-1px_0_2px_rgba(0,0,0,0.35)]"
        />
        <span
          aria-hidden
          className="absolute -left-[2.5px] top-[24.2%] h-[8.2%] w-[3px] rounded-l-[2px] bg-[linear-gradient(180deg,#5b5b63_0%,#26262b_52%,#48484f_100%)] shadow-[-1px_0_2px_rgba(0,0,0,0.35)]"
        />
        <span
          aria-hidden
          className="absolute -left-[2.5px] top-[34.6%] h-[8.2%] w-[3px] rounded-l-[2px] bg-[linear-gradient(180deg,#5b5b63_0%,#26262b_52%,#48484f_100%)] shadow-[-1px_0_2px_rgba(0,0,0,0.35)]"
        />
        <span
          aria-hidden
          className="absolute -right-[2.5px] top-[27.5%] h-[13.2%] w-[3px] rounded-r-[2px] bg-[linear-gradient(180deg,#5b5b63_0%,#26262b_52%,#48484f_100%)] shadow-[1px_0_2px_rgba(0,0,0,0.35)]"
        />

        {/* Layer 1: Machined Brushed-Titanium Outer Rail + Subtle Chamfer & Ground Shadow */}
        <div
          className="relative p-[2.5px] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.62),0_10px_22px_-10px_rgba(0,0,0,0.35),0_0_0_0.5px_rgba(255,255,255,0.14)_inset]"
          style={{
            borderRadius: outerRadius,
            background:
              "linear-gradient(148deg, #5c5c64 0%, #27272c 18%, #47474e 42%, #1a1a1e 66%, #3f3f46 86%, #242429 100%)",
          }}
        >
          {/* Authentic Titanium Antenna Band Hairlines */}
          <span aria-hidden className="pointer-events-none absolute left-0 top-[11%] h-[2px] w-[2.5px] bg-black/55" />
          <span aria-hidden className="pointer-events-none absolute right-0 top-[11%] h-[2px] w-[2.5px] bg-black/55" />
          <span aria-hidden className="pointer-events-none absolute left-0 bottom-[11%] h-[2px] w-[2.5px] bg-black/55" />
          <span aria-hidden className="pointer-events-none absolute right-0 bottom-[11%] h-[2px] w-[2.5px] bg-black/55" />

          {/* Layer 2: Deep Ceramic-Shield Glossy Black Inner Bezel */}
          <div
            className="relative bg-[#050507] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),inset_0_1px_2px_rgba(255,255,255,0.14)]"
            style={{
              padding: width * 0.031,
              borderRadius: innerRadius,
            }}
          >
            {/* Subtle top-edge earpiece speaker micro-slit */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[3.5px] h-[2px] w-[14%] -translate-x-1/2 rounded-full bg-white/[0.08]"
            />

            {/* Layer 3: Edge-to-Edge OLED Display with Fine Glass Lip */}
            <div
              className="relative overflow-hidden bg-black shadow-[inset_0_0_0_0.75px_rgba(255,255,255,0.08)]"
              style={{ borderRadius: screenRadius }}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="iPhone running an animated Siri demo"
                className="block w-full bg-black"
                style={{ aspectRatio: "853 / 1844" }}
              />
              {/* Ultra-subtle curved OLED specular glass sheen */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  borderRadius: screenRadius,
                  background:
                    "linear-gradient(132deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.0) 32%, rgba(255,255,255,0.0) 82%, rgba(255,255,255,0.03) 100%)",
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
