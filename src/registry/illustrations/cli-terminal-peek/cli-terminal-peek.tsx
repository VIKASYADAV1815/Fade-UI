"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CliTerminalPeekProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

type PmKey = "npx" | "pnpm" | "bun";

const COMMANDS: Record<PmKey, { runner: string; args: string; speed: string }> = {
  npx: { runner: "npx", args: "shadcn@latest add @fade/prompt-lens", speed: "380ms" },
  pnpm: { runner: "pnpm", args: "dlx shadcn@latest add @fade/prompt-lens", speed: "290ms" },
  bun: { runner: "bunx", args: "shadcn@latest add @fade/prompt-lens", speed: "190ms" },
};

export default function CliTerminalPeek({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: CliTerminalPeekProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [pm, setPm] = useState<PmKey>("npx");
  const [shownPm, setShownPm] = useState<PmKey>("npx");
  const [fadingOut, setFadingOut] = useState(false);
  const cmdRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const active = COMMANDS[shownPm];

  const switchPm = (next: PmKey) => {
    if (!interactive || next === pm) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPm(next);

    if (fadeEnabled && cmdRef.current) {
      triggerPixelDispersion({
        element: cmdRef.current,
        label: `${active.runner} ${active.args}`,
        direction: "up-right",
        durationScale: 0.72,
        intensity: "normal",
        maxParticles: 520,
      });
      if (soundEnabled) playSound("morph");
    } else if (soundEnabled) {
      playSound("tick");
    }

    setFadingOut(true);
    timerRef.current = window.setTimeout(() => {
      setShownPm(next);
      setFadingOut(false);
    }, fadeEnabled ? 170 : 120);
  };

  return (
    /* CROPPED MINIMAL CLI WINDOW CORNER PEEK WITH 2-AXIS BOTTOM & RIGHT FEATHER FADE */
    <div
      className={cn(
        "relative mx-auto w-[364px] max-w-full pt-2 pl-2 font-sans select-none",
        className
      )}
    >
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)",
        }}
      >
        <div
          style={{
            maskImage:
              "linear-gradient(to right, #000 0%, #000 80%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, #000 0%, #000 80%, transparent 100%)",
          }}
        >
          {/* SINGLE CRISP TERMINAL WINDOW (ZERO OUTER DOUBLE CORNER) */}
          <div className="overflow-hidden rounded-tl-[13px] rounded-tr-[10px] bg-white shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
              {/* WINDOW TITLE BAR WITH PM SWITCHER */}
              <div className="flex items-center justify-between border-b border-black/[0.055] px-3.5 py-2 dark:border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                </div>

                <div className="inline-flex items-center gap-0.5 rounded-[6px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                  {(["npx", "pnpm", "bun"] as PmKey[]).map((key) => {
                    const isSelected = pm === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => switchPm(key)}
                        className={cn(
                          "relative rounded-[4px] px-2 py-[1.5px] text-[9.5px] font-medium transition-colors",
                          interactive ? "cursor-pointer" : "cursor-default",
                          isSelected
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`${uid}-cli-pm`}
                            transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            className="pointer-events-none absolute inset-0 rounded-[4px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#23232c] dark:shadow-none"
                          />
                        )}
                        <span className="relative z-10">{key}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="w-6" aria-hidden="true" />
              </div>

              {/* TERMINAL STREAM OUTPUT */}
              <div className="flex flex-col gap-2 px-4 pt-3.5 pb-8 text-[11px] leading-[1.45]">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="font-medium"
                    style={{ color: primaryColor }}
                  >
                    $
                  </span>
                  <motion.span
                    ref={cmdRef}
                    animate={{
                      opacity: fadingOut ? 0 : 1,
                      filter: fadingOut && !fadeEnabled ? "blur(3px)" : "blur(0px)",
                      y: fadingOut ? -2 : 0,
                    }}
                    transition={{ duration: fadeEnabled ? 0.08 : 0.14 }}
                    className="font-medium tracking-[-0.01em] text-foreground"
                  >
                    <span className="text-muted-foreground">{active.runner} </span>
                    <span>{active.args}</span>
                  </motion.span>
                </div>

                <div className="flex flex-col gap-1.5 pl-0.5 text-[10.5px] text-muted-foreground">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Check className="size-3 shrink-0 text-emerald-500" strokeWidth={2.3} />
                    <span>Resolved registry &amp; motion tokens</span>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Check className="size-3 shrink-0 text-emerald-500" strokeWidth={2.3} />
                    <span>Wrote components/ui/prompt-lens.tsx</span>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span className="text-shimmer font-medium tabular-nums" style={{ animationDuration: "2.6s" }}>
                      Ready in {active.speed} · zero extra config
                    </span>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
