"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { ArrowRight, Check } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const LOADING_STEPS = ["Preparing...", "Compiling...", "Launching..."] as const;

type ButtonPhase = "idle" | "loading" | "done";

export interface ConfettiButtonProps {
  label?: string;
  doneLabel?: string;
  steps?: readonly string[];
  accent?: string;
  soundEnabled?: boolean;
  className?: string;
}

function buildAccentStyle(accent?: string): CSSProperties | undefined {
  if (!accent || accent === "#2563eb") return undefined;
  return {
    background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 86%, white) 0%, ${accent} 52%, color-mix(in srgb, ${accent} 82%, black) 100%)`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.26), 0 0 0 1px color-mix(in srgb, ${accent} 80%, black), 0 1px 2px rgba(15,23,42,0.18), 0 8px 18px -6px color-mix(in srgb, ${accent} 55%, transparent)`,
  };
}

export default function BtnGradient({
  label = "Get started",
  doneLabel = "Launched",
  steps = LOADING_STEPS,
  accent,
  soundEnabled = true,
  className,
}: ConfettiButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timersRef = useRef<number[]>([]);

  const [phase, setPhase] = useState<ButtonPhase>("idle");
  const [stepIndex, setStepIndex] = useState(0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const handlePointerMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--btn-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--btn-y", `${e.clientY - rect.top}px`);
  };

  const fireConfettiFromButton = () => {
    const el = buttonRef.current;
    const origin = el
      ? (() => {
          const rect = el.getBoundingClientRect();
          return {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          };
        })()
      : { x: 0.5, y: 0.6 };

    const lead = accent && accent !== "#141416" ? accent : "#2563eb";
    const palette = [lead, "#60a5fa", "#10b981", "#fbbf24", "#ffffff"];

    confetti({
      particleCount: 42,
      spread: 58,
      startVelocity: 32,
      scalar: 0.85,
      ticks: 160,
      origin,
      colors: palette,
      disableForReducedMotion: true,
    });

    const t = window.setTimeout(() => {
      confetti({
        particleCount: 24,
        spread: 86,
        startVelocity: 24,
        scalar: 0.72,
        ticks: 140,
        origin,
        colors: palette,
        disableForReducedMotion: true,
      });
    }, 120);
    timersRef.current.push(t);
  };

  const handleAction = () => {
    if (phase !== "idle") return;
    clearTimers();
    if (soundEnabled) playSound("tap");

    setPhase("loading");
    setStepIndex(0);

    const stepDuration = 1250;

    steps.forEach((_, idx) => {
      if (idx === 0) return;
      const t = window.setTimeout(() => {
        setStepIndex(idx);
        if (soundEnabled) playSound("tick");
      }, idx * stepDuration);
      timersRef.current.push(t);
    });

    const finishTimer = window.setTimeout(() => {
      setPhase("done");
      if (soundEnabled) playSound("copy");
      fireConfettiFromButton();
    }, steps.length * stepDuration);
    timersRef.current.push(finishTimer);

    const resetTimer = window.setTimeout(() => {
      setPhase("idle");
      setStepIndex(0);
    }, steps.length * stepDuration + 2400);
    timersRef.current.push(resetTimer);
  };

  return (
    <div className={cn("flex items-center justify-center p-4", className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleAction}
        onMouseMove={handlePointerMove}
        aria-live="polite"
        style={buildAccentStyle(accent)}
        className={cn(
          "group relative isolate inline-flex h-[40px] min-w-[166px] cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-[10px] px-4 text-[13px] font-medium tracking-[-0.015em] text-white",
          "transition-[transform,box-shadow,filter,background] duration-200 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "bg-gradient-to-b from-[#3374f6] via-[#2563eb] to-[#1d54d8]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1.5px_0_rgba(0,0,0,0.24),0_0_0_1px_rgba(24,69,190,0.88),0_1px_2px_rgba(15,23,42,0.18),0_6px_16px_-6px_rgba(37,99,235,0.48)]",
          "hover:brightness-[1.035] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1.5px_0_rgba(0,0,0,0.22),0_0_0_1px_rgba(24,69,190,0.92),0_2px_4px_rgba(15,23,42,0.18),0_10px_22px_-6px_rgba(37,99,235,0.56)]",
          "active:translate-y-[1px] active:brightness-[0.98] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.28),inset_0_0_0_1px_rgba(0,0,0,0.08),0_0_0_1px_rgba(24,69,190,0.95)]",
          "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.26),inset_0_-1.5px_0_rgba(0,0,0,0.35),0_0_0_1px_rgba(59,130,246,0.45),0_8px_20px_-6px_rgba(37,99,235,0.55)]",
          phase === "loading" && "cursor-wait"
        )}
      >
        {/* Cursor-Tracking Tactile Specular Sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(110px circle at var(--btn-x, 50%) var(--btn-y, 0%), rgba(255,255,255,0.22), transparent 68%)",
          }}
        />

        {/* Quiet Moving Surface Sheen During Loading */}
        <AnimatePresence>
          {phase === "loading" && (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: ["-130%", "230%"] }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.3 },
                x: { duration: 1.9, repeat: Infinity, ease: "linear" },
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/14 to-transparent"
            />
          )}
        </AnimatePresence>

        {/* Celebratory Radial Surge On Launch */}
        <AnimatePresence>
          {phase === "done" && (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0.42, scale: 0.2 }}
              animate={{ opacity: 0, scale: 2.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full bg-white/30"
            />
          )}
        </AnimatePresence>

        {/* Generous Unclipped Rolling Slot (Zero Descender Clipping) */}
        <div className="relative z-10 flex h-[26px] items-center justify-center overflow-hidden px-0.5">
          <AnimatePresence mode="wait" initial={false}>
            {phase === "idle" && (
              <motion.span
                key="idle"
                initial={{ y: 9, opacity: 0, filter: "blur(2px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -9, opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2 leading-[1.35]"
              >
                <span>{label}</span>
                <span
                  aria-hidden="true"
                  className="relative inline-grid size-3.5 shrink-0 place-items-center overflow-hidden"
                >
                  <ArrowRight
                    className="size-3.5 opacity-90 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3.5 group-hover:opacity-0"
                    strokeWidth={1.9}
                  />
                  <ArrowRight
                    className="absolute size-3.5 -translate-x-3.5 opacity-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100"
                    strokeWidth={1.9}
                  />
                </span>
              </motion.span>
            )}

            {phase === "loading" && (
              <motion.span
                key={`step-${stepIndex}`}
                initial={{ y: 9, opacity: 0, filter: "blur(2px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -9, opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2 leading-[1.35]"
              >
                {/* Crisp Minimal Spinner */}
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 animate-spin rounded-full border-[1.75px] border-white/28 border-t-white"
                />

                {/* Calm Unclipped Shimmer Text */}
                <motion.span
                  animate={{ backgroundPosition: ["120% 0%", "-120% 0%"] }}
                  transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
                  style={{
                    backgroundImage:
                      "linear-gradient(110deg, rgba(255,255,255,0.68) 32%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.68) 68%)",
                    backgroundSize: "240% 100%",
                  }}
                  className="inline-block bg-clip-text py-[2px] leading-[1.35] text-transparent"
                >
                  {steps[stepIndex]}
                </motion.span>
              </motion.span>
            )}

            {phase === "done" && (
              <motion.span
                key="done"
                initial={{ y: 9, opacity: 0, filter: "blur(2px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -9, opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-1.5 leading-[1.35]"
              >
                <motion.span
                  initial={{ scale: 0.4, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                  className="inline-flex"
                >
                  <Check className="size-3.5" strokeWidth={2.5} />
                </motion.span>
                <span>{doneLabel}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </button>
    </div>
  );
}
