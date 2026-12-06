export type CoinPrice = { usd: number; change24h: number };
export type Prices = {
  anime: CoinPrice | null;
  gram: CoinPrice | null;
  updatedAt: number;
  source: "live" | "cache";
};

export const PRICE_CACHE_KEY = "airdrop:last-known-prices:v1";

export function hasPrice(prices: Prices | null): prices is Prices {
  return Boolean(prices?.anime || prices?.gram);
}

export function isCachedPrices(value: unknown): value is Prices {
  if (!value || typeof value !== "object") return false;
  const prices = value as Record<string, unknown>;
  const coinIsValid = (coin: unknown) => {
    if (coin === null) return true;
    if (!coin || typeof coin !== "object") return false;
    const price = coin as Record<string, unknown>;
    return typeof price["usd"] === "number" && Number.isFinite(price["usd"])
      && typeof price["change24h"] === "number" && Number.isFinite(price["change24h"]);
  };
  return coinIsValid(prices["anime"]) && coinIsValid(prices["gram"])
    && typeof prices["updatedAt"] === "number" && Number.isFinite(prices["updatedAt"])
    && (prices["source"] === "live" || prices["source"] === "cache");
}

export function withCachedPrices(latest: Prices, cached: Prices | null): Prices {
  if (!hasPrice(cached)) return latest;
  const anime = latest.anime ?? cached.anime;
  const gram = latest.gram ?? cached.gram;
  const completeLive = latest.source === "live" && Boolean(latest.anime && latest.gram);
  const completeCached = latest.source === "cache" && Boolean(latest.anime && latest.gram);
  return {
    anime,
    gram,
    updatedAt: completeLive || completeCached ? latest.updatedAt : cached.updatedAt,
    source: completeLive ? "live" : "cache",
  };
}
