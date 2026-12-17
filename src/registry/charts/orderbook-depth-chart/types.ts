export type OrderbookPairId = "BTC" | "ETH" | "SOL";
export type DepthZoomId = "0.5%" | "1%" | "2%";

export interface OrderLevel {
  price: number;
  size: number;
  cumulative: number;
}

export interface OrderbookPairConfig {
  id: OrderbookPairId;
  symbol: string;
  name: string;
  midPrice: number;
  priceDecimals: number;
  sizeDecimals: number;
  baseSpread: number;
  baseDepth: number;
  seed: number;
}

export interface OrderbookDepthChartProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
