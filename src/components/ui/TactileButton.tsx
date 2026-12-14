"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  bezel?: boolean;
  size?: "sm" | "md";
  withArrow?: boolean;
  silent?: boolean;
  href?: string;
  children: ReactNode;
}

const SIZE_STYLES = {
  sm: {
    base: "h-[32px] rounded-[8.5px] px-3 text-[12px] gap-1.5",
    withArrow: "pl-3 pr-2.5",
    icon: "size-3",
  },
  md: {
    base: "h-[38px] rounded-[10px] px-4 text-[13px] gap-2",
    withArrow: "pl-4 pr-3.5",
    icon: "size-3.5",
  },
} as const;

const VARIANT_STYLES = {
  primary: cn(
    "text-white",
    "bg-gradient-to-b from-[#3374f6] via-[#2563eb] to-[#1d54d8]",
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1.5px_0_rgba(0,0,0,0.24),0_0_0_1px_rgba(24,69,190,0.88),0_1px_2px_rgba(15,23,42,0.18),0_6px_16px_-6px_rgba(37,99,235,0.48)]",
    "hover:brightness-[1.035] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1.5px_0_rgba(0,0,0,0.22),0_0_0_1px_rgba(24,69,190,0.92),0_2px_4px_rgba(15,23,42,0.18),0_10px_22px_-6px_rgba(37,99,235,0.56)]",
    "active:translate-y-[1px] active:brightness-[0.98] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.28),inset_0_0_0_1px_rgba(0,0,0,0.08),0_0_0_1px_rgba(24,69,190,0.95)]",
    "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.26),inset_0_-1.5px_0_rgba(0,0,0,0.35),0_0_0_1px_rgba(59,130,246,0.45),0_8px_20px_-6px_rgba(37,99,235,0.55)]"
  ),
  secondary: cn(
    "text-foreground",
    "bg-gradient-to-b from-white to-[#f6f6f8]",
    "shadow-[inset_0_1px_0_#ffffff,inset_0_-1px_0_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.085),0_1px_2px_rgba(0,0,0,0.045),0_4px_10px_-4px_rgba(0,0,0,0.07)]",
    "hover:from-white hover:to-[#f1f1f4] hover:shadow-[inset_0_1px_0_#ffffff,inset_0_-1px_0_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.12),0_2px_4px_rgba(0,0,0,0.05),0_6px_14px_-4px_rgba(0,0,0,0.09)]",
    "active:translate-y-[1px] active:from-[#f4f4f6] active:to-[#f0f0f3] active:shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.11)]",
    "dark:from-[#26262a] dark:to-[#1d1d21] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.11),inset_0_-1px_0_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.09),0_2px_6px_rgba(0,0,0,0.38)]",
    "dark:hover:from-[#2b2b30] dark:hover:to-[#212126] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.13),0_4px_12px_rgba(0,0,0,0.48)]",
    "dark:active:from-[#1d1d21] dark:active:to-[#1b1b1f] dark:active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.1)]"
  ),
} as const;

export function TactileButton({
  variant = "primary",
  bezel = false,
  size = "md",
  withArrow = false,
  silent = false,
  href,
  type = "button",
  className,
  onClick,
  onMouseMove,
  children,
  ...rest
}: TactileButtonProps) {
  const resolvedSize = bezel ? "md" : size;
  const sz = SIZE_STYLES[resolvedSize];

  const handlePointerMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--btn-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--btn-y", `${e.clientY - rect.top}px`);
  };

  const btnClass = cn(
    "group relative isolate inline-flex cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap font-medium leading-none tracking-[-0.015em] no-underline",
    "transition-[transform,box-shadow,filter,background-color] duration-150 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50",
    sz.base,
    withArrow && sz.withArrow,
    VARIANT_STYLES[variant],
    bezel && "ring-[3px] ring-black/[0.035] dark:ring-white/[0.045]",
    className
  );

  const sheenLayer = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100"
      style={{
        background:
          variant === "primary"
            ? "radial-gradient(110px circle at var(--btn-x, 50%) var(--btn-y, 0%), rgba(255,255,255,0.22), transparent 68%)"
            : "radial-gradient(110px circle at var(--btn-x, 50%) var(--btn-y, 0%), rgba(0,0,0,0.035), transparent 68%)",
      }}
    />
  );

  const arrowEl = withArrow ? (
    <span
      aria-hidden="true"
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden", sz.icon)}
    >
      <ArrowRight
        className={cn(
          sz.icon,
          "opacity-90 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3.5 group-hover:opacity-0"
        )}
        strokeWidth={1.9}
      />
      <ArrowRight
        className={cn(
          sz.icon,
          "absolute -translate-x-3.5 opacity-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100"
        )}
        strokeWidth={1.9}
      />
    </span>
  ) : null;

  const innerContent = (
    <>
      {sheenLayer}
      <span className="relative z-10 inline-flex items-center gap-[inherit]">
        <span>{children}</span>
        {arrowEl}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        onMouseMove={handlePointerMove}
        onClick={() => {
          if (!silent) playSound("tap");
        }}
        className={btnClass}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onMouseMove={(e) => {
        handlePointerMove(e);
        onMouseMove?.(e);
      }}
      onClick={(e) => {
        if (!silent) playSound("tap");
        onClick?.(e);
      }}
      className={btnClass}
      {...rest}
    >
      {innerContent}
    </button>
  );
}