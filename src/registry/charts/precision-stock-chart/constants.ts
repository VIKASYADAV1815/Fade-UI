import type { StockCandle, StockRangeId, StockSymbolId, StockTickerData } from "./types";

export const STOCK_RANGES: StockRangeId[] = ["1D", "1W", "1M", "3M", "1Y"];

/** Deterministic realistic OHLCV generator with smooth MA20 moving average */
function generateCandles(
  seed: number,
  startPrice: number,
  endPrice: number,
  volatility: number,
  labels: string[],
  baseVol: number
): StockCandle[] {
  const count = labels.length;
  const raw: { open: number; high: number; low: number; close: number; volume: number }[] = [];
  let prev = startPrice;

  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    // Deterministic pseudo-random wave
    const wave =
      Math.sin((i + 1) * 1.37 + seed * 3.1) * 0.55 +
      Math.cos((i + 1) * 0.68 + seed * 1.7) * 0.45;
    const target = startPrice + (endPrice - startPrice) * t + wave * volatility * 2.4;
    const open = i === 0 ? startPrice : prev;
    const close =
      i === count - 1
        ? endPrice
        : Number((open * 0.35 + target * 0.65 + wave * volatility * 0.45).toFixed(2));
    const bodyHi = Math.max(open, close);
    const bodyLo = Math.min(open, close);
    const wickUp = Math.abs(Math.sin(i * 2.1 + seed)) * volatility * 0.85 + volatility * 0.18;
    const wickDn = Math.abs(Math.cos(i * 1.9 + seed)) * volatility * 0.85 + volatility * 0.18;
    const high = Number((bodyHi + wickUp).toFixed(2));
    const low = Number((bodyLo - wickDn).toFixed(2));
    const moveFactor = Math.min(2.2, Math.abs(close - open) / Math.max(0.4, volatility) + 0.65);
    const volume = Number((baseVol * moveFactor * (0.75 + Math.abs(Math.sin(i * 1.5 + seed)) * 0.5)).toFixed(1));

    raw.push({ open: Number(open.toFixed(2)), high, low, close, volume });
    prev = close;
  }

  return raw.map((c, idx) => {
    const winStart = Math.max(0, idx - 4);
    const slice = raw.slice(winStart, idx + 1);
    const ma20 = Number(
      (slice.reduce((acc, s) => acc + s.close, 0) / slice.length).toFixed(2)
    );
    return { label: labels[idx], ...c, ma20 };
  });
}

function makeLabels(prefix: string, count: number, startNum: number, step = 1): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}${startNum + i * step}`);
}

const LABELS_1D = Array.from({ length: 38 }, (_, i) => {
  const totalMin = 9 * 60 + 30 + i * 10;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}:${m.toString().padStart(2, "0")}`;
});
const LABELS_1W = makeLabels("D", 38, 1);
const LABELS_1M = makeLabels("Mar ", 38, 1);
const LABELS_3M = makeLabels("W", 38, 1);
const LABELS_1Y = makeLabels("P", 38, 1);

export const STOCK_TICKERS: Record<StockSymbolId, StockTickerData> = {
  AAPL: {
    symbol: "AAPL",
    company: "Apple Inc.",
    exchange: "NASDAQ",
    price: 242.84,
    prevClose: 236.42,
    ranges: {
      "1D": generateCandles(1.2, 236.9, 242.84, 1.4, LABELS_1D, 38),
      "1W": generateCandles(2.4, 231.2, 242.84, 2.3, LABELS_1W, 44),
      "1M": generateCandles(3.6, 222.4, 242.84, 3.8, LABELS_1M, 51),
      "3M": generateCandles(4.8, 214.0, 242.84, 5.2, LABELS_3M, 54),
      "1Y": generateCandles(5.9, 184.6, 242.84, 8.4, LABELS_1Y, 58),
    },
  },
  NVDA: {
    symbol: "NVDA",
    company: "NVIDIA Corp.",
    exchange: "NASDAQ",
    price: 138.62,
    prevClose: 132.15,
    ranges: {
      "1D": generateCandles(7.1, 132.8, 138.62, 1.6, LABELS_1D, 64),
      "1W": generateCandles(8.3, 126.4, 138.62, 2.9, LABELS_1W, 71),
      "1M": generateCandles(9.5, 118.2, 138.62, 4.4, LABELS_1M, 78),
      "3M": generateCandles(10.2, 109.5, 138.62, 6.2, LABELS_3M, 82),
      "1Y": generateCandles(11.4, 86.4, 138.62, 9.6, LABELS_1Y, 88),
    },
  },
  FADE: {
    symbol: "FADE",
    company: "Fade UI Index",
    exchange: "STUDIO",
    price: 418.2,
    prevClose: 401.8,
    ranges: {
      "1D": generateCandles(13.1, 402.5, 418.2, 2.8, LABELS_1D, 24),
      "1W": generateCandles(14.3, 389.0, 418.2, 5.2, LABELS_1W, 29),
      "1M": generateCandles(15.7, 362.4, 418.2, 8.6, LABELS_1M, 34),
      "3M": generateCandles(16.9, 328.0, 418.2, 12.4, LABELS_3M, 39),
      "1Y": generateCandles(18.2, 244.0, 418.2, 18.0, LABELS_1Y, 44),
    },
  },
};

export const TICKER_LIST: StockSymbolId[] = ["AAPL", "NVDA", "FADE"];
