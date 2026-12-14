"use client";

import React, { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

const WORDMARK_TOKENS: { ch: string; isSecondary?: boolean }[] = [
  { ch: "F" },
  { ch: "a" },
  { ch: "d" },
  { ch: "e" },
  { ch: " " },
  { ch: "U", isSecondary: true },
  { ch: "I", isSecondary: true },
];

/**
 * Unboxed Sculpted Fade Mark — Two interlocking translucent optical lenses
 * with calibrated currentColor metallic fade gradients, inner top-left specular
 * catch-light, and subtle overlap glass refraction. Renders cleanly in Light & Dark.
 */
export function BrandMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const dims =
    size === "sm"
      ? "size-[18px]"
      : size === "lg"
        ? "size-[24px]"
        : "size-[21px]";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 overflow-visible text-foreground", dims, className)}
    >
      <defs>
        {/* Rear translucent fading ghost plane */}
        <linearGradient
          id={`${uid}-rear`}
          x1="8.5"
          y1="2"
          x2="22"
          y2="16.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.52" />
          <stop offset="52%" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.03" />
        </linearGradient>

        {/* Front sculpted metallic-fade primary lens */}
        <linearGradient
          id={`${uid}-front`}
          x1="2.2"
          y1="7"
          x2="16.5"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="48%" stopColor="currentColor" stopOpacity="0.72" />
          <stop offset="86%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.12" />
        </linearGradient>

        {/* Crisp specular edge stroke fading smoothly around the contour */}
        <linearGradient
          id={`${uid}-rim`}
          x1="2"
          y1="6"
          x2="18"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.92" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.32" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>

        {/* Soft specular crown glaze along top-left bevel */}
        <linearGradient
          id={`${uid}-glaze`}
          x1="3"
          y1="8"
          x2="12"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Rear Phased Ghost Plane (separates smoothly on hover lerp!) */}
      <g
        data-fade-plane="rear"
        className="transition-transform duration-300 ease-out group-hover/brand:translate-x-[1.2px] group-hover/brand:-translate-y-[0.8px]"
      >
        <path
          d="M12.4 2.2H18.4C20.28 2.2 21.8 3.72 21.8 5.6V11.6C21.8 14.25 19.65 16.4 17.0 16.4H11.4C9.47 16.4 7.9 14.83 7.9 12.9V6.7C7.9 4.21 9.91 2.2 12.4 2.2Z"
          fill={`url(#${uid}-rear)`}
        />
        <path
          d="M12.4 2.55H18.4C20.08 2.55 21.45 3.92 21.45 5.6V11.6C21.45 14.06 19.46 16.05 17.0 16.05H11.4C9.66 16.05 8.25 14.64 8.25 12.9V6.7C8.25 4.41 10.11 2.55 12.4 2.55Z"
          stroke={`url(#${uid}-rim)`}
          strokeOpacity="0.6"
          strokeWidth="0.72"
        />
      </g>

      {/* Front Sculpted Optical Lens */}
      <g
        data-fade-plane="front"
        className="transition-transform duration-300 ease-out group-hover/brand:-translate-x-[0.55px] group-hover/brand:translate-y-[0.45px]"
      >
        <path
          d="M6.8 7.4H12.8C14.68 7.4 16.2 8.92 16.2 10.8V16.8C16.2 19.56 13.96 21.8 11.2 21.8H5.6C3.72 21.8 2.2 20.28 2.2 18.4V12.0C2.2 9.46 4.26 7.4 6.8 7.4Z"
          fill={`url(#${uid}-front)`}
        />
        <path
          d="M6.8 7.75H12.8C14.48 7.75 15.85 9.12 15.85 10.8V16.8C15.85 19.37 13.77 21.45 11.2 21.45H5.6C3.92 21.45 2.55 20.08 2.55 18.4V12.0C2.55 9.65 4.45 7.75 6.8 7.75Z"
          stroke={`url(#${uid}-rim)`}
          strokeWidth="0.78"
        />
        {/* Crisp top-left optical specular catch-light */}
        <path
          d="M3.55 11.9C3.55 10.1 5.0 8.65 6.8 8.65H11.5"
          stroke={`url(#${uid}-glaze)`}
          strokeOpacity="0.55"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showVersion?: boolean;
  className?: string;
  textClassName?: string;
}

/**
 * Unboxed Fade UI Brand Logo with confident semibold typography & silky 120fps fading lerp:
 * - Two interlocking sculpted translucent optical lenses (`BrandMark`) separating smoothly on hover
 * - Bolder `Fade` (semibold 600, -0.036em) paired with refined `UI` (medium 500)
 * - Smooth damped inertia opacity-fade wave tracking pointer lerp across the wordmark
 */
export function BrandLogo({
  size = "md",
  showVersion = false,
  className,
  textClassName,
}: BrandLogoProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const stateRef = useRef({
    hovered: false,
    intensity: 0,
    targetIntensity: 0,
    wave: -0.25,
    targetWave: -0.25,
    autoSweeping: false,
  });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const step = () => {
      const s = stateRef.current;

      if (s.autoSweeping) {
        s.targetWave += 0.025;
        if (s.targetWave > 1.32) {
          s.autoSweeping = false;
          s.targetIntensity = s.hovered ? 0.5 : 0;
        }
      }

      // Silky damped exponential lerp
      s.wave += (s.targetWave - s.wave) * 0.095;
      s.intensity += (s.targetIntensity - s.intensity) * 0.095;

      const total = WORDMARK_TOKENS.length;
      for (let i = 0; i < total; i++) {
        const el = charRefs.current[i];
        const token = WORDMARK_TOKENS[i];
        if (!el || token.ch === " ") continue;

        const norm = i / (total - 1);
        const dist = Math.abs(norm - s.wave);
        const bell = Math.exp(-(dist * dist) / 0.072) * s.intensity;
        const baseAlpha = token.isSecondary ? 0.68 : 1;
        const nextAlpha = Math.max(0.2, baseAlpha * (1 - bell * 0.7));

        el.style.opacity = nextAlpha.toFixed(3);
      }

      // Smoothly glide the overlapping translucent planes in lockstep with text lerp
      if (hostRef.current) {
        const rear = hostRef.current.querySelector<SVGGElement>('[data-fade-plane="rear"]');
        const front = hostRef.current.querySelector<SVGGElement>('[data-fade-plane="front"]');
        if (rear) {
          const rx = s.intensity * 1.65;
          const ry = -s.intensity * 1.2;
          rear.style.transform =
            s.intensity > 0.01 ? `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)` : "";
        }
        if (front) {
          const fx = -s.intensity * 0.65;
          const fy = s.intensity * 0.5;
          front.style.transform =
            s.intensity > 0.01 ? `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0)` : "";
        }
      }

      const settled = !s.hovered && !s.autoSweeping && s.intensity < 0.004;
      if (settled) {
        for (let i = 0; i < total; i++) {
          const el = charRefs.current[i];
          if (!el) continue;
          el.style.opacity = "";
        }
        if (hostRef.current) {
          hostRef.current
            .querySelectorAll<SVGGElement>("[data-fade-plane]")
            .forEach((plane) => {
              plane.style.transform = "";
            });
        }
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  const handleMouseEnter = () => {
    const s = stateRef.current;
    s.hovered = true;
    s.autoSweeping = true;
    s.wave = -0.28;
    s.targetWave = -0.1;
    s.targetIntensity = 1;
    ensureLoop();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const el = wordRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rel = (e.clientX - rect.left) / rect.width;
    const s = stateRef.current;
    if (rel >= -0.08 && rel <= 1.08) {
      s.autoSweeping = false;
      s.targetWave = Math.max(0, Math.min(1, rel));
      s.targetIntensity = 0.92;
      ensureLoop();
    }
  };

  const handleMouseLeave = () => {
    const s = stateRef.current;
    s.hovered = false;
    s.autoSweeping = false;
    s.targetIntensity = 0;
    ensureLoop();
  };

  const textSize =
    size === "sm"
      ? "text-[14px]"
      : size === "lg"
        ? "text-[17.5px]"
        : "text-[15.5px]";

  return (
    <span
      ref={hostRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group/brand inline-flex items-center gap-2 text-foreground select-none",
        className
      )}
    >
      <BrandMark size={size} />
      <span
        ref={wordRef}
        aria-label="Fade UI"
        className={cn(
          "inline-flex items-baseline leading-none tracking-[-0.036em]",
          textSize,
          textClassName
        )}
      >
        {WORDMARK_TOKENS.map((token, idx) => (
          <span
            key={idx}
            ref={(el) => {
              charRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className={cn(
              "inline-block will-change-[opacity]",
              token.ch === " "
                ? "w-[0.2em]"
                : token.isSecondary
                  ? "font-medium tracking-[-0.02em] opacity-68"
                  : "font-semibold"
            )}
          >
            {token.ch === " " ? "\u00A0" : token.ch}
          </span>
        ))}
      </span>

      {showVersion && (
        <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.08]">
          v1.0
        </span>
      )}
    </span>
  );
}
