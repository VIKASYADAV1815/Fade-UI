export type MarketUniverseId = "equities" | "crypto" | "ai";

export type TreemapTimeframeId = "1D" | "1W" | "1M";

export interface TreemapTicker {
  symbol: string;
  name: string;
  sectorId: string;
  /** Market cap in USD billions */
  marketCapB: number;
  price: number;
  /** Percentage change for each timeframe */
  changes: Record<TreemapTimeframeId, number>;
  /** 24h Volume in USD billions */
  volumeB: number;
}

export interface TreemapSector {
  id: string;
  label: string;
  tickers: TreemapTicker[];
}

export interface MarketUniverseConfig {
  id: MarketUniverseId;
  label: string;
  subtitle: string;
  sectors: TreemapSector[];
}

export interface LayoutRect<T> {
  item: T;
  /** Percentage 0..100 */
  x: number;
  /** Percentage 0..100 */
  y: number;
  /** Percentage 0..100 */
  w: number;
  /** Percentage 0..100 */
  h: number;
}

export interface MarketTreemapChartProps {
  className?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
