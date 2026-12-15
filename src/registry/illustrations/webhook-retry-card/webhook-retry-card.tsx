"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RefreshCw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface WebhookRetryCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface DeliveryAttempt {
  id: string;
  attempt: string;
  status: string;
  code: number;
  latency: string;
  note: string;
  ok: boolean;
}

const ATTEMPTS: DeliveryAttempt[] = [
  {
    id: "a1",
    attempt: "Attempt 1",
    status: "Timeout",
    code: 504,
    latency: "412ms",
    note: "Upstream gateway timed out — retrying in 2s",
    ok: false,
  },
  {
    id: "a2",
    attempt: "Attempt 2",
    status: "Rate limit",
    code: 429,
    latency: "184ms",
    note: "Exponential backoff applied — queuing retry",
    ok: false,
  },
  {
    id: "a3",
    attempt: "Attempt 3",
    status: "Delivered",
    code: 200,
    latency: "46ms",
    note: "payout.paid acknowledged & signature verified",
    ok: true,
  },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function WebhookRetryCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: WebhookRetryCardProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(2);

  const active = ATTEMPTS[activeIdx];

  const selectAttempt = (idx: number) => {
    if (!interactive) return;
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      if (soundEnabled) playSound(ATTEMPTS[idx].ok ? "copy" : "tick");
    }
  };

  return (
    /* ANCHORED OUTER DOUBLE-BEZEL TRAY — ONLY INNER ROWS & STATUS ANIMATE */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[356px] rounded-[17px] bg-[#f4f4f6] p-[4px] font-sans ring-1 ring-black/[0.05] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      <div className="rounded-[13px] bg-white p-3.5 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.11),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {/* TOP ENDPOINT ROW WITH OFFICIAL STRIPE MARK IN GRAYISH BOX */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
              <svg viewBox="0 0 24 24" className="size-3.5 fill-[#635BFF]" aria-hidden="true">
                <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="truncate text-[12px] font-medium tracking-[-0.014em] text-foreground">
                /v1/webhooks/stripe
              </div>
              <div className="text-[10px] text-muted-foreground">
                POST · payout.paid
              </div>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10px] font-medium tabular-nums transition-colors duration-200",
              active.ok
                ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                : "bg-[#f4f4f6] text-muted-foreground dark:bg-[#23232c]"
            )}
          >
            {active.ok ? (
              <Check className="size-2.5" strokeWidth={2.3} />
            ) : (
              <RefreshCw className="size-2.5 opacity-75" strokeWidth={2} />
            )}
            <span className={active.ok ? undefined : "text-shimmer"}>
              {active.ok ? "200 OK" : "Retrying"}
            </span>
          </span>
        </div>

        {/* 3 INTERACTIVE DELIVERY ATTEMPT ROWS */}
        <div className="mt-3 flex flex-col gap-1">
          {ATTEMPTS.map((row, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => selectAttempt(idx)}
                onMouseEnter={() => interactive && selectAttempt(idx)}
                className={cn(
                  "relative flex w-full items-center justify-between rounded-[9px] px-2.5 py-1.5 text-left transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${uid}-attempt-pill`}
                    transition={{ type: "spring", stiffness: 480, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-[9px] bg-[#f4f4f6] dark:bg-[#23232c]"
                  />
                )}

                <span className="relative z-10 flex items-center gap-2 text-[11px]">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: row.ok
                        ? "#10b981"
                        : isActive
                          ? primaryColor
                          : "rgba(115,115,115,0.4)",
                    }}
                  />
                  <span
                    className={cn(
                      "font-medium",
                      isActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {row.attempt}
                  </span>
                  <span className="text-[10.5px] text-muted-foreground/80">
                    {row.status}
                  </span>
                </span>

                <span className="relative z-10 flex items-center gap-2 text-[10.5px] tabular-nums">
                  <span
                    className={cn(
                      "font-medium",
                      row.ok
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground"
                    )}
                  >
                    {row.code}
                  </span>
                  <span className="text-muted-foreground/65">{row.latency}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RECESSED BOTTOM TRACE NOTE */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-[10.5px] text-muted-foreground">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active.id}
            initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="truncate"
          >
            {active.note}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
