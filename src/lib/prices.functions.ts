import { createServerFn } from "@tanstack/react-start";
import { hasPrice, type CoinPrice, type Prices } from "@/lib/prices";

export type { CoinPrice, Prices } from "@/lib/prices";

// CoinGecko ids: ANIME = "anime", GRAM (prev. Toncoin) = "the-open-network".
const COINGECKO_URL = "https://api.coingecko.com/api/v3/simple/price?ids=anime,the-open-network&vs_currencies=usd&include_24hr_change=true";
let lastKnownPrices: Prices | null = null;

export async function fetchPrices(): Promise<Prices> {
  const pick = (v: unknown): CoinPrice | null => {
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    const usd = o["usd"];
    const ch = o["usd_24h_change"];
    return typeof usd === "number" && Number.isFinite(usd)
      ? { usd, change24h: typeof ch === "number" && Number.isFinite(ch) ? ch : 0 }
      : null;
  };
  try {
    const res = await fetch(COINGECKO_URL, {
      headers: { accept: "application/json" },
      redirect: "manual",
    });
    if (!res.ok) throw new Error(`coingecko ${res.status}`);
    const j = (await res.json()) as Record<string, unknown>;
    const latest: Prices = {
      anime: pick(j["anime"]),
      gram: pick(j["the-open-network"]),
      updatedAt: Date.now(),
      source: "live",
    };
    if (!hasPrice(latest)) throw new Error("coingecko returned no prices");
    const merged: Prices = {
      anime: latest.anime ?? lastKnownPrices?.anime ?? null,
      gram: latest.gram ?? lastKnownPrices?.gram ?? null,
      updatedAt: latest.updatedAt,
      source: latest.anime && latest.gram ? "live" : "cache",
    };
    lastKnownPrices = merged;
    return merged;
  } catch (e) {
    console.error("price fetch failed", e);
    return lastKnownPrices
      ? { ...lastKnownPrices, source: "cache" }
      : { anime: null, gram: null, updatedAt: Date.now(), source: "cache" };
  }
}

export const getPrices = createServerFn({ method: "GET" }).handler(fetchPrices);
