export type StockSymbolId = "AAPL" | "NVDA" | "FADE";
export type StockRangeId = "1D" | "1W" | "1M" | "3M" | "1Y";
export type StockChartMode = "candles" | "3d" | "area";

export interface StockCandle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number; // in millions
  ma20: number;
}

export interface StockTickerData {
  symbol: StockSymbolId;
  company: string;
  exchange: string;
  price: number;
  prevClose: number;
  ranges: Record<StockRangeId, StockCandle[]>;
}

export interface PrecisionStockChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
