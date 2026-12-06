import { createServerFn } from "@tanstack/react-start";

export type CoinPrice = { usd: number; change24h: number };
export type Prices = { anime: CoinPrice | null; gram: CoinPrice | null; updatedAt: number };

// CoinGecko ids: ANIME = "anime", GRAM (prev. Toncoin) = "the-open-network".
export const getPrices = createServerFn({ method: "GET" }).handler(async (): Promise<Prices> => {
  const pick = (v: unknown): CoinPrice | null => {
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    const usd = o["usd"];
    const ch = o["usd_24h_change"];
    return typeof usd === "number" ? { usd, change24h: typeof ch === "number" ? ch : 0 } : null;
  };
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=anime,the-open-network&vs_currencies=usd&include_24hr_change=true",
      { headers: { accept: "application/json" } },
    );
    if (!res.ok) throw new Error(`coingecko ${res.status}`);
    const j = (await res.json()) as Record<string, unknown>;
    return { anime: pick(j["anime"]), gram: pick(j["the-open-network"]), updatedAt: Date.now() };
  } catch (e) {
    console.error("price fetch failed", e);
    return { anime: null, gram: null, updatedAt: Date.now() };
  }
});
