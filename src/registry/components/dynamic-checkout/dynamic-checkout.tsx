"use client";

import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { digitsOnly } from "./card-input-utils";
import { CheckoutLogo } from "./checkout-logo";
import { ShippingStep } from "./shipping-step";
import { PaymentStep } from "./payment-step";
import { ReviewStep } from "./review-step";
import { VerifyStep } from "./verify-step";
import { SuccessStep } from "./success-step";
import {
  INITIAL_FORM_DATA,
  type DynamicCheckoutProps,
  type FormData,
  type Step,
} from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 18 : -18,
    opacity: 0,
    scale: 0.985,
    filter: "blur(4px)",
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -18 : 18,
    opacity: 0,
    scale: 0.985,
    filter: "blur(4px)",
  }),
};

const ORDERED_STEPS: Step[] = ["shipping", "payment", "review", "verify"];

export default function DynamicCheckout({
  className,
  accent,
  soundEnabled = true,
}: DynamicCheckoutProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const [step, setStep] = useState<Step>("shipping");
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [verifyPhaseIdx, setVerifyPhaseIdx] = useState(0);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [orderNumber, setOrderNumber] = useState("TC-4829");

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const patchForm = (patch: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const subtotal = 129.0;
  const shippingCost = formData.shippingMethod === "express" ? 12.0 : 0;
  const discount = formData.promoApplied ? 12.9 : 0;
  const tax = (subtotal - discount) * 0.1;
  const total = subtotal - discount + shippingCost + tax;
  const lastFour = digitsOnly(formData.cardNumber).slice(-4) || "4242";

  const fireCalibratedConfetti = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    const origin = rect
      ? {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height * 0.45) / window.innerHeight,
        }
      : { x: 0.5, y: 0.55 };

    confetti({
      particleCount: 55,
      spread: 62,
      startVelocity: 26,
      gravity: 0.9,
      ticks: 160,
      scalar: 0.82,
      origin,
      colors: ["#2563eb", "#10b981", "#60a5fa", "#a7f3d0", "#ffffff"],
    });
  };

  const handleNext = () => {
    if (soundEnabled) playSound("tick");
    setDirection(1);
    if (step === "shipping") setStep("payment");
    else if (step === "payment") setStep("review");
    else if (step === "review") setStep("verify");
  };

  const handleBack = () => {
    if (soundEnabled) playSound("tick");
    setDirection(-1);
    if (step === "payment") setStep("shipping");
    else if (step === "review") setStep("payment");
    else if (step === "verify") setStep("review");
  };

  const jumpToStep = (target: Step) => {
    if (loading || step === "success") return;
    const curIdx = ORDERED_STEPS.indexOf(step);
    const targetIdx = ORDERED_STEPS.indexOf(target);
    if (targetIdx === curIdx || targetIdx > curIdx) return;
    if (soundEnabled) playSound("tick");
    setDirection(-1);
    setStep(target);
  };

  const handleCompletePayment = () => {
    if (loading) return;
    if (soundEnabled) playSound("tap");
    setLoading(true);
    setVerifyPhaseIdx(0);

    const t1 = window.setTimeout(() => {
      setVerifyPhaseIdx(1);
      if (soundEnabled) playSound("tick");
    }, 850);

    const t2 = window.setTimeout(() => {
      setLoading(false);
      setOrderNumber(`TC-${Math.floor(1000 + Math.random() * 9000)}`);
      setStep("success");
      if (soundEnabled) playSound("copy");
      fireCalibratedConfetti();
    }, 1750);

    timersRef.current.push(t1, t2);
  };

  const handleReset = () => {
    if (soundEnabled) playSound("tick");
    setDirection(-1);
    setStep("shipping");
    setFormData(INITIAL_FORM_DATA);
    setFocusedField(null);
  };

  const accentStyle: CSSProperties | undefined =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? {
          background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 86%, white) 0%, ${accent} 52%, color-mix(in srgb, ${accent} 82%, black) 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 0 0 1px color-mix(in srgb, ${accent} 80%, black)`,
        }
      : undefined;

  const currentIdx = ORDERED_STEPS.indexOf(step);

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[380px] items-center justify-center font-sans",
        className
      )}
    >
      {/* Precision Concentric Tactile Frame (p-[3px] bezel, header on top) */}
      <motion.div
        ref={cardRef}
        layout
        transition={{ type: "spring", stiffness: 240, damping: 28, mass: 0.9 }}
        className="w-full rounded-[15px] border border-black/[0.08] bg-[#f2f2f4] p-[3px] shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-16px_rgba(15,23,42,0.09)] dark:border-transparent dark:bg-[#0e0e10] dark:shadow-none"
      >
        {/* Top Header Strip */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-2">
          <CheckoutLogo />

          {step !== "success" && (
            <div className="flex items-center gap-1">
              {ORDERED_STEPS.map((s, i) => {
                const isCurrent = currentIdx === i;
                const isPassed = currentIdx > i;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!isPassed}
                    onClick={() => jumpToStep(s)}
                    title={isPassed ? `Return to ${s}` : s}
                    className={cn(
                      "flex h-4 items-center px-0.5",
                      isPassed ? "cursor-pointer" : "cursor-default"
                    )}
                  >
                    <motion.span
                      initial={false}
                      animate={{
                        width: isCurrent ? 18 : 6,
                        opacity: isCurrent ? 1 : isPassed ? 0.55 : 0.22,
                      }}
                      transition={{ duration: 0.26, ease: SILK_EASE }}
                      className="block h-1.5 rounded-full bg-foreground"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Elevated Pure-White Inner Checkout Card (concentric R=12px) */}
        <div className="overflow-hidden rounded-[12px] border border-black/[0.07] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.045),0_6px_18px_-6px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-[#141416] dark:shadow-none">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            {step === "shipping" && (
              <motion.div
                key="shipping"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: SILK_EASE }}
              >
                <ShippingStep
                  formData={formData}
                  accentStyle={accentStyle}
                  onChange={patchForm}
                  onNext={handleNext}
                  onError={() => soundEnabled && playSound("morph")}
                />
              </motion.div>
            )}

            {step === "payment" && (
              <motion.div
                key="payment"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: SILK_EASE }}
              >
                <PaymentStep
                  formData={formData}
                  focusedField={focusedField}
                  accentStyle={accentStyle}
                  onChange={patchForm}
                  onFocus={setFocusedField}
                  onBack={handleBack}
                  onNext={handleNext}
                  onError={() => soundEnabled && playSound("morph")}
                />
              </motion.div>
            )}

            {step === "review" && (
              <motion.div
                key="review"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: SILK_EASE }}
              >
                <ReviewStep
                  formData={formData}
                  loading={false}
                  payPhaseIdx={0}
                  accentStyle={accentStyle}
                  onChange={patchForm}
                  onBack={handleBack}
                  onSubmit={handleNext}
                />
              </motion.div>
            )}

            {step === "verify" && (
              <motion.div
                key="verify"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: SILK_EASE }}
              >
                <VerifyStep
                  lastFour={lastFour}
                  total={total}
                  loading={loading}
                  verifyPhaseIdx={verifyPhaseIdx}
                  accentStyle={accentStyle}
                  onBack={handleBack}
                  onVerified={handleCompletePayment}
                  onError={() => soundEnabled && playSound("morph")}
                />
              </motion.div>
            )}

            {step === "success" && (
              <SuccessStep
                key="success"
                totalPaid={total}
                orderNumber={orderNumber}
                onReset={handleReset}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
