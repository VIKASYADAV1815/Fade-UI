"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Lock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const VERIFY_STEPS = ["Verifying 3D Secure...", "Capturing funds..."] as const;
const DEMO_OTP = "4242";

type VerifyStepProps = {
  lastFour: string;
  total: number;
  loading: boolean;
  verifyPhaseIdx: number;
  accentStyle?: React.CSSProperties;
  onBack: () => void;
  onVerified: () => void;
  onError?: () => void;
};

export function VerifyStep({
  lastFour,
  total,
  loading,
  verifyPhaseIdx,
  accentStyle,
  onBack,
  onVerified,
  onError,
}: VerifyStepProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const submitCode = (code: string) => {
    if (code.length < 4) {
      setError("Enter all 4 digits");
      setShakeTick((t) => t + 1);
      onError?.();
      return;
    }
    if (code !== DEMO_OTP) {
      setError(`Incorrect code · Use ${DEMO_OTP}`);
      setShakeTick((t) => t + 1);
      onError?.();
      return;
    }
    setError(null);
    onVerified();
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      setError(null);
      return;
    }

    // Handle paste of full 4-digit code
    if (clean.length > 1) {
      const next = clean.slice(0, 4).split("");
      while (next.length < 4) next.push("");
      setDigits(next);
      setError(null);
      inputRefs.current[Math.min(3, clean.length - 1)]?.focus();
      if (clean.length >= 4) submitCode(next.join(""));
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError(null);
    if (idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    } else {
      submitCode(next.join(""));
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const fillDemoOtp = () => {
    setDigits(DEMO_OTP.split(""));
    setError(null);
    inputRefs.current[3]?.focus();
  };

  return (
    <motion.div
      key={shakeTick}
      animate={shakeTick > 0 ? { x: [0, -5, 5, -3, 3, 0] } : undefined}
      transition={{ duration: 0.34, ease: "easeOut" }}
      className="space-y-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#2563eb] dark:text-[#60a5fa]">
            <Lock className="size-3" strokeWidth={2} />
            <span>3D Secure authentication</span>
          </div>
          <h2 className="mt-1 text-[14.5px] font-medium tracking-[-0.02em] text-foreground">
            Verify your card
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Enter the 4-digit security code for card ending in{" "}
            <span className="font-medium text-foreground tabular-nums">
              {lastFour}
            </span>
            .
          </p>
        </div>
      </div>

      {/* 4-Digit Tactile PIN Input */}
      <div className="space-y-2">
        <div className="grid grid-cols-4 gap-2">
          {digits.map((d, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={4}
              disabled={loading}
              value={d}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`Digit ${idx + 1}`}
              className={cn(
                "h-12 w-full rounded-[10px] border bg-[#fafafa] text-center text-[17px] font-medium text-foreground outline-none tabular-nums transition-all focus:bg-white dark:bg-[#111116]",
                error
                  ? "border-rose-400/85 focus:border-rose-500"
                  : d
                    ? "border-foreground/25 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/25 dark:bg-[#1a1a22]"
                    : "border-black/[0.08] focus:border-black/[0.25] dark:border-white/[0.1] dark:focus:border-white/[0.25]"
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-between px-0.5 text-[10.5px]">
          {error ? (
            <span className="font-medium text-rose-500">{error}</span>
          ) : (
            <span className="text-muted-foreground/75">
              Demo code: <span className="font-medium text-foreground tabular-nums">{DEMO_OTP}</span>
            </span>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={fillDemoOtp}
            className="cursor-pointer font-medium text-[#2563eb] transition-opacity hover:opacity-80 disabled:opacity-40 dark:text-[#60a5fa]"
          >
            Auto-fill
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={loading}
          onClick={onBack}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground disabled:opacity-40 dark:hover:bg-white/[0.07]"
        >
          <ChevronLeft className="size-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => submitCode(digits.join(""))}
          style={accentStyle}
          className="tactile-btn tactile-btn-primary h-8.5 min-w-[154px] justify-center px-4 text-[12px] disabled:opacity-95"
        >
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.span
                key={`verify-step-${verifyPhaseIdx}`}
                initial={{ y: 7, opacity: 0, filter: "blur(2px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -7, opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-1.5"
              >
                <span className="size-3 animate-spin rounded-full border-[1.5px] border-white/30 border-t-white" />
                <motion.span
                  animate={{ backgroundPosition: ["120% 0%", "-120% 0%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  style={{
                    backgroundImage:
                      "linear-gradient(110deg, rgba(255,255,255,0.55) 32%, #ffffff 50%, rgba(255,255,255,0.55) 68%)",
                    backgroundSize: "240% 100%",
                  }}
                  className="inline-block bg-clip-text py-[1px] text-transparent"
                >
                  {VERIFY_STEPS[verifyPhaseIdx] ?? VERIFY_STEPS[0]}
                </motion.span>
              </motion.span>
            ) : (
              <motion.span
                key="verify-idle"
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                className="flex items-center gap-1.5 tabular-nums"
              >
                <span>Confirm ${total.toFixed(2)}</span>
                <ShieldCheck className="size-3.5" strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.div>
  );
}
