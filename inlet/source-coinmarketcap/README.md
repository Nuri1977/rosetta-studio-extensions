# Inlet source: CoinMarketCap

Reads market data from [CoinMarketCap](https://coinmarketcap.com/) into a warehouse: the latest listings with price, volume and market cap, the maps of cryptocurrencies, exchanges and fiat currencies, and the global market metrics.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinMarketCap's API documentation, in the shape it documents. This source has **not been run against a real CoinMarketCap account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinmarketcap-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinMarketCap**, and fill in the form.

## Signing in

The **API key** from the overview page of your CoinMarketCap developer account, sent in the X-CMC_PRO_API_KEY header.

**Test source** reads /v1/key/info and shows the credits left this month.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from the overview page of your CoinMarketCap developer account. |
| Currency | `USD` | The currency quotes are given in, such as USD or EUR (one currency on the Basic plan). |
| Listings | `1000` | How many coins (by market cap) the listings stream reads, up to 5000 per request. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `listings` | `id` |  | One row per coin, by market cap, with its quote in the chosen currency |
| `cryptocurrency_map` | `id` |  | One row per cryptocurrency CoinMarketCap tracks |
| `exchange_map` | `id` |  | One row per exchange |
| `fiat_map` | `id` |  | One row per fiat currency |
| `global_metrics` | `last_updated` |  | One row per read: the whole market's figures |

Every stream is a full refresh. Listings cost one credit per 200 coins on CoinMarketCap's plans, so keep Listings at what you need. The maps are read 5000 at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
