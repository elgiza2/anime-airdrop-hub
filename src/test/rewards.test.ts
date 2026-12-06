import { describe, expect, it } from "vitest";
import { AD_REWARD_USD, TASK_REWARD_USD, usdToAnime } from "@/lib/rewards";

describe("rewards", () => {
  it("task pays $2 of ANIME", () => expect(usdToAnime(TASK_REWARD_USD, 0.002)).toBe(1000));
  it("ad pays $0.5 of ANIME", () => expect(usdToAnime(AD_REWARD_USD, 0.002)).toBe(250));
  it("no price → no reward", () => expect(usdToAnime(2, null)).toBe(0));
});
