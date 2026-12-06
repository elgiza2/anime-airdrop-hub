import { describe, expect, it } from "vitest";
import { AD_REWARD_USD, TASK_REWARD_USD, usdToAnime } from "@/lib/rewards";

describe("rewards", () => {
  it("task pays $2 of ANIME", () => expect(usdToAnime(TASK_REWARD_USD, 0.002)).toBe(1000));
  it("ad pays $0.5 of ANIME", () => expect(usdToAnime(AD_REWARD_USD, 0.002)).toBe(250));
  it("no price → no reward", () => expect(usdToAnime(2, null)).toBe(0));
});

import { NFT_PRICE_TON, publicManifestOrigin, tonToNano } from "@/lib/nft-payment";
describe("nft price", () => {
  it("costs 5 TON", () => expect(tonToNano(NFT_PRICE_TON)).toBe("5000000000"));
});
describe("TON Connect manifest", () => {
  it("uses the public dev host from an editor preview", () => {
    expect(publicManifestOrigin({
      hostname: "id-preview--c69874c0-7014-43a5-b601-044355ac11fa.lovable.app",
      origin: "https://id-preview--c69874c0-7014-43a5-b601-044355ac11fa.lovable.app",
    })).toBe("https://project--c69874c0-7014-43a5-b601-044355ac11fa-dev.lovable.app");
  });
  it("keeps the published origin unchanged", () => {
    expect(publicManifestOrigin({ hostname: "airdrop.example.com", origin: "https://airdrop.example.com" })).toBe("https://airdrop.example.com");
  });
});
