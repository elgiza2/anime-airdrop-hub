import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Wallet, ArrowUpRight, Check, ChevronLeft, ChevronRight, Loader2, Lock, PlayCircle, RefreshCw, X } from "lucide-react";
import { getPrices, type CoinPrice } from "@/lib/prices.functions";
import { EthIcon, TonIcon } from "@/components/airdrop/NetworkIcons";
import { DICTS, RTL, pickLang, type Lang } from "@/lib/i18n";
import { openTelegram, showAdsgramAd, telegramLanguage, webApp } from "@/lib/telegram";
import { NFT_PRICE_TON, payForNft } from "@/lib/nft-payment";
import { AD_REWARD_USD, TASK_REWARD_USD, usdToAnime } from "@/lib/rewards";
import animeCoin from "@/assets/coins/anime.webp";
import gramCoin from "@/assets/coins/gram.webp";
import nftArt from "@/assets/nft/nft-golden-core.jpg";

const pricesQuery = queryOptions({ queryKey: ["prices"], queryFn: () => getPrices(), refetchInterval: 60_000 });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Airdrop — ANIME & GRAM" },
      { name: "description", content: "Your airdrop balance: withdraw ANIME on Ethereum and GRAM on TON." },
      { property: "og:title", content: "Airdrop — ANIME & GRAM" },
      { property: "og:description", content: "Your airdrop balance: withdraw ANIME on Ethereum and GRAM on TON." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.prefetchQuery(pricesQuery),
  component: Airdrop,
});

type CoinKey = "anime" | "gram";
type Coin = { key: CoinKey; symbol: string; img: string; network: "Ethereum" | "TON"; minWithdraw: number };
const COINS: Coin[] = [
  { key: "anime", symbol: "ANIME", img: animeCoin, network: "Ethereum", minWithdraw: 1000 },
  { key: "gram", symbol: "GRAM", img: gramCoin, network: "TON", minWithdraw: 5 },
];
type Task = { id: string; label: "joinCeyo" | "joinLimi"; url: string; icon: string };
const TASKS: Task[] = [
  { id: "ceyo", label: "joinCeyo", url: "https://t.me/Ceyominibot?startapp", icon: "C" },
  { id: "limi", label: "joinLimi", url: "https://t.me/Limiappbot?startapp", icon: "L" },
];

const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { maximumFractionDigits: d });
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 6 : 2 });

function Airdrop() {
  const { data: prices, isFetching, refetch } = useQuery(pricesQuery);
  const [lang, setLang] = useState<Lang>("en");
  const t = DICTS[lang];
  const rtl = RTL.includes(lang);
  // Demo state until the database is connected.
  const [balances, setBalances] = useState<Record<CoinKey, number>>({ anime: 12500, gram: 48.5 });
  const [taskState, setTaskState] = useState<Record<string, "idle" | "started" | "done">>({});
  const [adBusy, setAdBusy] = useState(false);
  const [adMsg, setAdMsg] = useState("");
  const [active, setActive] = useState<Coin | null>(null);

  useEffect(() => {
    const w = webApp(); w?.ready?.(); w?.expand?.();
    const l = pickLang(telegramLanguage());
    setLang(l);
    document.documentElement.lang = l;
    document.documentElement.dir = RTL.includes(l) ? "rtl" : "ltr";
  }, []);

  const priceOf = (k: CoinKey): CoinPrice | null => (prices ? prices[k] : null);
  const animePrice = priceOf("anime")?.usd ?? null;
  const total = useMemo(() => COINS.reduce((s, c) => s + balances[c.key] * (priceOf(c.key)?.usd ?? 0), 0), [balances, prices]);
  const addAnime = (n: number) => setBalances((b) => ({ ...b, anime: Math.round((b.anime + n) * 100) / 100 }));

  const onTask = (task: Task) => {
    const st = taskState[task.id] ?? "idle";
    if (st === "idle") { openTelegram(task.url); setTaskState((s) => ({ ...s, [task.id]: "started" })); }
    else if (st === "started") { addAnime(usdToAnime(TASK_REWARD_USD, animePrice)); setTaskState((s) => ({ ...s, [task.id]: "done" })); webApp()?.HapticFeedback?.notificationOccurred("success"); }
  };
  const onAd = async () => {
    setAdBusy(true); setAdMsg("");
    try { await showAdsgramAd(); addAnime(usdToAnime(AD_REWARD_USD, animePrice)); webApp()?.HapticFeedback?.notificationOccurred("success"); }
    catch { setAdMsg(t.adFail); }
    finally { setAdBusy(false); }
  };
  const Chevron = rtl ? ChevronLeft : ChevronRight;

  return (
    <main dir={rtl ? "rtl" : "ltr"} className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-md px-5 pb-14 pt-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">Airdrop</h1>
          <button onClick={() => refetch()} aria-label={t.refresh} className="grid size-9 place-items-center rounded-full bg-card text-muted-foreground shadow-sm ring-1 ring-border">
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        </header>

        <section className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">{t.total}</p>
          <p className="mt-2 text-5xl font-semibold tracking-tight" dir="ltr">{prices ? usd(total) : "—"}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t.live}</p>
        </section>

        <section className="mt-8 overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border">
          {COINS.map((c, i) => {
            const p = priceOf(c.key); const up = (p?.change24h ?? 0) >= 0; const bal = balances[c.key];
            return (
              <div key={c.key} className={`p-4 ${i ? "border-t border-border" : ""}`}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <img src={c.img} alt={c.symbol} width={44} height={44} className="size-11 rounded-full" />
                  <div className="min-w-0">
                    <p className="font-semibold">{c.symbol}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {p ? usd(p.usd) : "—"}{" "}
                      {p && <span className={up ? "text-success" : "text-destructive"}>{up ? "+" : "−"}{fmt(Math.abs(p.change24h))}%</span>}
                    </p>
                  </div>
                  <div className="text-end" dir="ltr">
                    <p className="font-semibold">{fmt(bal)}</p>
                    <p className="text-xs text-muted-foreground">{p ? usd(bal * p.usd) : "—"}</p>
                  </div>
                </div>
                <button onClick={() => setActive(c)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground active:scale-[0.99]">
                  <ArrowUpRight className="size-4" /> {t.withdraw} {c.symbol}
                  <span className="opacity-60">·</span>
                  {c.network === "Ethereum" ? <EthIcon className="h-3.5 w-3.5" /> : <TonIcon className="size-4" />}
                  <span className="opacity-80">{c.network}</span>
                </button>
              </div>
            );
          })}
        </section>

        <section className="mt-8">
          <h2 className="text-base font-semibold">{t.tasks}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.earn}</p>
          <div className="mt-3 overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border">
            {TASKS.map((task, i) => {
              const st = taskState[task.id] ?? "idle";
              return (
                <div key={task.id} className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 ${i ? "border-t border-border" : ""}`}>
                  <div className="grid size-11 place-items-center rounded-2xl bg-secondary text-base font-bold">{task.icon}</div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t[task.label]}</p>
                    <Reward usdAmt={TASK_REWARD_USD} price={animePrice} />
                  </div>
                  <ActionBtn state={st} onClick={() => onTask(task)} labels={{ idle: t.start, started: t.claim, done: t.done }} />
                </div>
              );
            })}
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border p-4">
              <div className="grid size-11 place-items-center rounded-2xl bg-secondary"><PlayCircle className="size-5" /></div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{t.watchAd}</p>
                <Reward usdAmt={AD_REWARD_USD} price={animePrice} suffix={t.perAd} />
                {adMsg && <p className="text-xs text-destructive">{adMsg}</p>}
              </div>
              <button onClick={onAd} disabled={adBusy} className="flex h-9 min-w-20 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-50">
                {adBusy ? <Loader2 className="size-4 animate-spin" /> : t.start}
              </button>
            </div>
          </div>
        </section>
      </div>

      {active && (
        <WithdrawSheet key={active.key} coin={active} balance={balances[active.key]} price={priceOf(active.key)} t={t} Chevron={Chevron} onClose={() => setActive(null)} />
      )}
    </main>
  );
}

function Reward({ usdAmt, price, suffix }: { usdAmt: number; price: number | null; suffix?: string }) {
  return (
    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground" dir="ltr">
      <img src={animeCoin} alt="" className="size-3.5 rounded-full" />
      +{price ? fmt(usdToAnime(usdAmt, price), 0) : "…"} ANIME <span className="opacity-70">(${usdAmt})</span>
      {suffix && <span className="opacity-70"> {suffix}</span>}
    </p>
  );
}

function ActionBtn({ state, onClick, labels }: { state: "idle" | "started" | "done"; onClick: () => void; labels: Record<"idle" | "started" | "done", string> }) {
  if (state === "done") return <span className="flex h-9 min-w-20 items-center justify-center gap-1 rounded-full bg-secondary px-4 text-xs font-semibold text-success"><Check className="size-3.5" />{labels.done}</span>;
  return (
    <button onClick={onClick} className={`h-9 min-w-20 rounded-full px-4 text-xs font-semibold ${state === "started" ? "bg-success text-primary-foreground" : "bg-primary text-primary-foreground"}`}>
      {labels[state]}
    </button>
  );
}

const EXCHANGES = [
  { id: "binance", name: "Binance", domain: "binance.com" },
  { id: "bybit", name: "Bybit", domain: "bybit.com" },
  { id: "okx", name: "OKX", domain: "okx.com" },
  { id: "bitget", name: "Bitget", domain: "bitget.com" },
  { id: "kucoin", name: "KuCoin", domain: "kucoin.com" },
  { id: "mexc", name: "MEXC", domain: "mexc.com" },
  { id: "gate", name: "Gate", domain: "gate.com" },
] as const;
const logo = (d: string) => `https://www.google.com/s2/favicons?domain=${d}&sz=64`;

const ETH_RE = /^0x[a-fA-F0-9]{40}$/;
const TON_RE = /^(?:[EU]Q[A-Za-z0-9_-]{46}|-?[01]:[a-fA-F0-9]{64})$/;

function WithdrawSheet({ coin, balance, price, t, Chevron, onClose }: {
  coin: Coin; balance: number; price: CoinPrice | null; t: (typeof DICTS)["en"]; Chevron: typeof ChevronLeft; onClose: () => void;
}) {
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<"form" | "nft" | "paid">("form");
  const [dest, setDest] = useState<string>("wallet");
  const ex = EXCHANGES.find((e) => e.id === dest);
  const [paying, setPaying] = useState(false);
  const [payErr, setPayErr] = useState("");
  const buy = async () => {
    setPaying(true); setPayErr("");
    try { await payForNft(); setStep("paid"); webApp()?.HapticFeedback?.notificationOccurred("success"); }
    catch { setPayErr(t.payFail); }
    finally { setPaying(false); }
  };
  const eth = coin.network === "Ethereum";
  const n = Number(amount);
  const addrOk = (eth ? ETH_RE : TON_RE).test(address.trim());
  const amtOk = n >= coin.minWithdraw && n <= balance;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-[2rem] bg-card p-5 pb-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={coin.img} alt="" className="size-8 rounded-full" />
            <h3 className="font-semibold">{t.withdraw} {coin.symbol}</h3>
          </div>
          <button onClick={onClose} aria-label={t.close} className="grid size-8 place-items-center rounded-full bg-secondary"><X className="size-4" /></button>
        </div>

        {step === "paid" ? (
          <div className="py-10 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-success text-primary-foreground"><Check className="size-7" /></div>
            <p className="mt-4 font-semibold">{t.paid}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t.sentBody} {coin.network}</p>
          </div>
        ) : step === "nft" ? (
          <div className="pt-6 text-center">
            <div className="relative mx-auto size-28">
              <img src={nftArt} alt="NFT" className="size-28 rounded-3xl object-cover" />
              <span className="absolute -bottom-2 -end-2 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-card"><Lock className="size-4" /></span>
            </div>
            <p className="mt-5 text-lg font-semibold">{t.nftTitle}</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">{t.nftBody}</p>
            <button onClick={buy} disabled={paying} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {paying ? <Loader2 className="size-4 animate-spin" /> : <TonIcon className="size-4" />} {t.buyNft} · {NFT_PRICE_TON} TON
            </button>
            {payErr && <p className="mt-2 text-xs text-destructive">{payErr}</p>}
            <button onClick={() => setStep("form")} className="mt-2 w-full py-2 text-sm text-muted-foreground">{t.back}</button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className={`flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm ${eth ? "text-eth" : "text-ton"}`}>
              {eth ? <EthIcon className="h-4 w-4" /> : <TonIcon className="size-4" />}
              <span className="font-medium">{t.network}: {coin.network}</span>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">{t.sendTo}</span>
              <div className="mt-1.5 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
                <DestChip active={dest === "wallet"} onClick={() => setDest("wallet")} label={t.myWallet} icon={<Wallet className="size-4" />} />
                {EXCHANGES.map((e) => (
                  <DestChip key={e.id} active={dest === e.id} onClick={() => setDest(e.id)} label={e.name}
                    icon={<img src={logo(e.domain)} alt="" width={16} height={16} className="size-4 rounded" loading="lazy" />} />
                ))}
              </div>
              {ex && (
                <p className="mt-2 rounded-2xl bg-secondary px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                  {t.exHint.replace("{ex}", ex.name).replace("{coin}", coin.symbol).replace("{net}", coin.network)}
                </p>
              )}
            </div>
            <label className="block">
              <span className="text-xs text-muted-foreground">{ex ? `${t.depositAddr} · ${ex.name}` : t.address}</span>
              <input dir="ltr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder={eth ? "0x…" : "UQ…"}
                className="mt-1 w-full rounded-2xl border border-input bg-background px-4 py-3 font-mono text-sm outline-hidden focus:border-ring" />
              {address && !addrOk && <span className="mt-1 block text-xs text-destructive">{t.invalidAddr}</span>}
            </label>
            <label className="block">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t.amount}</span>
                <button type="button" onClick={() => setAmount(String(balance))} className="font-semibold text-accent">{t.max}: {fmt(balance)}</button>
              </div>
              <input dir="ltr" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
                className="mt-1 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-hidden focus:border-ring" />
              <span className="mt-1 block text-xs text-muted-foreground" dir="ltr">
                {t.min} {fmt(coin.minWithdraw)} {coin.symbol}{price && n > 0 ? ` · ≈ ${usd(n * price.usd)}` : ""}
              </span>
            </label>
            <button disabled={!addrOk || !amtOk} onClick={() => setStep("nft")}
              className="flex w-full items-center justify-center gap-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-30">
              {t.confirm} <Chevron className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DestChip({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium ring-1 ${active ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-foreground ring-border"}`}>
      {icon}{label}
    </button>
  );
}
