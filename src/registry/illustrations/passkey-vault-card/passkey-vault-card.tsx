"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Fingerprint, Lock } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PasskeyVaultCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function PasskeyVaultCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: PasskeyVaultCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [verified, setVerified] = useState(false);

  const toggleVerify = () => {
    if (!interactive) return;
    setVerified((prev) => !prev);
    if (soundEnabled) playSound(verified ? "tick" : "copy");
  };

  return (
    /* COMPACT SQUARE HARDWARE-SECURITY VIGNETTE — CIRCULAR CENTERPIECE */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[292px] rounded-[18px] bg-[#f4f4f6] p-[4px] font-sans ring-1 ring-black/[0.05] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[14px] bg-white px-5 pt-4 pb-5 shadow-[0_10px_26px_-14px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* TOP META ROW */}
        <div className="flex w-full items-center justify-between text-[10.5px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
            <Lock className="size-3 opacity-70" strokeWidth={1.85} />
            <span>Passkey Vault</span>
          </span>
          <span className="rounded-[5px] bg-[#f4f4f6] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground dark:bg-[#23232c]">
            FIDO2
          </span>
        </div>

        {/* CENTER MACHINED BIOMETRIC RING WITH SUBTLE DIFFUSED OPTICAL HALO */}
        <div className="relative my-5 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[4px] rounded-full blur-[8px] opacity-42 transition-all duration-400 dark:opacity-55"
            style={{
              background: verified
                ? "conic-gradient(from 130deg, transparent 0deg, rgba(16,185,129,0.65) 60deg, rgba(56,189,248,0.5) 125deg, transparent 190deg, rgba(52,211,153,0.45) 260deg, transparent 320deg)"
                : "conic-gradient(from 125deg, transparent 0deg, rgba(251,191,36,0.6) 55deg, rgba(59,130,246,0.62) 115deg, transparent 175deg, rgba(245,158,11,0.45) 235deg, rgba(56,189,248,0.55) 285deg, transparent 335deg)",
            }}
          />
          <motion.button
            type="button"
            aria-label={verified ? "Authenticated" : "Verify passkey"}
            onClick={toggleVerify}
            whileTap={interactive ? { scale: 0.95 } : undefined}
            className={cn(
              "relative grid size-[76px] place-items-center rounded-full bg-[#f5f5f7] shadow-[inset_0_1px_3px_rgba(15,23,42,0.08)] dark:bg-[#111116] dark:shadow-none",
              interactive ? "cursor-pointer" : "cursor-default"
            )}
          >
            {/* SVG Verification Ring */}
            <svg
              viewBox="0 0 76 76"
              className="pointer-events-none absolute inset-0 size-full -rotate-90"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="38"
                cy="38"
                r="34"
                className="stroke-black/[0.06] dark:stroke-white/[0.06]"
                strokeWidth="2"
              />
              <motion.circle
                cx="38"
                cy="38"
                r="34"
                stroke={verified ? "#10b981" : primaryColor}
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: verified ? 1 : 0.28 }}
                transition={{ duration: 0.48, ease: SILK_EASE }}
              />
            </svg>

            {/* Inner Sculpted Disk */}
            <span className="grid size-[54px] place-items-center rounded-full bg-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.05] dark:bg-[#22222b] dark:shadow-none dark:ring-0">
              <AnimatePresence mode="wait" initial={false}>
                {verified ? (
                  <motion.span
                    key="ok"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    className="text-emerald-600 dark:text-emerald-400"
                  >
                    <Check className="size-6" strokeWidth={2.2} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="fp"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                    style={{ color: primaryColor }}
                  >
                    <Fingerprint className="size-6" strokeWidth={1.7} />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>
        </div>

        {/* STATUS COPY */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={verified ? "auth" : "wait"}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="text-center"
          >
            <div className="text-[12.5px] font-medium tracking-[-0.014em] text-foreground">
              {verified ? "Identity Verified" : "Touch ID Ready"}
            </div>
            <div className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums">
              {verified ? "Session signed · 14ms" : "Click sensor to authenticate"}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* SECURITY SPEC CHIPS */}
        <div className="mt-4 flex items-center gap-1.5 text-[9.5px] font-medium text-muted-foreground">
          <span className="rounded-[5px] bg-[#f4f4f6] px-2 py-0.5 dark:bg-[#22222b]">
            AES-256-GCM
          </span>
          <span className="rounded-[5px] bg-[#f4f4f6] px-2 py-0.5 dark:bg-[#22222b]">
            Zero-Knowledge
          </span>
        </div>
      </div>
    </div>
  );
}
