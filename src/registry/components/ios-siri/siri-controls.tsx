"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Mic, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { playSiriSettle, playSiriTick, playSiriWake } from "./audio";

export type SiriMode = "answer" | "messages" | "weather";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.78,
};

const fieldClass =
  "w-full rounded-[8px] bg-white/80 px-2.5 py-1.5 text-[11.5px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:bg-white dark:bg-white/[0.06] dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-white/[0.09]";

const labelClass =
  "mb-1 block text-[10.5px] font-medium tracking-[-0.005em] text-neutral-500 dark:text-neutral-400";

export function SiriControls({
  question,
  onQuestionChange,
  answer,
  onAnswerChange,
  onAsk,
  listening,
  onListeningChange,
  voiceSupported,
  soundEnabled = true,
  message,
  className,
}: {
  question: string;
  onQuestionChange: (value: string) => void;
  answer: string;
  onAnswerChange: (value: string) => void;
  onAsk: () => void;
  listening: boolean;
  onListeningChange: (value: boolean) => void;
  voiceSupported: boolean;
  soundEnabled?: boolean;
  message: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);

  // Close popover cleanly on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div ref={wrapRef} className={cn("relative z-30 flex flex-col items-end", className)}>
      {/* Ultra-minimal trigger pill matching Fade UI's quiet toolbar buttons */}
      <button
        type="button"
        onClick={() => {
          if (soundEnabled) playSiriTick(open ? 760 : 940);
          setOpen((v) => !v);
        }}
        className={cn(
          "inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[12px] font-medium tracking-[-0.01em] transition-colors active:scale-[0.98]",
          open
            ? "bg-black/[0.08] text-neutral-900 dark:bg-white/[0.12] dark:text-white"
            : "bg-black/[0.045] text-neutral-600 hover:bg-black/[0.075] hover:text-neutral-900 dark:bg-white/[0.06] dark:text-neutral-300 dark:hover:bg-white/[0.1] dark:hover:text-white"
        )}
      >
        {open ? (
          <X className="size-3.5" strokeWidth={1.9} />
        ) : (
          <SlidersHorizontal className="size-3.5" strokeWidth={1.8} />
        )}
        <span>Settings</span>
      </button>

      {/* Flat whisper-minimal popover matching the Settings button CSS (zero shadow, zero scrollbar) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="absolute right-0 top-[calc(100%+6px)] w-[224px] rounded-[11px] bg-[#f2f2f4] p-2.5 text-left dark:bg-[#1a1a20]"
          >
            <div className="space-y-2.5">
              <label className="block">
                <span className={labelClass}>Prompt</span>
                <input
                  className={fieldClass}
                  value={question}
                  onChange={(e) => onQuestionChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (soundEnabled) playSiriWake();
                      onAsk();
                      setOpen(false);
                    }
                  }}
                  placeholder="Ask Siri anything..."
                />
              </label>

              <label className="block">
                <span className={labelClass}>Answer</span>
                <textarea
                  className={cn(
                    fieldClass,
                    "h-[84px] resize-none overflow-y-auto leading-[1.48] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  )}
                  value={answer}
                  onChange={(e) => onAnswerChange(e.target.value)}
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) playSiriWake();
                  onAsk();
                  setOpen(false);
                }}
                className="inline-flex h-[29px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-black/[0.06] text-[11.5px] font-medium text-neutral-900 transition-colors hover:bg-black/[0.1] active:scale-[0.98] dark:bg-white/[0.1] dark:text-white dark:hover:bg-white/[0.15]"
              >
                <span>Ask Siri</span>
                <ArrowUp className="size-3" strokeWidth={2.1} />
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Mic
                    className={cn(
                      "size-3 shrink-0 transition-colors",
                      listening
                        ? "text-blue-500 dark:text-sky-400"
                        : "text-neutral-400 dark:text-neutral-500"
                    )}
                    strokeWidth={1.9}
                  />
                  <span className="truncate text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                    {voiceSupported
                      ? listening
                        ? "Listening..."
                        : "Hey Siri mic"
                      : "Mic unavailable"}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={listening}
                  aria-label="Listen for Hey Siri"
                  disabled={!voiceSupported}
                  onClick={() => {
                    const next = !listening;
                    if (soundEnabled) {
                      if (next) playSiriWake();
                      else playSiriSettle();
                    }
                    onListeningChange(next);
                  }}
                  className={cn(
                    "relative inline-flex h-[16px] w-[28px] shrink-0 cursor-pointer items-center rounded-[5px] p-[2px] transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    listening
                      ? "bg-blue-600 dark:bg-blue-500"
                      : "bg-black/[0.14] dark:bg-white/[0.12]"
                  )}
                >
                  <motion.span
                    layout
                    transition={SPRING_SNAPPY}
                    className={cn(
                      "size-[12px] rounded-[3.5px] bg-white shadow-xs",
                      listening ? "ml-auto" : "mr-auto"
                    )}
                  />
                </button>
              </div>

              {message && (
                <p className="text-[10.5px] leading-snug text-rose-600 dark:text-rose-400">
                  {message}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
