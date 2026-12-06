import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchPrices } from "@/lib/prices.functions";
import { isCachedPrices, withCachedPrices, type Prices } from "@/lib/prices";

const live = (anime: number, gram: number): Prices => ({
  anime: { usd: anime, change24h: 2 },
  gram: { usd: gram, change24h: -1 },
  updatedAt: 100,
  source: "live",
});

function mockCoinGecko(body: unknown, ok = true) {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok, status: ok ? 200 : 503, json: async () => body })));
}

beforeEach(() => mockCoinGecko({ anime: { usd: 0.002, usd_24h_change: 2 }, "the-open-network": { usd: 1.8, usd_24h_change: -1 } }));
afterEach(() => vi.unstubAllGlobals());

describe("last known prices", () => {
  it("reuses the latest successful prices after a provider failure", async () => {
    const latest = await fetchPrices();
    vi.mocked(fetch).mockClear();
    mockCoinGecko({}, false);
    const fallback = await fetchPrices();
    expect(fallback.anime).toEqual(latest.anime);
    expect(fallback.gram).toEqual(latest.gram);
    expect(fallback.source).toBe("cache");
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("merges stored prices only for missing coins", () => {
    const cached = live(0.002, 1.8);
    const result = withCachedPrices({ ...cached, anime: null, updatedAt: 200, source: "cache" }, cached);
    expect(result.anime).toEqual(cached.anime);
    expect(result.gram).toEqual(cached.gram);
    expect(result.updatedAt).toBe(100);
    expect(result.source).toBe("cache");
  });

  it("keeps a complete server fallback labeled as cached", () => {
    const cached = live(0.002, 1.8);
    const result = withCachedPrices({ ...cached, source: "cache", updatedAt: 150 }, cached);
    expect(result.source).toBe("cache");
    expect(result.updatedAt).toBe(150);
  });

  it("accepts valid stored prices and rejects malformed values", () => {
    expect(isCachedPrices(live(0.002, 1.8))).toBe(true);
    expect(isCachedPrices({ ...live(0.002, 1.8), anime: { usd: "bad", change24h: 2 } })).toBe(false);
  });
});
