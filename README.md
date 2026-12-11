# CekToken 🟢🟡🔴

**Cek keamanan token Solana sebelum beli — dalam bahasa sederhana.**

CekToken is a pre-swap safety check for Solana tokens, built for crypto
newcomers in Indonesia. Paste a token mint address and get a traffic-light
verdict (green / yellow / red) with a 0–100 score and plain-language
explanations of every check — no jargon, mobile-first, Bahasa Indonesia
primary UI with an English toggle.

**Live demo:** _TODO: add GitHub Pages URL after deploy_
(e.g. `https://<username>.github.io/cektoken/`)

## What it checks

| Check | Why it matters |
|---|---|
| Mint authority | Can the creator print more tokens and dilute you? |
| Freeze authority | Can your tokens be frozen so you can't sell? (honeypot pattern) |
| Liquidity (largest pool) | Can you actually exit? Is the price easy to manipulate? |
| Oldest pool age | Brand-new tokens are the riskiest; long-lived ones are battle-tested |
| Holder concentration | Do the top 10 wallets control the supply? |
| Buy vs sell pressure (24h) | Are people entering, or rushing for the exit? |
| Market size | Tiny tokens swing wildly and can go to zero |

Hard caps keep the verdict honest: a token that can be frozen, or with
under $5K of liquidity, can never score above "high risk" no matter what
else looks good. One-tap examples (BONK, WIF, and a brand-new token) let
anyone see green/yellow/red outcomes instantly.

## Screenshots

<!-- TODO: replace with real screenshots before submitting (2-4 images).
     Suggested: 1) home + BONK green result on mobile,
     2) red result for a new token, 3) check list detail. -->
![CekToken home and green verdict](screenshots/1-home-green.png)
![CekToken red verdict for a new token](screenshots/2-red-verdict.png)
![CekToken check list](screenshots/3-checks.png)

## Run it

No build step, no dependencies — it's a static site.

```bash
# any static server works, e.g.:
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser. Deploy by pushing this repo to
GitHub and enabling GitHub Pages (root of `main` branch).

## How CoinGecko API is used

Market data is powered by CoinGecko, with attribution ("Data by
CoinGecko") shown wherever market data appears:

- **GeckoTerminal API** (CoinGecko's onchain API, keyless) is the default
  data source so the demo works for anyone:
  - `GET /api/v2/networks/solana/tokens/{address}` — token name, symbol,
    image, price, market cap, FDV, 24h volume, total reserve.
  - `GET /api/v2/networks/solana/tokens/{address}/pools` — pools with
    reserve (liquidity) in USD, pool creation time (age), 24h
    buy/sell transaction counts, and 24h price change.
- **CoinGecko API proper** (optional): if the user pastes their own
  CoinGecko Analyst/Pro API key in the ⚙ settings panel, the app enriches
  the result via
  `GET https://pro-api.coingecko.com/api/v3/coins/solana/contract/{address}`
  (price, market cap, FDV, volume, 24h change, image). The key is stored
  only in the user's browser `localStorage` — it is never committed to
  this repo and never sent anywhere except CoinGecko. See
  `.env.example` for the `COINGECKO_API_KEY` variable name if you run a
  server-side variant.

## How Solana is used

On-chain facts come straight from Solana JSON-RPC
(`https://api.mainnet-beta.solana.com`, with public fallbacks):

- `getAccountInfo` (jsonParsed) on the mint account — reads
  **mint authority** and **freeze authority** (the two most important
  rug/honeypot signals), plus decimals and total supply. Works for both
  SPL Token and Token-2022 mints.
- `getTokenLargestAccounts` — the 20 largest token accounts, used to
  compute **top-10 holder concentration** as a share of supply. (This
  includes liquidity-pool vaults, which the UI discloses.) If the public
  RPC rate-limits this call, the check degrades gracefully to
  "data unavailable" and the score rescales over the remaining checks.

## Project structure

```
index.html   — page structure
style.css    — mobile-first consumer design
app.js       — data fetching, scoring logic, i18n (ID/EN), rendering
.env.example — documents COINGECKO_API_KEY (no real keys, ever)
```

The scoring logic in `app.js` is pure and unit-testable in Node
(`require('./app.js').scoreToken(...)`).

## Hackathon note

CekToken was built from scratch during the Long Tail hackathon
(December 2026) for the **Consumer Apps with CoinGecko Data** track.
It is an information tool, not financial advice.
