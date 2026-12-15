"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface MobileCheckoutPeekProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

export default function MobileCheckoutPeek({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: MobileCheckoutPeekProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [paid, setPaid] = useState(false);

  const handlePay = () => {
    if (!interactive) return;
    setPaid((prev) => {
      const next = !prev;
      if (soundEnabled) playSound(next ? "copy" : "tick");
      return next;
    });
  };

  return (
    /* SIMPLIFIED PORTRAIT IPHONE CHECKOUT PEEK WITH CLEAN BOTTOM-ONLY FEATHER FADE */
    <div
      className={cn(
        "relative mx-auto w-[248px] max-w-full pt-1 font-sans select-none",
        className
      )}
    >
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
        }}
      >
        {/* SIMPLIFIED FOOTER-STYLE PORTRAIT DEVICE BEZEL */}
        <div className="rounded-t-[34px] border border-b-0 border-black/[0.08] bg-white px-4 pt-3 pb-10 dark:border-white/[0.08] dark:bg-[#141416]">
          {/* STATUS BAR + DEAD-CENTER DYNAMIC ISLAND */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center">
            <span className="text-[10px] font-medium text-foreground/85 tabular-nums">
              9:41
            </span>
            <span
              aria-hidden="true"
              className="h-[15px] w-[58px] rounded-full bg-[#141416] dark:bg-[#09090b]"
            />
            <div className="flex items-center justify-end gap-1 text-foreground/80">
              <svg viewBox="0 0 18 12" className="h-[9px] w-[14px]" fill="none" aria-hidden="true">
                <rect x="0.75" y="1.25" width="13.5" height="9.5" rx="2.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
                <rect x="2.5" y="3" width="9.5" height="6" rx="1.2" fill="currentColor" />
                <rect x="15.5" y="4" width="1.5" height="4" rx="0.75" fill="currentColor" fillOpacity="0.45" />
              </svg>
            </div>
          </div>

          {/* CHECKOUT HEADER WITH OFFICIAL STRIPE MARK */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
                <svg viewBox="0 0 24 24" className="size-3 fill-[#635BFF]" aria-hidden="true">
                  <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
                </svg>
              </span>
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-foreground">Fade UI Pro</div>
                <div className="text-[9.5px] text-muted-foreground">Lifetime license</div>
              </div>
            </div>
            <span className="text-[13px] font-medium tracking-[-0.02em] text-foreground tabular-nums">
              $49
            </span>
          </div>

          {/* SUBTLE LINE ITEM WITH OFFICIAL VISA MARK */}
          <div className="mt-3.5 flex items-center justify-between border-y border-black/[0.05] py-2 text-[10px] text-muted-foreground dark:border-white/[0.06]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 items-center rounded-[4px] bg-[#f4f4f6] px-1 ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
                <svg viewBox="0 0 48 16" className="h-[8px] w-auto" fill="none" aria-hidden="true">
                  <path
                    d="M19.45 1.45L16.38 14.55H12.74L15.81 1.45H19.45ZM34.18 9.93L36.1 4.65L37.2 9.93H34.18ZM38.24 14.55H41.6L38.67 1.45H35.56C34.86 1.45 34.27 1.86 34.01 2.49L28.56 14.55H32.38L33.14 12.44H37.8L38.24 14.55ZM28.75 10.28C28.77 6.82 23.96 6.63 23.99 5.08C24.01 4.61 24.45 4.11 25.43 3.98C25.92 3.92 27.27 3.87 28.8 4.58L29.4 1.78C28.58 1.48 27.52 1.2 26.2 1.2C22.82 1.2 20.44 3 20.42 5.57C20.4 7.47 22.12 8.53 23.41 9.16C24.74 9.81 25.19 10.22 25.18 10.8C25.17 11.68 24.13 12.07 23.16 12.09C21.46 12.12 20.48 11.63 19.69 11.27L19.08 14.15C19.88 14.52 21.35 14.84 22.88 14.86C26.47 14.86 28.82 13.09 28.75 10.28ZM13.68 1.45L7.78 14.55H3.93L1.03 3.6C0.85 2.91 0.7 2.66 0.17 2.37C-0.01 2.27 -0.01 2.27 0 2.26L0.14 1.45H6.15C6.92 1.45 7.61 1.96 7.78 2.84L9.28 10.78L12.97 1.45H13.68Z"
                    fill="#1A1F71"
                    className="dark:fill-[#7da2ff]"
                  />
                </svg>
              </span>
              <span className="tabular-nums">•••• 4242</span>
            </span>
            <span className="inline-flex items-center gap-1 text-foreground/80">
              <Lock className="size-2.5 opacity-70" strokeWidth={2} />
              <span>Instant</span>
            </span>
          </div>

          {/* TACTILE PAY / CONFIRMED BUTTON */}
          <motion.button
            type="button"
            onClick={handlePay}
            whileTap={interactive ? { scale: 0.97 } : undefined}
            style={{
              backgroundColor: paid ? "#10b981" : primaryColor,
            }}
            className={cn(
              "mt-3.5 flex h-8 w-full items-center justify-center rounded-[9px] text-[11px] font-medium text-white transition-colors",
              interactive ? "cursor-pointer" : "cursor-default"
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {paid ? (
                <motion.span
                  key="paid"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Check className="size-3.5" strokeWidth={2.5} />
                  <span>Paid · Receipt sent</span>
                </motion.span>
              ) : (
                <motion.span
                  key="pay"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  Pay $49.00
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
