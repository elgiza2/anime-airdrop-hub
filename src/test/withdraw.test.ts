import { describe, expect, it } from "vitest";
import { isWithdrawAmountValid } from "@/lib/withdraw";

describe("withdrawal amount", () => {
  it("allows 1 ANIME with no minimum", () => {
    expect(isWithdrawAmountValid(1, 12_500)).toBe(true);
  });

  it("allows 0.1 GRAM with no minimum", () => {
    expect(isWithdrawAmountValid(0.1, 48.5)).toBe(true);
  });

  it("rejects zero and negative amounts", () => {
    expect(isWithdrawAmountValid(0, 48.5)).toBe(false);
    expect(isWithdrawAmountValid(-1, 48.5)).toBe(false);
  });

  it("rejects an amount above the available balance", () => {
    expect(isWithdrawAmountValid(49, 48.5)).toBe(false);
  });
});
