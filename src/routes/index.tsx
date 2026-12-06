import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Wallet, ArrowUpRight, Check, ChevronLeft, ChevronRight, Loader2, PlayCircle, RefreshCw, X } from "lucide-react";
import { getPrices, type CoinPrice, type Prices } from "@/lib/prices.functions";
import { hasPrice, isCachedPrices, PRICE_CACHE_KEY, withCachedPrices } from "@/lib/prices";
import { EthIcon, TonIcon } from "@/components/airdrop/NetworkIcons";
import { DICTS, RTL, pickLang, type Lang } from "@/lib/i18n";
import { openTelegram, showAdsgramAd, telegramLanguage, webApp } from "@/lib/telegram";
import { NftExperience } from "@/components/airdrop/NftExperience";
import { AD_REWARD_USD, TASK_REWARD_USD, usdToAnime } from "@/lib/rewards";
import { isWithdrawAmountValid } from "@/lib/withdraw";
import animeCoin from "@/assets/coins/anime.webp";
import gramCoin from "@/assets/coins/gram.webp";
import ceyoIcon from "@/assets/tasks/ceyo-telegram.jpg.asset.json";
import limiIcon from "@/assets/tasks/limi-telegram.jpg.asset.json";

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
  loader: ({ context }) => context.queryClient.ensureQueryData(pricesQuery),
  component: Airdrop,
});

type CoinKey = "anime" | "gram";
type Coin = { key: CoinKey; symbol: string; img: string; network: "Ethereum" | "TON" };
const COINS: Coin[] = [
  { key: "anime", symbol: "ANIME", img: animeCoin, network: "Ethereum" },
  { key: "gram", symbol: "GRAM", img: gramCoin, network: "TON" },
];
type Task = { id: string; label: "joinCeyo" | "joinLimi"; url: string; icon: string };
const TASKS: Task[] = [
  { id: "ceyo", label: "joinCeyo", url: "https://t.me/Ceyominibot?startapp", icon: ceyoIcon.url },
  { id: "limi", label: "joinLimi", url: "https://t.me/Limiappbot?startapp", icon: limiIcon.url },
];

const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { maximumFractionDigits: d });
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 6 : 2 });

function Airdrop() {
  const { data: latestPrices, isError, isFetching, refetch } = useSuspenseQuery(pricesQuery);
  const [storedPrices, setStoredPrices] = useState<Prices | null>(null);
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
    try {
      const cached: unknown = JSON.parse(localStorage.getItem(PRICE_CACHE_KEY) ?? "null");
      if (isCachedPrices(cached)) setStoredPrices(cached);
    } catch { /* Ignore unavailable or malformed browser storage. */ }
  }, []);

  useEffect(() => {
    if (!hasPrice(latestPrices)) return;
    setStoredPrices(latestPrices);
    try { localStorage.setItem(PRICE_CACHE_KEY, JSON.stringify(latestPrices)); }
    catch { /* Prices still remain available for this session. */ }
  }, [latestPrices]);

  const prices = useMemo(() => withCachedPrices(latestPrices, storedPrices), [latestPrices, storedPrices]);
  const priceOf = (k: CoinKey): CoinPrice | null => prices[k];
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
          <p className="mt-2 text-5xl font-semibold tracking-tight" dir="ltr">{usd(total)}</p>
          <p className="mt-2 text-xs text-muted-foreground">{(prices.source === "cache" || isError) && hasPrice(prices) ? t.lastPrice : t.live}</p>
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
                  <img src={task.icon} alt="" width={44} height={44} className="size-11 rounded-2xl object-cover shadow-sm ring-1 ring-border" />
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
  const eth = coin.network === "Ethereum";
  const n = Number(amount);
  const addrOk = (eth ? ETH_RE : TON_RE).test(address.trim());
  const amtOk = isWithdrawAmountValid(n, balance);

  if (step === "nft") {
    return <NftExperience t={t} Chevron={Chevron} onBack={() => setStep("form")} onClose={onClose} onPaid={() => setStep("paid")} />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/25 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`${t.withdraw} ${coin.symbol}`} className="max-h-[96dvh] w-full max-w-md overflow-y-auto rounded-t-[1.75rem] bg-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={coin.img} alt="" className="size-11 rounded-full" />
            <div>
              <h3 className="font-semibold">{t.withdraw} {coin.symbol}</h3>
              <p className={`mt-0.5 flex items-center gap-1 text-xs ${eth ? "text-eth" : "text-ton"}`}>
                {eth ? <EthIcon className="h-3 w-3" /> : <TonIcon className="size-3" />} {coin.network}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t.close} className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground"><X className="size-4" /></button>
        </header>

        {step === "paid" ? (
          <div className="py-12 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-success text-primary-foreground"><Check className="size-8" /></div>
            <p className="mt-5 text-lg font-semibold">{t.paid}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t.sentBody} {coin.network}</p>
            <button type="button" onClick={onClose} className="mt-6 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground">{t.close}</button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3">
              <span className="text-xs text-muted-foreground">{t.available}</span>
              <div className="text-end" dir="ltr">
                <p className="text-sm font-semibold">{fmt(balance)} {coin.symbol}</p>
                <p className="text-xs text-muted-foreground">{price ? usd(balance * price.usd) : "—"}</p>
              </div>
            </div>

            <section>
              <h4 className="text-xs font-medium text-muted-foreground">{t.sendTo}</h4>
              <div className="mt-2 grid grid-cols-4 gap-2">
                <DestChip active={dest === "wallet"} onClick={() => setDest("wallet")} label={t.myWallet} icon={<Wallet className="size-[1.1rem]" />} />
                {EXCHANGES.map((e) => (
                  <DestChip key={e.id} active={dest === e.id} onClick={() => setDest(e.id)} label={e.name}
                    icon={<img src={logo(e.domain)} alt="" width={18} height={18} className="size-[1.1rem] rounded" loading="lazy" />} />
                ))}
              </div>
              {ex && (
                <p className="mt-2 rounded-xl bg-secondary px-3 py-2.5 text-[0.7rem] leading-relaxed text-muted-foreground">
                  {t.exHint.replace("{ex}", ex.name).replace("{coin}", coin.symbol).replace("{net}", coin.network)}
                </p>
              )}
            </section>

            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">{ex ? `${t.depositAddr} · ${ex.name}` : t.address}</span>
              <input dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={eth ? "0x…" : "UQ…"}
                className="mt-2 w-full rounded-xl border border-transparent bg-secondary px-4 py-3.5 font-mono text-sm outline-hidden transition focus:border-ring focus:bg-card" />
              {address && !addrOk && <span className="mt-1.5 block text-xs text-destructive">{t.invalidAddr}</span>}
            </label>

            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">{t.amount}</span>
              <div className="mt-2 flex items-center rounded-xl border border-transparent bg-secondary px-4 transition focus-within:border-ring focus-within:bg-card" dir="ltr">
                <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00"
                  className="min-w-0 flex-1 bg-transparent py-3.5 text-lg font-semibold outline-hidden" />
                <button type="button" onClick={() => setAmount(String(balance))} className="rounded-lg bg-card px-2.5 py-1.5 text-[0.65rem] font-bold text-accent ring-1 ring-border">{t.max}</button>
                <span className="ms-3 text-xs font-semibold text-muted-foreground">{coin.symbol}</span>
              </div>
              {price && n > 0 && <span className="mt-1.5 block text-xs text-muted-foreground" dir="ltr">≈ {usd(n * price.usd)}</span>}
            </label>

            <button type="button" disabled={!addrOk || !amtOk} onClick={() => setStep("nft")}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground transition active:scale-[0.99] disabled:opacity-30">
              {t.confirm} <ArrowUpRight className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DestChip({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[0.65rem] font-medium ring-1 transition ${active ? "bg-primary text-primary-foreground ring-primary" : "bg-secondary text-muted-foreground ring-transparent"}`}>
      {icon}<span className="max-w-full truncate">{label}</span>
    </button>
  );
}
