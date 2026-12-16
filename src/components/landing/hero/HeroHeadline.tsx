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
const LEAVE_MS = 760;

/** The word evaporates, then the next one fades in, using the library's own fade engine */
function RotatingUseCase() {
  const wordRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { label, icon: Icon, color } = USE_CASES[index];

  useEffect(() => {
    const sync = () => setIsMobile(window.innerWidth < 768);
    sync();
    window.addEventListener("resize", sync, { passive: true });
    return () => window.removeEventListener("resize", sync);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap = 0;
    const hold = window.setTimeout(() => {
      const element = wordRef.current;
      const rect = element?.getBoundingClientRect();
      // no particles for a word that is scrolled out of view
      if (element && rect && rect.top > 56 && rect.bottom < window.innerHeight) {
        triggerPixelDispersion({
          element,
          label,
          direction: "up",
          intensity: "subtle",
          durationScale: isMobile ? 0.52 : 0.65,
          maxParticles: isMobile ? 160 : 420,
        });
      }
      setLeaving(true);
      swap = window.setTimeout(() => {
        setIndex((i) => (i + 1) % USE_CASES.length);
        setLeaving(false);
      }, isMobile ? 560 : LEAVE_MS);
    }, HOLD_MS);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(swap);
    };
  }, [index, label, isMobile]);

  return (
    <span
      ref={wordRef}
      className="inline-flex items-center gap-1.5 whitespace-nowrap align-middle font-medium text-foreground will-change-[opacity,transform]"
      style={{
        opacity: leaving ? 0 : 1,
        transform: leaving ? "translateY(-2px)" : "translateY(0px)",
        filter: isMobile ? undefined : leaving ? "blur(4px)" : "blur(0px)",
        transition: leaving
          ? "none"
          : isMobile
            ? "opacity 260ms ease-out, transform 260ms ease-out"
            : "opacity 300ms ease-out, transform 300ms ease-out, filter 300ms ease-out",
      }}
    >
      <span
        aria-hidden="true"
        className="grid size-[1.4em] shrink-0 place-items-center rounded-[0.4em]"
        style={{ color, backgroundColor: `${color}18` }}
      >
        <Icon className="size-[0.92em]" strokeWidth={2} />
      </span>
      <span data-tag-label>{label}</span>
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
      <p className="relative z-10 mt-2.5 flex min-h-[26px] flex-wrap items-center gap-x-1.5 text-[14px] leading-[1.58] text-muted-foreground sm:text-[15.5px]">
        <span>Ready for your next</span>
        <RotatingUseCase />
      </p>
    </>
  );
}
