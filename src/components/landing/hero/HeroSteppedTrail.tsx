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
} from "@/registry/components";
import type { IslandState } from "@/registry/components/dynamic-island/dynamic-island";
import { playSound } from "@/lib/sound";

const ISLAND_SEQUENCE: IslandState[] = ["airdrop", "call", "navigation"];

/** A real button inside a live component, pressed `at` ms after it mounts. */
interface AutoClick {
  at: number;
  selector: string;
}

const TAG_CLICKS: AutoClick[] = [
  { at: 1600, selector: '[aria-label^="Remove "]' },
  { at: 3200, selector: '[aria-label^="Remove "]' },
];
const TASK_CLICKS: AutoClick[] = [
  { at: 1800, selector: '[title="Mark done"]' },
  { at: 4000, selector: '[aria-label^="Delete "]' },
];
const CALENDAR_CLICKS: AutoClick[] = [{ at: 1800, selector: '[title="Place on schedule"]' }];

/**
 * Plays the real component on a loop: remounting replays its own entrance
 * animation, and `clicks` press its own buttons so every effect is the original.
 */
function LiveLoop({
  loopMs,
  clicks,
  children,
}: {
  loopMs: number;
  clicks?: AutoClick[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref, 0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!near) return;
    const timers = (clicks ?? []).map(({ at, selector }) =>
      window.setTimeout(() => ref.current?.querySelector<HTMLElement>(selector)?.click(), at)
    );
    timers.push(window.setTimeout(() => setRun((n) => n + 1), loopMs));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [near, run, loopMs, clicks]);

  return (
    // inert: visitors can't tab into the demo and it can't steal focus or scroll
    <div ref={ref} inert className="w-full">
      <div key={run} className="w-full">
        {children}
      </div>
    </div>
  );
}

function IslandLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref, 0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!near) return;
    const iv = window.setInterval(() => setStep((s) => (s + 1) % ISLAND_SEQUENCE.length), 2700);
    return () => window.clearInterval(iv);
  }, [near]);

  return (
    <div ref={ref} inert className="flex min-h-[220px] w-[440px] items-center justify-center">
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
  hiddenFromSr = false,
}: {
  hiddenFromSr?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5 pb-1.5" aria-hidden={hiddenFromSr || undefined}>
      <HeroTile href="/components/ai-chatbot-block" label="Inspect AI Workspace">
        <FitPreview naturalWidth={860} naturalHeight={580} lazyMargin={60}>
          <div className="w-full">
            <LiveLoop loopMs={9000}>
              <AiChatbotBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <div className="grid grid-cols-2 gap-1.5">
        <HeroTile href="/components/dynamic-island" label="Inspect Dynamic Island">
          <FitPreview naturalWidth={440} naturalHeight={220} lazyMargin={60}>
            <IslandLoop />
          </FitPreview>
        </HeroTile>

        <HeroTile href="/components/tag-input" label="Inspect Tag Input">
          <div className="px-2">
            <FitPreview naturalWidth={380} naturalHeight={130} lazyMargin={60}>
              <div className="w-full">
                <LiveLoop loopMs={6000} clicks={TAG_CLICKS}>
                  <TagInput soundEnabled={false} />
                </LiveLoop>
              </div>
            </FitPreview>
          </div>
        </HeroTile>
      </div>

      <HeroTile href="/components/task-manager-block" label="Inspect Task Manager Board">
        <FitPreview naturalWidth={900} naturalHeight={580} lazyMargin={60}>
          <div className="w-full">
            <LiveLoop loopMs={8000} clicks={TASK_CLICKS}>
              <TaskManagerBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <HeroTile href="/components/calendar-schedule-block" label="Inspect Calendar Schedule Workspace">
        <FitPreview naturalWidth={900} naturalHeight={580} lazyMargin={60}>
          <div className="w-full">
            <LiveLoop loopMs={8000} clicks={CALENDAR_CLICKS}>
              <CalendarScheduleBlock soundEnabled={false} />
            </LiveLoop>
          </div>
        </FitPreview>
      </HeroTile>

      <HeroTile href="/components/agent-context-router" label="Inspect Agent Context Router">
        <div className="p-2">
          <FitPreview naturalWidth={696} naturalHeight={355} lazyMargin={60}>
            <div className="w-full">
              <LiveLoop loopMs={9000}>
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
  return (
    <div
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
          <HeroSceneHalf />
          <HeroSceneHalf hiddenFromSr />
        </div>
      </div>
    </div>
  );
}
