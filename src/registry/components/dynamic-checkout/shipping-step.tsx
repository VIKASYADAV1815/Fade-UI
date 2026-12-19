"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { digitsOnly, formatZip } from "./card-input-utils";
import type { FormData } from "./types";

type ShippingStepProps = {
  formData: FormData;
  accentStyle?: React.CSSProperties;
  onChange: (patch: Partial<FormData>) => void;
  onNext: () => void;
  onError?: () => void;
};

type ShippingErrors = Partial<Record<"name" | "address" | "city" | "zip", string>>;

export function ShippingStep({
  formData,
  accentStyle,
  onChange,
  onNext,
  onError,
}: ShippingStepProps) {
  const deliveryId = useId();
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [shakeTick, setShakeTick] = useState(0);

  const handleContinue = () => {
    const nextErrors: ShippingErrors = {};
    if (formData.name.trim().length < 2) nextErrors.name = "Required";
    if (formData.address.trim().length < 4) nextErrors.address = "Enter street address";
    if (formData.city.trim().length < 2) nextErrors.city = "Required";
    if (digitsOnly(formData.zip).length < 5) nextErrors.zip = "5–6 digits";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeTick((t) => t + 1);
      onError?.();
      return;
    }

    setErrors({});
    onNext();
  };

  const handleAutofill = () => {
    setErrors({});
    onChange({
      name: "Rohan Kapoor",
      address: "123 Innovation Dr",
      city: "San Francisco",
      zip: "94103",
    });
  };

  const clearErr = (field: keyof ShippingErrors) => {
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
            Shipping details
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Where should we send your order?
          </p>
        </div>
        <button
          type="button"
          onClick={handleAutofill}
          className="cursor-pointer rounded-[6px] border border-black/[0.07] bg-[#f7f7f9] px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.05]"
        >
          Fill demo
        </button>
      </div>

      <div className="space-y-2.5">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[10.5px] font-medium text-muted-foreground">
              Full name
            </label>
            {errors.name && (
              <span className="text-[10px] font-medium text-rose-500">
                {errors.name}
              </span>
            )}
          </div>
          <input
            type="text"
            placeholder="Rohan Kapoor"
            className={cn(
              "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
              errors.name
                ? "border-rose-400/80 focus:border-rose-500"
                : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
            )}
            value={formData.name}
            onChange={(e) => {
              clearErr("name");
              onChange({ name: e.target.value });
            }}
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[10.5px] font-medium text-muted-foreground">
              Street address
            </label>
            {errors.address && (
              <span className="text-[10px] font-medium text-rose-500">
                {errors.address}
              </span>
            )}
          </div>
          <input
            type="text"
            placeholder="123 Innovation Dr"
            className={cn(
              "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
              errors.address
                ? "border-rose-400/80 focus:border-rose-500"
                : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
            )}
            value={formData.address}
            onChange={(e) => {
              clearErr("address");
              onChange({ address: e.target.value });
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[10.5px] font-medium text-muted-foreground">
                City
              </label>
              {errors.city && (
                <span className="text-[10px] font-medium text-rose-500">
                  {errors.city}
                </span>
              )}
            </div>
            <input
              type="text"
              placeholder="San Francisco"
              className={cn(
                "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
                errors.city
                  ? "border-rose-400/80 focus:border-rose-500"
                  : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
              )}
              value={formData.city}
              onChange={(e) => {
                clearErr("city");
                onChange({ city: e.target.value });
              }}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[10.5px] font-medium text-muted-foreground">
                Postal code
              </label>
              {errors.zip && (
                <span className="text-[10px] font-medium text-rose-500">
                  {errors.zip}
                </span>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="94103"
              maxLength={6}
              className={cn(
                "h-8.5 w-full rounded-[8px] border bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none tabular-nums transition-colors placeholder:text-muted-foreground/50 focus:bg-white dark:bg-[#111116]",
                errors.zip
                  ? "border-rose-400/80 focus:border-rose-500"
                  : "border-black/[0.08] focus:border-black/[0.22] dark:border-white/[0.1] dark:focus:border-white/[0.22]"
              )}
              value={formData.zip}
              onChange={(e) => {
                clearErr("zip");
                onChange({ zip: formatZip(e.target.value) });
              }}
            />
          </div>
        </div>

        {/* Gliding Delivery Speed Selector */}
        <div>
          <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
            Delivery speed
          </label>
          <div className="grid grid-cols-2 gap-1 rounded-[8px] border border-black/[0.065] bg-[#f4f4f6] p-0.5 dark:border-white/[0.07] dark:bg-[#111116]">
            {(
              [
                { id: "standard", label: "Standard", price: "Free" },
                { id: "express", label: "Express", price: "$12" },
              ] as const
            ).map((opt) => {
              const active = formData.shippingMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ shippingMethod: opt.id })}
                  className={cn(
                    "relative flex h-7.5 cursor-pointer items-center justify-between rounded-[6px] px-2.5 text-[11px] font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${deliveryId}-speed`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#23232c]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                  <span
                    className={cn(
                      "relative z-10 text-[10.5px] tabular-nums",
                      opt.id === "standard"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground"
                    )}
                  >
                    {opt.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={handleContinue}
          style={accentStyle}
          className="tactile-btn tactile-btn-primary h-8.5 px-4 text-[12px]"
        >
          <span>Continue</span>
          <ChevronRight className="size-3.5" strokeWidth={2} />
        </button>
      </div>
    </motion.div>
  );
}
