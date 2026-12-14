"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useNearViewport } from "@/components/preview/FitPreview";

/** A real control inside a live component, pressed `at` ms into each loop */
export interface AutoClick {
  at: number;
  selector: string;
  /** Which match to press when the selector finds several */
  index?: number;
  /** Narrow the matches to the one whose text is exactly this */
  text?: string;
}

/**
 * Presses a component's own buttons on a loop, so every effect is the original
 * one. The component stays mounted, so nothing ever blanks out.
 */
export function LiveLoop({
  active,
  loopMs,
  clicks,
  children,
}: {
  /** Pass to share one clock between copies; by default it runs while visible */
  active?: boolean;
  loopMs: number;
  clicks: AutoClick[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useNearViewport(ref, 0);
  const running = active ?? visible;

  useEffect(() => {
    if (!running) return;
    let timers: number[] = [];
    const run = () => {
      timers = clicks.map(({ at, selector, index = 0, text }) =>
        window.setTimeout(() => {
          let found = [...(ref.current?.querySelectorAll<HTMLElement>(selector) ?? [])];
          if (text) found = found.filter((el) => el.textContent?.trim() === text);
          found[index]?.click();
        }, at)
      );
    };
    run();
    const loop = window.setInterval(run, loopMs);
    return () => {
      window.clearInterval(loop);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [running, loopMs, clicks]);

  return (
    // inert: the demo can't take focus or scroll the page; clicks stay inside it
    <div ref={ref} inert onClick={(e) => e.stopPropagation()} className="w-full">
      {children}
    </div>
  );
}
