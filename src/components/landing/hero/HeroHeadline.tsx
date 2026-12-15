"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  CalendarDays,
  CreditCard,
  Bot,
  Inbox,
  KanbanSquare,
  type LucideIcon,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";

/** Each entry is a block that really ships in the registry */
const USE_CASES: { label: string; icon: LucideIcon; color: string }[] = [
  { label: "AI workspace", icon: Bot, color: "#2563eb" },
  { label: "analytics dashboard", icon: Activity, color: "#10b981" },
  { label: "team inbox", icon: Inbox, color: "#7c3aed" },
  { label: "billing console", icon: CreditCard, color: "#d97706" },
  { label: "task board", icon: KanbanSquare, color: "#e11d48" },
  { label: "calendar", icon: CalendarDays, color: "#0891b2" },
];

const HOLD_MS = 3800;
/** Long enough for the old word to finish evaporating before the next appears */
const LEAVE_MS = 1000;

/** The word evaporates, then the next one fades in, using the library's own fade engine */
function RotatingUseCase() {
  const wordRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const { label, icon: Icon, color } = USE_CASES[index];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap = 0;
    const hold = window.setTimeout(() => {
      const element = wordRef.current;
      const rect = element?.getBoundingClientRect();
      // no particles for a word that is scrolled out of view
      if (element && rect && rect.top > 60 && rect.bottom < window.innerHeight) {
        triggerPixelDispersion({
          element,
          label,
          direction: "up",
          intensity: "subtle",
          durationScale: 0.65,
          maxParticles: 520,
        });
      }
      setLeaving(true);
      swap = window.setTimeout(() => {
        setIndex((i) => (i + 1) % USE_CASES.length);
        setLeaving(false);
      }, LEAVE_MS);
    }, HOLD_MS);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(swap);
    };
  }, [index, label]);

  return (
    <span
      ref={wordRef}
      className="inline-flex items-center gap-1.5 whitespace-nowrap align-bottom font-medium text-foreground ease-out"
      style={{
        opacity: leaving ? 0 : 1,
        filter: leaving ? "blur(6px)" : "blur(0px)",
        transition: leaving ? "none" : "opacity 320ms, filter 320ms",
      }}
    >
      <span
        aria-hidden="true"
        className="grid size-[1.45em] place-items-center rounded-[0.4em]"
        style={{ color, backgroundColor: `${color}18` }}
      >
        <Icon className="size-[0.95em]" strokeWidth={2} />
      </span>
      {label}
    </span>
  );
}

export function HeroHeadline() {
  return (
    <>
      <h1 className="relative z-10 max-w-[520px] text-balance text-[28px] font-medium leading-[1.08] tracking-[-0.034em] text-foreground sm:text-[38px] sm:leading-[1.08] xl:text-[42px]">
        Craft fluid interfaces{" "}
        <span className="text-muted-foreground/85">that fade with precision.</span>
      </h1>

      <p className="relative z-10 mt-3 max-w-[480px] text-[14px] leading-[1.58] tracking-[-0.008em] text-muted-foreground sm:text-[15.5px]">
        Production-ready React components, workflows and blocks. Clean TypeScript you own,
        added with the shadcn CLI or MCP.
      </p>
      <p className="relative z-10 mt-2.5 text-[14px] leading-[1.58] text-muted-foreground sm:text-[15.5px]">
        Ready for your next <RotatingUseCase />
      </p>
    </>
  );
}
