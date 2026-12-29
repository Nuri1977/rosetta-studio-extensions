# Inlet source: Independent Reserve

Reads public market data from [Independent Reserve](https://www.independentreserve.com/features/api)'s API into a warehouse: the currencies it trades and quotes in, its FX rates, and for the markets you choose their summaries, recent trades and hourly trade history.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Independent Reserve's API documentation, in the shape it documents. This source has **not been run against a real Independent Reserve account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-independent-reserve-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Independent Reserve**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the currencies it trades.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `xbt/aud,eth/aud` | Markets as primary/secondary currency codes, separated by commas, such as xbt/aud or eth/nzd. Empty leaves the market streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `kind`, `code` |  | One row per currency code: primary (can be traded, such as Xbt) or secondary (prices are given in it, such as Aud) |
| `fx_rates` | `currency_code_a`, `currency_code_b` |  | One row per pair of fiat currencies: the rate between them |
| `market_summaries` | `market`, `created_timestamp_utc` |  | One row per market and read: last price, best bid and offer, and the day's high, low, average and volumes |
| `recent_trades` | `market`, `trade_timestamp_utc`, `secondary_currency_trade_price`, `primary_currency_amount` | `trade_timestamp_utc` | One row per recent trade of a chosen market: time, amount and price |
| `trade_history_hourly` | `market`, `start_timestamp_utc` | `start_timestamp_utc` | One row per market and hour: trade count, volumes and opening, closing, high, low and average prices |

recent_trades asks for the last 50 trades of each market on every sync and keeps the ones from the saved time on; trades carry no id, so two trades at the same time, price and amount are kept as one. trade_history_hourly asks for the last 240 hours each sync, so syncs more than ten days apart leave a gap.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
