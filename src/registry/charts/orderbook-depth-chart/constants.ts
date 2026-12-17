import type { DepthZoomId, OrderbookPairConfig, OrderbookPairId, OrderLevel } from "./types";

export const PAIR_LIST: OrderbookPairId[] = ["BTC", "ETH", "SOL"];
export const DEPTH_ZOOMS: DepthZoomId[] = ["0.5%", "1%", "2%"];

export const ORDERBOOK_PAIRS: Record<OrderbookPairId, OrderbookPairConfig> = {
  BTC: {
    id: "BTC",
    symbol: "BTC / USD",
    name: "Bitcoin Spot",
    midPrice: 94820.5,
    priceDecimals: 1,
    sizeDecimals: 2,
    baseSpread: 4.2,
    baseDepth: 12.5,
    seed: 1.7,
  },
  ETH: {
    id: "ETH",
    symbol: "ETH / USD",
    name: "Ethereum Spot",
    midPrice: 3418.2,
    priceDecimals: 2,
    sizeDecimals: 1,
    baseSpread: 0.35,
    baseDepth: 145,
    seed: 4.3,
  },
  SOL: {
    id: "SOL",
    symbol: "SOL / USD",
    name: "Solana Spot",
    midPrice: 214.85,
    priceDecimals: 2,
    sizeDecimals: 0,
    baseSpread: 0.04,
    baseDepth: 1850,
    seed: 8.1,
  },
};

export function generateBookSide(
  cfg: OrderbookPairConfig,
  side: "bid" | "ask",
  zoom: DepthZoomId,
  tick: number,
  levels = 16
): OrderLevel[] {
  const zoomFactor = zoom === "0.5%" ? 0.005 : zoom === "1%" ? 0.01 : 0.02;
  const maxOffset = cfg.midPrice * zoomFactor;
  const halfSpread = cfg.baseSpread / 2;
  const out: OrderLevel[] = [];
  let cum = 0;

  for (let i = 0; i < levels; i++) {
    const frac = (i + 1) / levels;
    const dist = halfSpread + frac * maxOffset;
    const price = side === "bid" ? cfg.midPrice - dist : cfg.midPrice + dist;
    // Realistic lumpy orderbook with occasional whale walls
    const whale =
      (side === "bid" && i === 9) || (side === "ask" && i === 11) ? 2.45 : 1;
    const wave =
      0.7 +
      Math.abs(Math.sin((i + 1) * 1.4 + cfg.seed + (side === "ask" ? 2.2 : 0) + tick * 0.25)) *
        0.85;
    const size = Number((cfg.baseDepth * (0.45 + frac * 1.1) * wave * whale).toFixed(cfg.sizeDecimals));
    cum = Number((cum + size).toFixed(cfg.sizeDecimals));
    out.push({
      price: Number(price.toFixed(cfg.priceDecimals)),
      size,
      cumulative: cum,
    });
  }

  return out;
}
