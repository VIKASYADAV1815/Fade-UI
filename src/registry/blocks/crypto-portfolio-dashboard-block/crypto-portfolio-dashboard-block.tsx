"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownUp,
  Box,
  Check,
  ChevronDown,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import {
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { Allocation3DBarsChart, PortfolioPerformanceChart } from "./charts";
import {
  buildPortfolioSeries,
  CHAIN_FILTERS,
  INITIAL_HOLDINGS,
  INITIAL_ONCHAIN_TXS,
  PORTFOLIO_RANGES,
} from "./constants";
import { ChainIcon, TokenLogo } from "./tokens";
import type {
  ChainFilterId,
  CryptoPortfolioDashboardBlockProps,
  HoldingAsset,
  OnChainTxRow,
  PortfolioPoint,
  PortfolioRangeId,
  TokenSymbol,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/** Smooth per-digit rolling odometer with feathered top/bottom mist fade (only changed digits roll) */
function RollingUsdTicker({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span
              key={`s-${idx}-${char}`}
              className="inline-flex h-[1.32em] shrink-0 items-center justify-center leading-none"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.32em] w-[0.6em] shrink-0 overflow-hidden"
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
                  className="flex h-[1.32em] shrink-0 items-center justify-center leading-none"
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

function MiniSpark({ values, positive }: { values: number[]; positive: boolean }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const d = values
    .map((v, i) => {
      const x = 1 + (i / (values.length - 1)) * 42;
      const y = 13 - ((v - min) / span) * 10;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={positive ? "#10b981" : "#f43f5e"}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Custom Fade UI Theme-Matched Token Popover Dropdown (Replaces native OS select) */
function TokenPicker({
  value,
  holdings,
  soundEnabled,
  onChange,
}: {
  value: TokenSymbol;
  holdings: HoldingAsset[];
  soundEnabled: boolean;
  onChange: (sym: TokenSymbol) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (soundEnabled) playSound("tick");
        }}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-white px-2 py-1 text-[11.5px] font-medium text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:bg-black/[0.02] dark:bg-[#1e1e2b] dark:text-[#f2f2f5] dark:shadow-none dark:hover:bg-[#262636]",
          open && "ring-1 ring-[#2563eb]/40"
        )}
      >
        <TokenLogo symbol={value} className="size-4" />
        <span>{value}</span>
        <ChevronDown
          className={cn(
            "size-3 text-black/45 transition-transform duration-200 dark:text-white/45",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 3, scale: 0.97, filter: "blur(3px)" }}
            transition={{ duration: 0.16, ease: SILK_EASE }}
            className="absolute left-0 top-[calc(100%+6px)] z-40 w-[184px] rounded-[12px] bg-[#f4f4f6] p-[3px] shadow-[0_16px_38px_-10px_rgba(15,23,42,0.22),0_2px_6px_rgba(0,0,0,0.06)] dark:bg-[#0e0e14] dark:shadow-[0_20px_42px_-10px_rgba(0,0,0,0.78)]"
          >
            <div className="space-y-0.5 rounded-[9px] bg-white p-1 dark:bg-[#181822]">
              {holdings.map((h) => {
                const selected = h.symbol === value;
                return (
                  <button
                    key={h.symbol}
                    type="button"
                    onClick={() => {
                      onChange(h.symbol);
                      setOpen(false);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6.5px] px-2 py-1.5 text-left text-[11px] transition-colors",
                      selected
                        ? "bg-black/[0.055] font-medium text-[#141416] dark:bg-[#252534] dark:text-[#f4f4f7]"
                        : "text-black/75 hover:bg-black/[0.035] dark:text-white/75 dark:hover:bg-white/[0.05]"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <TokenLogo symbol={h.symbol} className="size-4" />
                      <span className="truncate font-medium">{h.symbol}</span>
                    </span>
                    <span className="flex items-center gap-1.5 tabular-nums text-[9.5px] text-black/45 dark:text-white/45">
                      <span>${h.priceUsd.toLocaleString()}</span>
                      {selected && <Check className="size-3 text-[#2563eb]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CryptoPortfolioDashboardBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: CryptoPortfolioDashboardBlockProps) {
  const uid = useId();
  const txRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [chain, setChain] = useState<ChainFilterId>("all");
  const [range, setRange] = useState<PortfolioRangeId>("1M");
  const [showBenchmark, setShowBenchmark] = useState<boolean>(true);
  const [is3D, setIs3D] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(!compact && interactive);
  const [tick, setTick] = useState<number>(0);

  const [holdings, setHoldings] = useState<HoldingAsset[]>(INITIAL_HOLDINGS);
  const [txs, setTxs] = useState<OnChainTxRow[]>(INITIAL_ONCHAIN_TXS);
  const [selectedSymbol, setSelectedSymbol] = useState<TokenSymbol | null>(null);
  const [hoveredPt, setHoveredPt] = useState<PortfolioPoint | null>(null);

  // Instant Swap State
  const [paySymbol, setPaySymbol] = useState<TokenSymbol>("USDC");
  const [receiveSymbol, setReceiveSymbol] = useState<TokenSymbol>("SOL");
  const [payUsdAmount, setPayUsdAmount] = useState<number>(5000);
  const [swapConfirmed, setSwapConfirmed] = useState<boolean>(false);

  useEffect(() => {
    if (!isLive || !interactive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1800);
    return () => window.clearInterval(id);
  }, [interactive, isLive]);

  const liveHoldings = useMemo(() => {
    return holdings.map((h, i) => {
      if (h.symbol === "USDC") return h;
      const jitter = 1 + Math.sin(tick * 0.7 + i * 1.9) * 0.0035;
      return {
        ...h,
        priceUsd: Number((h.priceUsd * jitter).toFixed(h.priceUsd > 500 ? 0 : 2)),
      };
    });
  }, [holdings, tick]);

  const filteredHoldings = useMemo(() => {
    if (chain === "all") return liveHoldings;
    return liveHoldings.filter((h) => h.chain === chain);
  }, [chain, liveHoldings]);

  const totalUsd = useMemo(
    () => filteredHoldings.reduce((sum, h) => sum + h.amount * h.priceUsd, 0),
    [filteredHoldings]
  );

  const weightedApy = useMemo(() => {
    if (totalUsd <= 0) return 0;
    const num = filteredHoldings.reduce((sum, h) => sum + h.amount * h.priceUsd * h.apyPct, 0);
    return Number((num / totalUsd).toFixed(2));
  }, [filteredHoldings, totalUsd]);

  const series = useMemo(() => buildPortfolioSeries(totalUsd, range), [range, totalUsd]);
  const startVal = series[0]?.valueUsd ?? totalUsd;
  const endVal = series[series.length - 1]?.valueUsd ?? totalUsd;
  const pnlUsd = endVal - startVal;
  const pnlPct = startVal > 0 ? (pnlUsd / startVal) * 100 : 0;

  // Swap math
  const payAsset = liveHoldings.find((h) => h.symbol === paySymbol) ?? liveHoldings[3];
  const receiveAsset = liveHoldings.find((h) => h.symbol === receiveSymbol) ?? liveHoldings[2];
  const receiveUnits = payUsdAmount / Math.max(0.01, receiveAsset.priceUsd);
  const payUnitsNeeded = payUsdAmount / Math.max(0.01, payAsset.priceUsd);

  const handleFlipSwap = () => {
    setPaySymbol(receiveSymbol);
    setReceiveSymbol(paySymbol);
    if (soundEnabled) playSound("tick");
  };

  const handleExecuteSwap = () => {
    if (!interactive) return;
    setHoldings((prev) =>
      prev.map((h) => {
        if (h.symbol === paySymbol) {
          return { ...h, amount: Math.max(0, Number((h.amount - payUnitsNeeded).toFixed(4))) };
        }
        if (h.symbol === receiveSymbol) {
          return { ...h, amount: Number((h.amount + receiveUnits).toFixed(4)) };
        }
        return h;
      })
    );

    const txId = `tx-swap-${Date.now()}`;
    const newTx: OnChainTxRow = {
      id: txId,
      kind: "swap",
      title: `Swapped ${paySymbol} → ${receiveSymbol}`,
      subtitle: "Fade Router · 0.04% slip",
      amountLabel: `+${receiveUnits >= 10 ? receiveUnits.toFixed(1) : receiveUnits.toFixed(3)} ${receiveSymbol}`,
      usdLabel: `$${payUsdAmount.toLocaleString()}`,
      positive: true,
      timeAgo: "Just now",
    };
    setTxs((prev) => [newTx, ...prev.slice(0, 6)]);
    setSwapConfirmed(true);
    window.setTimeout(() => setSwapConfirmed(false), 1200);
    if (soundEnabled) playSound("copy");
  };

  const handleDismissTx = (row: OnChainTxRow) => {
    if (!interactive) return;
    const el = txRefs.current[row.id];
    if (el) {
      triggerPixelDispersion({
        element: el,
        label: row.title,
        subtitle: row.amountLabel,
        accent: primary,
        direction: "up-right",
        durationScale: 0.85,
        intensity: "normal",
        maxParticles: 560,
      });
    }
    if (soundEnabled) playSound("morph");
    setTxs((prev) => prev.filter((t) => t.id !== row.id));
  };

  const displayHeadline = hoveredPt ? hoveredPt.valueUsd : totalUsd;

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f5f5f7] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[540px]" : "min-h-[560px]",
        className
      )}
    >
      {/* ================================================================
          1) COMPACT TOP TREASURY BAR & SPOT TICKER RIBBON
         ================================================================ */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-white px-4 py-2.5 dark:border-transparent dark:bg-[#121218]">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="grid size-6.5 place-items-center rounded-[7px] bg-[#141416] text-white dark:bg-[#2563eb]">
              <Wallet className="size-3.5" strokeWidth={1.9} />
            </span>
            <div>
              <div className="flex items-center gap-1.5 text-[11.5px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                <span>Fade Treasury</span>
                <span className="inline-flex items-center gap-1 rounded-[4px] bg-emerald-500/[0.12] px-1.5 py-[1px] text-[9px] text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="size-2.5" />
                  <span>Multi-Sig</span>
                </span>
              </div>
              <div className="text-[9.5px] tabular-nums text-black/45 dark:text-white/45">
                0x71C4...9A4B · {weightedApy}% APY
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1a1a24]">
            {CHAIN_FILTERS.map((c) => {
              const active = chain === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setChain(c.id);
                    setSelectedSymbol(null);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`cr-ch-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <ChainIcon chain={c.id} className="size-3" />
                    <span>{c.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="hidden items-center gap-1 @[960px]:flex">
            {liveHoldings.slice(0, 3).map((tok) => (
              <button
                key={tok.symbol}
                type="button"
                onClick={() => {
                  setSelectedSymbol((prev) => (prev === tok.symbol ? null : tok.symbol));
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[10px] tabular-nums transition-colors",
                  selectedSymbol === tok.symbol
                    ? "bg-[#141416] text-white dark:bg-[#252534] dark:text-[#f4f4f7]"
                    : "bg-black/[0.04] text-[#141416] hover:bg-black/[0.07] dark:bg-[#1a1a24] dark:text-[#f2f2f5]"
                )}
              >
                <TokenLogo symbol={tok.symbol} className="size-3.5" />
                <span className="font-medium">${tok.priceUsd.toLocaleString()}</span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400">
                  +{tok.change24hPct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsLive((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10px] font-medium transition-colors",
              isLive
                ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                : "bg-black/[0.045] text-black/55 dark:bg-[#1a1a24] dark:text-white/55"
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
      </header>

      {/* ================================================================
          2) DISTINCT EXECUTION-FIRST LAYOUT:
             LEFT RAIL (Swap + 3D Split) | RIGHT STAGE (Chart + Ledgers)
             Fits comfortably inside a single 100vh desktop screen!
         ================================================================ */}
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-2.5 p-3 @[860px]:grid-cols-[308px_minmax(0,1fr)]">
        {/* LEFT RAIL: Quick Rebalance Swap + 3D Weight Split */}
        <aside className="flex min-w-0 flex-col gap-2.5">
          {/* Card 1: Interactive Instant Treasury Swap & Rebalance */}
          <section
            className="flex flex-col rounded-[14px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]"
          >
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                Quick Rebalance
              </span>
              <span className="rounded-[5px] bg-emerald-500/[0.12] px-1.5 py-0.5 text-[9px] font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                0.04% slip · $0.42
              </span>
            </div>

            <div className="rounded-[11px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#171720] dark:shadow-none">
              <div className="space-y-1.5">
                {/* You Sell */}
                <div className="rounded-[9px] bg-[#fafafa] p-2 dark:bg-[#12121a]">
                  <div className="flex items-center justify-between text-[9.5px] text-black/45 dark:text-white/45">
                    <span>You Sell</span>
                    <span className="tabular-nums">
                      Bal:{" "}
                      {payAsset.amount >= 100
                        ? Math.round(payAsset.amount).toLocaleString()
                        : payAsset.amount.toFixed(2)}{" "}
                      {paySymbol}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <TokenPicker
                      value={paySymbol}
                      holdings={liveHoldings}
                      soundEnabled={soundEnabled}
                      onChange={(next) => {
                        if (next === receiveSymbol) setReceiveSymbol(paySymbol);
                        setPaySymbol(next);
                      }}
                    />
                    <div className="text-right tabular-nums">
                      <div className="text-[13.5px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                        {payUnitsNeeded >= 100
                          ? Math.round(payUnitsNeeded).toLocaleString()
                          : payUnitsNeeded.toFixed(3)}
                      </div>
                      <div className="text-[9px] text-black/45 dark:text-white/45">
                        ${payUsdAmount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Flip Button */}
                <div className="relative z-10 -my-2.5 flex justify-center">
                  <button
                    type="button"
                    onClick={handleFlipSwap}
                    aria-label="Flip swap pair"
                    className="grid size-6 cursor-pointer place-items-center rounded-full bg-white text-black/65 shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-transform hover:scale-105 dark:bg-[#232332] dark:text-white/75 dark:shadow-none"
                  >
                    <ArrowDownUp className="size-3" />
                  </button>
                </div>

                {/* You Receive */}
                <div className="rounded-[9px] bg-[#fafafa] p-2 dark:bg-[#12121a]">
                  <div className="flex items-center justify-between text-[9.5px] text-black/45 dark:text-white/45">
                    <span>You Receive</span>
                    <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
                      +{receiveAsset.apyPct}% APY
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <TokenPicker
                      value={receiveSymbol}
                      holdings={liveHoldings}
                      soundEnabled={soundEnabled}
                      onChange={(next) => {
                        if (next === paySymbol) setPaySymbol(receiveSymbol);
                        setReceiveSymbol(next);
                      }}
                    />
                    <div className="text-right tabular-nums">
                      <div className="text-[13.5px] font-medium leading-tight text-emerald-600 dark:text-emerald-400">
                        +{receiveUnits >= 10 ? receiveUnits.toFixed(1) : receiveUnits.toFixed(4)}
                      </div>
                      <div className="text-[9px] text-black/45 dark:text-white/45">
                        Instant route
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preset USD Allocation Pills */}
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {[2500, 5000, 10000].map((amt) => {
                    const active = payUsdAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setPayUsdAmount(amt);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "cursor-pointer rounded-[6px] py-1 text-[10px] font-medium tabular-nums transition-colors",
                          active
                            ? "bg-[#141416] text-white dark:bg-[#252534] dark:text-[#f4f4f7]"
                            : "bg-black/[0.045] text-black/55 hover:text-black dark:bg-[#12121a] dark:text-white/50"
                        )}
                      >
                        ${(amt / 1000).toFixed(1)}k
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleExecuteSwap}
                className={cn(
                  "mt-2.5 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] text-[11px] font-medium text-white transition-colors",
                  swapConfirmed ? "bg-emerald-600" : "bg-[#2563eb] hover:opacity-95"
                )}
              >
                {swapConfirmed ? (
                  <>
                    <Check className="size-3.5" strokeWidth={2.4} />
                    <span>Swapped to {receiveSymbol}</span>
                  </>
                ) : (
                  <span>
                    Swap ${payUsdAmount.toLocaleString()} → {receiveSymbol}
                  </span>
                )}
              </button>
            </div>
          </section>

          {/* Card 2: 3D Isometric Weight Split */}
          <section className="flex flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                3D Weight Split
              </span>
              <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-white/80 p-0.5 dark:bg-[#1a1a24]">
                {[
                  { id: true, label: "3D", Icon: Box },
                  { id: false, label: "2D", Icon: Layers },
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
                        "inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium",
                        active
                          ? "bg-[#141416] text-white dark:bg-[#272736] dark:text-[#f4f4f7]"
                          : "text-black/45 dark:text-white/45"
                      )}
                    >
                      <Icon className="size-2.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-1 items-center rounded-[11px] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#171720] dark:shadow-none">
              <Allocation3DBarsChart
                holdings={filteredHoldings}
                totalUsd={totalUsd}
                selectedSymbol={selectedSymbol}
                is3D={is3D}
                soundEnabled={soundEnabled}
                onSelectSymbol={(sym) =>
                  setSelectedSymbol((prev) => (prev === sym ? null : sym))
                }
              />
            </div>
          </section>
        </aside>

        {/* RIGHT STAGE: Hero Net Worth Chart + Compact Holdings & On-Chain Ledger */}
        <div className="flex min-h-0 min-w-0 flex-col gap-2.5">
          {/* Card A: Portfolio Performance Hero Card */}
          <section className="rounded-[14px] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#121218] dark:shadow-none">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-medium text-black/45 dark:text-white/45">
                  {hoveredPt ? `Net Worth · ${hoveredPt.label}` : "Total Treasury Balance"}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5 tabular-nums">
                  <span className="text-[26px] font-medium leading-none tracking-[-0.034em] text-[#141416] dark:text-[#f6f6f9]">
                    <RollingUsdTicker
                      value={`$${Math.round(displayHeadline).toLocaleString("en-US")}`}
                    />
                  </span>

                  <span className="inline-block rounded-[5px] bg-emerald-500/[0.11] px-2 py-0.5 text-[10.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                    +${Math.abs(pnlUsd).toLocaleString()} (+{pnlPct.toFixed(1)}% · {range})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowBenchmark((v) => !v);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[10px] font-medium transition-colors",
                    showBenchmark
                      ? "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-500/[0.18] dark:text-amber-300"
                      : "bg-black/[0.045] text-black/50 dark:bg-[#1a1a24] dark:text-white/45"
                  )}
                >
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  <span>vs BTC</span>
                </button>

                <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1a1a24]">
                  {PORTFOLIO_RANGES.map((r) => {
                    const active = range === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setRange(r);
                          setHoveredPt(null);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "relative cursor-pointer rounded-[5.5px] px-2 py-0.5 text-[10px] font-medium tabular-nums transition-colors",
                          active
                            ? "text-[#141416] dark:text-[#f4f4f7]"
                            : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`cr-rng-${uid}`}
                            transition={SPRING_PILL}
                            className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
                          />
                        )}
                        <span className="relative z-10">{r}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-1.5">
              <PortfolioPerformanceChart
                series={series}
                showBenchmark={showBenchmark}
                accent={primary}
                interactive={interactive}
                soundEnabled={soundEnabled}
                onHoverPoint={setHoveredPt}
              />
            </div>
          </section>

          {/* Bottom Split Row: Holdings Ledger | On-Chain Ledger (Compact 100vh Fit + Top/Bottom Mist Fade) */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 @[640px]:grid-cols-[minmax(0,1.28fr)_minmax(0,1fr)]">
            {/* Holdings Ledger */}
            <section className="flex min-h-0 flex-col rounded-[14px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex items-center justify-between px-3 py-1.5">
                <span className="text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                  Treasury Holdings
                </span>
                <span className="text-[9.5px] font-medium tabular-nums text-black/45 dark:text-white/45">
                  {filteredHoldings.length} assets
                </span>
              </div>

              <div className="flex-1 rounded-[11px] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#171720] dark:shadow-none">
                <div className="h-[154px] space-y-1 overflow-y-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {filteredHoldings.map((h) => {
                    const usdVal = h.amount * h.priceUsd;
                    const sharePct = (usdVal / Math.max(1, totalUsd)) * 100;
                    const active = selectedSymbol === h.symbol;
                    return (
                      <button
                        key={h.symbol}
                        type="button"
                        onClick={() => {
                          setSelectedSymbol(active ? null : h.symbol);
                          if (h.symbol !== paySymbol) setReceiveSymbol(h.symbol);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "grid w-full cursor-pointer grid-cols-[minmax(0,1.25fr)_46px_minmax(0,0.9fr)] items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[10.5px] tabular-nums transition-colors",
                          active
                            ? "bg-black/[0.055] dark:bg-[#232332]"
                            : "bg-[#fafafa] hover:bg-black/[0.04] dark:bg-[#12121a] dark:hover:bg-[#1d1d29]"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <TokenLogo symbol={h.symbol} className="size-4.5" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                {h.symbol}
                              </span>
                              <span className="text-[9px] text-emerald-600 dark:text-emerald-400">
                                {h.apyPct}% APY
                              </span>
                            </div>
                            <div className="truncate text-[9px] text-black/45 dark:text-white/45">
                              {h.amount >= 100 ? h.amount.toLocaleString() : h.amount} {h.symbol}
                            </div>
                          </div>
                        </div>

                        <MiniSpark values={h.spark} positive={h.change24hPct >= 0} />

                        <div className="text-right">
                          <div className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                            ${Math.round(usdVal).toLocaleString()}
                          </div>
                          <div className="text-[9px] text-black/45 dark:text-white/45">
                            {sharePct.toFixed(1)}%
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* On-Chain Ledger */}
            <section className="flex min-h-0 flex-col rounded-[14px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex items-center justify-between px-3 py-1.5">
                <span className="text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                  On-Chain Ledger
                </span>
                {txs.length < INITIAL_ONCHAIN_TXS.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTxs(INITIAL_ONCHAIN_TXS);
                      if (soundEnabled) playSound("tick");
                    }}
                    className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] bg-white text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#222230] dark:text-white/70 dark:shadow-none"
                  >
                    <RotateCcw className="size-2.5" />
                  </button>
                ) : (
                  <span className="text-[9.5px] text-black/45 dark:text-white/45">
                    Swaps & yield
                  </span>
                )}
              </div>

              <div className="flex-1 rounded-[11px] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#171720] dark:shadow-none">
                <div className="h-[154px] space-y-1 overflow-y-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <AnimatePresence initial={false}>
                    {txs.map((row) => (
                      <motion.div
                        key={row.id}
                        layout
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.2 }}
                        ref={(el) => {
                          txRefs.current[row.id] = el;
                        }}
                        className="flex items-center justify-between gap-2 rounded-[8px] bg-[#fafafa] px-2 py-1.5 text-[10.5px] tabular-nums dark:bg-[#12121a]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#141416] dark:text-[#f2f2f5]">
                            {row.title}
                          </div>
                          <div className="truncate text-[9px] text-black/45 dark:text-white/45">
                            {row.subtitle} · {row.timeAgo}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <div className="text-right">
                            <div
                              className={cn(
                                "font-medium",
                                row.positive
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-[#141416] dark:text-[#f2f2f5]"
                              )}
                            >
                              {row.amountLabel}
                            </div>
                            <div className="text-[9px] text-black/40 dark:text-white/40">
                              {row.usdLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            title="Dissolve entry"
                            onClick={() => handleDismissTx(row)}
                            className="grid size-4.5 cursor-pointer place-items-center rounded-[4px] text-black/30 hover:bg-black/[0.06] hover:text-black/75 dark:text-white/30 dark:hover:bg-white/[0.08] dark:hover:text-white/80"
                          >
                            <X className="size-2.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
