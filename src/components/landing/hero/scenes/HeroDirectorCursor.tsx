"use client";

import { useEffect, useState, type RefObject } from "react";
import { motion } from "framer-motion";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
  type ChipSnapshotSpec,
} from "@/lib/fade-dispersion";

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export const VIKAS_PORTRAIT = "https://www.vikass.me/images/vikas-portrait.webp";
export const ELENA_PORTRAIT =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces&auto=format&q=80";
export const AARAV_PORTRAIT =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces&auto=format&q=80";

/**
 * Viewport visibility gate so off-screen Hero scenes stay at 0% CPU until visible.
 */
export function useSceneInView(ref: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: "70px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return inView;
}

/**
 * Checks whether a DOM element is completely inside the visible Hero Bento clipping stage
 * and browser viewport before triggering real HiDPI Canvas pixel dispersion/coalescence.
 * Prevents off-screen duplicate halves or half-clipped cards from emitting floating particles!
 */
export function isVisiblyInsideHeroStage(el: HTMLElement | null): boolean {
  if (!el || typeof window === "undefined") return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return false;

  const vh = window.innerHeight;
  if (rect.top < 58 || rect.bottom > vh - 10) return false;

  const stage = el.closest<HTMLElement>("[data-hero-bento-stage]");
  if (stage) {
    const sr = stage.getBoundingClientRect();
    if (rect.top < sr.top + 14 || rect.bottom > sr.bottom - 14) return false;
  }

  return true;
}

export function safeHeroDisperse(spec: ChipSnapshotSpec) {
  if (!isVisiblyInsideHeroStage(spec.element)) return;
  triggerPixelDispersion({
    direction: "up-right",
    intensity: "normal",
    durationScale: 0.92,
    maxParticles: 520,
    ...spec,
  });
}

export function safeHeroCoalesce(spec: ChipSnapshotSpec) {
  if (!isVisiblyInsideHeroStage(spec.element)) return;
  triggerPixelCoalescence({
    direction: "up-right",
    intensity: "subtle",
    durationScale: 0.85,
    maxParticles: 460,
    ...spec,
  });
}

/**
 * Ultra-smooth GPU Ghost Director Cursor (pure transform + opacity).
 */
export function HeroDirectorCursor({
  xPct,
  yPct,
  clicking = false,
  visible = true,
}: {
  xPct: number;
  yPct: number;
  clicking?: boolean;
  visible?: boolean;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        left: `${xPct}%`,
        top: `${yPct}%`,
        opacity: visible ? 1 : 0,
        scale: clicking ? 0.86 : 1,
      }}
      transition={{
        left: { duration: 0.68, ease: SILK_EASE },
        top: { duration: 0.68, ease: SILK_EASE },
        opacity: { duration: 0.24, ease: "easeOut" },
        scale: { duration: 0.14, ease: "easeOut" },
      }}
      className="pointer-events-none absolute z-30 will-change-transform"
    >
      <motion.span
        initial={false}
        animate={
          clicking
            ? { scale: [0.35, 1.95], opacity: [0.55, 0] }
            : { scale: 0.35, opacity: 0 }
        }
        transition={{ duration: 0.38, ease: "easeOut" }}
        className="absolute -left-1.5 -top-1.5 size-4 rounded-full border border-[#2563eb]"
      />
      <svg
        width="16"
        height="16"
        viewBox="0 0 18 18"
        fill="none"
        className="-translate-x-[2px] -translate-y-[1px] drop-shadow-[0_2px_4px_rgba(15,23,42,0.28)]"
      >
        <path
          d="M3 2.2L14.4 9.1L9.2 10.3L7.1 15.2L3 2.2Z"
          fill="#111114"
          stroke="#ffffff"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}
