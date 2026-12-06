import { useEffect, useState } from "react";
import { Check, Gem, Loader2, Wallet, X, type ChevronLeft } from "lucide-react";
import { DICTS } from "@/lib/i18n";
import { connectNftWallet, NFT_PRICE_TON, payForNft, watchNftWallet } from "@/lib/nft-payment";
import { webApp } from "@/lib/telegram";
import { TonIcon } from "@/components/airdrop/NetworkIcons";
import wings from "@/assets/nft/nft-wings.jpg";
import scout from "@/assets/nft/nft-scout-flight.jpg";
import colossal from "@/assets/nft/nft-colossal.jpg";
import golden from "@/assets/nft/nft-golden-core.jpg";

const STARS = Array.from({ length: 60 }, (_, i) => {
  const random = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    x: +(random(1) * 100).toFixed(3), y: +(random(2) * 100).toFixed(3),
    size: +(1 + random(3) * 2.2).toFixed(2), delay: +(random(4) * 2.6).toFixed(2),
  };
});
const DESIGNS = [
  { image: wings, rarity: "common", label: "أجنحة الحرية" },
  { image: scout, rarity: "rare", label: "كشّاف السماء" },
  { image: colossal, rarity: "epic", label: "عملاق القمر الأحمر" },
  { image: golden, rarity: "legendary", label: "القلب الذهبي" },
] as const;
const RARITY = {
  common: "عادي", rare: "نادر", epic: "أسطوري", legendary: "خرافي",
} as const;
const RARITY_CLASS = {
  common: "text-rarity-common border-rarity-common/50",
  rare: "text-rarity-rare border-rarity-rare/50",
  epic: "text-rarity-epic border-rarity-epic/50",
  legendary: "text-rarity-legendary border-rarity-legendary/60",
} as const;

type Props = {
  t: (typeof DICTS)["en"];
  Chevron: typeof ChevronLeft;
  onBack: () => void;
  onClose: () => void;
  onPaid: () => void;
};

export function NftExperience({ t, Chevron, onBack, onClose, onPaid }: Props) {
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void watchNftWallet((value) => { if (!disposed) setConnected(value); })
      .then((off) => { if (disposed) off(); else unsubscribe = off; })
      .catch(() => { if (!disposed) setError(t.payFail); });
    return () => { disposed = true; unsubscribe?.(); };
  }, [t.payFail]);

  const buy = async () => {
    setBusy(true);
    setError("");
    try {
      if (!connected) {
        await connectNftWallet();
        return;
      }
      await payForNft();
      webApp()?.HapticFeedback?.notificationOccurred("success");
      onPaid();
    } catch {
      setError(t.payFail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dark nft-scope fixed inset-0 z-50 overflow-y-auto nft-night text-foreground" role="dialog" aria-modal="true" aria-label={t.nftPageTitle}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {STARS.map((star, i) => (
          <span key={i} className="nft-star" style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s` }} />
        ))}
      </div>

      <div className="relative mx-auto min-h-full max-w-md px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <header className="flex items-center justify-between">
          <button type="button" onClick={onBack} aria-label={t.back} className="glass grid size-10 place-items-center rounded-full text-foreground">
            <Chevron className="size-5" />
          </button>
          <h2 className="text-xl font-extrabold">{t.nftPageTitle}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="glass grid size-10 place-items-center rounded-full text-foreground">
            <X className="size-4" />
          </button>
        </header>

        <section className="nft-card-in mx-auto mt-4 w-full max-w-[12rem]">
          <div className="pass-frame nft-float rounded-[1.4rem] p-[2px]">
            <div className="nft-back relative flex aspect-[3/4] flex-col items-center justify-center overflow-hidden rounded-[1.3rem]">
              <div className="pass-shine pointer-events-none absolute inset-0" />
              <Gem className="size-16 text-accent" strokeWidth={1.4} />
              <p className="pass-number mt-2 text-6xl font-extrabold">?</p>
              <p className="mt-2 px-4 text-center text-xs text-foreground/70">{t.nftRandom}</p>
            </div>
          </div>
        </section>

        <p className="mx-auto mt-4 max-w-xs text-center text-xs leading-relaxed text-foreground/65">{t.nftBody}</p>

        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs text-foreground/65">
            <span>{t.nftCollection}</span><span dir="ltr">4 NFTs</span>
          </div>
          <div className="grid grid-cols-4 gap-2" dir="ltr">
            {DESIGNS.map((design) => (
              <div key={design.label} className={`overflow-hidden rounded-xl border bg-background/40 ${RARITY_CLASS[design.rarity]}`}>
                <img src={design.image} alt={design.label} width={816} height={816} className="aspect-square w-full object-cover" loading="lazy" />
                <p className="py-1 text-center text-[0.6rem] font-semibold">{RARITY[design.rarity]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass mt-4 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-foreground/60">{t.nftPrice}</p>
              <p dir="ltr" className="mt-0.5 flex items-center gap-1.5 text-xl font-extrabold text-accent"><TonIcon className="size-5" /> {NFT_PRICE_TON} TON</p>
            </div>
            {connected && <span className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-[0.65rem] font-semibold text-accent"><Check className="size-3" />{t.walletConnected}</span>}
          </div>
          <button type="button" onClick={buy} disabled={busy} className="btn-cta mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold disabled:opacity-60">
            {busy ? <Loader2 className="size-4 animate-spin" /> : connected ? <TonIcon className="size-4" /> : <Wallet className="size-4" />}
            {busy ? t.loading : connected ? `${t.buyNft} · ${NFT_PRICE_TON} TON` : t.connectWallet}
          </button>
          <p className="mt-2 text-center text-[0.68rem] leading-relaxed text-foreground/55">{t.walletHint}</p>
          {error && <p className="mt-2 text-center text-xs text-destructive">{error}</p>}
        </section>
      </div>
    </div>
  );
}
