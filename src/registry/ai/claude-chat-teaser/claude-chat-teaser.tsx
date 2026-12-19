"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ClaudeChatTeaserProps {
  /** User prompt typed character-by-character */
  userPrompt?: string;
  /** Response streamed word-by-word with liquid ink drift */
  claudeResponse?: string;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_PROMPT =
  "Hi Claude, help us design a clean kinetic motion teaser for our product launch.";
const DEFAULT_RESPONSE =
  "Lead with calm typography, tactile physics, and one unforgettable focal reveal that breathes.";

let chatAudioCtx: AudioContext | null = null;

function playSoftKeyTick(isSpace = false, volume = 0.08) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!chatAudioCtx) chatAudioCtx = new AudioCtx();
    const ctx = chatAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const baseFreq = isSpace ? 420 : 1450 + Math.random() * 260;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.014);

    gain.gain.setValueAtTime(volume * (isSpace ? 0.85 : 0.65), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.015);
  } catch {
    // Ignore blocked audio context
  }
}

function playLiquidInkTick(volume = 0.07) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!chatAudioCtx) chatAudioCtx = new AudioCtx();
    const ctx = chatAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const freq = 660 + Math.random() * 140;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.028);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume * 0.55, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  } catch {
    // Ignore blocked audio context
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function ClaudeStarburstIcon({
  size = 28,
  rotation = 0,
  scale = 1,
}: {
  size?: number;
  rotation?: number;
  scale?: number;
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        transform: `scale(${scale.toFixed(3)}) rotate(${rotation.toFixed(2)}deg)`,
        transformOrigin: "center center",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        willChange: "transform",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        fill="#d97757"
      >
        <path d="m19.6 66.5 19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5Z" />
      </svg>
    </div>
  );
}

export function ClaudeChatTeaser({
  userPrompt = DEFAULT_PROMPT,
  claudeResponse = DEFAULT_RESPONSE,
  soundEnabled = true,
  compact = false,
  className,
}: ClaudeChatTeaserProps) {
  const prefersReduced = useReducedMotion();
  const [elapsedSec, setElapsedSec] = useState(0);
  const [runEpoch, setRunEpoch] = useState(0);

  const interactedRef = useRef(false);
  const lastCharRef = useRef(0);
  const lastWordRef = useRef(0);

  const typingDur = Math.max(1.3, userPrompt.length * 0.028);
  const starburstDelay = typingDur + 0.14;
  const responseDelay = starburstDelay + 0.52;
  const responseDur = Math.max(1.4, claudeResponse.length * 0.025);
  const loopTotal = responseDelay + responseDur + 2.6;

  useEffect(() => {
    if (prefersReduced) {
      setElapsedSec(responseDelay + responseDur + 0.5);
      return;
    }

    let rafId = 0;
    let start = performance.now();

    const tick = (now: number) => {
      const sec = (now - start) / 1000;
      if (sec >= loopTotal) {
        start = now;
        lastCharRef.current = 0;
        lastWordRef.current = 0;
        setElapsedSec(0);
      } else {
        setElapsedSec(sec);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [loopTotal, prefersReduced, responseDelay, responseDur, runEpoch]);

  const typingT = clamp(elapsedSec / typingDur, 0, 1);
  const promptCharsCount = Math.floor(typingT * userPrompt.length);
  const visiblePrompt = userPrompt.slice(0, promptCharsCount);
  const isTypingDone = typingT >= 1;

  const isStarburstVisible = elapsedSec >= starburstDelay;
  const starburstAge = Math.max(0, elapsedSec - starburstDelay);
  const starburstEntrance = easeOutCubic(clamp(starburstAge / 0.38, 0, 1));
  const starburstScale = isStarburstVisible
    ? lerp(0.84, 1, starburstEntrance) *
      (1 + Math.sin(starburstAge * 2.4) * 0.04)
    : 0;
  const starburstRotation = isStarburstVisible ? starburstAge * 24 : 0;

  const isResponseVisible = elapsedSec >= responseDelay;
  const responseT = clamp((elapsedSec - responseDelay) / responseDur, 0, 1);
  const responseCharsCount = Math.floor(responseT * claudeResponse.length);
  const responseWords = useMemo(
    () => claudeResponse.split(" "),
    [claudeResponse]
  );

  const visibleWordCount = useMemo(() => {
    if (!isResponseVisible) return 0;
    let count = 0;
    let offset = 0;
    for (const w of responseWords) {
      if (responseCharsCount > offset) count++;
      offset += w.length + 1;
    }
    return count;
  }, [isResponseVisible, responseCharsCount, responseWords]);

  useEffect(() => {
    if (!soundEnabled || compact || !interactedRef.current) return;
    if (promptCharsCount > lastCharRef.current && promptCharsCount > 0) {
      const ch = userPrompt[promptCharsCount - 1];
      playSoftKeyTick(ch === " ");
    }
    lastCharRef.current = promptCharsCount;
  }, [compact, promptCharsCount, soundEnabled, userPrompt]);

  useEffect(() => {
    if (!soundEnabled || compact || !interactedRef.current) return;
    if (visibleWordCount > lastWordRef.current && visibleWordCount > 0) {
      playLiquidInkTick();
    }
    lastWordRef.current = visibleWordCount;
  }, [compact, soundEnabled, visibleWordCount]);

  let cursorOpacity = 0;
  if (!isTypingDone) {
    cursorOpacity = 0.25 + 0.75 * Math.max(0, Math.sin(elapsedSec * 12));
  } else if (elapsedSec < typingDur + 0.5) {
    cursorOpacity = clamp(1 - (elapsedSec - typingDur) / 0.5, 0, 1);
  }

  return (
    <div
      onClick={() => {
        if (compact) return;
        interactedRef.current = true;
        lastCharRef.current = 0;
        lastWordRef.current = 0;
        setElapsedSec(0);
        setRunEpoch((e) => e + 1);
      }}
      className={cn(
        "relative mx-auto flex w-full flex-col font-sans select-none",
        compact
          ? "max-w-[372px] gap-3.5 px-2 py-2"
          : "max-w-[540px] cursor-pointer gap-5 px-4 py-4",
        className
      )}
    >
      {/* Question Bubble */}
      <div
        className={cn(
          "self-start rounded-[18px] bg-[#eee9df] text-[#1e1e1e] dark:bg-[#23221f] dark:text-[#f2efe9]",
          compact
            ? "max-w-[92%] px-3.5 py-2.5 text-[13.5px] leading-[1.42]"
            : "max-w-[90%] px-5 py-3.5 text-[17.5px] leading-[1.42]"
        )}
        style={{
          fontWeight: 400,
          letterSpacing: "-0.012em",
        }}
      >
        <span>{visiblePrompt}</span>
        {cursorOpacity > 0.02 && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-[1.8px] translate-y-[2px] bg-[#1e1e1e] align-baseline dark:bg-[#f2efe9]"
            style={{ opacity: cursorOpacity }}
          />
        )}
      </div>

      {/* Streaming Liquid Ink Editorial Answer */}
      {isResponseVisible && (
        <div
          className={cn(
            "flex flex-wrap text-[#1e1e1e] dark:text-[#f4f1ea]",
            compact
              ? "gap-x-[4.5px] gap-y-0.5 text-[14.5px] leading-[1.48]"
              : "gap-x-[6px] gap-y-0.5 text-[19.5px] leading-[1.5]"
          )}
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            letterSpacing: "-0.01em",
          }}
        >
          {responseWords.map((word, wIdx) => {
            let charOffset = 0;
            for (let i = 0; i < wIdx; i++) {
              charOffset += responseWords[i].length + 1;
            }
            const wp = clamp(
              (responseCharsCount - charOffset) / Math.max(1, word.length),
              0,
              1
            );
            if (wp <= 0) return null;
            const ease = easeOutCubic(wp);
            const driftY = lerp(6, 0, ease);
            const blur = wp < 0.88 ? (1 - ease) * 2.4 : 0;

            return (
              <span
                key={`${wIdx}-${word}`}
                className="inline-block"
                style={{
                  opacity: ease,
                  transform: `translateY(${driftY.toFixed(1)}px)`,
                  filter: blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : "none",
                  willChange: "transform, opacity, filter",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      )}

      {/* Breathing Terracotta Claude Starburst */}
      {isStarburstVisible && (
        <div className="pt-0.5">
          <ClaudeStarburstIcon
            size={compact ? 22 : 28}
            rotation={starburstRotation}
            scale={starburstScale}
          />
        </div>
      )}
    </div>
  );
}

export default ClaudeChatTeaser;
