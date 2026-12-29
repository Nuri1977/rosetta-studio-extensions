# Inlet source: CoinCap

Reads crypto market data from [CoinCap](https://coincap.io/) into a warehouse: every asset with its rank, price, market cap, supply and 24-hour change, the daily price history of the assets you name, exchanges, markets (trading pairs) and conversion rates.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinCap's API documentation, in the shape it documents. This source has **not been run against a real CoinCap account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coincap-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinCap**, and fill in the form.

## Signing in

An **API key** from pro.coincap.io, sent as a bearer token. Each call uses credits from your CoinCap plan.

**Test source** reads the top asset.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your API key from the dashboard at pro.coincap.io. |
| Assets for price history | `bitcoin,ethereum` | CoinCap asset IDs separated by commas, such as bitcoin or ethereum (the id column of the assets stream). Empty reads no history. |
| Start date | none | The first day of price history to read. Empty starts a year ago. |
| Markets of exchange | none | Only the markets of this exchange ID, such as binance. Empty reads the markets of every exchange. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `assets` | `id` |  | One row per asset: rank, price, market cap, supply and 24-hour figures |
| `asset_history` | `asset_id`, `date` | `date` | One row per asset named in the settings and day, with the day's price |
| `exchanges` | `exchange_id` |  | One row per exchange |
| `markets` | `exchange_id`, `base_id`, `quote_id` |  | One row per exchange and trading pair |
| `rates` | `id` |  | One row per currency, with its rate in US dollars |

Assets, exchanges, markets and rates give the market as it is now; run the sync on a schedule and use append mode to keep a history. Price history is read from the saved day on (that day again). An asset added to the settings later starts from the saved day too, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
