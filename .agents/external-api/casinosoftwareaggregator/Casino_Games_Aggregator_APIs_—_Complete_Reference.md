---
name: casino-games-aggregator-apis
description: Complete reference for two seamless-wallet casino aggregator APIs - SoftAggregator (POST /api/v1, method field, api_login/api_password, GET wallet callbacks) and Casino Software Aggregator / CSA (REST /v1, HMAC-signed headers, POST JSON wallet webhooks). Use when integrating, building, or debugging either API - game/provider lists, currencies, credit balance, player creation, game launch/demo, player history/rounds, transactions, wallet callbacks/webhooks (balance/debit/credit, rollbacks, idempotency), signature validation, multi-site accounts, per-player currencies, compliance email/phone, or error handling.
---

```txt
Hello Amanuel, welcome 🚀
Your Gofer bet account is active, in ETB.

Your API keys:
Key ID: ck_tjG5sbGeRKk_XtrA
Key secret:
cs_TovbEgWC2SQczFwvEiFaGfh4HyWuRCgw

Base URL:
https://api.casinosoftwareaggregator.com/v1
Docs:
https://casinosoftwareaggregator.com/docs/
Portal:
https://casinosoftwareaggregator.com/portal/
Login: amanarttik@gmail.com
- the password you chose at signup

4,800+ games:
slots, 470+ live tables,
crash games, sportsbook

Rates on GGR:
Slots from 9 %
Live casino from 11 %
Evolution 23 %
Sportsbook 12 %
No setup fee, no monthly fee

First step: your wallet URL is saved,
but it returns a 404 error right now:
https://gofer-bet.vercel.app/csa/wallet
Please deploy that route (POST),
or correct the URL in the portal.
Bets cannot work until it answers.

Top-up, 200 USD minimum each time:
USDT TRC20:
TSHy84FHRtZoUL1ZtyvtfaJT5fHdckPr8V
USDC ERC20:
0x15abdc66d772d2f84fd047af7a9c605571079afb
Send the tx hash
to get your credit loaded.
```
# Casino Games Aggregator APIs — Complete Reference

Two providers, one integration pattern: the operator platform keeps player balances (seamless wallet). The aggregator calls the operator's wallet/callback URL for every balance read, bet, and win; the operator calls the aggregator to list games, create players, and launch games.

| | SoftAggregator | CSA — Casino Software Aggregator |
|---|---|---|
| Docs | https://softaggregator.com/docs.html | https://casinosoftwareaggregator.com/docs/ |
| Base URL | `https://api.softaggregator.com/api/v1` | `https://api.casinosoftwareaggregator.com/v1` |
| Style | Single endpoint, `POST` JSON, `method` field selects operation | REST: distinct paths, `GET`/`POST` |
| Auth | `api_login` + `api_password` in every body | Headers `X-Key-Id`, `X-Timestamp`, `X-Signature` (HMAC-SHA256) |
| Wallet calls | `GET` requests with query params to operator callback URL | `POST` JSON body to operator wallet URL |
| Wallet replies | `{ "error": 0\|1\|2, "balance": <int cents> }`, always HTTP 200 | `{ "status": "OK"\|"INSUFFICIENT_FUNDS"\|"ERROR", "balance": <int> }`, always HTTP 200, within 8s |
| Game id | `id_hash` (e.g. `provider/GameName`) sent as `gameid` | `game_id` (e.g. `x6046f4988155b46`) |
| Player id | `user_username` (+ `user_password`) | `player_id` (1–64 chars: letters, digits, `_ . @ -`) |
| Support | Telegram `@mentionso`; updates `@casinogamessoftware` | Telegram `@casinosoftwareaggregator`; `contact@casinosoftwareaggregator.com` |

Universal rules (both APIs):

- Money in wallet callbacks and history: integers in minor units/cents (`2.50 -> 250`). Zero-decimal currencies (e.g. JPY, KRW, VND, IDR, UZS on CSA) have no minor units. Never send floats there.
- Player = player id + currency. A player's currency is fixed at first creation; use a distinct username/id for the same person in another currency.
- Real-money players require a real `email` and international-format `phone` (e.g. `+251911234567`); demo play is exempt.
- Always send `country` (ISO 3166 alpha-2) and `device` (`desktop` default / `mobile`) on real-money launches; restrictions are enforced from the sent `country`, never from IP.
- Wallet handler: branch on the action/type field only, never reject on informational fields; de-duplicate on the transaction id; credit wins with no prior debit (free spins/bonus/jackpots); apply rollbacks like normal movements.
- Mobile iframe: `height: calc(100dvh - <header height>)`, not `100vh`, so the game's/sportsbook's bottom bar stays visible.

Credentials: store in environment/secret manager, never hardcode or commit.

```text
# SoftAggregator (per site)
SOFTAGGREGATOR_API_LOGIN
SOFTAGGREGATOR_API_PASSWORD
SOFTAGGREGATOR_SALT_KEY        # callback signatures

# CSA
CSA_KEY_ID                     # e.g. ck_xxxxxxxxxxxxxxxx
CSA_SECRET                     # request + webhook signatures
```

---

# Part A — SoftAggregator API

Source of truth: `https://softaggregator.com/docs.html`. Integrate 55,000+ games. Transport operator→SoftAggregator: `POST` JSON to the single base endpoint; the `method` field selects the operation. Transport SoftAggregator→operator: wallet callbacks as `GET` to the callback URL set in the operator backend (one per site). Success responses: `{ "error": 0, "response": ... }`.

Every request carries the site's own keys:

```json
{ "api_login": "YOUR_API_LOGIN", "api_password": "YOUR_API_PASSWORD", "method": "getGameList" }
```

## A.1 Methods at a glance

| Method | Purpose |
|---|---|
| `getCurrencies` | Currencies enabled for the account + default + settlement currency |
| `getCreditBalance` | Prepaid credit left on the operator account (settlement currency) |
| `getGameList` | All games available; use each game's `id_hash` to launch |
| `getProviderList` | Studios available, with display name, logo, game count |
| `createPlayer` | Create (or ensure) a player before launching |
| `updatePlayer` | Send a player's email/phone once per player (see Compliance) |
| `getGame` | Launch a real-money game; returns iframe URL string |
| `getGameDemo` | Same parameters as `getGame`, demo/fun mode |
| `getPlayerHistory` | One player's round history, newest first |
| `addFreeRounds` / `getFreeRounds` / `deleteFreeRounds` | NOT supported — always error 1. Do not build against them |

Integration workflow: (1) get per-site `api_login`/`api_password`/`salt_key` from the backend after approval, configure one callback URL per site; (2) call `getCurrencies`; (3) call `getGameList`/`getProviderList`, build lobby on `game_type` + `provider`, persist `id_hash`; (4) implement the wallet callback first (always HTTP 200); (5) `createPlayer` with real email/phone and `currency`; (6) launch with `getGame`/`getGameDemo`; (7) optionally `getPlayerHistory` and `getCreditBalance` monitoring.

## A.2 Multiple websites on one account

Run several sites on one account: add each in *API integration → Your other sites*; each gets its own `api_login`, `api_password`, `salt_key`, callback URL, default player currency, and players. Shared: credit balance, catalogue, prices, invoicing, reporting. Per site: keys, `salt_key`, callback URL, default currency, players.

- Always call with the keys of the site the player belongs to. Players are scoped to the creating site, so the same `user_username` (e.g. `1042`) can exist on two sites safely; each bet/win goes only to that site's callback URL, username exactly as sent.
- Currency precedence: `currency` on the call → currency recorded for that player → site default → account default.
- Single-site operators: nothing changes.

## A.3 Currencies

`createPlayer`, `getGame`, `getGameDemo` accept optional `currency` (ISO 4217: `EUR`, `USD`, `BRL`, `INR`, `PKR`, …) — the currency the player sees in the game (bet limits and balance).

- Omitted: site default (account default if none).
- Provided: must be enabled for the account (supported by enabled products); otherwise the launch fails.
- Per player: fixed at first `createPlayer`, never changes; use a distinct `user_username` per currency.
- Callbacks carry the same `currency`; `amount` always in minor units.
- Provisioning: SoftAggregator enables currencies — contact support/`@mentionso`. Portal: *Integration → Player currency* (account) or *Integration → Your other sites* (site).

`getCurrencies` request: `{ "api_login":"...", "api_password":"...", "method":"getCurrencies" }` →

```json
{ "error": 0, "response": { "default": "PKR", "currencies": ["PKR", "EUR"], "settlement": "EUR" } }
```

`default`: send on `getGame`/`createPlayer` or omit to use it. `settlement`: billing currency.

`getCreditBalance` → `{ "error": 0, "response": { "credit_balance": 253.31, "currency": "USD", "low_balance_threshold": 50 } }` — prepaid credit in settlement currency; use for monitoring/alerts.

## A.4 Game list and providers

`getGameList` →

```json
{ "error": 0, "response": [ {
  "id": 483, "name": "Game Name", "game_type": "slots",
  "provider": "pragmaticplay", "provider_name": "Pragmatic Play",
  "provider_logo": "https://cdn.imagesai.org/p/pragmaticplay.png",
  "type": "Video Slots", "category": "pragmaticplay",
  "id_hash": "provider/GameName", "freerounds_supported": false,
  "play_for_fun_supported": true, "image": "https://.../GameName.webp"
} ] }
```

Build the lobby on **`game_type`**, not `type`/`category` (raw studio pass-throughs: inconsistent, dozens of labels, many crash games labelled slots). `game_type` is normalised and fixed: `slots`, `live`, `crash`, `table`, `instant`, `bingo`, `keno`, `fishing`, `virtual`, `sportsbook`, `other` — will not change without notice. `freerounds_supported` is always `false`. Use `id_hash` as `gameid`.

`getProviderList` → `{ "error": 0, "response": [ { "provider": "pragmaticplay", "name": "Pragmatic Play", "logo": "https://cdn.imagesai.org/p/pragmaticplay.png", "games": 3410 } ] }`. `provider` matches `getGameList`'s `provider` one-to-one (provider filter). Studios under several codes returned once. Logos PNG 400×160 on SoftAggregator's CDN, cached one day — hotlink as-is.

## A.5 Players and launch

`createPlayer` (creates or ensures):

```json
{ "api_login":"...", "api_password":"...", "method":"createPlayer",
  "user_username":"player123", "user_password":"secret", "currency":"EUR",
  "email":"<player-real-email>", "phone":"+251911234567" }
→ { "error": 0, "response": { "...": "..." } }
```

Optional: `first_name`, `last_name`, `country`, `date_of_birth`.

Compliance (required): every real-money player must carry a real `email` and `phone` in international format. Send on `createPlayer`/`getGame` or once per player via `updatePlayer`. Missing → refused `Player email and phone are required (compliance)`. Test/placeholder/generated addresses are refused like a missing email (`Player email must be the real address of the player (compliance)`): reserved/internal domains (`example.com`, `.invalid`, `.test`, `.local`, `.internal`, …), disposable mailboxes (mailinator, yopmail, …), generic boxes (`test@`, `demo@`, `noemail@`, …), username-derived addresses on the operator's own domain. Demo (`getGameDemo`) unaffected.

`getGame` / `getGameDemo` — returns iframe URL; use `id_hash` as `gameid`:

| Field | Description |
|---|---|
| `user_username` / `user_password` | Player credentials |
| `gameid` | Game `id_hash` from `getGameList` |
| `email` / `phone` | Required unless already sent for this player — real email, international phone |
| `lang` | Language code, e.g. `en` |
| `currency` | Optional — see A.3 precedence |
| `device` | `desktop` (default) or `mobile`; some platforms refuse launches without it |
| `country` | ISO 3166 alpha-2 (`ET`, `BR`, …); optional by default, required on restricted-market accounts; `user_country` alias accepted; never required in demo |
| `homeurl` | Return URL after exit |
| `play_for_fun` | Optional — demo mode |

```json
{ "api_login":"...", "api_password":"...", "method":"getGame",
  "user_username":"player123", "user_password":"secret",
  "gameid":"provider/GameName", "lang":"en", "currency":"EUR",
  "email":"<player-real-email>", "phone":"+5511912345678",
  "country":"BR", "homeurl":"https://yourcasino.com" }
→ { "error": 0, "response": "https://game-launch-url..." }
```

Restricted markets: enforced per player from sent `country` (never IP). Disallowed → `Game not available in your country`. On restricted accounts a launch without `country` → `country is required on getGame`. Send `country` on every real-money launch. Demo: `method: "getGameDemo"`, same parameters.

Free rounds: promotional free rounds are NOT available — `addFreeRounds`/`getFreeRounds`/`deleteFreeRounds` always return `{ "error": 1, "message": "Free rounds not supported" }`; do not build against them (contact SoftAggregator first for own promotions). In-game free spins/bonus/feature buys/jackpots work with no integration and arrive as ordinary `credit` callbacks with no matching `debit`.

## A.6 Player history — getPlayerHistory

Newest first, one entry per round (legs merged), amounts integer cents in the round's currency. Only `user_username` required; `limit` default 50 max 500; `gameid` = `id_hash`; dates UTC.

```json
{ "api_login":"...", "api_password":"...", "method":"getPlayerHistory",
  "user_username":"player123", "limit":50, "offset":0,
  "date_from":"2026-08-01 00:00:00", "date_to":"2026-08-01 23:59:59",
  "gameid":"x6046f4988155b46", "round_id":"..." }
```

```json
{ "error":0, "response":{ "user_username":"player123", "total":128, "limit":50, "offset":0,
  "rounds":[ { "round_id":"88c6807b55e7434c3e00aa50dc82240e", "gameid":"x6046f4988155b46",
    "game_name":"Gates of Olympus 1000", "currency":"USD", "bet":40, "win":58, "net":18,
    "legs":2, "rolled_back":false, "started_at":"2026-08-01 16:10:15", "ended_at":"2026-08-01 16:10:24" } ] } }
```

`total` = matching rounds (paging), not returned count. `net = win - bet` (negative = lost). `legs` = merged wallet movements. `rolled_back` = cancelled/refunded. Sportsbook `ticket`: `ticket_id`, `currency`, `stake`/`payout` (cents), total `odds`, `status` (0 open · 1 won · 2 lost · 3 refunded · 4 cashed out), `placed_at`, `settled_at`, `selections[]` (sport, category, tournament, team1, team2, start_at, live, market, pick, handicap, odds, status, score1, score2). Scope: money movements only — game outcomes (reels/cards/multipliers) never reach the wallet layer; refused bets are not listed. Own players only.

## A.7 Wallet callbacks (GET, operator-implemented)

Always HTTP 200; errors only in JSON body. Balances integer cents.

`action=balance` (session start):
```text
GET {your_callback}?username=player123&currency=EUR&action=balance&call_id=...&timestamp=...&key=...
← { "error": 0, "balance": 250 }
```

`action=debit` (bet) / `action=credit` (win). `call_id` is the unique transaction id — de-duplicate on it. Insufficient funds on debit → `error: 1` with current balance.
```text
GET {your_callback}?username=player123&currency=EUR&action=debit&amount=100&type=bet&round_id=...&game_id=x95adbbbf8314c37&call_id=...&timestamp=...&key=...
← { "error": 0, "balance": 150 }
```

Two mandatory rules:

1. **Never reject because of `type`.** Branch on `action` only; `type` is informational and grows with providers — unknown value = normal bet/win.
2. **A `credit` can arrive with no matching `debit`** (free spins, bonus rounds, jackpots). De-duplicate on `call_id` alone; requiring a prior debit means free-spin wins never pay out.

| Field | Description |
|---|---|
| `amount` | Cents (integer) |
| `action` | `debit` \| `credit` \| `balance` |
| `type` | Informational only: `bet`/`spin` on debit, `win` on credit, `refund`/`rollback` on reversal; `bonus_fs` = win re-sent with same `call_id` after first refusal. Others may appear |
| `call_id` | Unique tx id (de-dup), ≤191 chars. Re-sent only for a retry: answer `error: 0` with current balance |
| `round_id` | Round id ≤191 chars; not global on live tables (shared by seated players) — key with `username` |
| `game_id` | The `id_hash`. Match directly, no parsing. Withdrawn/unmapped games may use a raw provider code or omit it: treat unresolvable ids as normal bet/win, never reject |
| `rb` | `1` = reversal (process like normal debit/credit); absent = normal. Cancelling a win is `debit` + `rb=1`: apply even if balance goes negative |

Timeouts/retries: 15s wait; only JSON-number `error: 0` is success. Refused/unanswered win → re-sent at once with `type=bonus_fs` + same `call_id`, then queued/retried same `call_id`. Unanswered debit is never blindly refunded (held, checked with operator). `error: 2` on a credit is not final — credit wins even for blocked players.

Handler pseudocode:

```text
on callback(params, headers):            # always HTTP 200 JSON {error, balance}
  if signature invalid: return {error: 2, balance: 0}
  if call_id already processed: return {error: 0, balance: current}
  if action == balance: return {error: 0, balance: current}
  if action == debit:
    if not rb and balance < amount: return {error: 1, balance: current}
    apply -amount (even if rb=1 goes negative); record call_id; return {error: 0, balance: new}
  if action == credit:
    apply +amount (no prior debit needed; even blocked players); record call_id; return {error: 0, balance: new}
```

Record `call_id` transactionally with the balance change.

Signatures: every callback carries `timestamp` + `key`; validate timestamp within 30s and `key = md5(timestamp + your_salt_key)` (`salt_key` in backend). Failure → `{ "error": 2, "balance": 0 }`. Recommended: `X-Signature` header = hex HMAC-SHA256(`salt_key`, all query params) over form-decoded params (`+` = space), sorted by name, `name=value` joined with `&`:
`hex( HMAC_SHA256( salt_key, "action=debit&amount=250&call_id=...&currency=EUR&key=...&timestamp=...&username=player123" ) )`. Callbacks come from fixed IPv4 `85.122.129.59` — optionally allowlist it.

## A.8 SoftAggregator error codes

`0` success · `1` insufficient balance (return current balance) / free-rounds unsupported · `2` processing error / invalid signature / player not found. Handle distinctly: `Player email and phone are required (compliance)`, `Player email must be the real address of the player (compliance)`, `Game not available in your country`, `country is required on getGame`, `Free rounds not supported`.

---

# Part B — CSA (Casino Software Aggregator) API v1

Source of truth: `https://casinosoftwareaggregator.com/docs/`. JSON REST API, UTF-8. Keys instantly at `/get-api-key/`; key id, secret, wallet URL, test-webhook button, and reports in the operator portal (`/portal/`). Amounts: integers in minor units (`2.50 USD → 250`; JPY, KRW, VND, IDR, UZS → no decimals).

## B.1 Authentication (signed headers)

Every request carries three headers. Signature = HMAC-SHA256 (hex, lowercase) of timestamp, HTTP method, path with query string, and raw body, joined by line feeds (GET body = empty string). Timestamp within 5 minutes of CSA's clock.

```text
X-Key-Id:    ck_xxxxxxxxxxxxxxxx
X-Timestamp: 1764075600
X-Signature: hex( HMAC_SHA256( key_secret, timestamp + "\n" + METHOD + "\n" + path + "\n" + body ) )
```

Node.js:

```js
import crypto from 'node:crypto';
const KEY = process.env.CSA_KEY_ID, SECRET = process.env.CSA_SECRET, BASE = 'https://api.casinosoftwareaggregator.com';
async function csa(method, path, payload) {
  const body = payload ? JSON.stringify(payload) : '';
  const ts = Math.floor(Date.now() / 1000).toString();
  const sig = crypto.createHmac('sha256', SECRET).update(`${ts}\n${method}\n${path}\n${body}`).digest('hex');
  const r = await fetch(BASE + path, { method, body: body || undefined,
    headers: { 'Content-Type': 'application/json', 'X-Key-Id': KEY, 'X-Timestamp': ts, 'X-Signature': sig } });
  return r.json();
}
const { games } = await csa('GET', '/v1/games');
```

PHP:

```php
function csa($method, $path, $payload = null) {
  $body = $payload === null ? '' : json_encode($payload);
  $ts = (string) time();
  $sig = hash_hmac('sha256', "$ts\n$method\n$path\n$body", getenv('CSA_SECRET'));
  $ch = curl_init('https://api.casinosoftwareaggregator.com' . $path);
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POSTFIELDS => $body ?: null, CURLOPT_HTTPHEADER => ['Content-Type: application/json',
    'X-Key-Id: ' . getenv('CSA_KEY_ID'), "X-Timestamp: $ts", "X-Signature: $sig"]]);
  return json_decode(curl_exec($ch), true);
}
```

Rate limits: 600 requests/minute, 120 launches/minute (`RATE_LIMITED` 429 when exceeded).

## B.2 Endpoints

### GET /v1/games
All games enabled for the account. Filters: `?studio=pragmaticplay`, `?category=live`. Use `game_id` to launch. Categories normalised: `slots, live, crash, table, instant, bingo, keno, fishing, virtual, sportsbook, other`.

```json
{ "total": 0, "games": [ {
  "game_id": "x6046f4988155b46", "name": "Gates of Olympus 1000",
  "studio": "pragmaticplay", "studio_name": "Pragmatic Play",
  "category": "slots", "mobile": true, "demo": false, "new": false, "featured": true,
  "images": { "landscape": "https://…", "square": "https://…", "portrait": "https://…" },
  "studio_logo": "https://…"
} ] }
```

Cache the list server-side; refresh a few times a day (new releases appear automatically).

### GET /v1/studios
`{ "total": 104, "studios": [ { "studio": "pragmaticplay", "name": "Pragmatic Play", "logo": "https://…", "games": 627 } ] }`

### GET /v1/currencies
Play currencies enabled for the account, default, settlement currency, and decimals per currency:
`{ "default": "USD", "currencies": ["USD","EUR","USDT","BRL","TRY","INR", …], "settlement": "USD", "minor_units": { "USD": 2, "VND": 0, … } }`

### GET /v1/account
Prepaid credit in settlement currency; GGR fees deducted as rounds are played. At zero credit, new real-money sessions are refused with `INSUFFICIENT_CREDIT`; open sessions keep settling.

```json
{ "company": "My Casino", "status": "active", "credit": 1834.12, "settlement_currency": "USD",
  "low_credit_alert": 50, "default_currency": "USD", "wallet_url": "https://my-casino.com/csa/wallet" }
```

### POST /v1/players
Creates the player if needed (also automatic on first session). Player identified by `player_id` **and** currency — same person in two currencies = two wallets. `email` + `phone` (international format) required for a new real-money player.

```json
{ "player_id": "p-1042", "currency": "BRL", "email": "<player-real-email>", "phone": "+5511912345678",
  "country": "BR", "first_name": "Ana", "last_name": "Silva" }
→ { "player_id": "p-1042", "currency": "BRL", "created_at": "2026-11-25 10:00:00" }
```

### POST /v1/sessions
Opens a real-money session; returns URL for iframe/new window.

| Field | Description |
|---|---|
| `player_id` | Required. 1–64 chars: letters, digits, `_ . @ -` |
| `game_id` | Required. From `/v1/games` |
| `currency` | Optional. Defaults to account default |
| `email`, `phone` | Required the first time a player is seen |
| `country` | ISO 3166 alpha-2. Some games unavailable in some countries |
| `lang` | e.g. `en`, `pt`, `tr`, `es` |
| `device` | `desktop` (default) or `mobile` |
| `return_url` | Where lobby/exit button sends the player |

`→ { "session_id": "sQ3…", "launch_url": "https://api.casinosoftwareaggregator.com/play/sQ3…", "player_id": "p-1042", "currency": "BRL", "demo": false }`

### POST /v1/demo
Same fields without player data, for games where `demo` is `true`. Demo sessions never call the wallet.

### GET /v1/players/{player_id}/rounds
Newest first. Query: `currency`, `from`, `to` (UTC `YYYY-MM-DD HH:MM:SS`), `limit` (max 500), `offset`. Amounts in minor units.

```json
{ "player_id": "p-1042", "total": 128, "limit": 50, "offset": 0, "rounds": [
  { "round_id": "r6c1f…", "game_id": "x6046f4988155b46", "game_name": "Gates of Olympus 1000", "currency": "BRL",
    "bet": 400, "win": 580, "net": 180, "legs": 2, "rolled_back": false,
    "started_at": "2026-11-25 16:10:15", "ended_at": "2026-11-25 16:10:24" } ] }
```

### GET /v1/transactions/{transaction_id}
Look up a wallet movement CSA sent, with recorded status (`ok`, `refused`, `error`).

## B.3 Wallet webhooks (POST JSON, operator-implemented)

CSA sends a `POST` JSON body to the wallet URL per movement. Always answer HTTP 200 JSON within 8 seconds.

```json
// balance
{ "type": "balance", "player_id": "p-1042", "currency": "BRL", "timestamp": 1764075600 }

// bet
{ "type": "debit", "transaction_id": "csa_m3x…", "player_id": "p-1042", "currency": "BRL", "amount": 400,
  "reason": "bet", "rollback": false, "round_id": "r6c1f…", "game_id": "x6046f4988155b46", "timestamp": 1764075601 }

// win
{ "type": "credit", "transaction_id": "csa_m3y…", "player_id": "p-1042", "currency": "BRL", "amount": 580,
  "reason": "win", "rollback": false, "round_id": "r6c1f…", "game_id": "x6046f4988155b46", "timestamp": 1764075609 }
```

Answers:

```json
{ "status": "OK", "balance": 12580 }                 // balance after movement, minor units
{ "status": "INSUFFICIENT_FUNDS", "balance": 120 }    // debit refused
{ "status": "ERROR" }                                 // anything else (unknown/blocked player…)
```

Rules that keep balances right:

- **Idempotency:** de-duplicate on `transaction_id`; a repeat answers `OK` with current balance — never apply twice.
- **Branch on `type` only.** `reason` is informational (`bet`, `win`, `free_spin`, `jackpot`, …) and grows; never reject an unknown reason.
- **A credit can arrive without a debit** (free spins, bonus rounds, jackpots). Do not require a prior bet.
- **`rollback: true`:** a `credit` rollback refunds a bet; a `debit` rollback reverses a win. Apply like normal movements.
- A `debit` with `amount: 0` can happen (free spin); answer OK.
- No valid answer to a `credit` → same transaction retried later with the same `transaction_id`.

Webhook signature: headers `X-CSA-Key-Id`, `X-CSA-Timestamp`, `X-CSA-Signature = hex(HMAC_SHA256(key_secret, timestamp + "." + raw_body))`. Verify against the **raw** body and reject timestamps older than 60 seconds; on failure answer `{ "status": "ERROR" }`.

```js
app.post('/csa/wallet', express.raw({ type: 'application/json' }), (req, res) => {
  const ts = req.get('X-CSA-Timestamp'), sig = req.get('X-CSA-Signature');
  const good = crypto.createHmac('sha256', SECRET).update(ts + '.' + req.body).digest('hex');
  if (sig !== good || Math.abs(Date.now() / 1000 - ts) > 60) return res.json({ status: 'ERROR' });
  const m = JSON.parse(req.body);
  // … apply m.type / m.amount idempotently on m.transaction_id, then:
  res.json({ status: 'OK', balance: newBalance });
});
```

## B.4 CSA errors

Non-200 HTTP with `{ "error": "CODE", "message": "…" }`:

| Code | HTTP | Meaning |
|---|---|---|
| `AUTH_MISSING` / `AUTH_INVALID` / `AUTH_EXPIRED` | 401 | Headers missing, bad signature, clock skew >5 min |
| `ACCOUNT_SUSPENDED` | 403 | Account not active |
| `INSUFFICIENT_CREDIT` | 402 | Prepaid credit exhausted — top up |
| `WALLET_URL_MISSING` | 400 | Set wallet URL in portal |
| `PLAYER_CONTACT_REQUIRED` | 400 | email/phone needed for new player |
| `CURRENCY_NOT_ENABLED` / `CURRENCY_NOT_SUPPORTED_BY_GAME` | 400 | Currency not on account / not accepted by game |
| `GAME_NOT_FOUND` | 404 | Unknown or disabled `game_id` |
| `GAME_NOT_AVAILABLE_IN_COUNTRY` | 403 | Game closed for player's country |
| `LAUNCH_FAILED` | 502 | Temporary — retry or offer another game |
| `RATE_LIMITED` | 429 | 600 req/min, 120 launches/min |

## B.5 CSA go-live checklist

1. Create account; copy key id + secret from portal.
2. Deploy wallet endpoint, set its URL in portal, press *Send test webhook* — must answer `{"status":"OK","balance":…}`.
3. `GET /v1/games`; build lobby from `category` + `studio`.
4. Top up credit (minimum 200 USD); open `POST /v1/sessions`, play a round; debit/credit appear in portal *Round history*.
5. Replay a webhook to verify idempotency — balance must not move.

---

# Cross-API pitfalls checklist

- Don't mix the APIs: SoftAggregator = body credentials + `method`, GET callbacks, `{error, balance}`; CSA = signed headers, POST webhooks, `{status, balance}`. Keep separate clients, keys, wallet endpoints, and de-dup stores per provider (and per SoftAggregator site).
- Lobby categories: SoftAggregator `game_type` (never raw `type`/`category`); CSA `category` (already normalised). Same fixed list on both.
- Currency: check enabled currencies first (`getCurrencies` / `GET /v1/currencies` incl. `minor_units`); a player's currency is immutable after first creation — new id/username per currency.
- Compliance: real email + international phone before first real-money play (SoftAggregator also refuses test/disposable addresses); demo exempt on both.
- Launch: always send `country` + `device`; mobile iframe `calc(100dvh - header)`.
- Wallet: HTTP 200 always; integer minor units; branch on `action` (SoftAggregator) / `type` (CSA) only; never reject on `type`/`reason`/`game_id`; de-dup on `call_id` / `transaction_id` transactionally; credits without debits must pay out; rollbacks (`rb=1` / `rollback:true`) apply like normal movements, even into negative balance (SoftAggregator).
- Signatures: SoftAggregator `md5(timestamp+salt_key)` ≤30s (+ recommended `X-Signature` HMAC over sorted params; source `85.122.129.59`). CSA request HMAC over `timestamp\nMETHOD\npath\nbody` ≤5 min; webhook HMAC over `timestamp.raw_body` ≤60s.
- Credit: monitor SoftAggregator `getCreditBalance` / CSA `GET /v1/account`; CSA refuses new sessions at zero credit (`INSUFFICIENT_CREDIT`).
- SoftAggregator promotional free rounds do not exist via API — in-game free spins arrive as plain credits on both APIs.

## Bundled helpers

- `scripts/softaggregator_client.py` — stdlib-only SoftAggregator POST client plus `md5_key` / `verify_x_signature` callback helpers (tested).
- `scripts/csa_client.py` — stdlib-only CSA REST client (signed headers) plus `verify_webhook_signature` for wallet webhooks (tested).

Read each script's docstring before use; adapt credential loading to the project's secret manager.
