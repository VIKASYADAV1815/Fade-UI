"use client";

import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { FitPreview, useNearViewport } from "@/components/preview/FitPreview";
import {
  AgentContextRouter,
  AiChatbotBlock,
  CalendarScheduleBlock,
  DynamicIsland,
  TagInput,
  TaskManagerBlock,
} from "@/registry";
import type { IslandState } from "@/registry/components/dynamic-island/dynamic-island";
import { playSound } from "@/lib/sound";

const ISLAND_SEQUENCE: IslandState[] = ["airdrop", "call", "navigation"];

/** A real button inside a live component, pressed `at` ms into each loop. */
interface AutoClick {
  at: number;
  selector: string;
  /** Which match to press when the selector finds several */
  index?: number;
}

// Every sequence undoes itself, so the demo loops without ever being reset.
const CHAT_CLICKS: AutoClick[] = [
  { at: 4500, selector: "aside .group.h-7 > button", index: 1 },
  { at: 8000, selector: "aside .group.h-7 > button", index: 0 },
];
const TAG_CLICKS: AutoClick[] = [
  { at: 1600, selector: '[aria-label^="Remove "]' },
  { at: 4200, selector: "button:has(svg.lucide-plus)" },
];
const TASK_CLICKS: AutoClick[] = [
  { at: 2000, selector: '[title="Mark done"]' },
  { at: 5200, selector: '[title="Reopen task"]' },
];
const CALENDAR_CLICKS: AutoClick[] = [
  { at: 2000, selector: '[title="Place on schedule"]' },
  { at: 4200, selector: '[title="Place on schedule"]' },
  { at: 6400, selector: '[title="Place on schedule"]' },
  { at: 8600, selector: "aside button:has(svg.lucide-rotate-ccw)" },
];
const ROUTER_CLICKS: AutoClick[] = [
  { at: 4200, selector: "button.h-\\[56px\\]", index: 1 },
  { at: 6800, selector: "button.h-\\[56px\\]", index: 1 },
];

/**
 * Presses a component's own buttons on a loop, so every effect is the original
 * one. The component stays mounted, so nothing ever blanks out.
 */
function LiveLoop({
  active,
  loopMs,
  clicks,
  children,
}: {
  active: boolean;
  loopMs: number;
  clicks: AutoClick[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    let timers: number[] = [];
    const run = () => {
      timers = clicks.map(({ at, selector, index = 0 }) =>
        window.setTimeout(
          () => ref.current?.querySelectorAll<HTMLElement>(selector)[index]?.click(),
          at
        )
      );
    };
    run();
    const loop = window.setInterval(run, loopMs);
    return () => {
      window.clearInterval(loop);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [active, loopMs, clicks]);

  return (
    // inert: visitors can't tab into the demo and it can't steal focus or scroll
    <div ref={ref} inert className="w-full">
      {children}
    </div>
  );
}

function IslandLoop({ active }: { active: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active) return;
    const iv = window.setInterval(() => setStep((s) => (s + 1) % ISLAND_SEQUENCE.length), 2700);
    return () => window.clearInterval(iv);
  }, [active]);

  return (
    <div inert className="flex min-h-[220px] w-[440px] items-center justify-center">
      <DynamicIsland controlledState={ISLAND_SEQUENCE[step]} hideControls soundEnabled={false} />
    </div>
  );
}

function HeroTile({
  href,
  label,
  className = "",
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`single-tile relative w-full justify-center !rounded-[14px] [contain:layout_paint_style] ${className}`}
    >
      {children}
      {/* Sibling overlay, so the demo's own clicks never navigate */}
      <Link
        href={href}
        aria-label={label}
        onClick={() => playSound("tap")}
        className="absolute inset-0 z-10"
      />
    </div>
  );
}

const HeroSceneHalf = memo(function HeroSceneHalf({
  active,
  hiddenFromSr = false,
}: {
  /** True while the hero is on screen; both halves share it so they stay in step */
  active: boolean;
  hiddenFromSr?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5 pb-1.5" aria-hidden={hiddenFromSr || undefined}>
      <HeroTile href="/components/ai-chatbot-block" label="Inspect AI Workspace">
        <FitPreview naturalWidth={860} naturalHeight={580} lazy={false}>
          <div className="w-full">
            <LiveLoop active={active} loopMs={11000} clicks={CHAT_CLICKS}>
              <AiChatbotBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <div className="grid grid-cols-2 gap-1.5">
        <HeroTile href="/components/dynamic-island" label="Inspect Dynamic Island">
          <FitPreview naturalWidth={440} naturalHeight={220} lazy={false}>
            <IslandLoop active={active} />
          </FitPreview>
        </HeroTile>

        <HeroTile href="/components/tag-input" label="Inspect Tag Input">
          <div className="px-2">
            <FitPreview naturalWidth={380} naturalHeight={130} lazy={false}>
              <div className="w-full">
                <LiveLoop active={active} loopMs={6500} clicks={TAG_CLICKS}>
                  <TagInput soundEnabled={false} />
                </LiveLoop>
              </div>
            </FitPreview>
          </div>
        </HeroTile>
      </div>

      <HeroTile href="/components/task-manager-block" label="Inspect Task Manager Board">
        <FitPreview naturalWidth={900} naturalHeight={580} lazy={false}>
          <div className="w-full">
            <LiveLoop active={active} loopMs={7500} clicks={TASK_CLICKS}>
              <TaskManagerBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <HeroTile href="/components/calendar-schedule-block" label="Inspect Calendar Schedule Workspace">
        <FitPreview naturalWidth={900} naturalHeight={580} lazy={false}>
          <div className="w-full">
            <LiveLoop active={active} loopMs={11000} clicks={CALENDAR_CLICKS}>
              <CalendarScheduleBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <HeroTile href="/components/agent-context-router" label="Inspect Agent Context Router">
        <div className="p-2">
          <FitPreview naturalWidth={696} naturalHeight={355} lazy={false}>
            <div className="w-full">
              <LiveLoop active={active} loopMs={9500} clicks={ROUTER_CLICKS}>
                <AgentContextRouter soundEnabled={false} />
              </LiveLoop>
            </div>
          </FitPreview>
        </div>
      </HeroTile>
    </div>
  );
});

/**
 * Hero showcase: the actual registry components at their real proportions,
 * scaled to the column and only mounted while on screen.
 */
export function HeroSteppedTrail() {
  const stageRef = useRef<HTMLDivElement>(null);
  const active = useNearViewport(stageRef, 200);
  // Mount the tiles the first time the stage is seen, then keep them
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (active) setSeen(true);
  }, [active]);

  return (
    <div
      ref={stageRef}
      data-hero-bento-stage="true"
      className="relative h-[430px] w-full overflow-hidden border-t border-black/[0.05] bg-transparent sm:h-[490px] lg:h-auto lg:min-h-[600px] lg:border-t-0 dark:border-white/[0.06]"
    >
      {/* Static top and bottom fade scrims */}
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
          {seen && (
            <>
              <HeroSceneHalf active={active} />
              <HeroSceneHalf active={active} hiddenFromSr />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
