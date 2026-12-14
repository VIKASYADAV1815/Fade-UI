"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatCardNumber,
  formatCvv,
  formatExpiry,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from "./card-input-utils";
import { PaymentCard3D } from "./payment-card-3d";
import type { FormData } from "./types";

type PaymentStepProps = {
  formData: FormData;
  focusedField: string | null;
  accentStyle?: React.CSSProperties;
  onChange: (patch: Partial<FormData>) => void;
  onFocus: (field: string | null) => void;
  onBack: () => void;
  onNext: () => void;
  onError?: () => void;
};

type PaymentErrors = Partial<Record<"cardNumber" | "expiry" | "cvv", string>>;

export function PaymentStep({
  formData,
  focusedField,
  accentStyle,
  onChange,
  onFocus,
  onBack,
  onNext,
  onError,
}: PaymentStepProps) {
  const [errors, setErrors] = useState<PaymentErrors>({});
  const [shakeTick, setShakeTick] = useState(0);

  const handleReview = () => {
    const nextErrors: PaymentErrors = {};
    const cardErr = validateCardNumber(formData.cardNumber);
    const expErr = validateExpiry(formData.expiry);
    const cvvErr = validateCvv(formData.cvv);

    if (cardErr) nextErrors.cardNumber = cardErr;
    if (expErr) nextErrors.expiry = expErr;
    if (cvvErr) nextErrors.cvv = cvvErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeTick((t) => t + 1);
      onError?.();
      return;
    }

    setErrors({});
    onFocus(null);
    onNext();
  };

  const handleFillTestCard = () => {
    setErrors({});
    onChange({
      cardNumber: "4242 4242 4242 4242",
      expiry: "12/28",
      cvv: "424",
    });
    onFocus("cardNumber");
  };

  const clearErr = (field: keyof PaymentErrors) => {
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  return (
    <motion.div
      key={shakeTick}
      animate={shakeTick > 0 ? { x: [0, -5, 5, -3, 3, 0] } : undefined}
      transition={{ duration: 0.34, ease: "easeOut" }}
      className="space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[14.5px] font-medium tracking-[-0.02em] text-foreground">
            Payment method
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Encrypted 256-bit card transaction.
          </p>
        </div>
        <button
          type="button"
          onClick={handleFillTestCard}
          className="cursor-pointer rounded-[6px] border border-black/[0.07] bg-[#f7f7f9] px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.05]"
        >
          Test card
        </button>
      </div>

      <PaymentCard3D
        formData={formData}
        focusedField={focusedField}
        onToggleCvv={() => onFocus(focusedField === "cvv" ? "cardNumber" : "cvv")}
      />

      <div className="space-y-2.5">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[10.5px] font-medium text-muted-foreground">
              Card number
            </label>
            {errors.cardNumber && (
              <span className="text-[10px] font-medium text-rose-500">
                {errors.cardNumber}
              </span>
            )}
          </div>
          <div
            className={cn(
              "flex h-8.5 items-center rounded-[8px] border bg-[#fafafa] px-2.5 transition-colors focus-within:bg-white dark:bg-[#111116]",
              errors.cardNumber
                ? "border-rose-400/80 focus-within:border-rose-500"
                : "border-black/[0.08] focus-within:border-black/[0.22] dark:border-white/[0.1] dark:focus-within:border-white/[0.22]"
            )}
          >
            <CreditCard className="mr-2 size-3.5 shrink-0 text-muted-foreground/65" />
            <input
              type="text"
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              className="w-full bg-transparent text-[12px] text-foreground outline-none tabular-nums placeholder:text-muted-foreground/50"
              value={formData.cardNumber}
              onChange={(e) => {
                clearErr("cardNumber");
                onChange({ cardNumber: formatCardNumber(e.target.value) });
              }}
              onFocus={() => onFocus("cardNumber")}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[10.5px] font-medium text-muted-foreground">
                Expiry
              </label>
              {errors.expiry && (
                <span className="text-[10px] font-medium text-rose-500">
                  {errors.expiry}
                </span>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="MM/YY"
              maxLength={5}
              className={cn(
                "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none tabular-nums transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
                errors.expiry
                  ? "border-rose-400/80 focus:border-rose-500"
                  : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
              )}
              value={formData.expiry}
              onChange={(e) => {
                clearErr("expiry");
                onChange({ expiry: formatExpiry(e.target.value) });
              }}
              onFocus={() => onFocus("expiry")}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[10.5px] font-medium text-muted-foreground">
                CVV
              </label>
              {errors.cvv && (
                <span className="text-[10px] font-medium text-rose-500">
                  {errors.cvv}
                </span>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="123"
              maxLength={3}
              className={cn(
                "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none tabular-nums transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
                errors.cvv
                  ? "border-rose-400/80 focus:border-rose-500"
                  : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
              )}
              value={formData.cvv}
              onChange={(e) => {
                clearErr("cvv");
                onChange({ cvv: formatCvv(e.target.value) });
              }}
              onFocus={() => onFocus("cvv")}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
        >
          <ChevronLeft className="size-3.5" />
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={handleReview}
          style={accentStyle}
          className="tactile-btn tactile-btn-primary h-8.5 px-4 text-[12px]"
        >
          <span>Review</span>
          <ChevronRight className="size-3.5" strokeWidth={2} />
        </button>
      </div>
    </motion.div>
  );
}
