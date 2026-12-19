"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  CreditCard,
  MapPin,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { detectCardNetwork, digitsOnly } from "./card-input-utils";
import type { FormData } from "./types";

const PAY_STEPS = ["Authorizing card...", "Confirming order..."] as const;

type ReviewStepProps = {
  formData: FormData;
  loading: boolean;
  payPhaseIdx: number;
  accentStyle?: React.CSSProperties;
  onChange: (patch: Partial<FormData>) => void;
  onBack: () => void;
  onSubmit: () => void;
};

export function ReviewStep({
  formData,
  loading,
  payPhaseIdx,
  accentStyle,
  onChange,
  onBack,
  onSubmit,
}: ReviewStepProps) {
  const lastFour = digitsOnly(formData.cardNumber).slice(-4) || "4242";
  const network = detectCardNetwork(formData.cardNumber);

  const subtotal = 129.0;
  const shippingCost = formData.shippingMethod === "express" ? 12.0 : 0;
  const discount = formData.promoApplied ? 12.9 : 0;
  const tax = (subtotal - discount) * 0.1;
  const total = subtotal - discount + shippingCost + tax;

  const handleApplyPromo = () => {
    if (formData.promoApplied) {
      onChange({ promoApplied: false, promoCode: "" });
      return;
    }
    onChange({
      promoCode: formData.promoCode.trim().toUpperCase() || "FADE10",
      promoApplied: true,
    });
  };

  return (
    <motion.div className="space-y-3" initial={false}>
      <div>
        <h2 className="text-[14.5px] font-medium tracking-[-0.02em] text-foreground">
          Review order
        </h2>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Confirm delivery and payment summary.
        </p>
      </div>

      {/* Address & Card Summary Sheet */}
      <div className="divide-y divide-black/[0.055] rounded-[10px] border border-black/[0.065] bg-[#fafafa] dark:divide-white/[0.06] dark:border-white/[0.07] dark:bg-white/[0.025]">
        <div className="flex items-start gap-2.5 p-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[6px] border border-black/[0.06] bg-white text-[#2563eb] shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#1a1a22] dark:text-[#60a5fa]">
            <MapPin className="size-3.5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-medium text-muted-foreground">
              Shipping to
            </p>
            <p className="truncate text-[12px] font-medium text-foreground">
              {formData.name || "Rohan Kapoor"}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {formData.address || "123 Innovation Dr"},{" "}
              {formData.city || "San Francisco"} {formData.zip || "94103"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[6px] border border-black/[0.06] bg-white text-[#7c3aed] shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#1a1a22] dark:text-[#a78bfa]">
            <CreditCard className="size-3.5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-medium text-muted-foreground">
              Payment method
            </p>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-foreground tabular-nums">
                {network} ending in {lastFour}
              </span>
              <span className="rounded-[5px] border border-black/[0.06] bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums dark:border-white/[0.08] dark:bg-[#1d1d25]">
                {formData.expiry || "12/28"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Promo Pill */}
      <div className="flex items-center gap-1.5">
        <div className="flex h-8 flex-1 items-center gap-1.5 rounded-[8px] border border-black/[0.075] bg-[#fafafa] px-2.5 dark:border-white/[0.08] dark:bg-[#111116]">
          <Tag className="size-3 shrink-0 text-muted-foreground/65" />
          <input
            type="text"
            placeholder="Promo code (FADE10)"
            value={formData.promoCode}
            disabled={formData.promoApplied}
            onChange={(e) =>
              onChange({ promoCode: e.target.value.toUpperCase() })
            }
            className="w-full bg-transparent text-[11.5px] text-foreground outline-none placeholder:text-muted-foreground/50 disabled:opacity-65"
          />
        </div>
        <button
          type="button"
          onClick={handleApplyPromo}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border border-black/[0.08] bg-white px-2.5 text-[11px] font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:bg-[#fafafa] dark:border-white/[0.1] dark:bg-[#1a1a22]"
        >
          {formData.promoApplied ? (
            <>
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span>Applied</span>
            </>
          ) : (
            <span>Apply</span>
          )}
        </button>
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-1.5 rounded-[10px] border border-black/[0.065] bg-[#fafafa] p-3 text-[11.5px] dark:border-white/[0.07] dark:bg-white/[0.025]">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium text-foreground tabular-nums">
            ${subtotal.toFixed(2)}
          </span>
        </div>
        {formData.promoApplied && (
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span>Discount ({formData.promoCode || "FADE10"})</span>
            <span className="font-medium tabular-nums">
              -${discount.toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            Shipping ({formData.shippingMethod})
          </span>
          <span
            className={
              shippingCost === 0
                ? "font-medium text-emerald-600 dark:text-emerald-400"
                : "font-medium text-foreground tabular-nums"
            }
          >
            {shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Estimated tax</span>
          <span className="font-medium text-foreground tabular-nums">
            ${tax.toFixed(2)}
          </span>
        </div>
        <div className="my-1.5 h-px bg-black/[0.06] dark:bg-white/[0.07]" />
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-foreground">Total</span>
          <span className="font-semibold tracking-[-0.015em] text-foreground tabular-nums">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Actions with Shimmer-Rolling Pay Button */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={loading}
          onClick={onBack}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground disabled:opacity-45 dark:hover:bg-white/[0.07]"
        >
          <ChevronLeft className="size-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          style={accentStyle}
          className="tactile-btn tactile-btn-primary h-8.5 min-w-[144px] justify-center px-4 text-[12px] disabled:opacity-95"
        >
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.span
                key={`pay-step-${payPhaseIdx}`}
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
                  {PAY_STEPS[payPhaseIdx] ?? PAY_STEPS[0]}
                </motion.span>
              </motion.span>
            ) : (
              <motion.span
                key="pay-idle"
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-1.5 tabular-nums"
              >
                <span>Pay ${total.toFixed(2)}</span>
                <ShieldCheck className="size-3.5" strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.div>
  );
}
