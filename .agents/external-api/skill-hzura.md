---
name: hzura-api
description: Integrate with HZURA Sports Odds & Data API and Casino API. Use this skill for endpoint selection, authentication, request/response typing, game catalog and launch, transfer/seamless wallets, cricket results, and error handling.
---

# HZURA API Integration Skill

## 1. Purpose and source of truth

Use this skill when building or maintaining an integration with HZURA.

- API host: `https://api.hzura.com`
- API base: `https://api.hzura.com/api/v1`
- All API responses are JSON, except the health endpoint's distinct status object.
- Documentation: `https://www.hzura.com/developers`
- Authentication: `https://www.hzura.com/developers/authentication`
- Sports API: `https://www.hzura.com/developers/sports-api`
- Casino API: `https://www.hzura.com/developers/casino-api`
- Errors: `https://www.hzura.com/developers/errors`
- Playground: `https://www.hzura.com/api-playground`

Treat HZURA's live documentation and account-specific configuration as authoritative. Do not invent endpoints, fields, response values, limits, provider IDs, game IDs, wallet settings, currencies, or enabled features. New optional response fields and market types may appear; parse defensively.

HZURA provides two distinct APIs:

1. **Sports API**: read-only sports, events, odds and optional cricket results. It is a data feed, not a turnkey sportsbook and not an iframe sportsbook.
2. **Casino API**: provider/category/game catalog, game launch, and either transfer-wallet operations or callbacks to the operator's seamless wallet.

The Casino API is REST plus callbacks. It does not use WebSocket.

## 2. Access and authentication

### 2.1 API key

HZURA issues an API key. The key identifies the account; never send an account ID.

Send the key on every Sports and Casino request, except `GET /api/v1/health`.

Recommended header:

```http
Authorization: Bearer YOUR_API_KEY
Accept: application/json
```

Alternative:

```http
X-Api-Key: YOUR_API_KEY
Accept: application/json
```

If both are sent, `Authorization: Bearer` takes precedence. `Authorization` is read only when it starts with `Bearer`. An empty key is invalid.

**Security requirements**
- Keep the key server-side, like a password.
- Never put it in browser JavaScript, a mobile app, public source code, or a repository.
- Use HTTPS only.
- If the key may have leaked, ask HZURA to issue a replacement.
- Do not log the key or wallet signing secret.

### 2.2 IP allow-list

HZURA checks the public IP address of the server making the request. HZURA must add every calling server's fixed public IP to the account allow-list.

- Domain names are not accepted in place of IP addresses.
- A single IP or CIDR range can be registered, e.g. `203.0.113.10` or `203.0.113.0/24`.
- An empty allow-list denies requests.
- A laptop, home connection, or `127.0.0.1` is not a suitable production server address.
- If access fails, verify both the key and the server's public IP with HZURA.

Missing, empty, unknown, switched-off keys and unapproved source IPs intentionally share the same response: `403 ip_not_allowed`. Do not attempt to distinguish the cause from the API response.

Older Sports-only accounts may be keyless and identified by source IP. This exception does not apply to Casino: Casino always requires a key.

### 2.3 Access matrix

| Route group | API key | IP allow-list check | Rate limited |
|---|---:|---:|---:|
| `GET /api/v1/health` | No | No | No |
| Sports routes | Yes, except older keyless Sports accounts | Yes | Yes |
| Casino providers/categories/games/launch/transfer wallet | Always | Yes | No |

HZURA's access changes, such as adding an IP, normally take effect within a few seconds.

## 3. Shared HTTP and error conventions

### 3.1 Error body

For ordinary API errors, expect:

```json
{
  "error": "event_not_found",
  "message": "Event not found"
}
```

- `error`: stable machine-readable code. Branch on this value.
- `message`: fixed human-readable sentence. Do not branch on it.

Health is an exception:

```json
{ "status": "ok" }
```

or:

```json
{ "status": "degraded" }
```

A `429` response includes the `Retry-After` header, whose value is the number of seconds to wait.

### 3.2 General error-handling rules

- `400`: fix the request; retrying unchanged will repeat the error.
- `403 ip_not_allowed`: check API key and server public IP with HZURA.
- Other `403`: the feature/sport/game is not enabled for this account; do not retry as a transient failure.
- `404`: requested route/resource/data is not available as described by the specific error.
- `409`: wallet/business conflict; do not blindly retry with changed values.
- `413`: request body exceeds 8 KiB (Casino launch/wallet).
- `429`: Sports only; wait the full `Retry-After` duration. Requests made while limited still count.
- `500`, `502`, `503`, `504`: generally temporary or upstream/service errors. Wait briefly and retry according to the endpoint's idempotency rules.
- Never retry a wallet transaction using a new transaction ID just because the network timed out. For an uncertain transfer-wallet result, repeat the exact request with the **same** `transaction_id`.
- Casino launch does not move money, so retrying the same launch after a transient failure is safe.
- Do not retry permanent validation or permission failures without changing the cause.

## 4. Sports API

### 4.1 Endpoint overview

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | API health; public |
| GET | `/api/v1/sports` | Sports enabled for the account |
| GET | `/api/v1/{sport}/events` | Events for one sport, without odds |
| GET | `/api/v1/{sport}/events/{eventId}` | One event and its current odds |
| GET | `/api/v1/sports/tv?matchId={gmid}` | TV URL for one match, if enabled |
| POST | `/api/v1/cricket/results/request` | Request a cricket fancy result |
| GET | `/api/v1/cricket/results?eventId={gmid}` | List cricket fancy results for an event |

Sport keys are lowercase and must match exactly:

- `cricket`
- `football`
- `tennis`
- `horse-racing`
- `greyhound-racing`

Only account-enabled sports are returned. Use the `key` from `/sports` in subsequent route paths. Do not assume every listed sport is enabled.

### 4.2 Health

`GET /api/v1/health`

No key, IP check, query, or body.

Healthy response (`200`):

```json
{ "status": "ok" }
```

Degraded response (`503`):

```json
{ "status": "degraded" }
```

`ok` means the API is working normally. `degraded` means part of the service is not answering; try again shortly. This endpoint does not use the standard `{error,message}` body.

### 4.3 List enabled sports

`GET /api/v1/sports`

Response (`200`):

```json
{
  "sports": [
    { "key": "cricket", "name": "Cricket" },
    { "key": "football", "name": "Football" },
    { "key": "tennis", "name": "Tennis" },
    { "key": "horse-racing", "name": "Horse Racing" },
    { "key": "greyhound-racing", "name": "Greyhound Racing" }
  ]
}
```

The example shows possible values; actual output is account-specific. If no sports are enabled:

```json
{ "sports": [] }
```

`key` is the path segment; `name` is the display label.

### 4.4 List events

`GET /api/v1/{sport}/events`

Example:

```http
GET /api/v1/cricket/events
Authorization: Bearer YOUR_API_KEY
Accept: application/json
```

Response is a JSON array, not an object:

```json
[
  {
    "gmid": 1789048569,
    "ename": "India v Australia",
    "etid": 4,
    "status": "OPEN"
  }
]
```

Important fields:
- `gmid`: event ID. Use this as `{eventId}` and as `matchId` for Sports TV.
- `ename`: event name.
- `etid`, `status`: may be useful metadata.

Events may contain additional fields. Ignore fields the integration does not use. No events is a successful empty array `[]`. If event data is not ready, the API can return `503 catalog_unavailable`.

### 4.5 Event details and odds

`GET /api/v1/{sport}/events/{eventId}`

`eventId` must be the event's `gmid`, a whole number above zero, at most 20 digits.

Example:

```http
GET /api/v1/cricket/events/1789048569
Authorization: Bearer YOUR_API_KEY
Accept: application/json
```

Response (`200`):

```json
{
  "sport": "cricket",
  "event_id": 1789048569,
  "event": {
    "gmid": 1789048569,
    "ename": "India v Australia",
    "etid": 4,
    "status": "OPEN"
  },
  "odds": [
    {
      "marketId": "1.234",
      "marketName": "Match Odds",
      "gtype": "match",
      "status": "OPEN",
      "runners": [
        {
          "selectionId": "47999",
          "runnerName": "India",
          "status": "ACTIVE",
          "ex": {
            "availableToBack": [{ "price": 1.75, "size": 50.0 }],
            "availableToLay": [{ "price": 1.76, "size": 40.0 }]
          }
        }
      ]
    }
  ]
}
```

Top-level fields:
- `sport`: requested sport key.
- `event_id`: event ID, same as `event.gmid`.
- `event`: event object as in the events list.
- `odds`: current market list.

The odds array can be empty when markets are not available yet. The documentation also describes `404 odds_not_found` when the event has no odds at all.

### 4.6 Odds and market structure

Odds are embedded in the event-details response; there is no separate odds endpoint.

Each odds item is a market. Identify it using `gtype` and `marketName`.

| `gtype` | Usual market name | Structure |
|---|---|---|
| `match` | Match Odds / Exchange | `runners` with back and lay prices |
| `match1` | Bookmaker | `runners` with back and lay prices; can also have `price1` |
| `fancy` / `fancy1` | Fancy / session | `section` list instead of `runners` |

Common market fields:
- `marketId`: market identifier; may be called `mid` in some contexts.
- `marketName`: display name.
- `gtype`: market type.
- `status`: market state; can include `settled` when result is known.
- `runners[].selectionId`: selection ID; can be text or number.
- `runners[].runnerName`: selection display name.
- `runners[].status`: selection state.
- `runners[].ex.availableToBack`: array of `{ "price": number, "size": number }`.
- `runners[].ex.availableToLay`: array of `{ "price": number, "size": number }`.
- Bookmaker (`match1`) prices can also have `price1`.
- Fancy markets use `section`; each entry has a `name` (`nat`), state (`gstatus`) and its own odds list.

Prices are decimal odds. `size` is the amount available to stake at that price.

**Forward compatibility:** new market types can appear. Unknown `gtype` values must not crash parsing or make the whole event unusable. Preserve unknown market data where practical and render a safe fallback label. Do not assume every market has `runners`; fancy markets use `section`.

Match-odds settlement appears on the same event: a settled market shows its state in `status`, and selections show their state where available.

### 4.7 Sports TV

`GET /api/v1/sports/tv?matchId={gmid}`

- `matchId` is the event's `gmid`.
- Sports TV must be enabled on the account.
- Use the returned URL exactly as supplied. Do not construct or rewrite it.

Response:

```json
{
  "tvUrl": "https://tv.example.com/sports-stream?id=564143467"
}
```

If no stream is available for the match, the API returns `404 tv_unavailable`. Do not invent a stream URL.

### 4.8 Cricket fancy results

Results are cricket-only and require both:
- Cricket enabled for the account.
- Results enabled for the account.

Eligible market types: `fancy`, `fancy1`, `oddeven`.

#### Request a result

`POST /api/v1/cricket/results/request`

Headers:

```http
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
Accept: application/json
```

Body:

```json
{
  "eventId": "35632385",
  "marketId": "9.226121420510042"
}
```

- `eventId`: event `gmid`, positive integer; string or integer accepted.
- `marketId`: `marketId` or `mid` from the current event odds response.
- The market must exist in the current odds for that event and have `gtype` `fancy`, `fancy1`, or `oddeven`.
- First successful request registers the pair. Later requests for the same pair return success without creating a duplicate.

Response (`200`):

```json
{
  "ok": true,
  "status": "pending"
}
```

`status` can be `pending`, `declared`, or `void`.

#### List results

`GET /api/v1/cricket/results?eventId=35632385`

Response (`200`):

```json
{
  "eventId": "35632385",
  "eventName": "India v West Indies",
  "results": [
    {
      "marketId": "9.226121420510042",
      "marketName": "30 Over Odd Even Run Bhav",
      "gtype": "oddeven",
      "status": "declared",
      "result": { "type": "other", "value": "1" },
      "requestedAt": "2026-03-16T12:00:00Z",
      "declaredAt": "2026-03-16T12:05:00Z"
    },
    {
      "marketId": "9.226121420510099",
      "marketName": "Match 1st Over Run",
      "gtype": "fancy",
      "status": "pending",
      "result": null,
      "requestedAt": "2026-03-16T12:01:00Z",
      "declaredAt": null
    }
  ]
}
```

The `results` array may be empty.

Declared result mapping:

| Market `gtype` | Declared `result.type` | Meaning of `result.value` |
|---|---|---|
| `fancy` | `runs` | Run total as an integer string, e.g. `"142"` |
| `fancy1` | `yes_no` | `"1"` = yes; `"2"` = no |
| `oddeven` | `other` | `"1"` = odd; `"2"` = even |

Statuses:
- `pending`: no declared result yet; `result` is null.
- `declared`: result is available.
- `void`: market was cancelled; `result` is null and there is no winning value.

A declared result can occasionally be corrected, including changing to `void`. `declaredAt` changes when corrected. Re-check results that have already been settled; do not assume declared results are immutable.

### 4.9 Staying current and Sports rate limits

Sports API responses are the latest data HZURA has at request time. There is no push feed or live stream. To refresh, request the endpoint again. Repeated calls can return unchanged data.

- Refresh `GET /api/v1/{sport}/events/{eventId}` while the event is actively displayed.
- Stop polling when the event is no longer displayed.
- Reuse HTTP connections.
- `/sports`, both event routes, Sports TV, and both cricket Results routes share one account-level rate limit.
- Health is not rate limited.
- Account-specific limit values are not specified in this skill; ask HZURA if a higher limit is needed.
- On `429 rate_limited`, wait `Retry-After` seconds before sending another request. Requests made during the limited period still count.

### 4.10 Sports error codes

| HTTP | `error` | Meaning / action |
|---:|---|---|
| 400 | `invalid_sport` | Sport key does not exist; use an exact enabled key. |
| 400 | `invalid_event_id` | Event ID missing, not a positive whole number, or too long. |
| 400 | `invalid_match_id` | Sports TV match ID missing or invalid. |
| 400 | `invalid_market_id` | Results market ID missing or unusable. |
| 400 | `market_not_eligible` | Market is not `fancy`, `fancy1`, or `oddeven`. |
| 400 | `results_not_supported` | Results route used for a non-cricket sport. |
| 403 | `ip_not_allowed` | Check key and source IP with HZURA. |
| 403 | `sport_not_allowed` | Sport is not enabled for this account. |
| 403 | `results_disabled` | Cricket Results feature is not enabled. |
| 403 | `sports_tv_disabled` | Sports TV is not enabled. |
| 404 | `event_not_found` | Event not in the requested sport/catalog. |
| 404 | `odds_not_found` | No odds available for the event. |
| 404 | `market_not_found` | Market ID is not in current odds. Refresh event odds and verify ID. |
| 404 | `tv_unavailable` | No TV stream for this match. |
| 429 | `rate_limited` | Wait `Retry-After` seconds. |
| 502 | `malformed_upstream_data` | Event/odds/catalog data could not be read; retry shortly. |
| 503 | `security_config_unavailable` | Access check unavailable; retry shortly. |
| 503 | `catalog_unavailable` | Events not ready; retry shortly. |
| 503 | `sports_tv_not_configured` | TV unavailable/configuration issue; contact HZURA if persistent. |
| 503 | `redis_unavailable` | Temporary service issue; retry shortly. |
| 504 | `redis_timeout` | Service timed out; retry shortly. |

## 5. Casino API

### 5.1 Overview and constraints

Casino API gives the operator:
- Provider list and provider logos.
- Category list.
- Paginated game catalog, including game names and image URLs.
- Game launch URL for a player.
- Transfer wallet operations, if the account uses the transfer wallet.
- Seamless wallet callbacks, if the account uses the seamless wallet.

Important:
- Casino always requires API key plus allow-listed server IP.
- No account ID is sent; API key identifies the account.
- Only documented JSON fields are accepted by launch and wallet requests. Unknown fields are refused.
- Launch and wallet request bodies are limited to 8 KiB.
- Casino requests do not use the Sports rate limit.
- One integration can support multiple brands at no extra cost, according to the product overview.
- GGR is billed monthly per provider; refunded and cancelled bets are excluded.
- The API does not create bonuses, jackpots, free spins, or promotions. Free rounds/prizes issued by a game are paid through ordinary bet/win handling.
- No endpoint is documented for looking up one transaction later.
- Operators remain responsible for local compliance in their target markets.

### 5.2 Casino endpoint overview

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/casino/providers` | Providers available to account |
| GET | `/api/v1/casino/categories` | Categories available for filtering |
| GET | `/api/v1/casino/games` | Paginated game catalog |
| POST | `/api/v1/casino/games/{gameId}/launch` | Launch a game for a player |
| POST | `/api/v1/casino/wallet` | Transfer wallet only |

### 5.3 Providers

`GET /api/v1/casino/providers`

No query or body. Returns all providers available to the account in one response; no pagination.

```json
{
  "data": [
    {
      "id": "provider-1",
      "name": "Provider",
      "image": "https://cdn.example.com/casino/providers/provider-1/logo.avif"
    }
  ]
}
```

- `id`: exact, case-sensitive provider filter value for `/games`.
- `name`: display name.
- `image`: HZURA logo URL; may be empty. Use exactly as returned and do not append query parameters.
- Empty provider list is successful: `{"data":[]}`.
- To add/remove providers, ask HZURA.

### 5.4 Categories

`GET /api/v1/casino/categories`

No query or body. Complete list, sorted by name; no pagination.

```json
{
  "data": [
    { "id": "LIVECASINO", "name": "Livecasino" },
    { "id": "SLOT", "name": "Slot" }
  ]
}
```

- `id`: exact, case-sensitive category filter for `/games`.
- Only categories that appear on games available to the account are returned.
- Live casino category uses `LIVECASINO`.
- Empty list is successful: `{"data":[]}`.

### 5.5 Games catalog

`GET /api/v1/casino/games`

Games are returned most popular first. `popularity_rank: 0` means most popular; `null` means not ranked. Filtering and pagination preserve this order.

Query parameters:

| Parameter | Type | Required | Rules |
|---|---|---:|---|
| `provider` | string | No | Exact provider ID from `/providers`, case-sensitive, max 200 chars |
| `category` | string | No | Exact category ID from `/categories`, case-sensitive, max 200 chars |
| `search` | string | No | Search game name or description; case-insensitive, max 100 chars |
| `page` | integer | No | 1 or greater; default 1 |
| `limit` | integer | No | 1–100; default 50 |
| `currency` | string | No | Account-enabled currency; max 16 chars; upper/lowercase accepted. If omitted, account main currency is used if set |
| `language` | string | No | Full language such as `en-US` or `en_US`; max 32 chars. Two-letter `en` does not match |
| `device` | string | No | Match `supported_devices` or `client_types`, e.g. `desktop` or `mobile`; case-insensitive, max 64 chars |

Example:

```http
GET /api/v1/casino/games?provider=provider-1&category=SLOT&search=example&page=1&limit=50&currency=EUR&language=en-US&device=desktop
Authorization: Bearer YOUR_API_KEY
Accept: application/json
```

Response:

```json
{
  "data": [
    {
      "id": "DS-example",
      "name": "Example",
      "provider_id": "provider-1",
      "provider_name": "Provider",
      "category": "CASINO/SLOT",
      "categories": [{ "id": "SLOT", "name": "Slot" }],
      "description": null,
      "images": [],
      "supported_devices": ["desktop", "mobile"],
      "client_types": ["HTML5"],
      "supported_currencies": [{ "id": "EUR", "name": "Euro" }],
      "languages": [{ "id": "en_US", "name": "English" }],
      "demo_support": true,
      "free_round_support": false,
      "rtp": "96.5",
      "volatility": null,
      "features": [],
      "themes": [],
      "release_date": null,
      "popularity_rank": 0
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 1,
    "total": 1,
    "total_pages": 1
  }
}
```

Game fields:
- `id`: game ID used in launch path.
- `name`: display name.
- `provider_id`, `provider_name`: provider identity/display name.
- `category`, `categories`: category information.
- `description`: may be null.
- `images`: list of `{ "type": string, "url": string }`; URLs are HZURA image URLs. Use as returned.
- `supported_devices`, `client_types`: device/client support.
- `supported_currencies`: currency objects `{id,name}`.
- `languages`: language objects `{id,name}`.
- `demo_support`: whether demo mode is supported.
- `free_round_support`: free-round support indicator.
- `rtp`: may be represented as text, e.g. `"96.5"`.
- `volatility`, `release_date`: may be null.
- `features`, `themes`: arrays; can be empty.
- `popularity_rank`: number or null.

Some fields may be empty or missing. Treat optional metadata as optional and do not fail the entire catalog import if a nonessential field is absent.

No games is successful: `data: []`, `total: 0`. A page beyond the end returns empty `data` with the actual total.

### 5.6 Launch a game

`POST /api/v1/casino/games/{gameId}/launch`

- `gameId` must come from the games catalog.
- Valid ID format: 1–128 characters, starts with a letter/digit, then letters, digits, `.`, `_`, or `-`.
- `Content-Type: application/json` is required.
- Use `Authorization: Bearer ...` or `X-Api-Key`.
- Body must be valid JSON and contain only documented fields.

Body:

| Field | Type | Required | Rules |
|---|---|---:|---|
| `player_id` | string | Yes | Your player ID, 1–64 chars; starts letter/digit, then letters/digits/`.`/`_`/`-` |
| `currency` | string | No | Three letters; must match player's currency |
| `language` | string | No | Checks game supports language; max 16 chars; does not set actual game language |
| `device` | string | No | `desktop` or `mobile`, case-insensitive |
| `mode` | string | No | `real` (default) or `demo`; demo requires `demo_support` |
| `display_name` | string | No | Name shown in game; max 50 chars; no control chars; this launch only |
| `return_url` | string | No | HTTP(S) return page; may also be supplied as `returnUrl`; do not include credentials |

Example request:

```http
POST /api/v1/casino/games/DS-example/launch
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
Accept: application/json
```

```json
{
  "player_id": "player-1",
  "currency": "EUR",
  "device": "desktop",
  "mode": "real",
  "display_name": "Alex"
}
```

Response (`200`):

```json
{
  "url": "https://games.example/launch/session"
}
```

Open the returned URL for the player, e.g. in a new tab or an iframe/frame where supported. Do not construct or modify the URL. When `return_url` is omitted or blank, HZURA uses the page configured for the account.

Launch/session behavior:
- A real launch starts a game session lasting 6 hours.
- New bets require a session that has not ended.
- Wins and refunds for a round started in time are still paid after the session ends.
- Demo is play money and never touches a wallet.
- Slots and other RNG games can support demo when `demo_support: true`.
- Live casino providers do not offer demo or sandbox play.
- The game opens in the account language configured with HZURA (or HZURA default). The launch `language` field is a compatibility check only; it does not change the game language.
- `en-US` and `en_US` are equivalent; a two-letter code such as `en` is insufficient.
- If `device` is omitted, desktop is chosen if supported (or if no device list exists); otherwise mobile. If neither is supported, launch can fail with `game_not_available`.
- On first successful launch, player country and main currency are assigned from account configuration and remain the same for that player.
- Player currency must remain the same after first launch.

### 5.7 Player identity

There is no separate create-player endpoint.

- The first successful launch registers `player_id`.
- The wallet does not register players.
- Every later launch and wallet request must use the same `player_id`.
- Player IDs are scoped to the HZURA account; the same ID in another account is a different player.
- Launch for the player before using the transfer wallet.
- If launch fails after the player was registered, launch again with the same ID.
- On seamless wallet callbacks, HZURA sends the same operator `player_id`.

## 6. Casino wallet modes

HZURA selects one wallet type for the account with the operator. All players and games for that account use that wallet type. Do not try to use the transfer endpoint for a seamless-wallet account.

| Mode | Where balance is stored | Operator implementation |
|---|---|---|
| Transfer wallet | HZURA maintains a casino balance per player | Operator calls `POST /api/v1/casino/wallet` to check/deposit/withdraw/rollback |
| Seamless wallet | Operator maintains the balance | Operator exposes one HTTPS wallet callback URL; HZURA calls it for balance, bets, wins and refunds |

### 6.1 Transfer wallet endpoint

`POST /api/v1/casino/wallet`

Only for accounts configured for the transfer wallet.

Supported operations: `BALANCE`, `CREDIT`, `DEBIT`, `ROLLBACK`.

The Casino documentation specifies that:
- `BALANCE` checks balance.
- `CREDIT` adds money to casino balance.
- `DEBIT` takes money from casino balance.
- `ROLLBACK` reverses a prior debit.
- Use the same `player_id` registered by a successful game launch.
- Requests are idempotent by `transaction_id`.

**Important:** The complete request/response field contract for this endpoint must be taken from the current Casino API reference before implementation. Do not infer an undocumented transfer-wallet schema from the seamless callback examples. The shared error reference documents `invalid_wallet`, `unsupported_currency`, `insufficient_balance`, idempotency and rollback errors.

Safe retry rule: resend the exact same request with the same `transaction_id` after a network error or `503`. HZURA returns the first answer and does not move money twice. Reusing a transaction ID with different request data returns `409 wallet_idempotency_conflict`.

### 6.2 Seamless wallet

In seamless mode, the player's money remains in the operator's wallet. The operator gives HZURA one HTTPS callback address. HZURA sends JSON POST requests for balance checks, bets, wins and refunds. The operator's response is passed back to the game.

Operational requirements:
- Accept the connection within 1 second.
- Respond within 3.5 seconds.
- Redirects are not followed.
- A response larger than 16 KiB counts as no answer.
- Verify every request signature before processing it.
- Keep the signing secret private.
- Verify the signature against the exact raw request body bytes, before JSON parsing.
- Every retry is signed again with a new timestamp; the transaction ID remains the idempotency key.

#### Signature headers and algorithm

Headers:

```http
Content-Type: application/json
X-Hzura-Timestamp: <Unix seconds>
X-Hzura-Signature: <lowercase hex HMAC-SHA256>
```

Signature input:

```text
{X-Hzura-Timestamp}.{raw body}
```

Compute HMAC-SHA256 using the shared signing secret, output lowercase hexadecimal. Reject invalid signatures. The documented Node.js verification example:

```ts
import crypto from "node:crypto";

export function isFromHzura(
  headers: Record<string, string | undefined>,
  rawBody: string,
  secret: string
): boolean {
  const timestamp = headers["x-hzura-timestamp"];
  const signature = headers["x-hzura-signature"];

  if (!timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  return (
    signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  );
}
```

Capture the raw body before JSON parsing. In frameworks that parse JSON automatically, configure a raw-body capture mechanism; do not re-serialize parsed JSON for signature verification because byte representation can change.

#### Seamless callback request fields

Fields use the same names as the transfer wallet where applicable. Unknown fields may be added later; ignore fields you do not know.

| Field | Sent on | Meaning |
|---|---|---|
| `operation` | Always | `BALANCE`, `DEBIT`, `CREDIT`, or `ROLLBACK` |
| `player_id` | Always | Operator player ID sent at launch |
| `currency` | Always | Player currency, e.g. `EUR` |
| `transaction_id` | DEBIT/CREDIT/ROLLBACK | Unique ID for this movement |
| `reference_transaction_id` | ROLLBACK | `transaction_id` of the DEBIT being refunded |
| `amount` | DEBIT/CREDIT/ROLLBACK | Numeric amount represented as text |
| `reason` | DEBIT/CREDIT/ROLLBACK | `BET` for DEBIT; `WIN` or `REWARD` for CREDIT; `REFUND` for ROLLBACK |
| `round_id` | When known | Game round ID |
| `game_id` | When known | Game ID used at launch |
| `round_completed` | When known | Boolean; true when round is finished |
| `bonus` | Bonus rounds | Object with `type` (`FREE_ROUND` or `FEATURE_TRIGGER`), sometimes `promo_code` and `bet_amount` |

Amount formatting:
- Normal currencies: two decimals.
- BTC, ETH, XRP, LTC, BCH, BNB and BUSD: up to eight decimals.
- Amount may be `"0.00"` for a free-round DEBIT or losing CREDIT.

Example DEBIT:

```json
{
  "operation": "DEBIT",
  "player_id": "player-1",
  "currency": "EUR",
  "transaction_id": "7316495845",
  "amount": "10.00",
  "reason": "BET",
  "round_id": "1nnrtsy56",
  "game_id": "TK-froggrog",
  "round_completed": false
}
```

Example ROLLBACK:

```json
{
  "operation": "ROLLBACK",
  "player_id": "player-1",
  "currency": "EUR",
  "transaction_id": "7316495900",
  "reference_transaction_id": "7316495845",
  "amount": "10.00",
  "reason": "REFUND",
  "round_id": "1nnrtsy56",
  "game_id": "TK-froggrog",
  "round_completed": true
}
```

#### Seamless callback success response

On success, respond HTTP `200` with the player's balance after the operation. `balance` may be text or a number and must never be below zero.

```json
{
  "balance": "90.00",
  "transaction_id": "your-txn-1001"
}
```

The operator may return its own `transaction_id` for the movement (1–128 characters; letters, digits, `-`, `_`, `.`, `:`). It is shown to the game as the reference. Omit it on `BALANCE`.

#### Seamless callback refusal response

To refuse, respond with a 4xx status and one of:

```json
{
  "error": "insufficient_balance",
  "message": "Balance is too low"
}
```

Documented refusal codes:

| `error` | Use when | Meaning to player |
|---|---|---|
| `insufficient_balance` | Balance too low for bet | Not enough money |
| `player_blocked` | Player not allowed to play | Account is blocked |
| `player_not_found` | Operator does not know player ID | Bet is refused |
| `invalid_request` | Operation cannot be applied, e.g. debit already refunded | Bet is refused |

Wallet callback rules:
- Do not refuse `CREDIT` or `ROLLBACK`; the win/refund has already happened in the game. Apply them.
- A refused DEBIT remains refused. If the same transaction ID is retried, HZURA returns the same refusal without calling the operator again.
- A refusal counts as no answer for HZURA retry behavior; the same transaction ID may be sent again later.
- No answer within 3.5 seconds, a 5xx, redirect, unknown error code, or unreadable response is treated as unknown. Nothing is recorded; HZURA may retry the same transaction ID or send a ROLLBACK for that bet.
- Apply each `transaction_id` only once. If already applied, return HTTP 200 with the balance and same transaction ID you returned originally; do not move money again.
- `ROLLBACK` refunds the DEBIT named by `reference_transaction_id`.
- If the debit was never applied or was already refunded, return HTTP 200 with current balance and move no money.
- ROLLBACK may arrive before its DEBIT. Remember the refunded transaction ID; if that DEBIT arrives later, refuse it with `invalid_request`.
- CREDIT or ROLLBACK can arrive after a game session ends or after a player is blocked. Apply it anyway.
- BALANCE moves no money. It can be sent when a game opens and whenever the game needs the balance.
- A retry of the same transaction ID has a new timestamp/signature.

**Implementation guidance:** use a database transaction and a unique constraint on the transaction ID in the correct account/player scope. Store the original request fingerprint and result. For a repeated identical request, return the stored result. For the same ID with changed operation/player/amount/currency/reference, reject safely. Persist rollback-before-debit markers. Never let balance become negative. This is implementation guidance derived from HZURA's idempotency rules, not an extra HZURA endpoint contract.

## 7. Complete shared error reference

All normal error responses use `{ "error": "...", "message": "..." }`. The error code is stable; message is for people.

| HTTP | Error | Meaning / recommended handling |
|---:|---|---|
| 400 | `invalid_sport` | Unsupported sport key; use supported lowercase key |
| 400 | `invalid_event_id` | Event ID must be positive whole number |
| 400 | `invalid_market_id` | Market ID required/invalid |
| 400 | `market_not_eligible` | Market type not eligible for cricket results |
| 400 | `results_not_supported` | Results only for cricket |
| 400 | `invalid_query` | Casino filter empty/too long or query invalid |
| 400 | `invalid_page` | Page must be positive integer |
| 400 | `invalid_limit` | Limit must be 1–100 |
| 400 | `unsupported_currency` | Currency not enabled for API client or does not match player's fixed currency |
| 400 | `invalid_provider` | Provider ID invalid; use exact `/providers` ID |
| 400 | `invalid_category` | Category ID invalid; use exact `/categories` ID |
| 400 | `invalid_launch` | Launch body/game ID invalid, unknown field, or invalid JSON |
| 400 | `invalid_wallet` | Wallet body/operation/amount/currency/rollback invalid |
| 400 | `player_not_configured` | Account country/currency/language configuration incomplete; contact HZURA |
| 403 | `ip_not_allowed` | Key missing/invalid/disabled or source IP not allowed; check both with HZURA |
| 403 | `sport_not_allowed` | Sport exists but is not enabled |
| 403 | `results_disabled` | Results not enabled |
| 403 | `sports_tv_disabled` | Sports TV not enabled |
| 403 | `casino_access_disabled` | Casino disabled for account |
| 403 | `game_not_available` | Game cannot be opened with requested currency/language/device/mode |
| 404 | `not_found` | Route does not exist, after access check |
| 404 | `event_not_found` | Event not found in sport |
| 404 | `odds_not_found` | Event has no odds |
| 404 | `market_not_found` | Market ID not in current event odds |
| 404 | `tv_unavailable` | No TV for match |
| 404 | `game_not_found` | Game ID not found |
| 404 | `player_not_found` | Player has never been registered by successful launch |
| 404 | `wallet_transaction_not_found` | Rollback references transaction not found for player |
| 405 | `method_not_allowed` | Route exists but wrong HTTP method |
| 409 | `insufficient_balance` | Transfer wallet balance insufficient; nothing moved |
| 409 | `wallet_idempotency_conflict` | Transaction ID reused with different request |
| 409 | `wallet_transaction_pending` | Rare; contact HZURA and use new ID for a new attempt |
| 409 | `wallet_already_rolled_back` | Transfer already reversed |
| 409 | `wallet_transaction_not_reversible` | Transfer refused or is itself a rollback |
| 409 | `wallet_mode_mismatch` | Account uses seamless wallet; transfer endpoint must not be used |
| 413 | `payload_too_large` | Request body larger than 8 KiB |
| 429 | `rate_limited` | Sports rate limit; wait `Retry-After` seconds |
| 500 | `internal_error` | Server error; retry later |
| 502 | `malformed_upstream_data` | Sports event/odds data unreadable; retry shortly |
| 502 | `launch_authentication_failed` | Game launch could not be authenticated; retry shortly |
| 502 | `launch_failed` | Provider refused launch or supplied no game link |
| 502 | `wallet_provider_failed` | Rare wallet provider failure; contact HZURA, use a new ID for a new attempt as directed |
| 503 | `security_config_unavailable` | Access check unavailable; retry shortly |
| 503 | `catalog_unavailable` | Sports event data not ready |
| 503 | `redis_unavailable` | Temporary service issue |
| 503 | `casino_catalog_unavailable` | Casino catalog unavailable |
| 503 | `launch_not_configured` | Game launch not configured; contact HZURA if persistent |
| 503 | `player_store_unavailable` | Player lookup unavailable |
| 503 | `wallet_not_configured` | Wallet not ready; seamless wallet URL/secret may be missing |
| 503 | `wallet_store_unavailable` | Wallet temporarily unavailable; repeat exact request with same transaction ID |
| 504 | `redis_timeout` | Service timed out; retry shortly |
| 504 | `launch_unavailable` | Provider launch timed out; same launch can safely be retried |

### 7.1 Special error notes

- `ip_not_allowed` deliberately does not reveal whether the API key or IP failed.
- `sport_not_allowed` means the sport exists but is disabled; `invalid_sport` means the key is not a supported sport.
- `casino_access_disabled` is different from `ip_not_allowed`: credentials/IP may be correct but Casino access is off.
- On transfer wallet, Casino-disabled accounts refuse new deposits (`CREDIT`) while allowing payouts.
- `player_not_found` on wallet means the player has not been registered by a successful launch.
- `wallet_mode_mismatch` means the account is configured for seamless wallet; implement callbacks instead.
- `wallet_store_unavailable`: repeat same request with same transaction ID; money must not move twice.
- `launch_unavailable`: repeat launch; launch itself never moves money.
- `wallet_transaction_pending` and `wallet_provider_failed` are rare; contact HZURA and follow their guidance.
- `unsupported_currency`: a player's currency is fixed at first launch and must remain the same.

## 8. Recommended integration workflow

### 8.1 Initial setup

1. Request API/sandbox access through HZURA's contact form with API Integration interest: `https://www.hzura.com/contact?interest=api`.
2. Obtain API key and confirm which APIs/features are enabled.
3. Give HZURA the fixed public IP address(es) of every server calling the API.
4. Confirm Casino wallet mode: transfer or seamless.
5. For seamless wallet, provide HZURA the wallet callback URL and arrange the signing secret securely.
6. Confirm account country, main currency, language, enabled providers/games, Sports features, Results and Sports TV access.
7. Call `GET /api/v1/health`.

### 8.2 Sports flow

1. `GET /api/v1/sports`.
2. Select a returned `key`.
3. `GET /api/v1/{sport}/events`.
4. Select an event and use its `gmid`.
5. `GET /api/v1/{sport}/events/{eventId}` for current markets and odds.
6. Refresh event details while it is displayed; stop when no longer displayed.
7. For cricket fancy result, request it using event ID and current market ID, then poll the results endpoint until `declared` or `void`.

### 8.3 Casino flow

1. `GET /api/v1/casino/providers`.
2. `GET /api/v1/casino/categories`.
3. `GET /api/v1/casino/games` with pagination and optional filters.
4. Persist/cache catalog data carefully; refresh it periodically rather than assuming it never changes.
5. Launch a selected game with `POST /api/v1/casino/games/{gameId}/launch`.
6. Open the exact returned `url` for the player.
7. Use the wallet integration selected for the account:
   - Transfer: call `POST /api/v1/casino/wallet` only with its documented schema.
   - Seamless: handle signed callbacks with fast, idempotent balance operations.

## 9. Minimal JavaScript examples

### 9.1 Server-side request helper

```ts
const HZURA_BASE_URL = "https://api.hzura.com/api/v1";

export async function hzuraFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const apiKey = process.env.HZURA_API_KEY;
  if (!apiKey) throw new Error("HZURA_API_KEY is not configured");

  const response = await fetch(`${HZURA_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...init.headers,
    },
    cache: "no-store",
  });

  const body = await response.json();

  if (!response.ok) {
    const error = body?.error ?? "unknown_error";
    const message = body?.message ?? "HZURA request failed";
    const retryAfter = response.headers.get("Retry-After");
    throw Object.assign(new Error(message), {
      status: response.status,
      code: error,
      retryAfter,
      body,
    });
  }

  return body as T;
}
```

Use only from a server whose public IP is allow-listed. For `429`, respect `retryAfter`. For wallet calls, implement endpoint-specific idempotency rather than blindly using this generic helper.

### 9.2 Sports discovery

```ts
type Sport = { key: string; name: string };
type Event = {
  gmid: number;
  ename?: string;
  status?: string;
  [key: string]: unknown;
};

const sports = await hzuraFetch<{ sports: Sport[] }>("/sports");
const sportKey = sports.sports[0]?.key;

if (sportKey) {
  const events = await hzuraFetch<Event[]>(
    `/${encodeURIComponent(sportKey)}/events`
  );

  const eventId = events[0]?.gmid;
  if (eventId) {
    const details = await hzuraFetch<{
      sport: string;
      event_id: number;
      event: Event;
      odds: unknown[];
    }>(`/${encodeURIComponent(sportKey)}/events/${eventId}`);
  }
}
```

### 9.3 Casino game launch

```ts
const result = await hzuraFetch<{ url: string }>(
  `/casino/games/${encodeURIComponent(gameId)}/launch`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      player_id: playerId,
      currency: "EUR",
      device: "desktop",
      mode: "real",
      return_url: "https://operator.example/casino",
    }),
  }
);

// Send result.url to the client as the launch destination.
// Do not build or rewrite the game URL.
```

Replace sample currency and return URL with actual account/player configuration. Do not hard-code the example currency unless HZURA enabled it and it matches the player's first-launch currency.

## 10. Agent implementation checklist

Before coding:
- [ ] Confirm Sports/Casino access, API key and allow-listed server IP.
- [ ] Confirm account wallet mode and currency/language/country settings.
- [ ] Confirm enabled sports, Results, Sports TV, providers and games.
- [ ] Read current HZURA docs for the exact transfer-wallet request contract.

During coding:
- [ ] Keep API key and seamless signing secret server-only.
- [ ] Use HTTPS and exact `/api/v1` base.
- [ ] Send documented fields only in launch and wallet requests.
- [ ] Use exact provider/category IDs and game IDs from API responses.
- [ ] Treat optional game metadata as optional.
- [ ] Handle unknown odds market types without crashing.
- [ ] Do not assume odds or catalog arrays are non-empty.
- [ ] Preserve game image/logo URLs exactly.
- [ ] Use the first successful launch to register player identity.
- [ ] Enforce fixed player currency after first launch.
- [ ] For seamless callbacks, verify HMAC against raw body and timestamp.
- [ ] Enforce idempotency and atomic balance updates.
- [ ] Never reject a valid CREDIT or ROLLBACK merely because the session ended/player was blocked.
- [ ] Never let wallet balance become negative.
- [ ] Respect `Retry-After` on Sports 429 responses.
- [ ] Retry uncertain wallet operations with the same transaction ID.
- [ ] Never fabricate TV or game launch URLs.

Before deployment:
- [ ] Test health, authentication, IP allow-list and enabled features.
- [ ] Test empty catalog/events and missing optional fields.
- [ ] Test transient 502/503/504 handling.
- [ ] Test wallet duplicate transaction, conflicting duplicate, insufficient balance, rollback, and rollback-before-debit.
- [ ] Ensure logs redact API keys, signatures/secrets, and sensitive player/payment data.

## 11. Source gaps and cautions

The supplied HZURA documentation pages define the API contracts above. The transfer-wallet endpoint is documented as `POST /api/v1/casino/wallet`, but its detailed request field table is separate from the seamless callback contract. Do not assume the seamless callback request schema is identical to the transfer-wallet HTTP request schema. Re-open the current Casino API reference's **Transfer Wallet** section before implementing that endpoint.

HZURA account configuration controls actual access, currency, country, language, sports, TV, results, providers, games, wallet mode and rate limits. Example response values in this file are illustrative and are not guaranteed to be returned by a particular account.
