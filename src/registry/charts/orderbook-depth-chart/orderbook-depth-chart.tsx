"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Box, Pause, Play } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { DEPTH_ZOOMS, generateBookSide, ORDERBOOK_PAIRS, PAIR_LIST } from "./constants";
import type {
  DepthZoomId,
  OrderbookDepthChartProps,
  OrderbookPairId,
  OrderLevel,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_CROSS = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.7 };

/** Per-digit rolling odometer with feathered top/bottom mist fade and locked baseline */
function RollingPrice({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span
              key={`s-${idx}-${char}`}
              className="inline-flex h-[1.35em] shrink-0 items-center justify-center leading-none"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.35em] w-[0.61em] shrink-0 overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 220, damping: 28, mass: 0.8 }}
              className="absolute inset-x-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.35em] shrink-0 items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function PairMark({ id, className = "size-3.5" }: { id: OrderbookPairId; className?: string }) {
  if (id === "BTC") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#F7931A" />
        <path
          d="M15.6 10.6c.2-1.5-.9-2.3-2.5-2.8l.5-2-1.2-.3-.5 1.9c-.3-.1-.6-.1-1-.2l.5-2-1.2-.3-.5 2c-.3-.1-.5-.1-.8-.2l-1.7-.4-.3 1.3s.9.2.9.2c.5.1.6.5.6.7l-.6 2.5-.9 3.6c-.1.2-.3.4-.7.3 0 0-.9-.2-.9-.2l-.6 1.4 1.6.4c.3.1.6.2.9.2l-.5 2 1.2.3.5-2c.3.1.7.2 1 .2l-.5 2 1.2.3.5-2c2.1.4 3.7.2 4.3-1.7.5-1.5 0-2.4-1.1-3 .8-.2 1.4-.7 1.6-1.9Zm-2.8 4c-.4 1.5-2.9.7-3.7.5l.7-2.6c.8.2 3.4.6 3 2.1Zm.4-4c-.3 1.4-2.4.7-3.1.5l.6-2.4c.7.2 2.8.5 2.5 1.9Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (id === "ETH") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#627EEA" />
        <path d="M12 4.8v5.4l4.5 2L12 4.8Z" fill="#FFFFFF" fillOpacity="0.65" />
        <path d="M12 4.8 7.5 12.2l4.5-2V4.8Z" fill="#FFFFFF" />
        <path d="M12 15.6v3.6l4.5-6.2-4.5 2.6Z" fill="#FFFFFF" fillOpacity="0.65" />
        <path d="M12 19.2v-3.6l-4.5-2.6 4.5 6.2Z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#141416" />
      <path d="M7.2 15.2h8.2l1.4-1.5H8.6l-1.4 1.5Zm0-4.9h8.2l1.4-1.5H8.6l-1.4 1.5Zm9.6 2.4H8.6l-1.4-1.5h8.2l1.4 1.5Z" fill="#14F195" />
    </svg>
  );
}

function formatNotional(val: number): string {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}k`;
  return `$${val.toFixed(0)}`;
}

export default function OrderbookDepthChart({
  className,
  soundEnabled = true,
  compact = false,
}: OrderbookDepthChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);

  const [pairId, setPairId] = useState<OrderbookPairId>("BTC");
  const [zoom, setZoom] = useState<DepthZoomId>("1%");
  const [is3D, setIs3D] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(!compact);
  const [tick, setTick] = useState<number>(0);
  const [hoverSide, setHoverSide] = useState<"bid" | "ask" | null>(null);
  const [hoverLevelIdx, setHoverLevelIdx] = useState<number | null>(null);

  const cfg = ORDERBOOK_PAIRS[pairId];

  // Live liquidity ticking every 950ms
  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 950);
    return () => window.clearInterval(id);
  }, [isLive]);

  const liveMid = useMemo(() => {
    const drift = Math.sin(tick * 0.75 + cfg.seed) * cfg.baseSpread * 1.4;
    return Number((cfg.midPrice + drift).toFixed(cfg.priceDecimals));
  }, [cfg.baseSpread, cfg.midPrice, cfg.priceDecimals, cfg.seed, tick]);

  const liveCfg = useMemo(() => ({ ...cfg, midPrice: liveMid }), [cfg, liveMid]);

  const bids: OrderLevel[] = useMemo(
    () => generateBookSide(liveCfg, "bid", zoom, tick, 16),
    [liveCfg, tick, zoom]
  );
  const asks: OrderLevel[] = useMemo(
    () => generateBookSide(liveCfg, "ask", zoom, tick, 16),
    [liveCfg, tick, zoom]
  );

  const totalBid = bids[bids.length - 1]?.cumulative ?? 1;
  const totalAsk = asks[asks.length - 1]?.cumulative ?? 1;
  const totalBidUsd = useMemo(
    () => bids.reduce((acc, lvl) => acc + lvl.size * lvl.price, 0),
    [bids]
  );
  const totalAskUsd = useMemo(
    () => asks.reduce((acc, lvl) => acc + lvl.size * lvl.price, 0),
    [asks]
  );
  const maxCum = Math.max(totalBid, totalAsk) * 1.16;
  const bidSharePct = Math.round((totalBid / Math.max(1, totalBid + totalAsk)) * 100);
  const askSharePct = 100 - bidSharePct;

  // Detect largest resting Bid & Ask wall (whale order)
  const largestBid = useMemo(() => {
    let bestIdx = 0;
    bids.forEach((lvl, idx) => {
      if (lvl.size > bids[bestIdx].size) bestIdx = idx;
    });
    return { idx: bestIdx, lvl: bids[bestIdx] };
  }, [bids]);

  const largestAsk = useMemo(() => {
    let bestIdx = 0;
    asks.forEach((lvl, idx) => {
      if (lvl.size > asks[bestIdx].size) bestIdx = idx;
    });
    return { idx: bestIdx, lvl: asks[bestIdx] };
  }, [asks]);

  const dominantWall = useMemo(() => {
    if (largestBid.lvl.size >= largestAsk.lvl.size) {
      return { side: "bid" as const, ...largestBid };
    }
    return { side: "ask" as const, ...largestAsk };
  }, [largestAsk, largestBid]);

  const bestBid = bids[0]?.price ?? liveMid;
  const bestAsk = asks[0]?.price ?? liveMid;
  const spreadVal = Math.max(0.01, bestAsk - bestBid);
  const spreadPct = (spreadVal / Math.max(1, liveMid)) * 100;

  // SVG Depth Geometry
  const svgW = 580;
  const svgH = 296;
  const padLeft = 42;
  const padRight = 14;
  const padTop = 30;
  const padBottom = 34;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const midX = padLeft + plotW / 2;
  const canyonGap = 7;
  const halfW = plotW / 2 - canyonGap;
  const bottomY = padTop + plotH;

  // Symmetric 1-point 3D extrusion into the spread canyon
  const extX = 8;
  const extY = -10;

  const mapY = useCallback(
    (cum: number) => bottomY - (cum / maxCum) * plotH,
    [bottomY, maxCum, plotH]
  );

  // Build stepped bid & ask paths + 3D terrace blocks
  const { bidLine, bidArea, askLine, askArea, bidPts, askPts, bidBlocks, askBlocks } = useMemo(() => {
    const n = bids.length;
    const stepW = halfW / n;

    // Bids: index 0 is closest to midX, index n-1 is farthest left
    const bPts = bids.map((lvl, i) => {
      const x1 = midX - canyonGap - i * stepW;
      const x0 = x1 - stepW;
      return {
        lvl,
        idx: i,
        x0,
        x1,
        x: (x0 + x1) / 2,
        y: mapY(lvl.cumulative),
      };
    });

    // Asks: index 0 is closest to midX, index n-1 is farthest right
    const aPts = asks.map((lvl, i) => {
      const x0 = midX + canyonGap + i * stepW;
      const x1 = x0 + stepW;
      return {
        lvl,
        idx: i,
        x0,
        x1,
        x: (x0 + x1) / 2,
        y: mapY(lvl.cumulative),
      };
    });

    // 3D Bid blocks (ordered far-left to mid so closer steps paint cleanly)
    const bBlocks = [...bPts].reverse().map((pt) => {
      const lowerNeighborY = pt.idx > 0 ? bPts[pt.idx - 1].y : bottomY;
      return {
        ...pt,
        riserBottomY: lowerNeighborY,
      };
    });

    // 3D Ask blocks (ordered far-right to mid so closer steps paint cleanly)
    const aBlocks = [...aPts].reverse().map((pt) => {
      const lowerNeighborY = pt.idx > 0 ? aPts[pt.idx - 1].y : bottomY;
      return {
        ...pt,
        riserBottomY: lowerNeighborY,
      };
    });

    // Crisp 2D stepped path for Bids (left edge -> midX)
    const revBids = [...bPts].reverse();
    let bLine = `M ${revBids[0].x0.toFixed(1)} ${revBids[0].y.toFixed(1)}`;
    revBids.forEach((pt, idx) => {
      bLine += ` L ${pt.x1.toFixed(1)} ${pt.y.toFixed(1)}`;
      if (idx < revBids.length - 1) {
        bLine += ` L ${pt.x1.toFixed(1)} ${revBids[idx + 1].y.toFixed(1)}`;
      }
    });
    const bArea = `${bLine} L ${(midX - canyonGap).toFixed(1)} ${bottomY} L ${revBids[0].x0.toFixed(1)} ${bottomY} Z`;

    // Crisp 2D stepped path for Asks (midX -> right edge)
    let aLine = `M ${aPts[0].x0.toFixed(1)} ${aPts[0].y.toFixed(1)}`;
    aPts.forEach((pt, idx) => {
      aLine += ` L ${pt.x1.toFixed(1)} ${pt.y.toFixed(1)}`;
      if (idx < aPts.length - 1) {
        aLine += ` L ${pt.x1.toFixed(1)} ${aPts[idx + 1].y.toFixed(1)}`;
      }
    });
    const aArea = `${aLine} L ${aPts[aPts.length - 1].x1.toFixed(1)} ${bottomY} L ${(midX + canyonGap).toFixed(1)} ${bottomY} Z`;

    return {
      bidLine: bLine,
      bidArea: bArea,
      askLine: aLine,
      askArea: aArea,
      bidPts: bPts,
      askPts: aPts,
      bidBlocks: bBlocks,
      askBlocks: aBlocks,
    };
  }, [asks, bids, bottomY, canyonGap, halfW, mapY, midX]);

  const yTicks = useMemo(
    () => [0.25, 0.5, 0.75, 1].map((frac) => ({
      frac,
      y: bottomY - frac * plotH,
      val: Math.round(maxCum * frac),
    })),
    [bottomY, maxCum, plotH]
  );

  const zoomNum = parseFloat(zoom);
  const halfZoomLabel = zoomNum === 0.5 ? "0.25%" : zoomNum === 1 ? "0.5%" : "1%";

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const isLeft = px < midX;
      const dist = Math.abs(px - midX);
      const norm = Math.max(0, Math.min(1, (dist - canyonGap) / halfW));
      const idx = Math.max(0, Math.min(bids.length - 1, Math.floor(norm * bids.length)));

      setHoverSide(isLeft ? "bid" : "ask");
      setHoverLevelIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
    },
    [bids.length, canyonGap, halfW, midX, soundEnabled]
  );

  const hoveredBid = hoverLevelIdx !== null ? bidPts[hoverLevelIdx] : null;
  const hoveredAsk = hoverLevelIdx !== null ? askPts[hoverLevelIdx] : null;
  const primaryHover = hoverSide === "ask" ? hoveredAsk : hoveredBid;

  // Top 6 ladder rows for right rail
  const ladderAsks = useMemo(() => asks.slice(0, 6).reverse(), [asks]);
  const ladderBids = useMemo(() => bids.slice(0, 6), [bids]);
  const maxLadderCum = Math.max(
    asks[5]?.cumulative ?? 1,
    bids[5]?.cumulative ?? 1
  );

  // Live recent market trades tape (fills bottom-right rail cleanly)
  const recentTrades = useMemo(() => {
    const baseSec = 18 + tick;
    return Array.from({ length: 7 }, (_, i) => {
      const tId = tick - i;
      const hash = Math.abs(Math.sin(tId * 1.9 + cfg.seed * 2.3) * 1000);
      const isBuy = hash % 2 > 0.92;
      const priceOffset = ((hash % 9) - 4) * cfg.baseSpread * 0.28;
      const price = Number((liveMid + priceOffset).toFixed(cfg.priceDecimals));
      const sizeScale = pairId === "BTC" ? 1.85 : pairId === "ETH" ? 18 : 140;
      const size = Number((0.08 * sizeScale + ((hash * 7) % 10) * 0.14 * sizeScale).toFixed(cfg.sizeDecimals));
      const sec = ((baseSec - i * 2) % 60 + 60) % 60;
      const min = 14 + Math.floor((baseSec - i * 2) / 60);
      const time = `11:${String(((min % 60) + 60) % 60).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
      return { id: `${pairId}-${tId}-${i}`, isBuy, price, size, time };
    });
  }, [cfg.baseSpread, cfg.priceDecimals, cfg.seed, cfg.sizeDecimals, liveMid, pairId, tick]);

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-white text-[#141416] dark:bg-[#0d0d11] dark:text-[#f2f2f5]",
        compact ? "min-h-[520px]" : "min-h-[580px]",
        className
      )}
    >
      {/* Top Exchange Bar: Pair Switcher + Depth Zoom + 3D + Live */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-white px-4 py-2.5 dark:border-transparent dark:bg-[#121217]">
        <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
          {PAIR_LIST.map((pid) => {
            const active = pid === pairId;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => {
                  setPairId(pid);
                  setHoverLevelIdx(null);
                  if (soundEnabled) playSound("morph");
                  if (!compact && badgeRef.current) {
                    window.requestAnimationFrame(() => {
                      if (badgeRef.current) {
                        triggerPixelCoalescence({
                          element: badgeRef.current,
                          accent: "#10b981",
                          durationScale: 0.52,
                          intensity: "subtle",
                        });
                      }
                    });
                  }
                }}
                className={cn(
                  "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-[#141416] dark:text-[#f4f4f7]"
                    : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`ob-pair-${uid}`}
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <PairMark id={pid} className="size-3.5" />
                  <span>{ORDERBOOK_PAIRS[pid].symbol}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Depth Zoom Range */}
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {DEPTH_ZOOMS.map((z) => {
              const active = z === zoom;
              return (
                <button
                  key={z}
                  type="button"
                  onClick={() => {
                    setZoom(z);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium tabular-nums transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`ob-zoom-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">±{z}</span>
                </button>
              );
            })}
          </div>

          {/* 3D Extruded Depth Terraces Toggle */}
          <button
            type="button"
            onClick={() => {
              setIs3D((v) => !v);
              if (soundEnabled) playSound("morph");
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
              is3D
                ? "bg-black/[0.07] text-[#141416] dark:bg-[#252534] dark:text-[#f4f4f7]"
                : "bg-black/[0.035] text-black/45 hover:text-black/75 dark:bg-[#191922] dark:text-white/45"
            )}
          >
            <Box className="size-3" strokeWidth={1.9} />
            <span>{is3D ? "3D" : "2D"}</span>
          </button>

          {/* Live Feed Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsLive((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
              isLive
                ? "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                : "bg-black/[0.045] text-black/55 dark:bg-[#1b1b24] dark:text-white/55"
            )}
          >
            {isLive ? (
              <Pause className="size-2.5" strokeWidth={2.3} />
            ) : (
              <Play className="size-2.5 fill-current" />
            )}
            <span>{isLive ? "Live" : "Paused"}</span>
          </button>
        </div>
      </div>

      {/* Main Responsive 2-Pane Desk: Left Mirrored Depth Wall | Right Live Orderbook Ladder */}
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[700px]:grid-cols-[minmax(0,1fr)_232px]">
        {/* Left: Mirrored Cumulative Depth Chart */}
        <section className="flex min-h-0 min-w-0 flex-col justify-between gap-3 p-4">
          {/* Mid-Price Odometer + Bid/Ask Imbalance Ratio Bar */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-black/45 dark:text-white/45">
                <span>{cfg.name}</span>
                <span>·</span>
                <span className="tabular-nums">
                  Spread ${spreadVal.toFixed(cfg.priceDecimals)} ({spreadPct.toFixed(3)}%)
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="text-[26px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
                  <RollingPrice
                    value={`$${(primaryHover ? primaryHover.lvl.price : liveMid).toLocaleString("en-US", {
                      minimumFractionDigits: cfg.priceDecimals,
                      maximumFractionDigits: cfg.priceDecimals,
                    })}`}
                  />
                </span>
                <span
                  ref={badgeRef}
                  className={cn(
                    "rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums",
                    hoverSide === "ask"
                      ? "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                      : "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                  )}
                >
                  {primaryHover
                    ? `${primaryHover.lvl.cumulative.toLocaleString()} ${pairId} (${formatNotional(primaryHover.lvl.cumulative * primaryHover.lvl.price)})`
                    : `${bidSharePct}% Bids · ${askSharePct}% Asks`}
                </span>
              </div>
            </div>

            {/* Live Buy / Sell Pressure Bar */}
            <div className="w-full max-w-[172px]">
              <div className="mb-1 flex justify-between text-[10px] font-medium tabular-nums">
                <span className="text-emerald-600 dark:text-emerald-400">
                  Bids {bidSharePct}%
                </span>
                <span className="text-rose-500 dark:text-rose-400">
                  {askSharePct}% Asks
                </span>
              </div>
              <div className="flex h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#1e1e29]">
                <motion.div
                  animate={{ width: `${bidSharePct}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full bg-emerald-500"
                />
                <motion.div
                  animate={{ width: `${askSharePct}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full bg-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Mirrored Stepped Depth SVG (2D Classic or 3D Extruded Terraces) */}
          <div
            className="relative flex min-h-0 flex-1 items-center rounded-[11px] bg-[#fafafa] px-2 py-1.5 dark:bg-[#111118]"
            onMouseLeave={() => {
              setHoverLevelIdx(null);
              setHoverSide(null);
            }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgW} ${svgH}`}
              onPointerMove={handlePointerMove}
              className="h-full max-h-full w-full cursor-crosshair touch-none"
              role="img"
              aria-label={`${cfg.symbol} Orderbook Depth Chart`}
            >
              <defs>
                {/* 2D & 3D Bid Front Face Gradient */}
                <linearGradient id={`${uid}-bid`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.34" />
                  <stop offset="80%" stopColor="#10b981" stopOpacity="0.09" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
                {/* 2D & 3D Ask Front Face Gradient */}
                <linearGradient id={`${uid}-ask`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.34" />
                  <stop offset="80%" stopColor="#f43f5e" stopOpacity="0.09" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.02" />
                </linearGradient>
                {/* 3D Floor Receding Shadow */}
                <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Cumulative Liquidity Gridlines + Y-Axis Ticks */}
              {yTicks.map((t) => (
                <g key={t.frac}>
                  <line
                    x1={padLeft}
                    x2={svgW - padRight}
                    y1={t.y}
                    y2={t.y}
                    stroke="currentColor"
                    strokeOpacity={0.055}
                    strokeDasharray="2.5 3"
                  />
                  <text
                    x={padLeft - 6}
                    y={t.y + 3}
                    textAnchor="end"
                    className="fill-current text-[8.5px] font-medium tabular-nums opacity-40"
                  >
                    {t.val}
                  </text>
                </g>
              ))}
              {/* Baseline */}
              <line
                x1={padLeft}
                x2={svgW - padRight}
                y1={bottomY}
                y2={bottomY}
                stroke="currentColor"
                strokeOpacity={0.1}
              />
              <text
                x={padLeft - 6}
                y={bottomY + 3}
                textAnchor="end"
                className="fill-current text-[8.5px] font-medium tabular-nums opacity-35"
              >
                0
              </text>
              <text
                x={padLeft - 6}
                y={padTop - 12}
                textAnchor="end"
                className="fill-current text-[8px] font-medium opacity-35"
              >
                {pairId}
              </text>

              {/* Center Mid-Market Spine */}
              <line
                x1={midX}
                x2={midX}
                y1={padTop - 4}
                y2={bottomY}
                stroke="currentColor"
                strokeOpacity={0.18}
                strokeDasharray="3 3"
              />

              {/* 3D MODE: True Extruded Symmetric Spread Canyon Terraces */}
              {is3D ? (
                <g>
                  {/* Subtle 3D Receding Architectural Stage Floor */}
                  <polygon
                    points={`${padLeft},${bottomY} ${svgW - padRight},${bottomY} ${svgW - padRight - extX},${bottomY + extY} ${padLeft + extX},${bottomY + extY}`}
                    fill={`url(#${uid}-floor)`}
                  />

                  {/* Bid 3D Extruded Terraces (Emerald, receding +extX, extY toward center canyon) */}
                  {bidBlocks.map((b) => {
                    const isLit = hoverLevelIdx === b.idx;
                    const isPrimary = isLit && hoverSide === "bid";
                    const x0 = b.x0;
                    const x1 = b.x1;
                    const y = b.y;
                    const rbY = b.riserBottomY;
                    return (
                      <g key={`b3d-${b.idx}`}>
                        {/* Lit Top Tread Parallelogram */}
                        <polygon
                          points={`${x0.toFixed(1)},${y.toFixed(1)} ${x1.toFixed(1)},${y.toFixed(1)} ${(x1 + extX).toFixed(1)},${(y + extY).toFixed(1)} ${(x0 + extX).toFixed(1)},${(y + extY).toFixed(1)}`}
                          fill={isPrimary ? "#34d399" : isLit ? "#10b981" : "#34d399"}
                          fillOpacity={isPrimary ? 0.92 : isLit ? 0.72 : 0.48}
                          stroke="#10b981"
                          strokeOpacity={isPrimary ? 0.9 : 0.35}
                          strokeWidth={0.6}
                        />
                        {/* Shaded Inner Canyon Riser Wall (right drop face of each Bid step) */}
                        <polygon
                          points={`${x1.toFixed(1)},${y.toFixed(1)} ${(x1 + extX).toFixed(1)},${(y + extY).toFixed(1)} ${(x1 + extX).toFixed(1)},${(rbY + extY).toFixed(1)} ${x1.toFixed(1)},${rbY.toFixed(1)}`}
                          fill="#059669"
                          fillOpacity={isPrimary ? 0.85 : isLit ? 0.65 : 0.42}
                        />
                        {/* Front Step Face */}
                        <rect
                          x={x0}
                          y={y}
                          width={x1 - x0 + 0.4}
                          height={Math.max(1, bottomY - y)}
                          fill={isPrimary ? "#10b981" : `url(#${uid}-bid)`}
                          fillOpacity={isPrimary ? 0.42 : isLit ? 0.95 : 1}
                        />
                        {/* Crisp Top Front Rim */}
                        <line
                          x1={x0}
                          y1={y}
                          x2={x1}
                          y2={y}
                          stroke="#10b981"
                          strokeWidth={isPrimary ? 2.2 : 1.5}
                        />
                      </g>
                    );
                  })}

                  {/* Ask 3D Extruded Terraces (Rose, receding -extX, extY toward center canyon) */}
                  {askBlocks.map((a) => {
                    const isLit = hoverLevelIdx === a.idx;
                    const isPrimary = isLit && hoverSide === "ask";
                    const x0 = a.x0;
                    const x1 = a.x1;
                    const y = a.y;
                    const rbY = a.riserBottomY;
                    return (
                      <g key={`a3d-${a.idx}`}>
                        {/* Lit Top Tread Parallelogram */}
                        <polygon
                          points={`${x0.toFixed(1)},${y.toFixed(1)} ${x1.toFixed(1)},${y.toFixed(1)} ${(x1 - extX).toFixed(1)},${(y + extY).toFixed(1)} ${(x0 - extX).toFixed(1)},${(y + extY).toFixed(1)}`}
                          fill={isPrimary ? "#fb7185" : isLit ? "#f43f5e" : "#fb7185"}
                          fillOpacity={isPrimary ? 0.92 : isLit ? 0.72 : 0.48}
                          stroke="#f43f5e"
                          strokeOpacity={isPrimary ? 0.9 : 0.35}
                          strokeWidth={0.6}
                        />
                        {/* Shaded Inner Canyon Riser Wall (left drop face of each Ask step) */}
                        <polygon
                          points={`${x0.toFixed(1)},${y.toFixed(1)} ${(x0 - extX).toFixed(1)},${(y + extY).toFixed(1)} ${(x0 - extX).toFixed(1)},${(rbY + extY).toFixed(1)} ${x0.toFixed(1)},${rbY.toFixed(1)}`}
                          fill="#be123c"
                          fillOpacity={isPrimary ? 0.85 : isLit ? 0.65 : 0.42}
                        />
                        {/* Front Step Face */}
                        <rect
                          x={x0 - 0.2}
                          y={y}
                          width={x1 - x0 + 0.4}
                          height={Math.max(1, bottomY - y)}
                          fill={isPrimary ? "#f43f5e" : `url(#${uid}-ask)`}
                          fillOpacity={isPrimary ? 0.42 : isLit ? 0.95 : 1}
                        />
                        {/* Crisp Top Front Rim */}
                        <line
                          x1={x0}
                          y1={y}
                          x2={x1}
                          y2={y}
                          stroke="#f43f5e"
                          strokeWidth={isPrimary ? 2.2 : 1.5}
                        />
                      </g>
                    );
                  })}
                </g>
              ) : (
                /* 2D MODE: Clean Classic Stepped Depth Wall */
                <g>
                  <path d={bidArea} fill={`url(#${uid}-bid)`} />
                  <path
                    d={bidLine}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                  <path d={askArea} fill={`url(#${uid}-ask)`} />
                  <path
                    d={askLine}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </g>
              )}

              {/* Subtle Dominant Whale Wall Beacon (when not hovering) */}
              {!primaryHover && (() => {
                const pt =
                  dominantWall.side === "bid"
                    ? bidPts[dominantWall.idx]
                    : askPts[dominantWall.idx];
                if (!pt) return null;
                const color = dominantWall.side === "bid" ? "#10b981" : "#f43f5e";
                return (
                  <g className="pointer-events-none">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={3.5}
                      fill={color}
                      className="stroke-white dark:stroke-[#111118]"
                      strokeWidth={1.6}
                    />
                  </g>
                );
              })()}

              {/* Symmetric Mirrored Crosshair (shows both Bid & Ask wall at identical distance from mid) */}
              {hoveredBid && hoveredAsk && (
                <g className="pointer-events-none">
                  {/* Bid side pin */}
                  <motion.line
                    animate={{ x1: hoveredBid.x, x2: hoveredBid.x }}
                    transition={SPRING_CROSS}
                    y1={hoveredBid.y}
                    y2={bottomY}
                    stroke="#10b981"
                    strokeOpacity={0.55}
                    strokeWidth={1.1}
                    strokeDasharray="2.5 2.5"
                  />
                  <motion.circle
                    animate={{ cx: hoveredBid.x, cy: hoveredBid.y }}
                    transition={SPRING_CROSS}
                    r={4}
                    fill="#10b981"
                    className="stroke-white dark:stroke-[#111118]"
                    strokeWidth={1.8}
                  />

                  {/* Symmetric Ask side pin */}
                  <motion.line
                    animate={{ x1: hoveredAsk.x, x2: hoveredAsk.x }}
                    transition={SPRING_CROSS}
                    y1={hoveredAsk.y}
                    y2={bottomY}
                    stroke="#f43f5e"
                    strokeOpacity={0.55}
                    strokeWidth={1.1}
                    strokeDasharray="2.5 2.5"
                  />
                  <motion.circle
                    animate={{ cx: hoveredAsk.x, cy: hoveredAsk.y }}
                    transition={SPRING_CROSS}
                    r={4}
                    fill="#f43f5e"
                    className="stroke-white dark:stroke-[#111118]"
                    strokeWidth={1.8}
                  />

                  {/* Floating Price Pill above Primary Hovered Side */}
                  {primaryHover && (
                    <motion.g
                      animate={{
                        x: Math.min(svgW - 72, Math.max(padLeft + 58, primaryHover.x)),
                        y: Math.max(16, primaryHover.y - 22),
                      }}
                      transition={SPRING_CROSS}
                    >
                      <rect
                        x={-58}
                        y={-10}
                        width={116}
                        height={20}
                        rx={5}
                        className="fill-[#141416] dark:fill-[#f2f2f5]"
                      />
                      <text
                        x={0}
                        y={3.2}
                        textAnchor="middle"
                        className="fill-white text-[9.5px] font-medium tabular-nums dark:fill-[#0d0d11]"
                      >
                        ${primaryHover.lvl.price.toFixed(cfg.priceDecimals)} ·{" "}
                        {primaryHover.lvl.cumulative} {pairId}
                      </text>
                    </motion.g>
                  )}
                </g>
              )}

              {/* 5-Point X-Axis Price & Percentage Ticks */}
              <g className="tabular-nums">
                <text
                  x={padLeft + 2}
                  y={svgH - 10}
                  textAnchor="start"
                  className="fill-current text-[9px] font-medium opacity-45"
                >
                  −{zoom} · ${bids[bids.length - 1]?.price.toFixed(cfg.priceDecimals)}
                </text>
                <text
                  x={padLeft + plotW * 0.25}
                  y={svgH - 10}
                  textAnchor="middle"
                  className="fill-current text-[8.5px] font-medium opacity-30"
                >
                  −{halfZoomLabel}
                </text>
                {/* Mid-Market Pill on X-Axis */}
                <rect
                  x={midX - 36}
                  y={svgH - 22}
                  width={72}
                  height={16}
                  rx={4}
                  className="fill-black/[0.06] dark:fill-[#1d1d28]"
                />
                <text
                  x={midX}
                  y={svgH - 11}
                  textAnchor="middle"
                  className="fill-current text-[9px] font-medium opacity-80"
                >
                  ${liveMid.toFixed(cfg.priceDecimals)}
                </text>
                <text
                  x={padLeft + plotW * 0.75}
                  y={svgH - 10}
                  textAnchor="middle"
                  className="fill-current text-[8.5px] font-medium opacity-30"
                >
                  +{halfZoomLabel}
                </text>
                <text
                  x={svgW - padRight - 2}
                  y={svgH - 10}
                  textAnchor="end"
                  className="fill-current text-[9px] font-medium opacity-45"
                >
                  ${asks[asks.length - 1]?.price.toFixed(cfg.priceDecimals)} · +{zoom}
                </text>
              </g>
            </svg>
          </div>

          {/* Bottom-Left Structured Liquidity Telemetry Strip */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-[9px] bg-[#fafafa] px-3 py-2 dark:bg-[#13131b]">
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-black/45 dark:text-white/45">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Bid Liquidity</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-1 tabular-nums">
                <span className="text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                  {formatNotional(totalBidUsd)}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                  {totalBid.toFixed(cfg.sizeDecimals)} {pairId}
                </span>
              </div>
            </div>

            <button
              type="button"
              onMouseEnter={() => {
                setHoverSide(dominantWall.side);
                setHoverLevelIdx(dominantWall.idx);
                if (soundEnabled) playSound("tick");
              }}
              onMouseLeave={() => {
                setHoverSide(null);
                setHoverLevelIdx(null);
              }}
              className="cursor-pointer rounded-[9px] bg-[#fafafa] px-3 py-2 text-left transition-colors hover:bg-black/[0.045] dark:bg-[#13131b] dark:hover:bg-[#191924]"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-black/45 dark:text-white/45">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    dominantWall.side === "bid" ? "bg-emerald-500" : "bg-rose-500"
                  )}
                />
                <span>Whale {dominantWall.side === "bid" ? "Bid" : "Ask"} Wall</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-1 tabular-nums">
                <span className="text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                  ${dominantWall.lvl.price.toFixed(cfg.priceDecimals)}
                </span>
                <span className="text-[10px] text-black/50 dark:text-white/50">
                  {dominantWall.lvl.size.toFixed(cfg.sizeDecimals)} {pairId}
                </span>
              </div>
            </button>

            <div className="rounded-[9px] bg-[#fafafa] px-3 py-2 dark:bg-[#13131b]">
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-black/45 dark:text-white/45">
                <span className="size-1.5 rounded-full bg-rose-500" />
                <span>Ask Liquidity</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-1 tabular-nums">
                <span className="text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                  {formatNotional(totalAskUsd)}
                </span>
                <span className="text-[10px] text-rose-500 dark:text-rose-400">
                  {totalAsk.toFixed(cfg.sizeDecimals)} {pairId}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Synchronized Live Orderbook Ladder */}
        <aside className="flex min-w-0 flex-col border-t border-black/[0.06] bg-[#fafafa] px-3 py-3.5 dark:border-transparent dark:bg-[#111116] @[700px]:border-l @[700px]:border-t-0">
          <div className="mb-2 grid grid-cols-[1.15fr_0.9fr_0.95fr] px-1.5 text-[9.5px] font-medium text-black/45 dark:text-white/45">
            <span>Price (USD)</span>
            <span className="text-right">Size</span>
            <span className="text-right">Total</span>
          </div>

          {/* Top 6 Asks (Rose) */}
          <div className="space-y-0.5">
            {ladderAsks.map((lvl, rIdx) => {
              const origIdx = 5 - rIdx;
              const isLit = hoverSide === "ask" && hoverLevelIdx === origIdx;
              const fillPct = Math.min(100, (lvl.cumulative / maxLadderCum) * 100);
              return (
                <button
                  key={`ask-${origIdx}`}
                  type="button"
                  onMouseEnter={() => {
                    setHoverSide("ask");
                    setHoverLevelIdx(origIdx);
                    if (soundEnabled) playSound("tick");
                  }}
                  onMouseLeave={() => {
                    setHoverSide(null);
                    setHoverLevelIdx(null);
                  }}
                  className={cn(
                    "relative grid w-full cursor-pointer grid-cols-[1.15fr_0.9fr_0.95fr] items-center overflow-hidden rounded-[5px] px-1.5 py-1 text-[10.5px] tabular-nums transition-colors",
                    isLit && "bg-rose-500/[0.12]"
                  )}
                >
                  <span
                    style={{ width: `${fillPct}%` }}
                    className="pointer-events-none absolute inset-y-0 right-0 bg-rose-500/[0.1]"
                  />
                  <span className="relative z-10 text-left font-medium text-rose-500 dark:text-rose-400">
                    {lvl.price.toFixed(cfg.priceDecimals)}
                  </span>
                  <span className="relative z-10 text-right text-black/70 dark:text-white/70">
                    {lvl.size.toFixed(cfg.sizeDecimals)}
                  </span>
                  <span className="relative z-10 text-right text-black/45 dark:text-white/45">
                    {lvl.cumulative.toFixed(cfg.sizeDecimals)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Mid-Spread Divider */}
          <div className="my-2.5 flex items-center justify-between gap-1 rounded-[7px] bg-white px-2 py-1.5 text-[10.5px] font-medium tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191922] dark:shadow-none">
            <span className="text-[#141416] dark:text-[#f4f4f7]">
              ${liveMid.toFixed(cfg.priceDecimals)}
            </span>
            <span className="text-[9.5px] text-black/45 dark:text-white/45">
              {spreadPct.toFixed(3)}%
            </span>
          </div>

          {/* Top 6 Bids (Emerald) */}
          <div className="space-y-0.5">
            {ladderBids.map((lvl, idx) => {
              const isLit = hoverSide === "bid" && hoverLevelIdx === idx;
              const fillPct = Math.min(100, (lvl.cumulative / maxLadderCum) * 100);
              return (
                <button
                  key={`bid-${idx}`}
                  type="button"
                  onMouseEnter={() => {
                    setHoverSide("bid");
                    setHoverLevelIdx(idx);
                    if (soundEnabled) playSound("tick");
                  }}
                  onMouseLeave={() => {
                    setHoverSide(null);
                    setHoverLevelIdx(null);
                  }}
                  className={cn(
                    "relative grid w-full cursor-pointer grid-cols-[1.15fr_0.9fr_0.95fr] items-center overflow-hidden rounded-[5px] px-1.5 py-1 text-[10.5px] tabular-nums transition-colors",
                    isLit && "bg-emerald-500/[0.12]"
                  )}
                >
                  <span
                    style={{ width: `${fillPct}%` }}
                    className="pointer-events-none absolute inset-y-0 right-0 bg-emerald-500/[0.1]"
                  />
                  <span className="relative z-10 text-left font-medium text-emerald-600 dark:text-emerald-400">
                    {lvl.price.toFixed(cfg.priceDecimals)}
                  </span>
                  <span className="relative z-10 text-right text-black/70 dark:text-white/70">
                    {lvl.size.toFixed(cfg.sizeDecimals)}
                  </span>
                  <span className="relative z-10 text-right text-black/45 dark:text-white/45">
                    {lvl.cumulative.toFixed(cfg.sizeDecimals)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom-Right Live Market Trades Tape */}
          <div className="mt-3.5 flex min-h-0 flex-1 flex-col border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
            <div className="mb-1.5 flex items-center justify-between px-1.5">
              <span className="text-[10px] font-medium text-[#141416] dark:text-[#e4e4ec]">
                Recent Trades
              </span>
              <span className="inline-flex items-center gap-1 text-[9.5px] font-medium text-black/40 dark:text-white/40">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Tape</span>
              </span>
            </div>
            <div className="mb-1 grid grid-cols-[1.15fr_0.85fr_0.9fr] px-1.5 text-[9px] font-medium text-black/40 dark:text-white/40">
              <span>Price</span>
              <span className="text-right">Size</span>
              <span className="text-right">Time</span>
            </div>
            <div className="flex flex-1 flex-col justify-between space-y-0.5 overflow-hidden">
              {recentTrades.map((tr, idx) => (
                <div
                  key={tr.id}
                  className={cn(
                    "grid grid-cols-[1.15fr_0.85fr_0.9fr] items-center rounded-[4px] px-1.5 py-0.5 text-[10px] tabular-nums transition-colors",
                    idx === 0 &&
                      (tr.isBuy
                        ? "bg-emerald-500/[0.09] dark:bg-emerald-500/[0.12]"
                        : "bg-rose-500/[0.09] dark:bg-rose-500/[0.12]")
                  )}
                >
                  <span
                    className={cn(
                      "font-medium",
                      tr.isBuy
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-500 dark:text-rose-400"
                    )}
                  >
                    {tr.price.toFixed(cfg.priceDecimals)}
                  </span>
                  <span className="text-right text-black/70 dark:text-white/70">
                    {tr.size.toFixed(cfg.sizeDecimals)}
                  </span>
                  <span className="text-right text-[9.5px] text-black/40 dark:text-white/40">
                    {tr.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
