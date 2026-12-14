"use client";

import { motion } from "framer-motion";
import { RotateCw, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { detectCardNetwork, displayCardNumber } from "./card-input-utils";
import type { FormData } from "./types";

type PaymentCard3DProps = {
  formData: FormData;
  focusedField: string | null;
  onToggleCvv: () => void;
};

export function PaymentCard3D({
  formData,
  focusedField,
  onToggleCvv,
}: PaymentCard3DProps) {
  const isFlipped = focusedField === "cvv";
  const network = detectCardNetwork(formData.cardNumber);

  return (
    <div className="space-y-1.5">
      <div
        className="group aspect-[1.64] w-full cursor-pointer [perspective:1100px]"
        onClick={onToggleCvv}
        title="Click card to flip"
      >
        <motion.div
          className="relative size-full [transform-style:preserve-3d]"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 24, mass: 0.9 }}
        >
          {/* Front Face */}
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[11px] border border-white/[0.12] bg-gradient-to-br from-[#191a1f] via-[#101115] to-[#09090b] p-4 text-white shadow-[0_14px_32px_-14px_rgba(0,0,0,0.65)] [backface-visibility:hidden]">
            {/* Ambient Metallic Specular Sweep */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <motion.div
                animate={{ x: ["-120%", "240%"], opacity: [0, 0.45, 0] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: "easeInOut",
                }}
                className="absolute inset-y-0 w-28 -skew-x-12 bg-gradient-to-r from-transparent via-white/12 to-transparent blur-md"
              />
            </div>

            {/* Subtle Top Rim Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />

            {/* Chip + Contactless */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="relative h-5.5 w-8 overflow-hidden rounded-[4px] border border-[#d4af37]/45 bg-gradient-to-br from-[#e7cd95] via-[#cba44d] to-[#9b7422]">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-60" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-black/20" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-black/20" />
              </div>
              <Wifi className="size-3.5 rotate-90 text-white/60" strokeWidth={1.75} />
            </div>

            {/* Card Number + Metadata */}
            <div className="relative z-10 mt-1">
              <p
                className={cn(
                  "inline-block rounded-[5px] px-1 -mx-1 text-[14.5px] font-medium tracking-[0.12em] text-white/95 tabular-nums transition-colors duration-200",
                  focusedField === "cardNumber" && "bg-white/[0.08] ring-1 ring-white/20"
                )}
              >
                {displayCardNumber(formData.cardNumber)}
              </p>

              <div className="mt-3 flex items-end justify-between gap-4">
                <div className="flex items-end gap-6">
                  <div>
                    <p className="mb-0.5 text-[8.5px] font-medium text-white/45">
                      Card holder
                    </p>
                    <p className="max-w-[125px] truncate text-[10.5px] font-medium tracking-[0.02em] text-white/90">
                      {formData.name || "Your Name"}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "rounded-[4px] px-1 -mx-1 transition-colors duration-200",
                      focusedField === "expiry" && "bg-white/[0.08] ring-1 ring-white/20"
                    )}
                  >
                    <p className="mb-0.5 text-[8.5px] font-medium text-white/45">
                      Expires
                    </p>
                    <p className="text-[10.5px] font-medium text-white/90 tabular-nums">
                      {formData.expiry || "MM/YY"}
                    </p>
                  </div>
                </div>

                {/* Auto-Detected Card Network */}
                <span className="text-[13px] font-semibold italic tracking-[0.04em] text-white/90">
                  {network}
                </span>
              </div>
            </div>
          </div>

          {/* Back Face */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[11px] border border-white/[0.12] bg-gradient-to-br from-[#18191e] via-[#101115] to-[#09090b] text-white shadow-[0_14px_32px_-14px_rgba(0,0,0,0.65)] [backface-visibility:hidden]"
            style={{ transform: "rotateY(180deg)" }}
          >
            <div className="mt-4 h-7.5 w-full bg-black/85" />
            <div className="p-4">
              <p className="mb-1 mr-1 text-right text-[8.5px] font-medium text-white/50">
                Security code
              </p>
              <div className="flex h-7 w-full items-center justify-between rounded-[6px] bg-white/95 px-2.5 text-neutral-900">
                <span className="text-[9px] text-neutral-400">Authorized</span>
                <span className="text-[12px] font-semibold tracking-[0.12em] tabular-nums">
                  {formData.cvv || "•••"}
                </span>
              </div>
              <p className="mt-3 text-[9px] text-white/40">
                Click card to return to front
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={onToggleCvv}
          className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-muted-foreground/70 transition-colors hover:text-foreground"
        >
          <RotateCw className="size-2.5" />
          <span>{isFlipped ? "Show front" : "Flip for CVV"}</span>
        </button>
      </div>
    </div>
  );
}
