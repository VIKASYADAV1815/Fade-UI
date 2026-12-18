export type PortfolioRangeId = "1D" | "1W" | "1M" | "1Y";

export type ChainFilterId = "all" | "ethereum" | "solana" | "arbitrum";

export type TokenSymbol = "BTC" | "ETH" | "SOL" | "USDC" | "LINK";

export interface PortfolioPoint {
  label: string;
  valueUsd: number;
  btcBenchmarkUsd: number;
  pnlUsd: number;
}

export interface HoldingAsset {
  symbol: TokenSymbol;
  name: string;
  chain: Exclude<ChainFilterId, "all">;
  priceUsd: number;
  change24hPct: number;
  amount: number;
  apyPct: number;
  spark: number[];
  color: string;
  topColor: string;
  sideColor: string;
}

export interface OnChainTxRow {
  id: string;
  kind: "swap" | "stake" | "yield" | "bridge";
  title: string;
  subtitle: string;
  amountLabel: string;
  usdLabel: string;
  positive: boolean;
  timeAgo: string;
}

export interface CryptoPortfolioDashboardBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
