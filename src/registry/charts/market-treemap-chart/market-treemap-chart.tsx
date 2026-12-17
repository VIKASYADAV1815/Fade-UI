"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Grid2x2, Pause, Play } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  computeSquarifiedLayout,
  MARKET_UNIVERSES,
  TIMEFRAME_LIST,
  UNIVERSE_LIST,
} from "./constants";
import type {
  MarketTreemapChartProps,
  MarketUniverseId,
  TreemapSector,
  TreemapTicker,
  TreemapTimeframeId,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_LIFT = { type: "spring" as const, stiffness: 380, damping: 26, mass: 0.75 };

/** Clean borderless brand marks directly on tiles (no box wrapper) */
function TickerLogoSvg({
  symbol,
  x,
  y,
  size = 20,
  color = "#ffffff",
}: {
  symbol: string;
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  const half = size / 2;
  const scale = size / 24;

  return (
    <g
      transform={`translate(${(x - half).toFixed(1)}, ${(y - half).toFixed(1)}) scale(${scale.toFixed(3)})`}
      className="pointer-events-none"
    >
      {symbol === "NVDA" ? (
        <g fill={color}>
          <path d="M11.6 5.6c-5 0-8.9 3.6-9.8 6.4 1.4 2.7 5.1 5.9 9.8 5.9 4.5 0 8.2-2.8 10.2-5.9-1.6-2.8-5.3-6.4-10.2-6.4Zm0 10c-3.1 0-5.7-1.8-6.8-3.6 1.1-1.8 3.7-3.6 6.8-3.6 3.1 0 5.6 1.8 6.7 3.6-1.1 1.8-3.6 3.6-6.7 3.6Z" />
          <circle cx="11.6" cy="12" r="2.4" />
        </g>
      ) : symbol === "AAPL" ? (
        <path
          d="M16.4 12.6c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.8-.4 6.9 1.1 9.1.7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.6-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.2.9-1.2 1.2-2.5 1.2-2.5-.1 0-2.3-.9-2.3-3.7ZM14.2 5.9c.6-.8 1.1-1.8.9-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-.9 2.8 1 .1 2.1-.5 2.7-1.3Z"
          fill={color}
        />
      ) : symbol === "MSFT" ? (
        <g fill={color}>
          <rect x="3.5" y="3.5" width="7.8" height="7.8" rx="0.9" />
          <rect x="12.7" y="3.5" width="7.8" height="7.8" rx="0.9" opacity="0.86" />
          <rect x="3.5" y="12.7" width="7.8" height="7.8" rx="0.9" opacity="0.86" />
          <rect x="12.7" y="12.7" width="7.8" height="7.8" rx="0.9" opacity="0.72" />
        </g>
      ) : symbol === "GOOGL" ? (
        <path
          d="M20.6 12.2c0-.6-.1-1.3-.2-1.8H12v3.6h4.8c-.2 1.1-.9 2.1-1.9 2.7v2.3h3.1c1.8-1.7 2.6-4.1 2.6-6.8Zm-8.6 8.6c2.4 0 4.5-.8 6-2.2l-3.1-2.3c-.8.5-1.8.9-2.9.9-2.2 0-4.1-1.5-4.8-3.5H4.1v2.4C5.6 19 8.6 20.8 12 20.8Zm-4.8-7.1c-.2-.5-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.9H4.1C3.4 9.2 3 10.6 3 12s.4 2.8 1.1 4.1l3.1-2.4Zm4.8-6.9c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.5 4.1 14.4 3.2 12 3.2 8.6 3.2 5.6 5 4.1 7.9l3.1 2.4c.7-2 2.6-3.5 4.8-3.5Z"
          fill={color}
        />
      ) : symbol === "META" ? (
        <path
          d="M5.2 14.8c0-3.2 1.8-6.8 4.4-6.8 1.5 0 2.6 1.1 3.7 2.8l.7 1.1.7-1.1c1.1-1.7 2.2-2.8 3.7-2.8 2.6 0 4.4 3.6 4.4 6.8 0 2.1-1.1 3.5-2.8 3.5-1.5 0-2.7-1.1-4.3-3.6l-1.7-2.7-1.7 2.7c-1.6 2.5-2.8 3.6-4.3 3.6-1.7 0-2.8-1.4-2.8-3.5Zm2.2 0c0 1 .4 1.6 1.1 1.6.7 0 1.4-.7 2.5-2.5l1.1-1.8-.9-1.4c-.7-1-1.3-1.5-2-1.5-1.1 0-1.8 2.8-1.8 5.6Zm13.2 0c0-2.8-.7-5.6-1.8-5.6-.7 0-1.3.5-2 1.5l-.9 1.4 1.1 1.8c1.1 1.8 1.8 2.5 2.5 2.5.7 0 1.1-.6 1.1-1.6Z"
          fill={color}
        />
      ) : symbol === "AMZN" ? (
        <g fill={color}>
          <path d="M13.6 10.6c0 1.3-.8 2.2-2 2.2-.8 0-1.4-.5-1.4-1.3 0-1.1.9-1.5 2.3-1.5h1.1v.6Zm2.5 2.7c-.2-.2-.3-.5-.3-.9V8.8c0-2-1.3-3.1-3.6-3.1-1.9 0-3.3.8-3.7 2.3-.1.2.1.4.3.4l1.6.2c.2 0 .4-.2.4-.4.2-.6.7-1 1.4-1 .9 0 1.4.5 1.4 1.4v.5h-1.3c-2.6 0-4.3 1.1-4.3 3.1 0 1.7 1.2 2.8 2.9 2.8 1.2 0 2.1-.5 2.8-1.3.3.5.6.9 1.1 1.3.2.1.4.1.5 0l1.1-1c.2-.2.2-.5-.3-.7Z" />
          <path d="M4.2 16.4c3.9 2.6 9.8 2.6 13.9-.1.4-.2.8.3.4.7-4.3 3.3-10.7 3.4-14.8.3-.4-.3 0-1.1.5-.9Z" />
          <path d="M16.9 15.6c1.1-.2 2.4-.1 2.8.4.3.4-.1 1.6-.7 2.4-.2.3-.6.1-.4-.2.4-.7.6-1.3.4-1.6-.2-.3-1-.4-2-.3-.4 0-.4-.6-.1-.7Z" />
        </g>
      ) : symbol === "TSLA" ? (
        <path
          d="M12 6.8c2.8 0 5.4.5 7.5 1.3l.5-1.4c-2.4-.9-5.1-1.4-8-1.4s-5.6.5-8 1.4l.5 1.4C6.6 7.3 9.2 6.8 12 6.8Zm0 1.7c-2.4 0-4.6.4-6.4 1.1l1.2 1.2c1.1-.3 2.5-.5 3.6-.5L12 19.2l1.6-8.9c1.1 0 2.5.2 3.6.5l1.2-1.2c-1.8-.7-4-1.1-6.4-1.1Z"
          fill={color}
        />
      ) : symbol === "BTC" ? (
        <path
          d="M15.6 10.6c.2-1.5-.9-2.3-2.5-2.8l.5-2-1.2-.3-.5 1.9c-.3-.1-.6-.1-1-.2l.5-2-1.2-.3-.5 2c-.3-.1-.5-.1-.8-.2l-1.7-.4-.3 1.3s.9.2.9.2c.5.1.6.5.6.7l-.6 2.5-.9 3.6c-.1.2-.3.4-.7.3 0 0-.9-.2-.9-.2l-.6 1.4 1.6.4c.3.1.6.2.9.2l-.5 2 1.2.3.5-2c.3.1.7.2 1 .2l-.5 2 1.2.3.5-2c2.1.4 3.7.2 4.3-1.7.5-1.5 0-2.4-1.1-3 .8-.2 1.4-.7 1.6-1.9Zm-2.8 4c-.4 1.5-2.9.7-3.7.5l.7-2.6c.8.2 3.4.6 3 2.1Zm.4-4c-.3 1.4-2.4.7-3.1.5l.6-2.4c.7.2 2.8.5 2.5 1.9Z"
          fill={color}
        />
      ) : symbol === "ETH" ? (
        <g fill={color}>
          <path d="M12 3.5v6.2l5.2 2.3L12 3.5Z" opacity="0.65" />
          <path d="M12 3.5 6.8 12l5.2-2.3V3.5Z" />
          <path d="M12 15.8v4.7l5.2-7.3-5.2 2.6Z" opacity="0.65" />
          <path d="M12 20.5v-4.7l-5.2-2.6 5.2 7.3Z" />
        </g>
      ) : symbol === "SOL" ? (
        <path
          d="M5.5 16.2h10.8l2-1.9H7.5l-2 1.9Zm0-5.8h10.8l2-1.9H7.5l-2 1.9Zm12.8 2.9H7.5l-2-1.9h10.8l2 1.9Z"
          fill={color}
        />
      ) : symbol === "FADE" ? (
        <g fill={color}>
          <rect x="4" y="6" width="10" height="10" rx="3" opacity="0.45" />
          <rect x="10" y="8" width="10" height="10" rx="3" />
        </g>
      ) : symbol === "MA" ? (
        <g fill={color}>
          <circle cx="9.2" cy="12" r="5.6" opacity="0.72" />
          <circle cx="14.8" cy="12" r="5.6" opacity="0.95" />
        </g>
      ) : symbol === "LINK" ? (
        <path
          d="M12 3.5 4.8 7.6v8.8L12 20.5l7.2-4.1V7.6L12 3.5Zm4.2 11.2L12 17.1l-4.2-2.4V9.3L12 6.9l4.2 2.4v5.4Z"
          fill={color}
        />
      ) : (
        <text
          x="12"
          y="16"
          textAnchor="middle"
          fill={color}
          fontSize="11"
          fontWeight="600"
        >
          {symbol.slice(0, 2)}
        </text>
      )}
    </g>
  );
}

/** Inline HTML version of TickerLogo for the bottom Asset Inspector card (no white box) */
function TickerBadge({ symbol }: { symbol: string }) {
  return (
    <svg
      viewBox="0 0 22 22"
      className="size-4 shrink-0 text-[#141416] dark:text-[#f2f2f5]"
      aria-hidden="true"
    >
      <TickerLogoSvg symbol={symbol} x={11} y={11} size={18} color="currentColor" />
    </svg>
  );
}

/** Refined institutional emerald/rose/slate palette for 3D prisms & 2D tiles */
function getHeatPalette(pct: number, dimmed = false) {
  if (dimmed) {
    // 100% opaque desaturated muted tones — ZERO X-ray transparency through 3D blocks!
    if (pct >= 0.3) {
      return {
        top: "#a7d7c5",
        left: "#7ab8a1",
        right: "#5e9c85",
        rim: "#cceae0",
        text: "#0f3d2e",
        sub: "rgba(15,61,46,0.62)",
      };
    }
    if (pct <= -0.3) {
      return {
        top: "#e2b2ba",
        left: "#c78b96",
        right: "#ab6d78",
        rim: "#f2d0d6",
        text: "#4c1520",
        sub: "rgba(76,21,32,0.62)",
      };
    }
    return {
      top: "#cbd5e1",
      left: "#94a3b8",
      right: "#64748b",
      rim: "#e2e8f0",
      text: "#334155",
      sub: "rgba(51,65,85,0.62)",
    };
  }

  if (pct >= 3.2) {
    return {
      top: "#10b981",
      left: "#059669",
      right: "#047857",
      rim: "#6ee7b7",
      text: "#ffffff",
      sub: "rgba(255,255,255,0.88)",
    };
  }
  if (pct >= 1.5) {
    return {
      top: "#34d399",
      left: "#10b981",
      right: "#059669",
      rim: "#a7f3d0",
      text: "#052e16",
      sub: "rgba(5,46,22,0.78)",
    };
  }
  if (pct >= 0.3) {
    return {
      top: "#6ee7b7",
      left: "#34d399",
      right: "#10b981",
      rim: "#d1fae5",
      text: "#064e3b",
      sub: "rgba(6,78,59,0.75)",
    };
  }
  if (pct > -0.3) {
    return {
      top: "#94a3b8",
      left: "#64748b",
      right: "#475569",
      rim: "#cbd5e1",
      text: "#0f172a",
      sub: "rgba(15,23,42,0.75)",
    };
  }
  if (pct > -1.8) {
    return {
      top: "#fda4af",
      left: "#fb7185",
      right: "#f43f5e",
      rim: "#ffe4e6",
      text: "#4c0519",
      sub: "rgba(76,5,25,0.76)",
    };
  }
  if (pct > -3.0) {
    return {
      top: "#fb7185",
      left: "#f43f5e",
      right: "#e11d48",
      rim: "#fecdd3",
      text: "#ffffff",
      sub: "rgba(255,255,255,0.88)",
    };
  }
  return {
    top: "#f43f5e",
    left: "#e11d48",
    right: "#be123c",
    rim: "#fda4af",
    text: "#ffffff",
    sub: "rgba(255,255,255,0.9)",
  };
}

function formatCap(billions: number): string {
  if (billions >= 1000) return `$${(billions / 1000).toFixed(2)}T`;
  return `$${billions.toFixed(0)}B`;
}

function formatPrice(p: number): string {
  if (p >= 1000) return `$${p.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  if (p >= 10) return `$${p.toFixed(2)}`;
  return `$${p.toFixed(3)}`;
}

/** Deterministic per-tick live price & % jitter */
function applyLiveTick(ticker: TreemapTicker, tf: TreemapTimeframeId, tick: number) {
  const hash = ticker.symbol
    .split("")
    .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 3), 0);
  const wave =
    Math.sin(tick * 0.85 + hash) * 0.24 + Math.cos(tick * 0.42 + hash * 1.7) * 0.14;
  const liveChange = Number((ticker.changes[tf] + wave).toFixed(2));
  const livePrice = Number(
    (ticker.price * (1 + wave / 100)).toFixed(ticker.price >= 100 ? 2 : 3)
  );
  return { liveChange, livePrice };
}

/** Deterministic mini sparkline points for large 2D tiles */
function buildMiniSparkPath(
  symbol: string,
  positive: boolean,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const pts = 8;
  const coords: string[] = [];
  for (let i = 0; i < pts; i++) {
    const t = i / (pts - 1);
    const trend = positive ? 1 - t * 0.72 : 0.22 + t * 0.68;
    const wobble = Math.sin(seed + i * 1.45) * 0.16;
    const ny = Math.max(0.08, Math.min(0.92, trend + wobble));
    coords.push(`${(x + t * w).toFixed(1)},${(y + ny * h).toFixed(1)}`);
  }
  return `M ${coords.join(" L ")}`;
}

export default function MarketTreemapChart({
  className,
  soundEnabled = true,
  compact = false,
}: MarketTreemapChartProps) {
  const uid = useId();
  const badgeRef = useRef<HTMLSpanElement | null>(null);

  const [universeId, setUniverseId] = useState<MarketUniverseId>("equities");
  const [timeframe, setTimeframe] = useState<TreemapTimeframeId>("1D");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [is3D, setIs3D] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(!compact);
  const [tick, setTick] = useState<number>(0);
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);

  const universe = MARKET_UNIVERSES[universeId];

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1250);
    return () => window.clearInterval(id);
  }, [isLive]);

  useEffect(() => {
    if (compact || !badgeRef.current) return;
    triggerPixelCoalescence({
      element: badgeRef.current,
      accent: weightedAvgChange >= 0 ? "#10b981" : "#f43f5e",
      durationScale: 0.5,
      intensity: "subtle",
    });
  }, [compact, sectorFilter, universeId]);

  const activeSectors: TreemapSector[] = useMemo(() => {
    if (sectorFilter === "all") return universe.sectors;
    const found = universe.sectors.find((s) => s.id === sectorFilter);
    return found ? [found] : universe.sectors;
  }, [sectorFilter, universe.sectors]);

  const allLiveTickers = useMemo(() => {
    return activeSectors.flatMap((sector) =>
      sector.tickers.map((t) => ({
        ...t,
        sectorLabel: sector.label,
        ...applyLiveTick(t, timeframe, tick),
      }))
    );
  }, [activeSectors, tick, timeframe]);

  const totalCapB = useMemo(
    () => allLiveTickers.reduce((sum, t) => sum + t.marketCapB, 0),
    [allLiveTickers]
  );

  const weightedAvgChange = useMemo(() => {
    if (totalCapB <= 0) return 0;
    const num = allLiveTickers.reduce((sum, t) => sum + t.liveChange * t.marketCapB, 0);
    return Number((num / totalCapB).toFixed(2));
  }, [allLiveTickers, totalCapB]);

  const gainersCount = useMemo(
    () => allLiveTickers.filter((t) => t.liveChange >= 0).length,
    [allLiveTickers]
  );
  const losersCount = allLiveTickers.length - gainersCount;
  const gainerPct = Math.round((gainersCount / Math.max(1, allLiveTickers.length)) * 100);

  const topGainer = useMemo(
    () => [...allLiveTickers].sort((a, b) => b.liveChange - a.liveChange)[0],
    [allLiveTickers]
  );
  const topLoser = useMemo(
    () => [...allLiveTickers].sort((a, b) => a.liveChange - b.liveChange)[0],
    [allLiveTickers]
  );

  const focusSymbol = hoveredSymbol;
  const focusedTicker = useMemo(
    () => allLiveTickers.find((t) => t.symbol === focusSymbol) ?? null,
    [allLiveTickers, focusSymbol]
  );

  // Hierarchical squarified layout in normalized [0..1] x [0..1] space
  const flatTiles = useMemo(() => {
    const sectorLayout = computeSquarifiedLayout(
      activeSectors.map((sec) => ({
        item: sec,
        weight: sec.tickers.reduce((s, t) => s + t.marketCapB, 0),
      })),
      { x: 0, y: 0, w: 1, h: 1 }
    );

    const tiles: {
      ticker: (typeof allLiveTickers)[number];
      u0: number;
      v0: number;
      u1: number;
      v1: number;
    }[] = [];

    for (const sRect of sectorLayout) {
      const secTickers = allLiveTickers.filter((t) => t.sectorId === sRect.item.id);
      const inner = computeSquarifiedLayout(
        secTickers.map((t) => ({ item: t, weight: t.marketCapB })),
        { x: sRect.x, y: sRect.y, w: sRect.w, h: sRect.h }
      );
      for (const tRect of inner) {
        tiles.push({
          ticker: tRect.item,
          u0: tRect.x,
          v0: tRect.y,
          u1: tRect.x + tRect.w,
          v1: tRect.y + tRect.h,
        });
      }
    }

    // Painter's algorithm sort: back-to-front in isometric space (u0 + v0 ascending)
    return tiles.sort((a, b) => {
      const da = a.u0 + a.v0;
      const db = b.u0 + b.v0;
      if (Math.abs(da - db) > 0.001) return da - db;
      return a.u0 + a.u1 + a.v0 + a.v1 - (b.u0 + b.u1 + b.v0 + b.v1);
    });
  }, [activeSectors, allLiveTickers]);

  // SVG Coordinate System
  const svgW = 680;
  const svgH = 368;

  // Isometric Projection Helper
  const isoOriginX = svgW / 2;
  const isoOriginY = 68;
  const isoSpanX = 286;
  const isoSpanY = 142;
  const isoProject = (u: number, v: number, z = 0) => ({
    x: isoOriginX + (u - v) * isoSpanX,
    y: isoOriginY + (u + v) * isoSpanY - z,
  });

  // 2D Canvas Padding
  const pad2D = 12;
  const w2D = svgW - pad2D * 2;
  const h2D = svgH - pad2D * 2;

  const sceneKey = `${universeId}-${sectorFilter}-${is3D ? "3d" : "2d"}`;

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-white text-[#141416] dark:bg-[#0d0d11] dark:text-[#f2f2f5]",
        compact ? "min-h-[520px]" : "min-h-[580px]",
        className
      )}
    >
      {/* Top Terminal Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-white px-4 py-2.5 dark:border-transparent dark:bg-[#121217]">
        <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
          {UNIVERSE_LIST.map((uidKey) => {
            const active = uidKey === universeId;
            return (
              <button
                key={uidKey}
                type="button"
                onClick={() => {
                  setUniverseId(uidKey);
                  setSectorFilter("all");
                  setHoveredSymbol(null);
                  if (soundEnabled) playSound("morph");
                }}
                className={cn(
                  "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-[#141416] dark:text-[#f4f4f7]"
                    : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`tm-univ-${uid}`}
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{MARKET_UNIVERSES[uidKey].label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Timeframe Switcher */}
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {TIMEFRAME_LIST.map((tf) => {
              const active = tf === timeframe;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    setTimeframe(tf);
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
                      layoutId={`tm-tf-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{tf}</span>
                </button>
              );
            })}
          </div>

          {/* Smooth Sliding 3D | 2D Segmented Toggle */}
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {[
              { id: true, label: "3D", Icon: Box },
              { id: false, label: "2D", Icon: Grid2x2 },
            ].map(({ id, label, Icon }) => {
              const active = is3D === id;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (is3D !== id) {
                      setIs3D(id);
                      if (soundEnabled) playSound("morph");
                    }
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`tm-dim-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <Icon className="size-3" strokeWidth={1.9} />
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </div>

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

      {/* Main Content Desk */}
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 p-4">
        {/* Header Row: Total Cap + Sliding Sector Pills + Market Breadth */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[7px] bg-black/[0.04] p-0.5 dark:bg-[#161620]">
              {[{ id: "all", label: "All Sectors" }, ...universe.sectors].map((sec) => {
                const active = sectorFilter === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSectorFilter(sec.id);
                      setHoveredSymbol(null);
                      if (soundEnabled) playSound("morph");
                    }}
                    className={cn(
                      "relative cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/50 hover:text-black/80 dark:text-white/50 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`tm-sec-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242432] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10">{sec.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[24px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
                {formatCap(totalCapB)}
              </span>
              <span
                ref={badgeRef}
                className={cn(
                  "rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums",
                  weightedAvgChange >= 0
                    ? "bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                    : "bg-rose-500/[0.12] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                )}
              >
                {weightedAvgChange >= 0 ? "+" : ""}
                {weightedAvgChange.toFixed(2)}% ({timeframe})
              </span>
              <span className="text-[10.5px] font-medium text-black/40 dark:text-white/40">
                {sectorFilter === "all"
                  ? "Click any block to zoom sector · hover for live metrics"
                  : "Click any block or All Sectors to zoom out"}
              </span>
            </div>
          </div>

          {/* Market Breadth Bar */}
          <div className="w-[168px]">
            <div className="mb-1 flex justify-between text-[10px] font-medium tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400">
                {gainersCount} Gainers
              </span>
              <span className="text-rose-500 dark:text-rose-400">
                {losersCount} Losers
              </span>
            </div>
            <div className="flex h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#1e1e29]">
              <motion.div
                animate={{ width: `${gainerPct}%` }}
                transition={{ duration: 0.35 }}
                className="h-full bg-emerald-500"
              />
              <motion.div
                animate={{ width: `${100 - gainerPct}%` }}
                transition={{ duration: 0.35 }}
                className="h-full bg-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Seamless SVG Stage with Smooth AnimatePresence Mode Transitions */}
        <div
          className="relative flex w-full flex-1 items-center justify-center overflow-hidden rounded-[12px] bg-[#fafafa] px-2 py-1 dark:bg-[#101017]"
          onMouseLeave={() => setHoveredSymbol(null)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={sceneKey}
              initial={{ opacity: 0, scale: 0.965, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.975, y: -5 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full items-center justify-center"
            >
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                onMouseLeave={() => setHoveredSymbol(null)}
                className="h-[340px] w-full max-w-full @[820px]:h-[372px]"
                role="img"
                aria-label={`${universe.label} Market Treemap Heatmap`}
              >
                <defs>
                  <linearGradient id={`${uid}-tile-sheen`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
                    <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
                  </linearGradient>
                  <linearGradient id={`${uid}-spark-fill`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {is3D ? (
                  /* 3D MODE: 100% Opaque Isometric Extruded Market Landscape */
                  <g>
                    {/* Grounded Architectural Plinth Base */}
                    {(() => {
                      const p0 = isoProject(0, 0, -2);
                      const p1 = isoProject(1, 0, -2);
                      const p2 = isoProject(1, 1, -2);
                      const p3 = isoProject(0, 1, -2);
                      const b1 = isoProject(1, 0, -10);
                      const b2 = isoProject(1, 1, -10);
                      const b3 = isoProject(0, 1, -10);
                      return (
                        <g className="pointer-events-none">
                          <polygon
                            points={`${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
                            className="fill-black/[0.035] dark:fill-white/[0.035]"
                          />
                          <polygon
                            points={`${p3.x},${p3.y} ${p2.x},${p2.y} ${b2.x},${b2.y} ${b3.x},${b3.y}`}
                            className="fill-black/[0.06] dark:fill-white/[0.055]"
                          />
                          <polygon
                            points={`${p2.x},${p2.y} ${p1.x},${p1.y} ${b1.x},${b1.y} ${b2.x},${b2.y}`}
                            className="fill-black/[0.09] dark:fill-white/[0.08]"
                          />
                        </g>
                      );
                    })()}

                    {/* 3D Extruded Ticker Prisms (Painter-sorted back to front, 100% opaque — ZERO X-ray!) */}
                    {flatTiles.map((tile) => {
                      const { ticker } = tile;
                      const gap = 0.008;
                      const u0 = Math.min(tile.u1 - 0.004, tile.u0 + gap);
                      const v0 = Math.min(tile.v1 - 0.004, tile.v0 + gap);
                      const u1 = Math.max(u0 + 0.004, tile.u1 - gap);
                      const v1 = Math.max(v0 + 0.004, tile.v1 - gap);

                      const isFocused = focusSymbol === ticker.symbol;
                      const isDimmed = focusSymbol !== null && !isFocused;
                      const pal = getHeatPalette(ticker.liveChange, isDimmed);

                      // Base height proportional to |% move| (12px..42px)
                      const baseZ = Math.min(
                        42,
                        Math.max(12, 12 + Math.abs(ticker.liveChange) * 6.2)
                      );

                      const tBack = isoProject(u0, v0, baseZ);
                      const tRight = isoProject(u1, v0, baseZ);
                      const tFront = isoProject(u1, v1, baseZ);
                      const tLeft = isoProject(u0, v1, baseZ);

                      const bRight = isoProject(u1, v0, 0);
                      const bFront = isoProject(u1, v1, 0);
                      const bLeft = isoProject(u0, v1, 0);

                      const center = isoProject((u0 + u1) / 2, (v0 + v1) / 2, baseZ);
                      const area = (u1 - u0) * (v1 - v0);
                      const showLogo = area >= 0.042;
                      const showFull = area >= 0.032;
                      const showSymbol = area >= 0.011;

                      return (
                        <motion.g
                          key={ticker.symbol}
                          animate={{ y: isFocused ? -9 : 0 }}
                          whileTap={{ y: 2 }}
                          transition={SPRING_LIFT}
                          onMouseEnter={() => {
                            setHoveredSymbol(ticker.symbol);
                            if (soundEnabled) playSound("tick");
                          }}
                          onMouseLeave={() => setHoveredSymbol(null)}
                          onClick={() => {
                            setSectorFilter((prev) =>
                              prev === ticker.sectorId ? "all" : ticker.sectorId
                            );
                            setHoveredSymbol(null);
                            if (soundEnabled) playSound("morph");
                          }}
                          className="cursor-pointer"
                        >
                          {/* Left Front Extruded Wall (100% opaque) */}
                          <polygon
                            points={`${tLeft.x.toFixed(1)},${tLeft.y.toFixed(1)} ${tFront.x.toFixed(1)},${tFront.y.toFixed(1)} ${bFront.x.toFixed(1)},${bFront.y.toFixed(1)} ${bLeft.x.toFixed(1)},${bLeft.y.toFixed(1)}`}
                            fill={pal.left}
                          />
                          {/* Right Front Extruded Wall (100% opaque) */}
                          <polygon
                            points={`${tFront.x.toFixed(1)},${tFront.y.toFixed(1)} ${tRight.x.toFixed(1)},${tRight.y.toFixed(1)} ${bRight.x.toFixed(1)},${bRight.y.toFixed(1)} ${bFront.x.toFixed(1)},${bFront.y.toFixed(1)}`}
                            fill={pal.right}
                          />
                          {/* Lit Top Roof Face (100% opaque) */}
                          <polygon
                            points={`${tBack.x.toFixed(1)},${tBack.y.toFixed(1)} ${tRight.x.toFixed(1)},${tRight.y.toFixed(1)} ${tFront.x.toFixed(1)},${tFront.y.toFixed(1)} ${tLeft.x.toFixed(1)},${tLeft.y.toFixed(1)}`}
                            fill={pal.top}
                            stroke={isFocused ? "#ffffff" : pal.rim}
                            strokeOpacity={isFocused ? 0.96 : 0.45}
                            strokeWidth={isFocused ? 1.8 : 0.7}
                          />

                          {/* Clean Borderless Brand Logo + Centered Ticker Label */}
                          {showLogo && (
                            <TickerLogoSvg
                              symbol={ticker.symbol}
                              x={center.x}
                              y={center.y - 14}
                              size={20}
                              color={pal.text}
                            />
                          )}
                          {showSymbol && (
                            <g className="pointer-events-none">
                              <text
                                x={center.x}
                                y={showLogo ? center.y + 6 : showFull ? center.y - 1 : center.y + 3}
                                textAnchor="middle"
                                fill={pal.text}
                                className={cn(
                                  "font-medium tracking-[-0.02em]",
                                  showFull ? "text-[11px]" : "text-[8.5px]"
                                )}
                              >
                                {ticker.symbol}
                              </text>
                              {showFull && (
                                <text
                                  x={center.x}
                                  y={showLogo ? center.y + 17 : center.y + 10}
                                  textAnchor="middle"
                                  fill={pal.sub}
                                  className="text-[9px] font-medium tabular-nums"
                                >
                                  {ticker.liveChange >= 0 ? "+" : ""}
                                  {ticker.liveChange.toFixed(2)}%
                                </text>
                              )}
                            </g>
                          )}
                        </motion.g>
                      );
                    })}
                  </g>
                ) : (
                  /* 2D MODE: Editorial Apple-Stocks Bento Mosaic with Area Sparklines & Brand Badges */
                  <g>
                    {flatTiles.map((tile) => {
                      const { ticker } = tile;
                      const gap = 4.5;
                      const x = pad2D + tile.u0 * w2D + gap / 2;
                      const y = pad2D + tile.v0 * h2D + gap / 2;
                      const w = Math.max(4, (tile.u1 - tile.u0) * w2D - gap);
                      const h = Math.max(4, (tile.v1 - tile.v0) * h2D - gap);

                      const isFocused = focusSymbol === ticker.symbol;
                      const isDimmed = focusSymbol !== null && !isFocused;
                      const pal = getHeatPalette(ticker.liveChange, isDimmed);

                      const isLarge = w >= 120 && h >= 76;
                      const isMedium = w >= 62 && h >= 40;
                      const sparkX = x + 10;
                      const sparkY = y + h - 30;
                      const sparkW = w - 20;
                      const sparkH = 22;
                      const sparkLine = isLarge
                        ? buildMiniSparkPath(
                            ticker.symbol,
                            ticker.liveChange >= 0,
                            sparkX,
                            sparkY,
                            sparkW,
                            sparkH
                          )
                        : "";
                      const sparkArea = isLarge
                        ? `${sparkLine} L ${(sparkX + sparkW).toFixed(1)},${(sparkY + sparkH).toFixed(1)} L ${sparkX.toFixed(1)},${(sparkY + sparkH).toFixed(1)} Z`
                        : "";

                      return (
                        <motion.g
                          key={ticker.symbol}
                          whileTap={{ scale: 0.985 }}
                          transition={SPRING_LIFT}
                          onMouseEnter={() => {
                            setHoveredSymbol(ticker.symbol);
                            if (soundEnabled) playSound("tick");
                          }}
                          onMouseLeave={() => setHoveredSymbol(null)}
                          onClick={() => {
                            setSectorFilter((prev) =>
                              prev === ticker.sectorId ? "all" : ticker.sectorId
                            );
                            setHoveredSymbol(null);
                            if (soundEnabled) playSound("morph");
                          }}
                          className="cursor-pointer"
                        >
                          <rect
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            rx={9}
                            fill={pal.top}
                            stroke={isFocused ? "#ffffff" : "transparent"}
                            strokeWidth={isFocused ? 2 : 0}
                          />
                          <rect
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            rx={9}
                            fill={`url(#${uid}-tile-sheen)`}
                            className="pointer-events-none"
                          />

                          {/* Area-Filled Mini Trend Sparkline on Large 2D Tiles */}
                          {isLarge && (
                            <g className="pointer-events-none">
                              <path d={sparkArea} fill={`url(#${uid}-spark-fill)`} />
                              <path
                                d={sparkLine}
                                fill="none"
                                stroke={pal.text}
                                strokeOpacity={0.55}
                                strokeWidth={1.6}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </g>
                          )}

                          {/* Large 2D Tile: Top-Left Borderless Logo + Ticker/Price, Top-Right % */}
                          {isLarge ? (
                            <g className="pointer-events-none">
                              <TickerLogoSvg
                                symbol={ticker.symbol}
                                x={x + 21}
                                y={y + 22}
                                size={22}
                                color={pal.text}
                              />
                              <text
                                x={x + 38}
                                y={y + 19}
                                textAnchor="start"
                                fill={pal.text}
                                className="text-[12.5px] font-medium tracking-[-0.02em]"
                              >
                                {ticker.symbol}
                              </text>
                              <text
                                x={x + 38}
                                y={y + 31}
                                textAnchor="start"
                                fill={pal.sub}
                                className="text-[9.5px] font-medium tabular-nums"
                              >
                                {formatPrice(ticker.livePrice)} · {formatCap(ticker.marketCapB)}
                              </text>
                              <text
                                x={x + w - 12}
                                y={y + 21}
                                textAnchor="end"
                                fill={pal.text}
                                className="text-[11.5px] font-medium tabular-nums"
                              >
                                {ticker.liveChange >= 0 ? "+" : ""}
                                {ticker.liveChange.toFixed(2)}%
                              </text>
                            </g>
                          ) : w >= 28 && h >= 16 ? (
                            <g className="pointer-events-none">
                              <text
                                x={x + w / 2}
                                y={isMedium ? y + h / 2 - 2 : y + h / 2 + 3}
                                textAnchor="middle"
                                fill={pal.text}
                                className={cn(
                                  "font-medium tracking-[-0.02em]",
                                  isMedium ? "text-[11px]" : "text-[8.5px]"
                                )}
                              >
                                {ticker.symbol}
                              </text>
                              {isMedium && (
                                <text
                                  x={x + w / 2}
                                  y={y + h / 2 + 11}
                                  textAnchor="middle"
                                  fill={pal.sub}
                                  className="text-[9.5px] font-medium tabular-nums"
                                >
                                  {ticker.liveChange >= 0 ? "+" : ""}
                                  {ticker.liveChange.toFixed(2)}%
                                </text>
                              )}
                            </g>
                          ) : null}
                        </motion.g>
                      );
                    })}
                  </g>
                )}
              </svg>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Structured Telemetry Strip */}
        <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-[1fr_1.45fr_1fr]">
          {topGainer && (
            <button
              type="button"
              onMouseEnter={() => {
                setHoveredSymbol(topGainer.symbol);
                if (soundEnabled) playSound("tick");
              }}
              onMouseLeave={() => setHoveredSymbol(null)}
              onClick={() => {
                setSectorFilter((prev) =>
                  prev === topGainer.sectorId ? "all" : topGainer.sectorId
                );
                setHoveredSymbol(null);
                if (soundEnabled) playSound("morph");
              }}
              className="cursor-pointer rounded-[9px] bg-[#fafafa] px-3 py-2 text-left transition-colors hover:bg-black/[0.045] dark:bg-[#13131b] dark:hover:bg-[#191924]"
            >
              <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>Top Gainer</span>
                </span>
                <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
                  +{topGainer.liveChange.toFixed(2)}%
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-1 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                  <TickerBadge symbol={topGainer.symbol} />
                  <span>{topGainer.symbol}</span>
                </span>
                <span className="text-[10px] text-black/50 dark:text-white/50">
                  {formatPrice(topGainer.livePrice)} · {formatCap(topGainer.marketCapB)}
                </span>
              </div>
            </button>
          )}

          <div className="rounded-[9px] bg-[#fafafa] px-3 py-2 dark:bg-[#13131b]">
            {focusedTicker ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span className="truncate">
                    {focusedTicker.name} · {focusedTicker.sectorLabel}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    Vol ${focusedTicker.volumeB.toFixed(1)}B
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 tabular-nums">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                    <TickerBadge symbol={focusedTicker.symbol} />
                    <span>{formatPrice(focusedTicker.livePrice)}</span>
                    <span className="text-[10.5px] font-normal text-black/45 dark:text-white/45">
                      ({formatCap(focusedTicker.marketCapB)})
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      focusedTicker.liveChange >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-500 dark:text-rose-400"
                    )}
                  >
                    {focusedTicker.liveChange >= 0 ? "+" : ""}
                    {focusedTicker.liveChange.toFixed(2)}%
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span>Performance Heat Scale</span>
                  <span className="tabular-nums">{allLiveTickers.length} Assets</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1 text-[9.5px] font-medium tabular-nums text-black/45 dark:text-white/45">
                  <span>−4%</span>
                  <div className="flex h-2.5 flex-1 overflow-hidden rounded-[3px]">
                    <span className="flex-1 bg-[#f43f5e]" />
                    <span className="flex-1 bg-[#fb7185]" />
                    <span className="flex-1 bg-[#fda4af]" />
                    <span className="flex-1 bg-[#94a3b8]" />
                    <span className="flex-1 bg-[#6ee7b7]" />
                    <span className="flex-1 bg-[#34d399]" />
                    <span className="flex-1 bg-[#10b981]" />
                  </div>
                  <span>+4%</span>
                </div>
              </>
            )}
          </div>

          {topLoser && (
            <button
              type="button"
              onMouseEnter={() => {
                setHoveredSymbol(topLoser.symbol);
                if (soundEnabled) playSound("tick");
              }}
              onMouseLeave={() => setHoveredSymbol(null)}
              onClick={() => {
                setSectorFilter((prev) =>
                  prev === topLoser.sectorId ? "all" : topLoser.sectorId
                );
                setHoveredSymbol(null);
                if (soundEnabled) playSound("morph");
              }}
              className="cursor-pointer rounded-[9px] bg-[#fafafa] px-3 py-2 text-left transition-colors hover:bg-black/[0.045] dark:bg-[#13131b] dark:hover:bg-[#191924]"
            >
              <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-rose-500" />
                  <span>Top Loser</span>
                </span>
                <span className="tabular-nums text-rose-500 dark:text-rose-400">
                  {topLoser.liveChange >= 0 ? "+" : ""}
                  {topLoser.liveChange.toFixed(2)}%
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-1 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                  <TickerBadge symbol={topLoser.symbol} />
                  <span>{topLoser.symbol}</span>
                </span>
                <span className="text-[10px] text-black/50 dark:text-white/50">
                  {formatPrice(topLoser.livePrice)} · {formatCap(topLoser.marketCapB)}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
