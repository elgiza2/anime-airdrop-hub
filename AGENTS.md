<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Airdrop app
- Single page app at `/` (src/routes/index.tsx); no other routes. Why: owner wants only the Airdrop page.
- Prices come from CoinGecko via `getPrices` in src/lib/prices.functions.ts (ids: anime, the-open-network = GRAM). Why: free, no key.
- ANIME withdraws on Ethereum, GRAM on TON; NFT requirement shown at the final withdraw step. Language = Telegram language_code only when allows_write_to_pm (pressed Start), else English (src/lib/i18n.ts). Rewards in USD converted to ANIME at live price (src/lib/rewards.ts). Balances/NFT ownership are demo state until a database is connected.
- NFT payment: TON Connect (@tonconnect/ui, dynamic import, browser only) via src/lib/nft-payment.ts; manifest served by /api/public/tonconnect-manifest, with protected editor previews mapped to the public project dev host so wallets can fetch it without login.
