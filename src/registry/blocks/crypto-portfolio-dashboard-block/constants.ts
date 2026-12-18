import type {
  ChainFilterId,
  HoldingAsset,
  OnChainTxRow,
  PortfolioPoint,
  PortfolioRangeId,
} from "./types";

export const PORTFOLIO_RANGES: PortfolioRangeId[] = ["1D", "1W", "1M", "1Y"];

export const CHAIN_FILTERS: { id: ChainFilterId; label: string }[] = [
  { id: "all", label: "All Chains" },
  { id: "ethereum", label: "Ethereum" },
  { id: "solana", label: "Solana" },
  { id: "arbitrum", label: "Arbitrum" },
];

export const INITIAL_HOLDINGS: HoldingAsset[] = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    chain: "ethereum",
    priceUsd: 94820,
    change24hPct: 3.45,
    amount: 1.42,
    apyPct: 1.8,
    spark: [88, 90, 89, 92, 93, 94.8],
    color: "#f59e0b",
    topColor: "#fbbf24",
    sideColor: "#d97706",
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    chain: "ethereum",
    priceUsd: 3560,
    change24hPct: 2.18,
    amount: 21.4,
    apyPct: 4.1,
    spark: [338, 342, 339, 348, 352, 356],
    color: "#6366f1",
    topColor: "#818cf8",
    sideColor: "#4f46e5",
  },
  {
    symbol: "SOL",
    name: "Solana",
    chain: "solana",
    priceUsd: 224.8,
    change24hPct: 5.14,
    amount: 218,
    apyPct: 7.4,
    spark: [198, 204, 210, 216, 221, 224.8],
    color: "#10b981",
    topColor: "#34d399",
    sideColor: "#059669",
  },
  {
    symbol: "USDC",
    name: "USD Coin",
    chain: "arbitrum",
    priceUsd: 1.0,
    change24hPct: 0.01,
    amount: 32400,
    apyPct: 5.2,
    spark: [1, 1, 1, 1, 1, 1],
    color: "#2563eb",
    topColor: "#60a5fa",
    sideColor: "#1d4ed8",
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    chain: "arbitrum",
    priceUsd: 24.8,
    change24hPct: -1.42,
    amount: 480,
    apyPct: 4.6,
    spark: [25.6, 25.4, 25.9, 25.1, 24.9, 24.8],
    color: "#0ea5e9",
    topColor: "#38bdf8",
    sideColor: "#0284c7",
  },
];

const RANGE_SERIES_FACTORS: Record<PortfolioRangeId, { label: string; factor: number; btcFactor: number }[]> = {
  "1D": [
    { label: "00:00", factor: 0.964, btcFactor: 0.968 },
    { label: "04:00", factor: 0.971, btcFactor: 0.972 },
    { label: "08:00", factor: 0.968, btcFactor: 0.965 },
    { label: "12:00", factor: 0.982, btcFactor: 0.978 },
    { label: "16:00", factor: 0.991, btcFactor: 0.986 },
    { label: "20:00", factor: 0.996, btcFactor: 0.992 },
    { label: "Now", factor: 1.0, btcFactor: 1.0 },
  ],
  "1W": [
    { label: "Mon", factor: 0.922, btcFactor: 0.935 },
    { label: "Tue", factor: 0.938, btcFactor: 0.946 },
    { label: "Wed", factor: 0.931, btcFactor: 0.94 },
    { label: "Thu", factor: 0.954, btcFactor: 0.958 },
    { label: "Fri", factor: 0.976, btcFactor: 0.972 },
    { label: "Sat", factor: 0.988, btcFactor: 0.986 },
    { label: "Sun", factor: 1.0, btcFactor: 1.0 },
  ],
  "1M": [
    { label: "Nov 20", factor: 0.842, btcFactor: 0.865 },
    { label: "Nov 25", factor: 0.868, btcFactor: 0.882 },
    { label: "Nov 30", factor: 0.895, btcFactor: 0.904 },
    { label: "Dec 05", factor: 0.918, btcFactor: 0.922 },
    { label: "Dec 10", factor: 0.944, btcFactor: 0.951 },
    { label: "Dec 14", factor: 0.978, btcFactor: 0.98 },
    { label: "Dec 18", factor: 1.0, btcFactor: 1.0 },
  ],
  "1Y": [
    { label: "Feb", factor: 0.58, btcFactor: 0.62 },
    { label: "Apr", factor: 0.66, btcFactor: 0.69 },
    { label: "Jun", factor: 0.64, btcFactor: 0.68 },
    { label: "Aug", factor: 0.75, btcFactor: 0.78 },
    { label: "Oct", factor: 0.88, btcFactor: 0.89 },
    { label: "Dec", factor: 1.0, btcFactor: 1.0 },
  ],
};

export function buildPortfolioSeries(
  totalUsd: number,
  range: PortfolioRangeId
): PortfolioPoint[] {
  const shape = RANGE_SERIES_FACTORS[range];
  const baseStart = totalUsd * shape[0].factor;
  return shape.map((pt) => {
    const val = Math.round(totalUsd * pt.factor);
    const btcVal = Math.round(totalUsd * pt.btcFactor);
    return {
      label: pt.label,
      valueUsd: val,
      btcBenchmarkUsd: btcVal,
      pnlUsd: Math.round(val - baseStart),
    };
  });
}

export const INITIAL_ONCHAIN_TXS: OnChainTxRow[] = [
  {
    id: "tx-1",
    kind: "swap",
    title: "Swapped USDC → SOL",
    subtitle: "Jupiter Aggregator · Solana",
    amountLabel: "+42.5 SOL",
    usdLabel: "$9,554",
    positive: true,
    timeAgo: "4m ago",
  },
  {
    id: "tx-2",
    kind: "yield",
    title: "Vault Yield Harvested",
    subtitle: "Aave v3 · Arbitrum",
    amountLabel: "+184.2 USDC",
    usdLabel: "$184",
    positive: true,
    timeAgo: "38m ago",
  },
  {
    id: "tx-3",
    kind: "stake",
    title: "Staked ETH Validator",
    subtitle: "Lido Staked · Ethereum",
    amountLabel: "4.0 ETH",
    usdLabel: "$14,240",
    positive: true,
    timeAgo: "2h ago",
  },
  {
    id: "tx-4",
    kind: "bridge",
    title: "Bridged USDC → Arbitrum",
    subtitle: "Circle CCTP · Instant",
    amountLabel: "$12,000",
    usdLabel: "$0.18 fee",
    positive: false,
    timeAgo: "5h ago",
  },
];
