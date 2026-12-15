"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Check } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface MobileComposeSheetProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function MobileComposeSheet({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: MobileComposeSheetProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [sent, setSent] = useState(false);

  const toggleSend = () => {
    if (!interactive) return;
    setSent((prev) => !prev);
    if (soundEnabled) playSound(sent ? "tick" : "copy");
  };

  return (
    /* SIMPLIFIED FOOTER-STYLE PORTRAIT PHONE — BOTTOM-ONLY FADE (ZERO SIDE FADE) */
    <div
      className={cn(
        "relative mx-auto w-[256px] max-w-full px-1 pt-1 font-sans select-none",
        className
      )}
      style={{
        maskImage:
          "linear-gradient(to bottom, #000 0%, #000 68%, rgba(0,0,0,0.42) 86%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, #000 0%, #000 68%, rgba(0,0,0,0.42) 86%, transparent 100%)",
      }}
    >
      {/* SIMPLIFIED FLAT PHONE CHASSIS MATCHING FOOTER */}
      <div className="relative rounded-t-[36px] border border-b-0 border-black/[0.12] bg-background p-[5px] pb-0 dark:border-white/[0.14]">
        {/* Subtle Hardware Side Ticks */}
        <span
          aria-hidden="true"
          className="absolute -left-[2.5px] top-[76px] h-5 w-[2px] rounded-l-full bg-black/[0.14] dark:bg-white/[0.18]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[2.5px] top-[106px] h-9 w-[2px] rounded-l-full bg-black/[0.14] dark:bg-white/[0.18]"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[2.5px] top-[98px] h-11 w-[2px] rounded-r-full bg-black/[0.14] dark:bg-white/[0.18]"
        />

        {/* INNER SCREEN SHEET */}
        <div className="rounded-t-[31px] border border-b-0 border-black/[0.07] bg-white px-4 pt-3 pb-10 dark:border-white/[0.08] dark:bg-[#141416]">
          {/* CRISP iOS STATUS BAR — DYNAMIC ISLAND DEAD-CENTER */}
          <div className="relative flex h-4 items-center justify-between px-1 text-[10px] font-medium text-foreground/85 tabular-nums">
            <span>9:41</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[14px] w-[54px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/[0.07] dark:bg-white/[0.09]"
            />
            <div className="flex items-center gap-1.5 text-foreground/80">
              {/* Signal bars */}
              <svg viewBox="0 0 14 10" className="h-[8.5px] w-auto fill-current" aria-hidden="true">
                <rect x="0" y="6.5" width="2.2" height="3.5" rx="0.6" />
                <rect x="3.5" y="4.5" width="2.2" height="5.5" rx="0.6" />
                <rect x="7" y="2.5" width="2.2" height="7.5" rx="0.6" />
                <rect x="10.5" y="0.5" width="2.2" height="9.5" rx="0.6" />
              </svg>
              {/* iOS Battery */}
              <svg viewBox="0 0 22 11" className="h-[9.5px] w-auto" fill="none" aria-hidden="true">
                <rect x="0.75" y="0.75" width="17.5" height="9.5" rx="2.6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
                <rect x="2.4" y="2.4" width="12.5" height="6.2" rx="1.2" fill="currentColor" />
                <path d="M19.6 3.7v3.6a1.1 1.1 0 000-3.6z" fill="currentColor" fillOpacity="0.45" />
              </svg>
            </div>
          </div>

          {/* SHEET HEADER */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <h3 className="text-[14.5px] font-medium tracking-[-0.022em] text-foreground">
              New Message
            </h3>

            <motion.button
              type="button"
              aria-label={sent ? "Message sent" : "Send message"}
              onClick={toggleSend}
              whileTap={interactive ? { scale: 0.92 } : undefined}
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-white transition-colors",
                interactive ? "cursor-pointer" : "cursor-default"
              )}
              style={{ backgroundColor: sent ? "#10b981" : primaryColor }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {sent ? (
                  <motion.span
                    key="ok"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                  >
                    <Check className="size-3.5" strokeWidth={2.3} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="up"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                  >
                    <ArrowUp className="size-3.5" strokeWidth={2.2} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* TO & SUBJECT ROWS */}
          <div className="mt-3 divide-y divide-black/[0.05] text-[10.5px] dark:divide-white/[0.05]">
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">To</span>
              <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f4f4f6] py-0.5 pr-2 pl-1 text-[10px] font-medium text-foreground dark:bg-[#23232c]">
                <img
                  src="/testimonials/vikas.webp"
                  alt="Vikas"
                  className="size-3.5 rounded-full object-cover"
                />
                <span>Vikas</span>
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Subject</span>
              <span className="font-medium text-foreground/85">
                {sent ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Delivered
                  </span>
                ) : (
                  <span className="text-shimmer" style={{ animationDuration: "2.6s" }}>
                    Drafting
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* MESSAGE BODY WITH GLOSSY GRADIENT HIGHLIGHT */}
          <p className="mt-3 text-[11.5px] leading-[1.6] text-muted-foreground">
            Pushed the new illustrations for{" "}
            <span
              style={{
                background: `linear-gradient(180deg, ${primaryColor}22 0%, ${primaryColor}0d 100%)`,
                color: primaryColor,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6)",
              }}
              className="rounded-[5px] px-1.5 py-[0.5px] font-medium"
            >
              Fade UI v2.4
            </span>{" "}
            with zero-jitter motion and crisp dark tokens.
          </p>

          <div className="mt-3 text-[10px] text-muted-foreground/55">
            Sent from iPhone
          </div>
        </div>
      </div>
    </div>
  );
}
