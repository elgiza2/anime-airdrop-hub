import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowUpRight, Check, Lock, RefreshCw, ShieldCheck, TrendingDown, TrendingUp, Wallet, X,
} from "lucide-react";
import { getPrices, type CoinPrice } from "@/lib/prices.functions";
import { EthIcon, TonIcon } from "@/components/airdrop/NetworkIcons";
import animeCoin from "@/assets/coins/anime.webp";
import gramCoin from "@/assets/coins/gram.webp";
import nftArt from "@/assets/nft/nft-golden-core.jpg";

const pricesQuery = queryOptions({
  queryKey: ["prices"],
  queryFn: () => getPrices(),
  refetchInterval: 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Airdrop — اسحب ANIME و GRAM" },
      { name: "description", content: "رصيدك من الإيردروب مع سحب ANIME على إيثريوم و GRAM على TON." },
      { property: "og:title", content: "Airdrop — اسحب ANIME و GRAM" },
      { property: "og:description", content: "رصيدك من الإيردروب مع سحب ANIME على إيثريوم و GRAM على TON." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.prefetchQuery(pricesQuery),
  component: Airdrop,
});

type CoinKey = "anime" | "gram";
type Coin = {
  key: CoinKey; symbol: string; name: string; img: string;
  network: "Ethereum" | "TON"; balance: number; minWithdraw: number;
};

// Demo balances until the database is connected.
const COINS: Coin[] = [
  { key: "anime", symbol: "ANIME", name: "Animecoin", img: animeCoin, network: "Ethereum", balance: 12500, minWithdraw: 1000 },
  { key: "gram", symbol: "GRAM", name: "Gram", img: gramCoin, network: "TON", balance: 48.5, minWithdraw: 5 },
];

const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { maximumFractionDigits: d });
const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 6 : 2 });

function Airdrop() {
  const { data: prices, isFetching, refetch } = useQuery(pricesQuery);
  const [hasNft, setHasNft] = useState(false);
  const [active, setActive] = useState<Coin | null>(null);

  const priceOf = (k: CoinKey): CoinPrice | null => (prices ? prices[k] : null);
  const total = COINS.reduce((s, c) => s + c.balance * (priceOf(c.key)?.usd ?? 0), 0);

  return (
    <main className="min-h-screen bg-background text-foreground" style={{ backgroundImage: "var(--glow)" }}>
      <div className="mx-auto max-w-md px-4 pb-12 pt-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Wallet className="size-5" />
            </div>
            <h1 className="text-lg font-bold">Airdrop</h1>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground"
          >
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            تحديث الأسعار
          </button>
        </header>

        <section className="mt-6 rounded-3xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">إجمالي الرصيد</p>
          <p className="mt-1 text-4xl font-bold tracking-tight" dir="ltr">{prices ? usd(total) : "—"}</p>
          <p className="mt-2 text-xs text-muted-foreground">الأسعار مباشرة من CoinGecko · تتحدث كل دقيقة</p>
        </section>

        <section className="mt-4 space-y-3">
          {COINS.map((c) => {
            const p = priceOf(c.key);
            const up = (p?.change24h ?? 0) >= 0;
            return (
              <div key={c.key} className="rounded-3xl border border-border bg-card p-4">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <img src={c.img} alt={c.symbol} width={48} height={48} className="size-12 rounded-full" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{c.symbol}</span>
                      <NetworkBadge network={c.network} />
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground" dir="ltr">
                      <span>{p ? usd(p.usd) : "—"}</span>
                      {p && (
                        <span className={`flex items-center gap-0.5 ${up ? "text-success" : "text-destructive"}`}>
                          {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                          {fmt(Math.abs(p.change24h))}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-left" dir="ltr">
                    <p className="font-bold">{fmt(c.balance)}</p>
                    <p className="text-xs text-muted-foreground">{p ? usd(c.balance * p.usd) : "—"}</p>
                  </div>
                </div>
                <button
                  onClick={() => setActive(c)}
                  disabled={!hasNft}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground transition disabled:bg-secondary disabled:text-muted-foreground"
                >
                  {hasNft ? <ArrowUpRight className="size-4" /> : <Lock className="size-4" />}
                  سحب {c.symbol} على شبكة {c.network === "Ethereum" ? "إيثريوم" : "TON"}
                </button>
              </div>
            );
          })}
        </section>

        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">شرط السحب</h2>
          <div className="overflow-hidden rounded-3xl border border-border bg-card">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4">
              <img src={nftArt} alt="Golden Core NFT" width={80} height={80} className="size-20 rounded-2xl object-cover" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`grid size-5 place-items-center rounded-full ${hasNft ? "bg-success text-primary-foreground" : "border border-border"}`}>
                    {hasNft && <Check className="size-3" />}
                  </span>
                  <p className="font-bold">شراء NFT</p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  امتلك NFT واحد على الأقل لفتح سحب كل عملاتك.
                </p>
              </div>
            </div>
            <div className="border-t border-border p-4">
              {hasNft ? (
                <p className="flex items-center justify-center gap-2 text-sm font-semibold text-success">
                  <ShieldCheck className="size-4" /> الشرط مكتمل — السحب مفتوح
                </p>
              ) : (
                <button
                  onClick={() => setHasNft(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-primary py-3 text-sm font-bold text-primary"
                >
                  <TonIcon className="size-4" /> اشترِ NFT الآن
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      {active && <WithdrawSheet coin={active} price={priceOf(active.key)} onClose={() => setActive(null)} />}
    </main>
  );
}

function NetworkBadge({ network }: { network: Coin["network"] }) {
  const eth = network === "Ethereum";
  return (
    <span className={`flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium ${eth ? "text-eth" : "text-ton"}`}>
      {eth ? <EthIcon className="h-3 w-3" /> : <TonIcon className="size-3" />}
      {network}
    </span>
  );
}

const ETH_RE = /^0x[a-fA-F0-9]{40}$/;
const TON_RE = /^(?:[EU]Q[A-Za-z0-9_-]{46}|-?[01]:[a-fA-F0-9]{64})$/;

function WithdrawSheet({ coin, price, onClose }: { coin: Coin; price: CoinPrice | null; onClose: () => void }) {
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [done, setDone] = useState(false);
  const eth = coin.network === "Ethereum";
  const n = Number(amount);
  const addrOk = (eth ? ETH_RE : TON_RE).test(address.trim());
  const amtOk = n >= coin.minWithdraw && n <= coin.balance;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={coin.img} alt="" className="size-8 rounded-full" />
            <h3 className="font-bold">سحب {coin.symbol}</h3>
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="grid size-8 place-items-center rounded-full bg-secondary">
            <X className="size-4" />
          </button>
        </div>

        {done ? (
          <div className="py-10 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-success text-primary-foreground">
              <Check className="size-7" />
            </div>
            <p className="mt-4 font-bold">تم إرسال طلب السحب</p>
            <p className="mt-1 text-sm text-muted-foreground">ستصلك العملات على شبكة {coin.network}</p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className={`flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm ${eth ? "text-eth" : "text-ton"}`}>
              {eth ? <EthIcon className="h-4 w-4" /> : <TonIcon className="size-4" />}
              <span className="font-semibold">الشبكة: {coin.network}</span>
            </div>
            <label className="block">
              <span className="text-xs text-muted-foreground">عنوان المحفظة ({eth ? "يبدأ بـ 0x" : "عنوان TON"})</span>
              <input
                dir="ltr" value={address} onChange={(e) => setAddress(e.target.value)}
                placeholder={eth ? "0x…" : "UQ…"}
                className="mt-1 w-full rounded-2xl border border-input bg-background px-4 py-3 font-mono text-sm outline-hidden focus:border-ring"
              />
              {address && !addrOk && <span className="mt-1 block text-xs text-destructive">العنوان غير صحيح لشبكة {coin.network}</span>}
            </label>
            <label className="block">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>الكمية</span>
                <button type="button" onClick={() => setAmount(String(coin.balance))} className="font-semibold text-primary">
                  الكل: {fmt(coin.balance)}
                </button>
              </div>
              <input
                dir="ltr" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
                className="mt-1 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-hidden focus:border-ring"
              />
              <span className="mt-1 block text-xs text-muted-foreground">
                الحد الأدنى {fmt(coin.minWithdraw)} {coin.symbol}
                {price && n > 0 ? ` · ≈ ${usd(n * price.usd)}` : ""}
              </span>
            </label>
            <button
              disabled={!addrOk || !amtOk}
              onClick={() => setDone(true)}
              className="w-full rounded-2xl bg-primary py-3.5 text-sm font-bold text-primary-foreground disabled:opacity-40"
            >
              تأكيد السحب
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
