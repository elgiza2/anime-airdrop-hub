// NFT purchase: 5 TON sent through TON Connect to the owner's wallet.
export const NFT_PRICE_TON = 5;
export const NFT_PAY_ADDRESS = "UQAp1QxnLJ2z44IooUovvtVShw7hJBEdxCRV3RlbCYC3D8qj";
export const tonToNano = (ton: number) => String(Math.round(ton * 1e9));

type UI = import("@tonconnect/ui").TonConnectUI;
let ui: UI | null = null;

async function getUi(): Promise<UI> {
  if (ui) return ui;
  const { TonConnectUI } = await import("@tonconnect/ui");
  ui = new TonConnectUI({ manifestUrl: `${window.location.origin}/api/public/tonconnect-manifest` });
  return ui;
}

/** Opens the wallet, then asks it to send 5 TON. Resolves when the wallet signs. */
export async function payForNft(): Promise<void> {
  const u = await getUi();
  if (!u.connected) {
    await u.openModal();
    await new Promise<void>((resolve, reject) => {
      const off = u.onStatusChange((w) => { if (w) { off(); stop(); resolve(); } });
      const stop = u.onModalStateChange((s) => {
        if (s.status === "closed" && !u.connected) { off(); stop(); reject(new Error("cancelled")); }
      });
    });
  }
  await u.sendTransaction({
    validUntil: Math.floor(Date.now() / 1000) + 600,
    messages: [{ address: NFT_PAY_ADDRESS, amount: tonToNano(NFT_PRICE_TON) }],
  });
}
