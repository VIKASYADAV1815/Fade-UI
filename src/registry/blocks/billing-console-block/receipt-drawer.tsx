"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  RotateCw,
  ShieldCheck,
  Wifi,
  X,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SILK_EASE } from "./constants";
import type { InvoiceItem } from "./types";

interface ReceiptDrawerProps {
  invoice: InvoiceItem | null;
  soundEnabled: boolean;
  onClose: () => void;
  onMarkPaid: (invoiceId: string) => void;
}

/**
 * Compact 3D Flippable Obsidian Metal Payment Card tailored for the Receipt Sidebar.
 * Click to flip cleanly between card front (gold EMV chip, masked digits, Vikas Yadav)
 * and back (verified authorization code & settlement stamp).
 */
function ReceiptMetalCard({
  cardLast4,
  invoiceCode,
  isPaid,
  soundEnabled,
}: {
  cardLast4: string;
  invoiceCode: string;
  isPaid: boolean;
  soundEnabled: boolean;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="space-y-1.5">
      <div
        onClick={() => {
          if (soundEnabled) playSound("tick");
          setFlipped((f) => !f);
        }}
        title="Click card to inspect authorization"
        className="group aspect-[1.72] w-full cursor-pointer [perspective:1000px]"
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 230, damping: 24, mass: 0.88 }}
          className="relative size-full [transform-style:preserve-3d]"
        >
          {/* Front Metallic Face */}
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[11px] bg-gradient-to-br from-[#1d1f26] via-[#121318] to-[#09090c] p-3.5 text-white shadow-[0_14px_30px_-14px_rgba(0,0,0,0.58)] [backface-visibility:hidden]">
            {/* Ambient Metallic Specular Sweep */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <motion.div
                animate={{ x: ["-130%", "240%"], opacity: [0, 0.42, 0] }}
                transition={{
                  duration: 3.1,
                  repeat: Infinity,
                  repeatDelay: 2.6,
                  ease: "easeInOut",
                }}
                className="absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/12 to-transparent blur-md"
              />
            </div>

            {/* Subtle top hairline reflection */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />

            {/* EMV Gold Chip + Contactless */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="relative h-5 w-7 overflow-hidden rounded-[3.5px] bg-gradient-to-br from-[#ead39d] via-[#caa34b] to-[#946e1e]">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-60" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-black/20" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-black/20" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-[4px] bg-white/[0.08] px-1.5 py-[1px] text-[8px] font-medium text-white/75">
                  Auto-pay
                </span>
                <Wifi className="size-3 rotate-90 text-white/60" strokeWidth={1.75} />
              </div>
            </div>

            {/* Card Digits + Holder + Visa */}
            <div className="relative z-10">
              <p className="text-[12.5px] font-medium tracking-[0.14em] text-white/95 tabular-nums">
                •••• •••• •••• {cardLast4}
              </p>

              <div className="mt-2.5 flex items-end justify-between gap-2">
                <div className="flex items-end gap-4">
                  <div>
                    <span className="block text-[7.5px] text-white/45">
                      Card holder
                    </span>
                    <span className="text-[9.5px] font-medium tracking-[0.02em] text-white/90">
                      Vikas Yadav
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7.5px] text-white/45">
                      Expires
                    </span>
                    <span className="text-[9.5px] font-medium text-white/90 tabular-nums">
                      12/28
                    </span>
                  </div>
                </div>
                <span className="text-[12px] font-semibold italic tracking-[0.04em] text-white/90">
                  VISA
                </span>
              </div>
            </div>
          </div>

          {/* Back Authorization Face */}
          <div
            style={{ transform: "rotateY(180deg)" }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[11px] bg-gradient-to-br from-[#191a20] via-[#111217] to-[#09090b] text-white shadow-[0_14px_30px_-14px_rgba(0,0,0,0.58)] [backface-visibility:hidden]"
          >
            <div className="mt-3 h-6 w-full bg-black/85" />
            <div className="px-3.5 pb-3">
              <div className="flex h-6.5 items-center justify-between rounded-[5.5px] bg-white/95 px-2.5 text-neutral-900 tabular-nums">
                <span className="text-[8.5px] font-medium text-neutral-500">
                  {isPaid ? "Settled auth" : "Pending hold"}
                </span>
                <span className="text-[10.5px] font-semibold tracking-[0.08em]">
                  AUTH-{invoiceCode.slice(-2)}94
                </span>
              </div>
              <p className="mt-2 flex items-center justify-between text-[8.5px] text-white/45">
                <span>Stripe 3DS2 Verified</span>
                <span>Click to flip</span>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-between px-0.5 text-[9.5px] text-muted-foreground">
        <span>Default payment method</span>
        <button
          type="button"
          onClick={() => {
            if (soundEnabled) playSound("tick");
            setFlipped((f) => !f);
          }}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCw className="size-2.5" strokeWidth={2} />
          <span>{flipped ? "Show front" : "Auth details"}</span>
        </button>
      </div>
    </div>
  );
}

export function ReceiptDrawer({
  invoice,
  soundEnabled,
  onClose,
  onMarkPaid,
}: ReceiptDrawerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyReceipt = () => {
    if (!invoice) return;
    if (soundEnabled) playSound("copy");
    const summary = `${invoice.code} · ${invoice.period} · $${invoice.amount}.00 (${invoice.status.toUpperCase()}) · Visa ****${invoice.cardLast4}`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <AnimatePresence>
      {invoice && (
        <div className="absolute inset-0 z-50 flex justify-end overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/22 backdrop-blur-[2px] dark:bg-black/48"
          />

          <motion.aside
            initial={{ x: "100%", opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.85 }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
            className="relative z-10 flex h-full w-full max-w-[318px] flex-col justify-between bg-white p-3.5 shadow-[-14px_0_34px_-12px_rgba(15,23,42,0.18)] dark:bg-[#17171f] dark:shadow-[-18px_0_38px_-10px_rgba(0,0,0,0.7)]"
          >
            {/* Scrollable Body (Tight, Rich, Zero Blank Gaps) */}
            <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto pb-2">
              {/* Top Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="leading-[1.2]">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-[13.5px] font-medium tracking-[-0.02em] text-foreground tabular-nums">
                      {invoice.code}
                    </h4>
                    <span
                      className={cn(
                        "rounded-[5px] px-1.5 py-[1px] text-[8.5px] font-medium capitalize",
                        invoice.status === "paid"
                          ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/[0.14] dark:text-emerald-300"
                          : "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.15] dark:text-amber-300"
                      )}
                    >
                      {invoice.status}
                    </span>
                  </div>
                  <span className="mt-0.5 block text-[9.5px] text-muted-foreground tabular-nums">
                    Issued {invoice.issuedAt} · {invoice.period}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close receipt"
                  className="grid size-7 cursor-pointer place-items-center rounded-[7px] bg-[#f3f4f7] text-muted-foreground transition-colors hover:text-foreground dark:bg-[#23232f]"
                >
                  <X className="size-3.5" strokeWidth={2} />
                </button>
              </div>

              {/* Interactive 3D Metal Card from Checkout Craft */}
              <ReceiptMetalCard
                cardLast4={invoice.cardLast4}
                invoiceCode={invoice.code}
                isPaid={invoice.status === "paid"}
                soundEnabled={soundEnabled}
              />

              {/* Compact Amount & Billing Account Strip */}
              <div className="flex items-center justify-between rounded-[10px] bg-[#f5f6fa] px-3 py-2.5 dark:bg-[#1e1e28]">
                <div>
                  <span className="block text-[9px] text-muted-foreground">
                    Total {invoice.status === "paid" ? "settled" : "due"}
                  </span>
                  <span className="text-[20px] font-medium leading-[1.1] tracking-[-0.03em] text-foreground tabular-nums">
                    ${invoice.amount}.00
                  </span>
                </div>
                <div className="text-right leading-[1.3]">
                  <span className="inline-flex items-center gap-1 text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="size-3" strokeWidth={2} />
                    <span>Verified</span>
                  </span>
                  <span className="block text-[9px] text-muted-foreground">
                    vikas@fadeui.com
                  </span>
                </div>
              </div>

              {/* Itemized Breakdown */}
              <div>
                <span className="text-[9.5px] font-medium text-muted-foreground">
                  Itemized breakdown
                </span>
                <div className="mt-1.5 space-y-1">
                  {invoice.lines.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-[8px] bg-[#f6f7fa] px-2.5 py-1.5 text-[10px] dark:bg-[#1e1e28]"
                    >
                      <span className="truncate text-foreground/90">
                        {line.label}
                      </span>
                      <span className="shrink-0 font-medium text-foreground tabular-nums">
                        {line.amount === 0 ? "Included" : `$${line.amount}.00`}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between px-2.5 pt-1 text-[10px] text-muted-foreground tabular-nums">
                    <span>Tax (0% · Export exempt)</span>
                    <span>$0.00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="shrink-0 space-y-1.5 border-t border-black/[0.05] pt-2.5 dark:border-white/[0.05]">
              {invoice.status === "pending" && (
                <button
                  type="button"
                  onClick={() => onMarkPaid(invoice.id)}
                  className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#2a2d36] text-[10.5px] font-medium text-white transition-colors hover:bg-[#1f222a] dark:bg-[#eceef2] dark:text-[#141416] dark:hover:bg-white"
                >
                  <CheckCircle2 className="size-3.5" strokeWidth={2} />
                  <span>Settle invoice now</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyReceipt}
                className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#f3f4f7] text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e8eaf0] dark:bg-[#23232f] dark:hover:bg-[#2c2c3a]"
              >
                {copied ? (
                  <>
                    <Check
                      className="size-3.5 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2.4}
                    />
                    <span>Receipt copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5 opacity-75" strokeWidth={1.85} />
                    <span>Copy receipt summary</span>
                  </>
                )}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
