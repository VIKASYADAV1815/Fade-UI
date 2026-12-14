"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DynamicIsland } from "@/registry/components";
import type { IslandState } from "@/registry/components/dynamic-island/dynamic-island";
import { playSound } from "@/lib/sound";
import { AutoAiWorkspaceScene } from "./scenes/AutoAiWorkspaceScene";
import { AutoCalendarSlotScene } from "./scenes/AutoCalendarSlotScene";
import { AutoRouterBeamScene } from "./scenes/AutoRouterBeamScene";
import { AutoTagFadeScene } from "./scenes/AutoTagFadeScene";
import { AutoTaskDragScene } from "./scenes/AutoTaskDragScene";
import { useSceneInView } from "./scenes/HeroDirectorCursor";

const ISLAND_SEQUENCE: IslandState[] = ["airdrop", "call", "navigation"];

/**
 * Half-Width Real Dynamic Island (AirDrop -> Call -> Maps):
 * Uses numeric spring morphing (`width`/`height`/`borderRadius` + `popLayout`) and
 * auto-sleeps via IntersectionObserver when scrolled out of the hero viewport.
 */
function HeroDynamicIslandCard() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inView = useSceneInView(wrapRef);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const iv = window.setInterval(() => {
      setStep((s) => (s + 1) % ISLAND_SEQUENCE.length);
    }, 2700);
    return () => window.clearInterval(iv);
  }, [inView]);

  return (
    <div
      ref={wrapRef}
      className="flex h-[248px] w-full items-center justify-center overflow-hidden sm:h-[268px]"
    >
      <div className="pointer-events-none flex origin-center scale-[0.88] select-none items-center justify-center sm:scale-[0.84] xl:scale-[0.94] 2xl:scale-100">
        <DynamicIsland
          controlledState={ISLAND_SEQUENCE[step]}
          hideControls
          soundEnabled={false}
        />
      </div>
    </div>
  );
}

const HeroSceneHalf = memo(function HeroSceneHalf({
  hiddenFromSr = false,
}: {
  hiddenFromSr?: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-1.5 pb-1.5"
      aria-hidden={hiddenFromSr || undefined}
    >
      {/* Row 1: Full-Width Native 1:1 Auto-Typing AI Workspace */}
      <Link
        href="/components/ai-chatbot-block"
        aria-label="Inspect AI Workspace"
        onClick={() => playSound("tap")}
        className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
      >
        <AutoAiWorkspaceScene />
      </Link>

      {/* Row 2: Paired Half-Width Row — Live Dynamic Island (AirDrop / Call / Maps) + Auto-Type Tag Dissolve */}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        <Link
          href="/components/dynamic-island"
          aria-label="Inspect Dynamic Island"
          onClick={() => playSound("tap")}
          className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
        >
          <HeroDynamicIslandCard />
        </Link>

        <Link
          href="/components/tag-input"
          aria-label="Inspect Tag Input"
          onClick={() => playSound("tap")}
          className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
        >
          <AutoTagFadeScene />
        </Link>
      </div>

      {/* Row 3: Full-Width Native 1:1 Auto Drag-and-Drop Sprint Board + Vapor Dissolve */}
      <Link
        href="/components/task-manager-block"
        aria-label="Inspect Task Manager Board"
        onClick={() => playSound("tap")}
        className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
      >
        <AutoTaskDragScene />
      </Link>

      {/* Row 4: Full-Width Native 1:1 Auto Calendar Slot + Real Bayer 4x4 Dither Top Wave */}
      <Link
        href="/components/calendar-schedule-block"
        aria-label="Inspect Calendar Schedule Workspace"
        onClick={() => playSound("tap")}
        className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
      >
        <AutoCalendarSlotScene />
      </Link>

      {/* Row 5: Full-Width Native 1:1 Context Router with Real Tapered Curvature Beams */}
      <Link
        href="/components/agent-context-router"
        aria-label="Inspect Agent Context Router"
        onClick={() => playSound("tap")}
        className="single-tile block w-full overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
      >
        <AutoRouterBeamScene />
      </Link>
    </div>
  );
});

/**
 * 120fps Code-Driven Autopilot Hero Bento Showcase:
 * - Native 1:1 razor-sharp typography (zero CSS scale shrinking blur)
 * - Viewport-gated director scripts (auto-typing, auto drag-and-drop, auto calendar slotting,
 *   liquid Dynamic Island morphing, and tapered curvature beams)
 * - Continuous silky upward GPU glide with zero hover interruption and zero heavy video assets
 */
export function HeroSteppedTrail() {
  return (
    <div
      data-hero-bento-stage="true"
      className="relative h-[430px] w-full overflow-hidden border-t border-black/[0.05] bg-transparent sm:h-[490px] lg:h-auto lg:min-h-[600px] lg:border-t-0 dark:border-white/[0.06]"
    >
      {/* Zero-Repaint Static Top & Bottom Soft Fade Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-12 bg-gradient-to-b from-background via-background/70 to-transparent lg:from-[#f7f7f9] lg:via-[#f7f7f9]/65 dark:from-[#0b0b0b] dark:via-[#0b0b0b]/70 dark:lg:from-[#070709] dark:lg:via-[#070709]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-gradient-to-t from-background via-background/70 to-transparent lg:from-[#f7f7f9] lg:via-[#f7f7f9]/65 dark:from-[#0b0b0b] dark:via-[#0b0b0b]/70 dark:lg:from-[#070709] dark:lg:via-[#070709]/65"
      />

      <div className="h-full w-full overflow-hidden px-2 sm:px-2.5 lg:absolute lg:inset-0 lg:px-1.5">
        <div className="hero-bento-stream flex flex-col">
          <HeroSceneHalf />
          <HeroSceneHalf hiddenFromSr />
        </div>
      </div>
    </div>
  );
}
