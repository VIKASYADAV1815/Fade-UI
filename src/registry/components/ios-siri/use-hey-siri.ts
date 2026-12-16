"use client";

import { useEffect, useRef, useState } from "react";

interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

interface Recognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}

type RecognitionCtor = new () => Recognition;

function getRecognition(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// speech engines often hear "Siri" as one of these
const WAKE = /\b(?:hey|hi|hay)[,\s]+(?:siri|siry|seri|serie|series|city)\b[,.!?\s]*/i;

/**
 * Listens for "Hey Siri" with the browser's speech recognition while `enabled`.
 * Calls `onQuestion` with whatever is said after the wake phrase.
 */
export function useHeySiri(
  enabled: boolean,
  onQuestion: (question: string) => void,
  onError: (message: string) => void
) {
  const [supported, setSupported] = useState(true);
  const handlers = useRef({ onQuestion, onError });
  handlers.current = { onQuestion, onError };

  useEffect(() => setSupported(getRecognition() !== null), []);

  useEffect(() => {
    if (!enabled) return;
    const Ctor = getRecognition();
    if (!Ctor) {
      handlers.current.onError("Voice is not supported in this browser. Try Chrome or Safari.");
      return;
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    let active = true;
    // the wake phrase was heard alone: the next sentence is the question
    let awaitingUntil = 0;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result.isFinal) continue;
        const said = result[0].transcript.trim();
        const match = WAKE.exec(said);
        if (match) {
          const question = said.slice(match.index + match[0].length).trim();
          if (question) {
            awaitingUntil = 0;
            handlers.current.onQuestion(question);
          } else {
            awaitingUntil = Date.now() + 8000;
          }
        } else if (said && Date.now() < awaitingUntil) {
          awaitingUntil = 0;
          handlers.current.onQuestion(said);
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        active = false;
        handlers.current.onError("Microphone access is blocked for this site.");
      } else if (event.error === "audio-capture") {
        active = false;
        handlers.current.onError("No microphone found.");
      }
    };

    // browsers end a session after some silence; keep listening until switched off
    recognition.onend = () => {
      if (!active) return;
      try {
        recognition.start();
      } catch {}
    };

    try {
      recognition.start();
    } catch {
      handlers.current.onError("Could not start the microphone.");
    }

    return () => {
      active = false;
      recognition.abort();
    };
  }, [enabled]);

  return supported;
}
