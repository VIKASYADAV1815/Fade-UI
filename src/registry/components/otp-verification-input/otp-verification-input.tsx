"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Lock, RotateCcw } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface OtpVerificationInputProps {
  /** Number of passcode digits */
  length?: number;
  /** Demo valid code for interactive verification */
  expectedCode?: string;
  /** Initial digits prefilled for preview */
  defaultValue?: string;
  onComplete?: (code: string, isValid: boolean) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

type VerifyState = "idle" | "verifying" | "verified" | "error";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function OtpVerificationInput({
  length = 6,
  expectedCode = "428190",
  defaultValue = "428",
  onComplete,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: OtpVerificationInputProps) {
  const prefersReduced = useReducedMotion();
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length }, (_, i) => defaultValue[i] ?? "")
  );
  const [activeIdx, setActiveIdx] = useState<number>(
    Math.min(defaultValue.length, length - 1)
  );
  const [status, setStatus] = useState<VerifyState>("idle");
  const [shakeKey, setShakeKey] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const slotGridRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const runVerification = useCallback(
    (code: string) => {
      clearTimers();
      setStatus("verifying");
      if (soundEnabled) playSound("tick");

      const t1 = window.setTimeout(() => {
        const isValid = code === expectedCode;
        if (isValid) {
          setStatus("verified");
          if (soundEnabled) playSound("copy");
          onComplete?.(code, true);
        } else {
          setStatus("error");
          setShakeKey((k) => k + 1);
          if (soundEnabled) playSound("morph");
          onComplete?.(code, false);

          // After damped shake, dissolve invalid digits cleanly with Fade dispersion
          const t2 = window.setTimeout(() => {
            if (fadeEnabled && !prefersReduced && slotGridRef.current) {
              triggerPixelDispersion({
                element: slotGridRef.current,
                label: code,
                direction: "up",
                intensity: "subtle",
                durationScale: 0.85,
                maxParticles: 650,
              });
            }
            setDigits(Array.from({ length }, () => ""));
            setActiveIdx(0);
            setStatus("idle");
            inputRefs.current[0]?.focus();
          }, 680);
          timersRef.current.push(t2);
        }
      }, 540);
      timersRef.current.push(t1);
    },
    [
      clearTimers,
      expectedCode,
      fadeEnabled,
      length,
      onComplete,
      prefersReduced,
      soundEnabled,
    ]
  );

  const commitDigits = useCallback(
    (next: string[], focusTarget: number) => {
      setDigits(next);
      const clamped = Math.max(0, Math.min(length - 1, focusTarget));
      setActiveIdx(clamped);
      inputRefs.current[clamped]?.focus();

      const joined = next.join("");
      if (joined.length === length && next.every((d) => d !== "")) {
        runVerification(joined);
      } else {
        setStatus("idle");
      }
    },
    [length, runVerification]
  );

  const handleChange = (idx: number, raw: string) => {
    if (status === "verifying" || status === "verified") return;
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      return;
    }

    if (soundEnabled) playSound("tick");
    const next = [...digits];
    let cursor = idx;
    for (const ch of cleaned) {
      if (cursor >= length) break;
      next[cursor] = ch;
      cursor++;
    }
    commitDigits(next, Math.min(cursor, length - 1));
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (status === "verifying" || status === "verified") return;

    if (e.key === "Backspace") {
      e.preventDefault();
      if (soundEnabled) playSound("tick");
      const next = [...digits];
      if (next[idx]) {
        next[idx] = "";
        commitDigits(next, idx);
      } else if (idx > 0) {
        next[idx - 1] = "";
        commitDigits(next, idx - 1);
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      setActiveIdx(idx - 1);
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      e.preventDefault();
      setActiveIdx(idx + 1);
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (status === "verifying" || status === "verified") return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    if (soundEnabled) playSound("tick");
    const next = Array.from({ length }, (_, i) => pasted[i] ?? "");
    commitDigits(next, Math.min(pasted.length, length - 1));
  };

  const fillDemo = (code: string) => {
    if (compact) return;
    clearTimers();
    setStatus("idle");
    const next = Array.from({ length }, (_, i) => code[i] ?? "");
    if (soundEnabled) playSound("tick");
    commitDigits(next, length - 1);
  };

  const handleReset = () => {
    clearTimers();
    setStatus("idle");
    setDigits(Array.from({ length }, () => ""));
    setActiveIdx(0);
    if (soundEnabled) playSound("tick");
    window.setTimeout(() => inputRefs.current[0]?.focus(), 40);
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[330px]" : "max-w-[366px]",
        className
      )}
    >
      {/* Borderless, Shadowless iOS Frosted Glass Card */}
      <div className="overflow-hidden rounded-[26px] bg-[rgba(226,228,234,0.74)] p-5 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[#17171f]">
        {/* Header with Morphing Status Icon */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{
                backgroundColor:
                  status === "verified"
                    ? "rgba(16,185,129,0.16)"
                    : status === "error"
                      ? "rgba(244,63,94,0.16)"
                      : "rgba(255,255,255,0.72)",
              }}
              transition={{ duration: 0.22 }}
              className="grid size-8 place-items-center rounded-[12px] dark:bg-[#23232f]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === "verified" ? (
                  <motion.span
                    key="ok"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  >
                    <Check
                      className="size-4 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2.5}
                    />
                  </motion.span>
                ) : (
                  <motion.span
                    key="lock"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <Lock
                      className={cn(
                        "size-3.5 transition-colors",
                        status === "error"
                          ? "text-rose-500"
                          : "text-zinc-700 dark:text-zinc-300"
                      )}
                      strokeWidth={2}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>

            <div>
              <h3 className="text-[13.5px] font-semibold tracking-[-0.016em] text-zinc-900 dark:text-zinc-100">
                Verification Code
              </h3>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={status}
                  initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                  transition={{ duration: 0.16 }}
                  className={cn(
                    "text-[11px] font-normal",
                    status === "verified"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : status === "error"
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-zinc-500 dark:text-zinc-400"
                  )}
                >
                  {status === "verified"
                    ? "Session authenticated"
                    : status === "verifying"
                      ? "Checking passcode…"
                      : status === "error"
                        ? "Incorrect code — try again"
                        : "Enter the 6-digit code sent to your device"}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {!compact && (status === "verified" || digits.some(Boolean)) && (
            <button
              type="button"
              aria-label="Reset code"
              onClick={handleReset}
              className="grid size-7 cursor-pointer place-items-center rounded-full bg-white/60 text-zinc-600 transition-colors hover:bg-white/95 hover:text-zinc-900 dark:bg-[#23232f] dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <RotateCcw className="size-3" />
            </button>
          )}
        </div>

        {/* 6 Borderless Sculpted Glass Digit Wells */}
        <motion.div
          ref={slotGridRef}
          key={shakeKey}
          animate={
            status === "error" && !prefersReduced
              ? { x: [0, -7, 6, -4, 3, -1.5, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="relative flex items-center justify-between gap-2"
        >
          {digits.map((digit, idx) => {
            const isFocused = activeIdx === idx && status === "idle";
            const isFilled = digit !== "";
            const showDash = idx === 2;

            return (
              <React.Fragment key={idx}>
                <div
                  onClick={() => inputRefs.current[idx]?.focus()}
                  className={cn(
                    "relative flex h-[50px] flex-1 cursor-text items-center justify-center overflow-hidden rounded-[15px] transition-all duration-150",
                    status === "verified"
                      ? "bg-emerald-500/14 dark:bg-emerald-500/18"
                      : status === "error"
                        ? "bg-rose-500/14 dark:bg-rose-500/18"
                        : isFocused
                          ? "bg-white dark:bg-[#2a2a38]"
                          : isFilled
                            ? "bg-white/86 dark:bg-[#232330]"
                            : "bg-white/54 hover:bg-white/70 dark:bg-[#1e1e28] dark:hover:bg-[#242432]"
                  )}
                >
                  {/* Subtle Verifying Shimmer Pass */}
                  {status === "verifying" && !prefersReduced && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: "-120%" }}
                      animate={{ x: "140%" }}
                      transition={{
                        duration: 0.65,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: idx * 0.05,
                      }}
                      className="pointer-events-none absolute inset-y-0 w-7 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/15"
                    />
                  )}

                  {/* Active Focus Indicator Dot (zero border!) */}
                  {isFocused && !isFilled && (
                    <motion.span
                      layoutId="ios-otp-caret"
                      animate={{ opacity: [0.35, 1, 0.35] }}
                      transition={{
                        opacity: { duration: 1.1, repeat: Infinity },
                        layout: { type: "spring", stiffness: 460, damping: 34 },
                      }}
                      className="pointer-events-none h-5 w-[2px] rounded-full bg-zinc-900 dark:bg-white"
                    />
                  )}

                  {/* Vertical Rolling Fade Digit */}
                  <AnimatePresence mode="popLayout" initial={false}>
                    {isFilled && (
                      <motion.span
                        key={`${idx}-${digit}`}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: 12, filter: "blur(3px)", scale: 0.92 }
                        }
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: -10, filter: "blur(3px)", scale: 0.92 }
                        }
                        transition={{ duration: 0.18, ease: SILK_EASE }}
                        className={cn(
                          "pointer-events-none text-[19px] font-semibold tabular-nums",
                          status === "verified"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : status === "error"
                              ? "text-rose-600 dark:text-rose-300"
                              : "text-zinc-900 dark:text-white"
                        )}
                      >
                        {digit}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Accessible Transparent Native Input */}
                  <input
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={length}
                    aria-label={`Digit ${idx + 1}`}
                    value={digit}
                    disabled={compact}
                    onFocus={() => setActiveIdx(idx)}
                    onChange={(e) => handleChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={handlePaste}
                    className="absolute inset-0 size-full cursor-text bg-transparent text-center text-transparent caret-transparent outline-none"
                  />
                </div>

                {showDash && (
                  <span
                    aria-hidden="true"
                    className="h-[2px] w-2 shrink-0 rounded-full bg-zinc-400/50 dark:bg-zinc-600"
                  />
                )}
              </React.Fragment>
            );
          })}
        </motion.div>

        {/* Quiet Demo Controls Row */}
        {!compact && (
          <div className="mt-4 flex items-center justify-between px-0.5 text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">
              Code:{" "}
              <span className="font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                {expectedCode.slice(0, 3)}-{expectedCode.slice(3)}
              </span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fillDemo(expectedCode)}
                className="cursor-pointer rounded-full bg-white/70 px-2.5 py-1 text-[10.5px] font-medium text-zinc-700 transition-colors hover:bg-white dark:bg-[#23232f] dark:text-zinc-300 dark:hover:bg-[#2d2d3c]"
              >
                Fill valid
              </button>
              <button
                type="button"
                onClick={() => fillDemo("904112")}
                className="cursor-pointer rounded-full bg-white/55 px-2.5 py-1 text-[10.5px] font-medium text-zinc-500 transition-colors hover:bg-white/90 hover:text-zinc-800 dark:bg-[#20202b] dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                Try invalid
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OtpVerificationInput;
