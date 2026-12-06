// Task rewards are priced in USD and paid in ANIME at the live price.
export const TASK_REWARD_USD = 2;
export const AD_REWARD_USD = 0.5;

export function usdToAnime(usd: number, animePriceUsd: number | null | undefined): number {
  if (!animePriceUsd || animePriceUsd <= 0) return 0;
  return Math.floor((usd / animePriceUsd) * 100) / 100;
}
