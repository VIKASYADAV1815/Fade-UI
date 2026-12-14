"use client";

import { BrandMark } from "@/components/ui/BrandMark";

export function CheckoutLogo() {
  return (
    <div className="flex items-center gap-2">
      <BrandMark size="sm" />
      <div className="leading-tight">
        <span className="block text-[12.5px] font-medium tracking-[-0.015em] text-foreground">
          Fade Pay
        </span>
        <span className="block text-[10px] text-muted-foreground/75">
          Secure checkout
        </span>
      </div>
    </div>
  );
}
