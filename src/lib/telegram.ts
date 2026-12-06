// Browser helpers around the Telegram Mini App SDK and Adsgram.
type TgUser = { language_code?: string; allows_write_to_pm?: boolean };
type WebApp = {
  initDataUnsafe?: { user?: TgUser };
  ready?: () => void;
  expand?: () => void;
  openTelegramLink?: (url: string) => void;
  HapticFeedback?: { notificationOccurred: (t: "success" | "error" | "warning") => void };
};

export function webApp(): WebApp | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp ?? null;
}

/** User's language only once they pressed Start in the bot (write access granted); otherwise null → English. */
export function telegramLanguage(): string | null {
  const u = webApp()?.initDataUnsafe?.user;
  if (!u?.allows_write_to_pm) return null;
  return u.language_code ?? null;
}

export function openTelegram(url: string) {
  const w = webApp();
  if (w?.openTelegramLink) w.openTelegramLink(url);
  else window.open(url, "_blank", "noopener");
}

export const ADSGRAM_BLOCK_ID = "int-64014";
type AdsgramSdk = { init: (o: { blockId: string }) => { show: () => Promise<{ done: boolean; error?: boolean }> } };

export async function showAdsgramAd(): Promise<void> {
  const sdk = (window as unknown as { Adsgram?: AdsgramSdk }).Adsgram;
  if (!sdk) throw new Error("ad_unavailable");
  const res = await sdk.init({ blockId: ADSGRAM_BLOCK_ID }).show();
  if (!res.done || res.error) throw new Error("ad_skipped");
}
