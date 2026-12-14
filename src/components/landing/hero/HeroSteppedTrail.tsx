"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AgentContextRouter,
  AgentModelArena,
  AiChatbotBlock,
  BillingConsoleBlock,
  CalendarScheduleBlock,
  CoreStack,
  DynamicIsland,
  GravityToastStack,
  SignaturePad,
} from "@/registry/components";
import type { IslandState } from "@/registry/components/dynamic-island/dynamic-island";
import { playSound } from "@/lib/sound";

type HeroTileSlug =
  | "agent-context-router"
  | "ai-chatbot-block"
  | "dynamic-island"
  | "gravity-toast-stack"
  | "agent-model-arena"
  | "calendar-schedule-block"
  | "signature-pad"
  | "core-stack"
  | "billing-console-block";

interface TileConfig {
  slug: HeroTileSlug;
  title: string;
  naturalWidth: number;
  naturalHeight: number;
  padX?: number;
  padY?: number;
}

type HeroBentoRow =
  | { kind: "full"; id: string; item: TileConfig }
  | { kind: "pair"; id: string; aspect: number; left: TileConfig; right: TileConfig };

const BENTO_ROWS: HeroBentoRow[] = [
  {
    kind: "full",
    id: "row-context-router",
    item: {
      slug: "agent-context-router",
      title: "Agent Context Router",
      naturalWidth: 696,
      naturalHeight: 332,
      padX: 12,
      padY: 12,
    },
  },
  {
    kind: "pair",
    id: "row-island-toast",
    aspect: 1.5,
    left: {
      slug: "dynamic-island",
      title: "Dynamic Island",
      naturalWidth: 372,
      naturalHeight: 224,
      padX: 8,
      padY: 8,
    },
    right: {
      slug: "gravity-toast-stack",
      title: "Gravity Toast Stack",
      naturalWidth: 380,
      naturalHeight: 248,
      padX: 8,
      padY: 8,
    },
  },
  {
    kind: "full",
    id: "row-ai-workspace",
    item: {
      slug: "ai-chatbot-block",
      title: "AI Workspace",
      naturalWidth: 860,
      naturalHeight: 580,
      padX: 0,
      padY: 0,
    },
  },
  {
    kind: "pair",
    id: "row-sig-stack",
    aspect: 1.62,
    left: {
      slug: "signature-pad",
      title: "Signature Pad",
      naturalWidth: 420,
      naturalHeight: 236,
      padX: 10,
      padY: 10,
    },
    right: {
      slug: "core-stack",
      title: "Core Stack",
      naturalWidth: 520,
      naturalHeight: 205,
      padX: 10,
      padY: 10,
    },
  },
  {
    kind: "full",
    id: "row-calendar-workspace",
    item: {
      slug: "calendar-schedule-block",
      title: "Calendar Schedule Workspace",
      naturalWidth: 900,
      naturalHeight: 580,
      padX: 0,
      padY: 0,
    },
  },
  {
    kind: "full",
    id: "row-model-arena",
    item: {
      slug: "agent-model-arena",
      title: "Agent Model Arena",
      naturalWidth: 660,
      naturalHeight: 348,
      padX: 12,
      padY: 12,
    },
  },
  {
    kind: "full",
    id: "row-billing-console",
    item: {
      slug: "billing-console-block",
      title: "Billing & API Keys Console",
      naturalWidth: 900,
      naturalHeight: 580,
      padX: 0,
      padY: 0,
    },
  },
];

const ISLAND_SEQUENCE: IslandState[] = [
  "music",
  "timer",
  "airdrop",
  "calling",
  "navigation",
  "call",
];

/**
 * Self-contained 120fps Live Dynamic Island Tile:
 * Smoothly morphs width/height/borderRadius via Framer Motion spring without remounting,
 * and pauses its cycle timer automatically when scrolled outside the hero viewport.
 */
function LiveMorphingDynamicIsland() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const iv = window.setInterval(() => {
      setStep((s) => (s + 1) % ISLAND_SEQUENCE.length);
    }, 2800);
    return () => window.clearInterval(iv);
  }, [visible]);

  return (
    <div ref={wrapRef} className="flex w-[372px] items-center justify-center">
      <DynamicIsland
        controlledState={ISLAND_SEQUENCE[step]}
        hideControls
        soundEnabled={false}
      />
    </div>
  );
}

const RealHeroComponent = memo(function RealHeroComponent({
  slug,
}: {
  slug: HeroTileSlug;
}) {
  switch (slug) {
    case "agent-context-router":
      return (
        <div className="w-[696px]">
          <AgentContextRouter accent="#2563eb" interactive soundEnabled={false} />
        </div>
      );
    case "dynamic-island":
      return <LiveMorphingDynamicIsland />;
    case "gravity-toast-stack":
      return (
        <div className="w-[380px]">
          <GravityToastStack accent="#10b981" soundEnabled={false} />
        </div>
      );
    case "ai-chatbot-block":
      return (
        <div className="w-[860px] overflow-hidden">
          <AiChatbotBlock
            accent="#2563eb"
            interactive={false}
            soundEnabled={false}
          />
        </div>
      );
    case "signature-pad":
      return (
        <div className="w-[420px]">
          <SignaturePad accent="#141416" soundEnabled={false} />
        </div>
      );
    case "core-stack":
      return (
        <div className="w-[520px]">
          <CoreStack className="!py-4" accent="#2563eb" soundEnabled={false} />
        </div>
      );
    case "calendar-schedule-block":
      return (
        <div className="w-[900px] overflow-hidden">
          <CalendarScheduleBlock
            accent="#2563eb"
            interactive={false}
            soundEnabled={false}
          />
        </div>
      );
    case "agent-model-arena":
      return (
        <div className="w-[660px]">
          <AgentModelArena accent="#3186FF" interactive soundEnabled={false} />
        </div>
      );
    case "billing-console-block":
      return (
        <div className="w-[900px] overflow-hidden">
          <BillingConsoleBlock
            accent="#2563eb"
            interactive={false}
            soundEnabled={false}
          />
        </div>
      );
  }
});

/**
 * Pure-math scaled tile (ZERO per-tile ResizeObservers, ZERO hover overlays):
 * Receives computed tile width directly from the single parent observer for rock-solid 120fps scrolling.
 */
const HeroEndToEndTile = memo(function HeroEndToEndTile({
  config,
  tileWidth,
  fixedAspect,
}: {
  config: TileConfig;
  tileWidth: number;
  fixedAspect?: number;
}) {
  const padX = config.padX ?? 0;
  const padY = config.padY ?? 0;
  const innerW = Math.max(120, tileWidth - padX * 2);

  let scale: number;
  let height: number;

  if (fixedAspect) {
    height = Math.round(tileWidth / fixedAspect);
    const innerH = Math.max(100, height - padY * 2);
    scale = Math.min(
      1,
      innerW / config.naturalWidth,
      innerH / config.naturalHeight
    );
  } else {
    scale = Math.min(1, innerW / config.naturalWidth);
    height = Math.round(config.naturalHeight * scale) + padY * 2;
  }

  return (
    <Link
      href={`/components/${config.slug}`}
      aria-label={`Inspect ${config.title}`}
      onClick={() => playSound("tap")}
      style={{ height: `${height}px` }}
      className="single-tile relative block w-full min-w-0 cursor-pointer overflow-hidden !rounded-[14px] no-underline [contain:layout_style_paint]"
    >
      <div className="pointer-events-none relative h-full w-full select-none overflow-hidden">
        <div
          style={{
            width: config.naturalWidth,
            height: config.naturalHeight,
            transform: `translate3d(-50%, -50%, 0) scale(${scale})`,
          }}
          className="absolute left-1/2 top-1/2 flex items-center justify-center"
        >
          <RealHeroComponent slug={config.slug} />
        </div>
      </div>
    </Link>
  );
});

const BentoRowGroup = memo(function BentoRowGroup({
  prefix,
  stageWidth,
  isTwoCol,
  hiddenFromSr = false,
}: {
  prefix: string;
  stageWidth: number;
  isTwoCol: boolean;
  hiddenFromSr?: boolean;
}) {
  const pairWidth = isTwoCol ? Math.max(140, (stageWidth - 6) / 2) : stageWidth;

  return (
    <div
      className="flex flex-col gap-1.5 pb-1.5"
      aria-hidden={hiddenFromSr || undefined}
    >
      {BENTO_ROWS.map((row) =>
        row.kind === "full" ? (
          <HeroEndToEndTile
            key={`${prefix}-${row.id}`}
            config={row.item}
            tileWidth={stageWidth}
          />
        ) : (
          <div
            key={`${prefix}-${row.id}`}
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
          >
            <HeroEndToEndTile
              config={row.left}
              tileWidth={pairWidth}
              fixedAspect={isTwoCol ? row.aspect : undefined}
            />
            <HeroEndToEndTile
              config={row.right}
              tileWidth={pairWidth}
              fixedAspect={isTwoCol ? row.aspect : undefined}
            />
          </div>
        )
      )}
    </div>
  );
});

/**
 * 120fps Hardware-Composited Hero Bento Showcase:
 * - Single parent ResizeObserver (zero observer storm)
 * - Zero CSS mask-image on the animated track (replaced with zero-repaint top/bottom fade scrims)
 * - Continuous silky upward glide with zero hover interruption
 * - Wide blocks render edge-to-edge full width; compact widgets (including liquid-morphing Dynamic Island) pair cleanly in half width
 */
export function HeroSteppedTrail() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(680);
  const [isTwoCol, setIsTwoCol] = useState(true);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      if (w <= 0) return;
      const nextTwoCol = window.innerWidth >= 640;
      setStageWidth((prev) => (Math.abs(prev - w) > 2 ? w : prev));
      setIsTwoCol((prev) => (prev !== nextTwoCol ? nextTwoCol : prev));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative h-[430px] w-full overflow-hidden border-t border-black/[0.05] bg-transparent sm:h-[490px] lg:h-auto lg:min-h-[600px] lg:border-t-0 dark:border-white/[0.06]">
      {/* Static Top & Bottom Soft Fade Scrims — Keeps scrolling track on a pure 120fps GPU layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-background via-background/70 to-transparent lg:from-[#f7f7f9] lg:via-[#f7f7f9]/65 dark:from-[#0b0b0b] dark:via-[#0b0b0b]/70 dark:lg:from-[#070709] dark:lg:via-[#070709]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-background via-background/70 to-transparent lg:from-[#f7f7f9] lg:via-[#f7f7f9]/65 dark:from-[#0b0b0b] dark:via-[#0b0b0b]/70 dark:lg:from-[#070709] dark:lg:via-[#070709]/65"
      />

      <div className="h-full w-full overflow-hidden px-2 sm:px-2.5 lg:absolute lg:inset-0 lg:px-1.5">
        <div ref={stageRef} className="w-full">
          <div className="hero-bento-stream flex flex-col">
            <BentoRowGroup
              prefix="half-a"
              stageWidth={stageWidth}
              isTwoCol={isTwoCol}
            />
            <BentoRowGroup
              prefix="half-b"
              stageWidth={stageWidth}
              isTwoCol={isTwoCol}
              hiddenFromSr
            />
          </div>
        </div>
      </div>
    </div>
  );
}
