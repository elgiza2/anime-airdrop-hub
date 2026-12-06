// NFT purchase: 5 TON sent through TON Connect to the owner's wallet.
export const NFT_PRICE_TON = 5;
export const NFT_PAY_ADDRESS = "UQAp1QxnLJ2z44IooUovvtVShw7hJBEdxCRV3RlbCYC3D8qj";
export const tonToNano = (ton: number) => String(Math.round(ton * 1e9));

type UI = import("@tonconnect/ui").TonConnectUI;
let instance: Promise<UI> | null = null;

/** Editor previews require login; wallets use the public project host instead. */
export function publicManifestOrigin(location: { hostname: string; origin: string }): string {
  const preview = location.hostname.match(/^id-preview--([0-9a-f-]{36})\.(.+)$/);
  if (preview) return `https://project--${preview[1]}-dev.${preview[2]}`;
  const sandbox = location.hostname.match(/^([0-9a-f-]{36})\.lovableproject\.com$/);
  if (sandbox) return `https://project--${sandbox[1]}-dev.lovable.app`;
  return location.origin;
}

function getUi(): Promise<UI> {
  if (typeof window === "undefined") return Promise.reject(new Error("TON Connect is browser-only"));
  if (!instance) {
    instance = import("@tonconnect/ui").then(({ TonConnectUI, THEME }) => {
      const ui = new TonConnectUI({
        manifestUrl: `${publicManifestOrigin(window.location)}/api/public/tonconnect-manifest`,
      });
      ui.uiOptions = { uiPreferences: { theme: THEME.DARK } };
      return ui;
    });
    instance.catch(() => { instance = null; });
  }
  return instance;
}

/** Opens the wallet selector and returns as soon as it is visible. */
export async function connectNftWallet(): Promise<void> {
  const ui = await getUi();
  if (!ui.connected) await ui.openModal();
}

/** Sends the payment only after a wallet has been connected by the user. */
export async function payForNft(): Promise<void> {
  const ui = await getUi();
  if (!ui.connected) throw new Error("wallet_not_connected");
  await ui.sendTransaction({
    validUntil: Math.floor(Date.now() / 1000) + 600,
    messages: [{ address: NFT_PAY_ADDRESS, amount: tonToNano(NFT_PRICE_TON) }],
  });
}

export async function watchNftWallet(callback: (connected: boolean) => void): Promise<() => void> {
  const ui = await getUi();
  callback(ui.connected);
  return ui.onStatusChange((wallet) => callback(Boolean(wallet)), () => callback(false));
}
