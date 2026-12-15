"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface AiTranslateCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

type LangKey = "es" | "jp" | "fr";

const LANGS: Record<LangKey, { code: string; name: string; text: string }> = {
  es: {
    code: "ES",
    name: "Spanish",
    text: "Cada interfaz debe sentirse fluida, silenciosa y profundamente receptiva.",
  },
  jp: {
    code: "JP",
    name: "Japanese",
    text: "すべてのインターフェースは静かで自然に応答するべきです。",
  },
  fr: {
    code: "FR",
    name: "French",
    text: "Chaque interface doit paraître fluide, calme et profondément réactive.",
  },
};

export default function AiTranslateCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: AiTranslateCardProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [lang, setLang] = useState<LangKey>("es");
  const [shownLang, setShownLang] = useState<LangKey>("es");
  const [fadingOut, setFadingOut] = useState(false);
  const [typedCount, setTypedCount] = useState(LANGS.es.text.length);
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => clearAllTimers, []);

  const selectLang = (next: LangKey) => {
    if (!interactive || next === lang) return;
    clearAllTimers();
    setLang(next);

    // Phase 1: Real HiDPI pixel dispersion on the outgoing translated text (pure crisp ink, zero added color)
    if (fadeEnabled && textRef.current) {
      triggerPixelDispersion({
        element: textRef.current,
        label: LANGS[shownLang].text,
        direction: "up-right",
        durationScale: 0.78,
        intensity: "normal",
        maxParticles: 880,
      });
      if (soundEnabled) playSound("morph");
    } else if (soundEnabled) {
      playSound("tick");
    }

    setFadingOut(true);

    const fadeTimer = window.setTimeout(() => {
      setShownLang(next);
      setTypedCount(0);
      setFadingOut(false);

      // Phase 2: Smooth character-by-character typewriter stream
      const targetText = LANGS[next].text;
      let idx = 0;
      const step = () => {
        idx += 1;
        setTypedCount(idx);
        if (idx < targetText.length) {
          const t = window.setTimeout(step, 18);
          timersRef.current.push(t);
        }
      };
      const startTimer = window.setTimeout(step, 28);
      timersRef.current.push(startTimer);
    }, fadeEnabled ? 220 : 160);

    timersRef.current.push(fadeTimer);
  };

  const active = LANGS[shownLang];
  const visibleText = interactive ? active.text.slice(0, typedCount) : active.text;
  const isTyping = interactive && !fadingOut && typedCount < active.text.length;

  return (
    /* EDITORIAL TRANSLATION VIGNETTE WITH TIGHT BOTTOM-CORNER CAUSTIC RIM + FADE DISPERSION */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[356px] px-1 pt-2 pb-5 font-sans select-none",
        className
      )}
    >
      {/* MUTED ENGLISH SOURCE EXCERPT */}
      <p
        className="px-1 text-[12px] leading-[1.58] text-muted-foreground/75"
        style={{
          maskImage: "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.45) 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.45) 100%)",
        }}
      >
        Every interface should feel effortless, quiet, and deeply responsive across light and dark surfaces.
      </p>

      {/* STATUS + LANGUAGE SWITCHER ROW */}
      <div className="mt-3 mb-2.5 flex items-center justify-between gap-2 px-1">
        <span className="text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
          Auto translated from English
        </span>

        <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
          {(["es", "jp", "fr"] as LangKey[]).map((key) => {
            const isSelected = lang === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectLang(key)}
                className={cn(
                  "relative rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  isSelected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`${uid}-lang`}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#23232c] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{LANGS[key].code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TRANSLATED SHEET WITH SLEEK TAPERED METALLIC BOTTOM GLOW */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[6px] -bottom-[1.5px] h-[11px] rounded-b-[11px] blur-[5px] opacity-75 dark:opacity-58"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(253,230,138,0.4) 7%, rgba(251,191,36,0.82) 20%, rgba(226,232,240,0.94) 47%, rgba(165,180,252,0.92) 73%, rgba(56,189,248,0.8) 88%, rgba(56,189,248,0.32) 95%, transparent 100%)",
          }}
        />

        <div className="relative z-10 rounded-[13px] bg-white px-3.5 py-3 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
          <div className="text-[10px] font-medium text-muted-foreground">
            {active.name}
          </div>
          <div className="mt-1 min-h-[40px]">
            <motion.p
              ref={textRef}
              animate={{
                opacity: fadingOut ? 0 : 1,
                filter: fadingOut && !fadeEnabled ? "blur(3px)" : "blur(0px)",
                y: fadingOut ? 2 : 0,
              }}
              transition={{ duration: fadeEnabled ? 0.08 : 0.16, ease: [0.25, 0.8, 0.25, 1] }}
              className="text-[12.5px] leading-[1.55] tracking-[-0.012em] text-foreground"
            >
              {visibleText}
              {isTyping && (
                <span
                  className="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] animate-pulse rounded-full"
                  style={{ backgroundColor: primaryColor }}
                />
              )}
            </motion.p>
          </div>
        </div>
      </div>
    </div>
  );
}
