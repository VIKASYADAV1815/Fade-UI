"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart2,
  Box,
  CandlestickChart,
  Layers,
  Pause,
  Play,
  Target,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { STOCK_RANGES, STOCK_TICKERS, TICKER_LIST } from "./constants";
import type {
  PrecisionStockChartProps,
  StockCandle,
  StockChartMode,
  StockRangeId,
  StockSymbolId,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_CROSS = { type: "spring" as const, stiffness: 400, damping: 34, mass: 0.65 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

interface XY {
  x: number;
  y: number;
}

interface OrderSignal {
  idx: number;
  side: "buy" | "sell";
  price: number;
}

function buildSmoothCurve(coords: XY[]): string {
  if (coords.length < 2) return "";
  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i - 1] ?? coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Per-digit rolling odometer with deep feathered top/bottom mist fade */
function RollingPrice({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span key={`s-${idx}-${char}`} className="inline-block leading-none">
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.42em] w-[0.62em] overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 210, damping: 26, mass: 0.85 }}
              className="absolute left-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.42em] items-center justify-center leading-none"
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

function TickerMark({ symbol, className = "size-3.5" }: { symbol: StockSymbolId; className?: string }) {
  if (symbol === "AAPL") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M16.52 12.46c-.03-2.58 2.11-3.83 2.21-3.89-1.21-1.76-3.08-2-3.75-2.03-1.59-.16-3.12.94-3.93.94-.82 0-2.06-.92-3.4-.89-1.74.03-3.36 1.02-4.26 2.58-1.82 3.16-.46 7.83 1.3 10.39.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.8-.84 3.38-.84 1.57 0 2.02.84 3.39.81 1.4-.02 2.29-1.27 3.14-2.52 1-1.45 1.4-2.86 1.42-2.93-.03-.01-2.71-1.04-2.74-4.22ZM13.94 4.86c.72-.87 1.2-2.08 1.07-3.28-1.03.04-2.29.69-3.03 1.55-.66.76-1.24 1.99-1.09 3.17 1.15.09 2.33-.58 3.05-1.44Z" />
      </svg>
    );
  }
  if (symbol === "NVDA") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#76B900" />
        <path
          d="M5.5 12.2c2.2-3.2 5.4-4.4 8.6-3.4 2.1.6 3.5 2.1 4.2 3.6-1.6 2.6-4.5 4.2-7.8 3.7-2.2-.3-3.8-1.5-5-3.9Zm4.4.1c1 1.3 2.5 1.9 4.2 1.4 1.1-.3 2-1 2.6-1.8-1-1.3-2.5-1.9-4.1-1.5-1.1.3-2 1-2.7 1.9Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill="currentColor"
        fillOpacity="0.34"
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill="currentColor"
        fillOpacity="0.92"
      />
    </svg>
  );
}

export default function PrecisionStockChart({
  className,
  soundEnabled = true,
  compact = false,
}: PrecisionStockChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [symbol, setSymbol] = useState<StockSymbolId>("FADE");
  const [range, setRange] = useState<StockRangeId>("1D");
  const [mode, setMode] = useState<StockChartMode>("3d");
  const [isLive, setIsLive] = useState<boolean>(!compact);
  const [showZones, setShowZones] = useState<boolean>(true);
  const [showSignals, setShowSignals] = useState<boolean>(true);
  const [showMa, setShowMa] = useState<boolean>(true);
  const [showVol, setShowVol] = useState<boolean>(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number>(44);
  const [liveCandles, setLiveCandles] = useState<StockCandle[]>(
    () => STOCK_TICKERS.FADE.ranges["1D"]
  );
  const [userOrders, setUserOrders] = useState<OrderSignal[]>([]);
  const [orderToast, setOrderToast] = useState<string | null>(null);
  const toastRef = useRef<HTMLSpanElement | null>(null);
  const deltaBadgeRef = useRef<HTMLSpanElement | null>(null);
  const tickStepRef = useRef<number>(0);

  const ticker = STOCK_TICKERS[symbol];

  // Reset live candle array when switching ticker or timeframe
  useEffect(() => {
    setLiveCandles(STOCK_TICKERS[symbol].ranges[range].map((c) => ({ ...c })));
    setUserOrders([]);
    setHoverIdx(null);
  }, [symbol, range]);

  // Real-time ticking live candle + countdown clock!
  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      tickStepRef.current += 1;
      const step = tickStepRef.current;

      setCountdown((s) => (s <= 1 ? 59 : s - 1));
      setLiveCandles((prev) => {
        if (prev.length === 0) return prev;
        const next = [...prev];
        const last = { ...next[next.length - 1] };
        const jitter =
          Math.sin(step * 1.45) * 0.55 + Math.cos(step * 0.72) * 0.45;
        const delta = Number((jitter * (last.close * 0.0028)).toFixed(2));
        const newClose = Number((last.close + delta).toFixed(2));
        last.close = newClose;
        last.high = Number(Math.max(last.high, newClose).toFixed(2));
        last.low = Number(Math.min(last.low, newClose).toFixed(2));
        last.volume = Number((last.volume + Math.abs(delta) * 0.6).toFixed(1));
        const tail = [...next.slice(-5, -1), last];
        last.ma20 = Number(
          (tail.reduce((acc, s) => acc + s.close, 0) / tail.length).toFixed(2)
        );
        next[next.length - 1] = last;
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLive]);

  const candles = liveCandles;
  const firstOpen = candles[0]?.open ?? ticker.prevClose;
  const lastCandle = candles[candles.length - 1];
  const activeCandle = hoverIdx !== null ? candles[hoverIdx] : lastCandle;

  const displayPrice = activeCandle ? activeCandle.close : ticker.price;
  const periodDelta = displayPrice - firstOpen;
  const periodPct = (periodDelta / Math.max(0.01, firstOpen)) * 100;
  const isUp = periodDelta >= 0;
  const trendColor = isUp ? "#10b981" : "#f43f5e";

  const spread = Number((displayPrice * 0.0004).toFixed(2));
  const bidPrice = Number((displayPrice - spread / 2).toFixed(2));
  const askPrice = Number((displayPrice + spread / 2).toFixed(2));

  const { periodHigh, periodLow, avgVol, maxVol, autoSignals } = useMemo(() => {
    const hi = Math.max(...candles.map((c) => c.high));
    const lo = Math.min(...candles.map((c) => c.low));
    const mv = Math.max(...candles.map((c) => c.volume), 1);
    const av = candles.reduce((acc, c) => acc + c.volume, 0) / Math.max(1, candles.length);

    // Find genuine local swing high & swing low indices for institutional execution markers
    let hiIdx = 4;
    let loIdx = 8;
    let bestHi = -Infinity;
    let bestLo = Infinity;
    candles.forEach((c, idx) => {
      if (idx > 3 && idx < candles.length - 5) {
        if (c.high > bestHi) {
          bestHi = c.high;
          hiIdx = idx;
        }
        if (c.low < bestLo) {
          bestLo = c.low;
          loIdx = idx;
        }
      }
    });

    const sigs: OrderSignal[] = [
      { idx: loIdx, side: "buy", price: candles[loIdx]?.low ?? lo },
      { idx: hiIdx, side: "sell", price: candles[hiIdx]?.high ?? hi },
    ];

    return { periodHigh: hi, periodLow: lo, avgVol: av, maxVol: mv, autoSignals: sigs };
  }, [candles]);

  const allSignals = useMemo(
    () => [...autoSignals, ...userOrders],
    [autoSignals, userOrders]
  );

  // Full-Bleed Institutional TradingView SVG Layout
  const svgW = 820;
  const svgH = 356;
  const padLeft = 14;
  const padRight = 68;
  const padTop = 20;
  const padBottom = 28;
  const volZoneH = showVol ? 48 : 0;
  const pricePlotH = svgH - padTop - padBottom - volZoneH - (showVol ? 10 : 0);
  const plotW = svgW - padLeft - padRight;
  const priceBottomY = padTop + pricePlotH;
  const volBottomY = svgH - padBottom;

  const priceSpan = Math.max(0.5, periodHigh - periodLow);
  const minP = periodLow - priceSpan * 0.14;
  const maxP = periodHigh + priceSpan * 0.14;

  const mapY = useCallback(
    (p: number) => padTop + pricePlotH - ((p - minP) / (maxP - minP)) * pricePlotH,
    [maxP, minP, pricePlotH]
  );

  const stepX = plotW / Math.max(1, candles.length);
  const mapX = useCallback(
    (idx: number) => padLeft + stepX * (idx + 0.5),
    [stepX]
  );

  const closeCoords: XY[] = useMemo(
    () => candles.map((c, i) => ({ x: mapX(i), y: mapY(c.close) })),
    [candles, mapX, mapY]
  );

  const maCoords: XY[] = useMemo(
    () => candles.map((c, i) => ({ x: mapX(i), y: mapY(c.ma20) })),
    [candles, mapX, mapY]
  );

  const closeLinePath = useMemo(() => buildSmoothCurve(closeCoords), [closeCoords]);
  const maLinePath = useMemo(() => buildSmoothCurve(maCoords), [maCoords]);

  const areaPath = useMemo(() => {
    if (!closeLinePath || closeCoords.length === 0) return "";
    const last = closeCoords[closeCoords.length - 1];
    const first = closeCoords[0];
    return `${closeLinePath} L ${last.x.toFixed(2)} ${priceBottomY} L ${first.x.toFixed(2)} ${priceBottomY} Z`;
  }, [closeCoords, closeLinePath, priceBottomY]);

  const yTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const val = maxP - (maxP - minP) * frac;
      return { frac, y: padTop + pricePlotH * frac, label: val.toFixed(1) };
    });
  }, [maxP, minP, pricePlotH]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * svgW;
      const rel = Math.max(0, Math.min(plotW - 0.01, px - padLeft));
      const idx = Math.max(0, Math.min(candles.length - 1, Math.floor(rel / stepX)));
      setHoverIdx((prev) => {
        if (prev !== idx && soundEnabled) playSound("tick");
        return idx;
      });
    },
    [candles.length, plotW, soundEnabled, stepX]
  );

  const handlePlaceOrder = useCallback(
    (side: "buy" | "sell") => {
      const idx = candles.length - 1;
      const px = side === "buy" ? askPrice : bidPrice;
      const msg = `${side === "buy" ? "Bought" : "Sold"} 1 ${symbol} @ $${px.toFixed(2)}`;
      setShowSignals(true);
      setUserOrders((prev) => [...prev.slice(-3), { idx, side, price: px }]);
      setOrderToast(msg);
      if (soundEnabled) playSound("toggleOn");

      // Fade UI signature: crystallize toast on entry, then evaporate into pixel shards on exit
      window.requestAnimationFrame(() => {
        if (toastRef.current) {
          triggerPixelCoalescence({
            element: toastRef.current,
            label: msg,
            accent: side === "buy" ? "#10b981" : "#f43f5e",
            durationScale: 0.55,
            intensity: "subtle",
          });
        }
      });

      window.setTimeout(() => {
        if (toastRef.current) {
          triggerPixelDispersion({
            element: toastRef.current,
            label: msg,
            accent: side === "buy" ? "#10b981" : "#f43f5e",
            direction: "up-right",
            durationScale: 0.65,
            intensity: "subtle",
          });
        }
        setOrderToast(null);
      }, 1750);
    },
    [askPrice, bidPrice, candles.length, soundEnabled, symbol]
  );

  // Subtle Fade crystallization when switching ticker symbol
  useEffect(() => {
    if (compact || !deltaBadgeRef.current) return;
    triggerPixelCoalescence({
      element: deltaBadgeRef.current,
      accent: "#10b981",
      durationScale: 0.5,
      intensity: "subtle",
    });
  }, [compact, symbol]);

  const hoveredCoord = hoverIdx !== null ? closeCoords[hoverIdx] : null;
  const clipRightX = hoveredCoord ? hoveredCoord.x : padLeft + plotW + 10;
  const liveY = lastCandle
    ? Math.max(padTop + 14, Math.min(priceBottomY - 14, mapY(lastCandle.close)))
    : padTop + 14;
  const liveBull = lastCandle ? lastCandle.close >= lastCandle.open : true;

  // Supply zone band (top 14% of price range) + Demand liquidity line (bottom 8%)
  const supplyTopY = mapY(periodHigh);
  const supplyBotY = mapY(periodHigh - priceSpan * 0.16);
  const demandY = mapY(periodLow + priceSpan * 0.04);

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col overflow-hidden select-none bg-white text-[#141416] dark:bg-[#0d0d11] dark:text-[#f2f2f5]",
        compact ? "min-h-[520px]" : "min-h-[580px]",
        className
      )}
    >
      {/* Top Terminal Bar: Tickers + Indicators + Live Feed Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-white px-5 py-3 dark:border-transparent dark:bg-[#121217]">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {TICKER_LIST.map((sym) => {
              const active = sym === symbol;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setSymbol(sym);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`stock-sym-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <TickerMark symbol={sym} className="size-3.5" />
                    <span>{sym}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Supply/Demand Zones Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowZones((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
                showZones
                  ? "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-300"
                  : "bg-black/[0.035] text-black/45 dark:bg-[#191922] dark:text-white/45"
              )}
            >
              <Layers className="size-3" strokeWidth={1.9} />
              <span>Zones</span>
            </button>

            {/* Execution Signals Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowSignals((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
                showSignals
                  ? "bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/[0.16] dark:text-sky-300"
                  : "bg-black/[0.035] text-black/45 dark:bg-[#191922] dark:text-white/45"
              )}
            >
              <Target className="size-3" strokeWidth={1.9} />
              <span>Orders</span>
            </button>

            {/* MA20 Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowMa((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "hidden h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors sm:inline-flex",
                showMa
                  ? "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-500/[0.16] dark:text-amber-300"
                  : "bg-black/[0.035] text-black/45 dark:bg-[#191922] dark:text-white/45"
              )}
            >
              <span className="size-1.5 rounded-full bg-amber-500" />
              <span>MA20</span>
            </button>

            {/* Vol Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowVol((v) => !v);
                if (soundEnabled) playSound("tick");
              }}
              className={cn(
                "hidden h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors sm:inline-flex",
                showVol
                  ? "bg-black/[0.06] text-[#141416] dark:bg-[#232330] dark:text-[#f2f2f5]"
                  : "bg-black/[0.035] text-black/45 dark:bg-[#191922] dark:text-white/45"
              )}
            >
              <BarChart2 className="size-3" strokeWidth={1.9} />
            </button>

            {/* Candles / 3D / Area Mode */}
            <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
              {(
                [
                  { id: "candles" as const, icon: CandlestickChart, label: "2D Candles" },
                  { id: "3d" as const, icon: Box, label: "3D Candles" },
                  { id: "area" as const, icon: Activity, label: "Area" },
                ] as const
              ).map((m) => {
                const active = mode === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id);
                      if (soundEnabled) playSound("morph");
                    }}
                    title={m.label}
                    className={cn(
                      "relative inline-flex h-6 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-[10px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`stock-mode-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <Icon className="size-3" strokeWidth={1.9} />
                      {m.id === "3d" && <span>3D</span>}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Stream Play/Pause */}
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

        {/* Sub-Header: Rolling Price + Instant Sell / Buy Order Spread Buttons */}
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-black/45 dark:text-white/45">
              <span>{ticker.company}</span>
              <span>·</span>
              <span>{ticker.exchange}</span>
              {orderToast && (
                <span
                  ref={toastRef}
                  className="rounded-[4px] bg-emerald-500/15 px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                >
                  {orderToast}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-[28px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
                <RollingPrice value={`$${displayPrice.toFixed(2)}`} />
              </span>
              <span
                ref={deltaBadgeRef}
                className={cn(
                  "rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                  isUp
                    ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                    : "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400"
                )}
              >
                {isUp ? "+" : ""}
                {periodDelta.toFixed(2)} ({isUp ? "+" : ""}
                {periodPct.toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* TradingView-style Clickable Sell / Spread / Buy Quick Order Strip */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePlaceOrder("sell")}
              className="flex cursor-pointer flex-col items-start rounded-[7px] bg-rose-500/[0.1] px-2.5 py-1 text-left transition-colors hover:bg-rose-500/[0.18] active:scale-[0.97] dark:bg-rose-500/[0.16] dark:hover:bg-rose-500/[0.24]"
            >
              <span className="text-[9px] font-medium uppercase tracking-wider text-rose-600/80 dark:text-rose-300/80">
                Sell
              </span>
              <span className="text-[11.5px] font-medium tabular-nums text-rose-600 dark:text-rose-300">
                {bidPrice.toFixed(2)}
              </span>
            </button>

            <span className="text-[9.5px] font-medium tabular-nums text-black/35 dark:text-white/35">
              {spread.toFixed(2)}
            </span>

            <button
              type="button"
              onClick={() => handlePlaceOrder("buy")}
              className="flex cursor-pointer flex-col items-start rounded-[7px] bg-blue-600/[0.11] px-2.5 py-1 text-left transition-colors hover:bg-blue-600/[0.18] active:scale-[0.97] dark:bg-blue-500/[0.18] dark:hover:bg-blue-500/[0.26]"
            >
              <span className="text-[9px] font-medium uppercase tracking-wider text-blue-600/80 dark:text-blue-300/80">
                Buy
              </span>
              <span className="text-[11.5px] font-medium tabular-nums text-blue-600 dark:text-blue-300">
                {askPrice.toFixed(2)}
              </span>
            </button>
          </div>
        </div>

        {/* Inline OHLCV Strip */}
        {activeCandle && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 px-5 text-[10.5px] tabular-nums text-black/45 dark:text-white/45">
            <span>
              O <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{activeCandle.open.toFixed(2)}</strong>
            </span>
            <span>
              H <strong className="font-medium text-emerald-600 dark:text-emerald-400">{activeCandle.high.toFixed(2)}</strong>
            </span>
            <span>
              L <strong className="font-medium text-rose-500 dark:text-rose-400">{activeCandle.low.toFixed(2)}</strong>
            </span>
            <span>
              C <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{activeCandle.close.toFixed(2)}</strong>
            </span>
            <span>
              Vol <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{activeCandle.volume.toFixed(1)}M</strong>
            </span>
          </div>
        )}

        {/* Main Full-Bleed Institutional TradingView SVG Stage */}
        <div
          className="relative mt-3 flex min-h-0 flex-1 items-center bg-[#fafafa] px-4 py-3 dark:bg-[#0f0f15]"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${svgW} ${svgH}`}
            onPointerMove={handlePointerMove}
            className="h-full max-h-full w-full cursor-crosshair touch-none overflow-visible"
            role="img"
            aria-label={`${ticker.symbol} Live Stock Terminal`}
          >
            <defs>
              <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={trendColor} stopOpacity="0.24" />
                <stop offset="85%" stopColor={trendColor} stopOpacity="0.02" />
                <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
              </linearGradient>
              <clipPath id={`${uid}-clip`}>
                <motion.rect
                  x={0}
                  y={0}
                  height={svgH}
                  animate={{ width: clipRightX }}
                  transition={SPRING_CROSS}
                />
              </clipPath>
            </defs>

            {/* Full Horizontal + Vertical Coordinate Grid */}
            {yTicks.map((t) => (
              <g key={t.frac}>
                <line
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={t.y}
                  y2={t.y}
                  stroke="currentColor"
                  strokeOpacity={0.055}
                />
                <text
                  x={svgW - 4}
                  y={t.y + 3.5}
                  textAnchor="end"
                  className="fill-current text-[9.5px] font-medium tabular-nums opacity-40"
                >
                  {t.label}
                </text>
              </g>
            ))}
            {[0.2, 0.4, 0.6, 0.8].map((frac) => (
              <line
                key={frac}
                x1={padLeft + plotW * frac}
                x2={padLeft + plotW * frac}
                y1={padTop}
                y2={volBottomY}
                stroke="currentColor"
                strokeOpacity={0.04}
              />
            ))}

            {/* Supply / Resistance Zone Band + Sellside Liquidity Floor */}
            {showZones && (
              <g className="pointer-events-none">
                <rect
                  x={padLeft}
                  y={supplyTopY}
                  width={plotW}
                  height={Math.max(12, supplyBotY - supplyTopY)}
                  fill="#f43f5e"
                  fillOpacity={0.075}
                />
                <text
                  x={padLeft + 6}
                  y={supplyTopY + 10}
                  className="fill-rose-500/70 text-[8.5px] font-medium uppercase tracking-wider"
                >
                  Supply Zone
                </text>
                <line
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={demandY}
                  y2={demandY}
                  stroke="#10b981"
                  strokeOpacity={0.4}
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
                <text
                  x={padLeft + 6}
                  y={demandY - 4}
                  className="fill-emerald-600/75 text-[8.5px] font-medium dark:fill-emerald-400/75"
                >
                  Support Liquidity
                </text>
              </g>
            )}

            {/* Integrated Volume Histogram (2D bars or 3D isometric extruded volume prisms) */}
            {showVol && (
              <g>
                {candles.map((c, i) => {
                  const cx = mapX(i);
                  const bull = c.close >= c.open;
                  const vh = Math.max(2.5, (c.volume / maxVol) * volZoneH);
                  const isLit = hoverIdx === i;
                  const vw = Math.max(4, stepX * 0.56);
                  const vx = cx - vw / 2;
                  const vy = volBottomY - vh;
                  const baseFill = bull ? "#10b981" : "#f43f5e";
                  const sideFill = bull ? "#047857" : "#be123c";
                  const topFill = bull ? "#34d399" : "#fb7185";
                  const op = isLit ? 0.72 : hoverIdx !== null ? 0.14 : 0.26;

                  if (mode === "3d") {
                    const dx = 4.5;
                    const dy = -2.6;
                    return (
                      <g key={`vol3d-${i}`} opacity={op}>
                        <rect x={vx} y={vy} width={vw} height={vh} fill={baseFill} />
                        <polygon
                          points={`${vx + vw},${vy} ${vx + vw + dx},${vy + dy} ${vx + vw + dx},${volBottomY} ${vx + vw},${volBottomY}`}
                          fill={sideFill}
                        />
                        <polygon
                          points={`${vx},${vy} ${vx + vw},${vy} ${vx + vw + dx},${vy + dy} ${vx + dx},${vy + dy}`}
                          fill={topFill}
                        />
                      </g>
                    );
                  }

                  return (
                    <rect
                      key={`vol-${i}`}
                      x={vx}
                      y={vy}
                      width={vw}
                      height={vh}
                      rx={1}
                      fill={baseFill}
                      fillOpacity={op}
                    />
                  );
                })}
              </g>
            )}

            {/* Mode A & B: 2D OHLC Candlesticks or Sculptural 3D Isometric Extruded Candlesticks */}
            {mode === "candles" || mode === "3d" ? (
              <g>
                {candles.map((c, i) => {
                  const cx = mapX(i);
                  const bull = c.close >= c.open;
                  const frontColor = bull ? "#10b981" : "#f43f5e";
                  const sideColor = bull ? "#059669" : "#e11d48";
                  const topColor = bull ? "#34d399" : "#fb7185";
                  const yHigh = mapY(c.high);
                  const yLow = mapY(c.low);
                  const yOpen = mapY(c.open);
                  const yClose = mapY(c.close);
                  const bodyTop = Math.min(yOpen, yClose);
                  const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
                  const bodyW = Math.max(4.5, stepX * (mode === "3d" ? 0.52 : 0.56));
                  const bx = cx - bodyW / 2;
                  const isLit = hoverIdx === i;
                  const isDim = hoverIdx !== null && !isLit;
                  const is3D = mode === "3d";
                  const dx = 4.5;
                  const dy = -2.8;

                  return (
                    <g
                      key={`c-${i}`}
                      style={{
                        opacity: isDim ? 0.36 : 1,
                        transition: "opacity 120ms ease",
                      }}
                    >
                      {/* Lower Wick */}
                      <line
                        x1={is3D ? cx + dx * 0.4 : cx}
                        x2={is3D ? cx + dx * 0.4 : cx}
                        y1={bodyTop + bodyH}
                        y2={yLow}
                        stroke={frontColor}
                        strokeWidth={isLit ? 1.5 : 1.15}
                        strokeLinecap="round"
                      />

                      {/* Upper Wick */}
                      <line
                        x1={is3D ? cx + dx * 0.4 : cx}
                        x2={is3D ? cx + dx * 0.4 : cx}
                        y1={yHigh}
                        y2={is3D ? bodyTop + dy * 0.4 : bodyTop}
                        stroke={frontColor}
                        strokeWidth={isLit ? 1.5 : 1.15}
                        strokeLinecap="round"
                      />

                      {/* Front Candle Body */}
                      <rect
                        x={bx}
                        y={bodyTop}
                        width={bodyW}
                        height={bodyH}
                        rx={is3D ? 0.5 : 1}
                        fill={frontColor}
                      />

                      {/* 3D Isometric Side & Top Specular Bevel */}
                      {is3D && (
                        <>
                          <polygon
                            points={`${bx + bodyW},${bodyTop} ${bx + bodyW + dx},${bodyTop + dy} ${bx + bodyW + dx},${bodyTop + bodyH + dy} ${bx + bodyW},${bodyTop + bodyH}`}
                            fill={sideColor}
                          />
                          <polygon
                            points={`${bx},${bodyTop} ${bx + bodyW},${bodyTop} ${bx + bodyW + dx},${bodyTop + dy} ${bx + dx},${bodyTop + dy}`}
                            fill={topColor}
                            stroke="rgba(255,255,255,0.35)"
                            strokeWidth={0.5}
                          />
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            ) : (
              /* Mode B: Split-Progress Smooth Price Area Curve */
              <g>
                <path
                  d={closeLinePath}
                  fill="none"
                  stroke={trendColor}
                  strokeOpacity={hoveredCoord ? 0.24 : 1}
                  strokeWidth={1.9}
                  strokeLinecap="round"
                />
                <g clipPath={`url(#${uid}-clip)`}>
                  <path d={areaPath} fill={`url(#${uid}-area)`} />
                  <path
                    d={closeLinePath}
                    fill="none"
                    stroke={trendColor}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </g>
              </g>
            )}

            {/* MA20 Smooth Moving Average Spline */}
            {showMa && (
              <path
                d={maLinePath}
                fill="none"
                stroke="#f59e0b"
                strokeOpacity={0.78}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
            )}

            {/* Execution Buy/Sell Signal Arrows */}
            {showSignals &&
              allSignals.map((sig, sIdx) => {
                const c = candles[sig.idx];
                if (!c) return null;
                const sx = mapX(sig.idx);
                const sy =
                  sig.side === "buy" ? mapY(c.low) + 12 : mapY(c.high) - 12;
                const isBuy = sig.side === "buy";
                return (
                  <g key={`sig-${sIdx}`} className="pointer-events-none">
                    <path
                      d={
                        isBuy
                          ? `M ${sx} ${sy - 5} L ${sx - 4} ${sy + 2} L ${sx + 4} ${sy + 2} Z`
                          : `M ${sx} ${sy + 5} L ${sx - 4} ${sy - 2} L ${sx + 4} ${sy - 2} Z`
                      }
                      fill={isBuy ? "#3b82f6" : "#f43f5e"}
                    />
                    <text
                      x={sx}
                      y={isBuy ? sy + 12 : sy - 6}
                      textAnchor="middle"
                      className={cn(
                        "text-[8.5px] font-medium tabular-nums",
                        isBuy
                          ? "fill-blue-600 dark:fill-blue-400"
                          : "fill-rose-600 dark:fill-rose-400"
                      )}
                    >
                      {isBuy ? "Buy" : "Sell"} {sig.price.toFixed(1)}
                    </text>
                  </g>
                );
              })}

            {/* Live Current-Price Horizontal Line + Right-Axis Countdown Pill */}
            {lastCandle && (
              <g className="pointer-events-none">
                <line
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={liveY}
                  y2={liveY}
                  stroke={liveBull ? "#10b981" : "#f43f5e"}
                  strokeOpacity={0.5}
                  strokeWidth={1}
                  strokeDasharray="2.5 2.5"
                />
                <g transform={`translate(${padLeft + plotW + 4}, ${liveY})`}>
                  <rect
                    x={0}
                    y={-13}
                    width={56}
                    height={26}
                    rx={5}
                    fill={liveBull ? "#10b981" : "#f43f5e"}
                  />
                  <text
                    x={28}
                    y={-1.5}
                    textAnchor="middle"
                    className="fill-white text-[9.5px] font-medium tabular-nums"
                  >
                    {lastCandle.close.toFixed(2)}
                  </text>
                  <text
                    x={28}
                    y={9}
                    textAnchor="middle"
                    className="fill-white/80 text-[8px] font-medium tabular-nums"
                  >
                    00:{countdown.toString().padStart(2, "0")}
                  </text>
                </g>
              </g>
            )}

            {/* Magnetic Dual X+Y Crosshair on Hover */}
            {hoverIdx !== null && hoveredCoord && activeCandle && (
              <g className="pointer-events-none">
                <motion.line
                  animate={{ x1: hoveredCoord.x, x2: hoveredCoord.x }}
                  transition={SPRING_CROSS}
                  y1={padTop}
                  y2={volBottomY}
                  stroke="currentColor"
                  strokeOpacity={0.24}
                  strokeWidth={1}
                  strokeDasharray="2.5 2.5"
                />
                <motion.line
                  animate={{ y1: hoveredCoord.y, y2: hoveredCoord.y }}
                  transition={SPRING_CROSS}
                  x1={padLeft}
                  x2={padLeft + plotW}
                  stroke="currentColor"
                  strokeOpacity={0.24}
                  strokeWidth={1}
                  strokeDasharray="2.5 2.5"
                />
                <motion.g
                  animate={{ y: hoveredCoord.y }}
                  transition={SPRING_CROSS}
                  transform={`translate(${padLeft + plotW + 4}, 0)`}
                >
                  <rect
                    x={0}
                    y={-9.5}
                    width={56}
                    height={19}
                    rx={5}
                    className="fill-[#141416] dark:fill-[#f2f2f5]"
                  />
                  <text
                    x={28}
                    y={3}
                    textAnchor="middle"
                    className="fill-white text-[9.5px] font-medium tabular-nums dark:fill-[#0d0d11]"
                  >
                    {activeCandle.close.toFixed(2)}
                  </text>
                </motion.g>
                <motion.g
                  animate={{
                    x: Math.min(
                      padLeft + plotW - 28,
                      Math.max(padLeft + 28, hoveredCoord.x)
                    ),
                  }}
                  transition={SPRING_CROSS}
                  transform={`translate(0, ${svgH - 10})`}
                >
                  <rect
                    x={-28}
                    y={-9}
                    width={56}
                    height={18}
                    rx={5}
                    className="fill-[#141416] dark:fill-[#f2f2f5]"
                  />
                  <text
                    x={0}
                    y={3}
                    textAnchor="middle"
                    className="fill-white text-[9.5px] font-medium tabular-nums dark:fill-[#0d0d11]"
                  >
                    {activeCandle.label}
                  </text>
                </motion.g>
              </g>
            )}

            {/* Static X-Axis Edge Labels */}
            {[0, Math.floor(candles.length / 2), candles.length - 1].map((idx) => (
              <text
                key={`${range}-xl-${idx}`}
                x={mapX(idx)}
                y={svgH - 5}
                textAnchor={
                  idx === 0 ? "start" : idx === candles.length - 1 ? "end" : "middle"
                }
                className={cn(
                  "pointer-events-none fill-current text-[9.5px] font-medium tabular-nums transition-opacity duration-150",
                  hoverIdx !== null ? "opacity-15" : "opacity-40"
                )}
              >
                {candles[idx]?.label}
              </text>
            ))}
          </svg>
        </div>

        {/* Bottom Bar: 1D..1Y Timeframe Switcher + Period Stats */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] bg-white px-5 py-3 dark:border-transparent dark:bg-[#121217]">
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {STOCK_RANGES.map((r) => {
              const active = r === range;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRange(r);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`stock-range-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{r}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[10.5px] tabular-nums text-black/45 dark:text-white/45">
            <span>
              High <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">${periodHigh.toFixed(2)}</strong>
            </span>
            <span>
              Low <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">${periodLow.toFixed(2)}</strong>
            </span>
            <span className="hidden sm:inline">
              Avg Vol <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{avgVol.toFixed(1)}M</strong>
            </span>
          </div>
        </div>
    </div>
  );
}
