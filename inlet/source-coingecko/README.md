# Inlet source: CoinGecko

Reads market data from [CoinGecko](https://www.coingecko.com/) into a warehouse: prices, market caps and volumes of the top coins, the full coin list, coin categories, exchanges and the global market figures.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinGecko's API documentation, in the shape it documents. This source has **not been run against a real CoinGecko account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coingecko-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinGecko**, and fill in the form.

## Signing in

An **API key** from the Developer Dashboard of your CoinGecko account. A free **Demo** key goes to api.coingecko.com in the x-cg-demo-api-key header; a paid **Pro** key goes to pro-api.coingecko.com in x-cg-pro-api-key.

**Test source** calls /ping with the key.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Demo or Pro API key from the Developer Dashboard of your CoinGecko account. |
| Plan | `demo` | demo for a free Demo key (api.coingecko.com), pro for a paid key (pro-api.coingecko.com). |
| Currency | `usd` | The currency prices and market caps are given in, such as usd or eur. |
| Pages of coins | `4` | How many pages of 250 coins (by market cap) the coin markets stream reads. 4 reads the top 1000. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `coin_markets` | `id` |  | One row per coin, top coins by market cap, in the chosen currency |
| `coins` | `id` |  | One row per coin CoinGecko lists |
| `categories` | `id` |  | One row per coin category |
| `exchanges` | `id` |  | One row per exchange |
| `global` | `updated_at` |  | One row per read: the whole market's figures |

Every stream is a full refresh: CoinGecko gives the market as it is now. Run the sync on a schedule and use append mode to keep a history. The Demo plan allows about 30 calls a minute; the engine waits on 429 answers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
