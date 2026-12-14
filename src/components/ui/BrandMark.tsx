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
 * Unboxed Sculpted Fade Mark — Two interlocking translucent geometric planes
 * rendered with calibrated currentColor metallic fade gradients + crisp rim strokes.
 * Works cleanly across Light & Dark modes with zero outer box.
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
        ? "size-[23px]"
        : "size-[20px]";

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
          x1="9"
          y1="2"
          x2="22"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.03" />
        </linearGradient>

        {/* Front sculpted metallic-fade primary lens */}
        <linearGradient
          id={`${uid}-front`}
          x1="2"
          y1="7"
          x2="17"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="58%" stopColor="currentColor" stopOpacity="0.62" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.16" />
        </linearGradient>

        {/* Crisp specular edge stroke fading softly around the contour */}
        <linearGradient
          id={`${uid}-rim`}
          x1="2"
          y1="6"
          x2="18"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
          <stop offset="65%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Rear Phased Ghost Facet (glides smoothly on hover lerp!) */}
      <g
        data-fade-plane="rear"
        className="transition-transform duration-300 ease-out group-hover/brand:translate-x-[1.2px] group-hover/brand:-translate-y-[0.8px]"
      >
        <path
          d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8.0 14.8 8.0 12.9V6.6C8.0 4.3 9.9 2.4 12.2 2.4Z"
          fill={`url(#${uid}-rear)`}
        />
        <path
          d="M12.2 2.75H18.4C20.0 2.75 21.25 4.0 21.25 5.6V11.8C21.25 14.1 19.4 15.95 17.1 15.95H11.4C9.7 15.95 8.35 14.6 8.35 12.9V6.6C8.35 4.5 10.1 2.75 12.2 2.75Z"
          stroke={`url(#${uid}-rim)`}
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
      </g>

      {/* Front Sculpted Optical Lens */}
      <g
        data-fade-plane="front"
        className="transition-transform duration-300 ease-out group-hover/brand:-translate-x-[0.5px] group-hover/brand:translate-y-[0.4px]"
      >
        <path
          d="M6.8 7.5H12.9C14.7 7.5 16.2 9.0 16.2 10.8V17.0C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
          fill={`url(#${uid}-front)`}
        />
        <path
          d="M6.8 7.85H12.9C14.5 7.85 15.85 9.2 15.85 10.8V17.0C15.85 19.3 14.0 21.25 11.7 21.25H5.6C4.0 21.25 2.75 20.0 2.75 18.4V11.9C2.75 9.7 4.6 7.85 6.8 7.85Z"
          stroke={`url(#${uid}-rim)`}
          strokeWidth="0.75"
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
 * Unboxed Fade UI Brand Logo with confident semibold typography & silky 120fps fading lerp.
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
          s.targetIntensity = s.hovered ? 0.48 : 0;
        }
      }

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

      if (hostRef.current) {
        const rear = hostRef.current.querySelector<SVGGElement>('[data-fade-plane="rear"]');
        const front = hostRef.current.querySelector<SVGGElement>('[data-fade-plane="front"]');
        if (rear) {
          const rx = s.intensity * 1.5;
          const ry = -s.intensity * 1.1;
          rear.style.transform =
            s.intensity > 0.01 ? `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)` : "";
        }
        if (front) {
          const fx = -s.intensity * 0.6;
          const fy = s.intensity * 0.45;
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
