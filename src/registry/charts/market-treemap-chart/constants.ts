import type {
  LayoutRect,
  MarketUniverseConfig,
  MarketUniverseId,
  TreemapTimeframeId,
} from "./types";

export const UNIVERSE_LIST: MarketUniverseId[] = ["equities", "crypto", "ai"];
export const TIMEFRAME_LIST: TreemapTimeframeId[] = ["1D", "1W", "1M"];

export const MARKET_UNIVERSES: Record<MarketUniverseId, MarketUniverseConfig> = {
  equities: {
    id: "equities",
    label: "Equities",
    subtitle: "S&P 500 Mega-Cap Live Map",
    sectors: [
      {
        id: "semis",
        label: "Semiconductors",
        tickers: [
          { symbol: "NVDA", name: "NVIDIA Corp.", sectorId: "semis", marketCapB: 3480, price: 142.8, changes: { "1D": 4.42, "1W": 8.9, "1M": 16.4 }, volumeB: 41.2 },
          { symbol: "AVGO", name: "Broadcom Inc.", sectorId: "semis", marketCapB: 1080, price: 231.4, changes: { "1D": 2.68, "1W": 5.4, "1M": 11.2 }, volumeB: 8.6 },
          { symbol: "TSM", name: "TSMC", sectorId: "semis", marketCapB: 1020, price: 197.5, changes: { "1D": 1.94, "1W": 3.8, "1M": 9.1 }, volumeB: 6.4 },
          { symbol: "AMD", name: "Adv. Micro Devices", sectorId: "semis", marketCapB: 265, price: 163.2, changes: { "1D": -1.45, "1W": -2.8, "1M": 4.2 }, volumeB: 7.9 },
          { symbol: "INTC", name: "Intel Corp.", sectorId: "semis", marketCapB: 108, price: 24.15, changes: { "1D": -3.18, "1W": -5.6, "1M": -8.4 }, volumeB: 3.1 },
        ],
      },
      {
        id: "bigtech",
        label: "Big Tech",
        tickers: [
          { symbol: "AAPL", name: "Apple Inc.", sectorId: "bigtech", marketCapB: 3560, price: 234.6, changes: { "1D": 1.24, "1W": 2.9, "1M": 6.1 }, volumeB: 14.8 },
          { symbol: "MSFT", name: "Microsoft Corp.", sectorId: "bigtech", marketCapB: 3290, price: 442.1, changes: { "1D": 1.86, "1W": 4.1, "1M": 7.8 }, volumeB: 12.1 },
          { symbol: "GOOGL", name: "Alphabet Inc.", sectorId: "bigtech", marketCapB: 2340, price: 189.4, changes: { "1D": 0.62, "1W": 1.8, "1M": 5.4 }, volumeB: 9.2 },
          { symbol: "META", name: "Meta Platforms", sectorId: "bigtech", marketCapB: 1580, price: 621.8, changes: { "1D": 3.12, "1W": 6.2, "1M": 12.9 }, volumeB: 10.4 },
        ],
      },
      {
        id: "commerce",
        label: "Consumer & Cloud",
        tickers: [
          { symbol: "AMZN", name: "Amazon.com", sectorId: "commerce", marketCapB: 2310, price: 219.7, changes: { "1D": 2.15, "1W": 4.6, "1M": 9.8 }, volumeB: 11.7 },
          { symbol: "TSLA", name: "Tesla Inc.", sectorId: "commerce", marketCapB: 1120, price: 348.5, changes: { "1D": -2.42, "1W": -4.1, "1M": 14.2 }, volumeB: 28.4 },
          { symbol: "NFLX", name: "Netflix Inc.", sectorId: "commerce", marketCapB: 390, price: 912.4, changes: { "1D": 1.48, "1W": 3.2, "1M": 8.6 }, volumeB: 4.1 },
        ],
      },
      {
        id: "finance",
        label: "Finance & Pay",
        tickers: [
          { symbol: "JPM", name: "JPMorgan Chase", sectorId: "finance", marketCapB: 690, price: 244.8, changes: { "1D": 0.84, "1W": 1.9, "1M": 4.5 }, volumeB: 3.9 },
          { symbol: "V", name: "Visa Inc.", sectorId: "finance", marketCapB: 615, price: 311.2, changes: { "1D": -0.58, "1W": 0.7, "1M": 3.2 }, volumeB: 2.8 },
          { symbol: "MA", name: "Mastercard", sectorId: "finance", marketCapB: 485, price: 526.4, changes: { "1D": 0.42, "1W": 1.4, "1M": 4.1 }, volumeB: 2.1 },
          { symbol: "GS", name: "Goldman Sachs", sectorId: "finance", marketCapB: 195, price: 598.1, changes: { "1D": -1.12, "1W": -1.6, "1M": 2.4 }, volumeB: 1.9 },
        ],
      },
    ],
  },
  crypto: {
    id: "crypto",
    label: "Crypto",
    subtitle: "Global Digital Assets Spot Map",
    sectors: [
      {
        id: "l1",
        label: "Layer 1 Networks",
        tickers: [
          { symbol: "BTC", name: "Bitcoin", sectorId: "l1", marketCapB: 1880, price: 94820, changes: { "1D": 3.45, "1W": 7.8, "1M": 19.2 }, volumeB: 52.4 },
          { symbol: "ETH", name: "Ethereum", sectorId: "l1", marketCapB: 428, price: 3560, changes: { "1D": 2.18, "1W": 5.2, "1M": 12.6 }, volumeB: 24.1 },
          { symbol: "SOL", name: "Solana", sectorId: "l1", marketCapB: 112, price: 224.8, changes: { "1D": 5.14, "1W": 11.4, "1M": 28.5 }, volumeB: 9.8 },
          { symbol: "SUI", name: "Sui Network", sectorId: "l1", marketCapB: 38, price: 3.84, changes: { "1D": -1.85, "1W": 4.2, "1M": 15.1 }, volumeB: 2.4 },
          { symbol: "AVAX", name: "Avalanche", sectorId: "l1", marketCapB: 24, price: 42.6, changes: { "1D": -2.64, "1W": -3.9, "1M": 6.4 }, volumeB: 1.3 },
        ],
      },
      {
        id: "defi",
        label: "DeFi & Oracles",
        tickers: [
          { symbol: "LINK", name: "Chainlink", sectorId: "defi", marketCapB: 28, price: 24.8, changes: { "1D": 3.92, "1W": 9.1, "1M": 22.4 }, volumeB: 1.9 },
          { symbol: "UNI", name: "Uniswap", sectorId: "defi", marketCapB: 14, price: 14.2, changes: { "1D": 1.15, "1W": 3.4, "1M": 9.8 }, volumeB: 0.8 },
          { symbol: "AAVE", name: "Aave Protocol", sectorId: "defi", marketCapB: 11, price: 342.5, changes: { "1D": 4.26, "1W": 10.2, "1M": 24.7 }, volumeB: 0.9 },
          { symbol: "MKR", name: "Maker", sectorId: "defi", marketCapB: 7, price: 1840, changes: { "1D": -1.42, "1W": -2.1, "1M": 3.1 }, volumeB: 0.4 },
        ],
      },
      {
        id: "ai-crypto",
        label: "AI & Compute",
        tickers: [
          { symbol: "TAO", name: "Bittensor", sectorId: "ai-crypto", marketCapB: 19, price: 584.2, changes: { "1D": 4.88, "1W": 12.6, "1M": 31.2 }, volumeB: 1.1 },
          { symbol: "RENDER", name: "Render Network", sectorId: "ai-crypto", marketCapB: 12, price: 9.42, changes: { "1D": 2.74, "1W": 6.8, "1M": 18.4 }, volumeB: 0.7 },
          { symbol: "FET", name: "ASI Alliance", sectorId: "ai-crypto", marketCapB: 9, price: 1.92, changes: { "1D": -3.12, "1W": -4.5, "1M": 5.2 }, volumeB: 0.6 },
        ],
      },
    ],
  },
  ai: {
    id: "ai",
    label: "AI & Cloud",
    subtitle: "Frontier AI & Developer Stack",
    sectors: [
      {
        id: "compute",
        label: "AI Silicon",
        tickers: [
          { symbol: "NVDA", name: "NVIDIA Corp.", sectorId: "compute", marketCapB: 3480, price: 142.8, changes: { "1D": 4.42, "1W": 8.9, "1M": 16.4 }, volumeB: 41.2 },
          { symbol: "AVGO", name: "Broadcom Inc.", sectorId: "compute", marketCapB: 1080, price: 231.4, changes: { "1D": 2.68, "1W": 5.4, "1M": 11.2 }, volumeB: 8.6 },
          { symbol: "ARM", name: "Arm Holdings", sectorId: "compute", marketCapB: 168, price: 158.9, changes: { "1D": 3.35, "1W": 7.1, "1M": 14.8 }, volumeB: 3.4 },
          { symbol: "SMCI", name: "Super Micro", sectorId: "compute", marketCapB: 54, price: 41.2, changes: { "1D": -3.84, "1W": -6.2, "1M": -11.5 }, volumeB: 4.8 },
        ],
      },
      {
        id: "infra",
        label: "Cloud & Models",
        tickers: [
          { symbol: "MSFT", name: "Microsoft Azure", sectorId: "infra", marketCapB: 3290, price: 442.1, changes: { "1D": 1.86, "1W": 4.1, "1M": 7.8 }, volumeB: 12.1 },
          { symbol: "ORCL", name: "Oracle Cloud", sectorId: "infra", marketCapB: 510, price: 184.6, changes: { "1D": 2.94, "1W": 6.4, "1M": 13.5 }, volumeB: 4.2 },
          { symbol: "PLTR", name: "Palantir AIP", sectorId: "infra", marketCapB: 175, price: 76.4, changes: { "1D": 5.12, "1W": 14.2, "1M": 32.8 }, volumeB: 8.9 },
          { symbol: "SNOW", name: "Snowflake", sectorId: "infra", marketCapB: 64, price: 178.2, changes: { "1D": -1.32, "1W": -2.4, "1M": 4.9 }, volumeB: 2.1 },
        ],
      },
      {
        id: "devtools",
        label: "Design & Dev Stack",
        tickers: [
          { symbol: "FADE", name: "Fade UI Studio", sectorId: "devtools", marketCapB: 420, price: 418.2, changes: { "1D": 4.16, "1W": 9.8, "1M": 21.4 }, volumeB: 6.2 },
          { symbol: "CRM", name: "Salesforce AI", sectorId: "devtools", marketCapB: 328, price: 342.1, changes: { "1D": 0.94, "1W": 2.1, "1M": 6.7 }, volumeB: 3.1 },
          { symbol: "NET", name: "Cloudflare", sectorId: "devtools", marketCapB: 46, price: 112.4, changes: { "1D": 2.38, "1W": 5.6, "1M": 12.1 }, volumeB: 1.4 },
          { symbol: "DDOG", name: "Datadog", sectorId: "devtools", marketCapB: 52, price: 151.8, changes: { "1D": -0.88, "1W": 1.2, "1M": 5.4 }, volumeB: 1.6 },
        ],
      },
    ],
  },
};

/**
 * Deterministic Bruls–Huizing–van Wijk Squarified Treemap Layout.
 * Returns normalized 0..100 percentage rects with clean, balanced aspect ratios.
 */
export function computeSquarifiedLayout<T>(
  items: { item: T; weight: number }[],
  bounds = { x: 0, y: 0, w: 100, h: 100 }
): LayoutRect<T>[] {
  const valid = items
    .filter((i) => i.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  if (valid.length === 0) return [];
  if (valid.length === 1) {
    return [{ item: valid[0].item, ...bounds }];
  }

  const totalWeight = valid.reduce((sum, i) => sum + i.weight, 0);
  const totalArea = bounds.w * bounds.h;
  const scaled = valid.map((entry) => ({
    item: entry.item,
    area: (entry.weight / totalWeight) * totalArea,
  }));

  const results: LayoutRect<T>[] = [];
  let rx = bounds.x;
  let ry = bounds.y;
  let rw = bounds.w;
  let rh = bounds.h;
  let remaining = [...scaled];

  const worstRatio = (row: typeof scaled, side: number) => {
    if (row.length === 0 || side <= 0) return Infinity;
    const sum = row.reduce((a, b) => a + b.area, 0);
    const maxA = Math.max(...row.map((r) => r.area));
    const minA = Math.min(...row.map((r) => r.area));
    const sideSq = side * side;
    return Math.max((sideSq * maxA) / (sum * sum), (sum * sum) / (sideSq * minA));
  };

  while (remaining.length > 0) {
    const horizontal = rw >= rh;
    const shortSide = Math.min(rw, rh);
    const row: typeof scaled = [remaining.shift()!];

    while (remaining.length > 0) {
      const candidate = remaining[0];
      const nextRow = [...row, candidate];
      if (worstRatio(nextRow, shortSide) <= worstRatio(row, shortSide)) {
        row.push(remaining.shift()!);
      } else {
        break;
      }
    }

    const rowArea = row.reduce((a, b) => a + b.area, 0);
    if (horizontal) {
      const stripW = rh > 0 ? rowArea / rh : 0;
      let cy = ry;
      for (const entry of row) {
        const ch = stripW > 0 ? entry.area / stripW : 0;
        results.push({ item: entry.item, x: rx, y: cy, w: stripW, h: ch });
        cy += ch;
      }
      rx += stripW;
      rw = Math.max(0, rw - stripW);
    } else {
      const stripH = rw > 0 ? rowArea / rw : 0;
      let cx = rx;
      for (const entry of row) {
        const cw = stripH > 0 ? entry.area / stripH : 0;
        results.push({ item: entry.item, x: cx, y: ry, w: cw, h: stripH });
        cx += cw;
      }
      ry += stripH;
      rh = Math.max(0, rh - stripH);
    }
  }

  return results;
}
