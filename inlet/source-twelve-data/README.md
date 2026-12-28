# Inlet source: Twelve Data

Reads market data from [Twelve Data](https://twelvedata.com/) into a warehouse: price bars (open, high, low, close, volume) of the stocks, forex pairs or crypto pairs you name, and Twelve Data's lists of stocks, forex pairs, cryptocurrencies and exchanges.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Twelve Data's API documentation, in the shape it documents. This source has **not been run against a real Twelve Data account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-twelve-data-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Twelve Data**, and fill in the form.

## Signing in

An **API key** from the API Keys page of your Twelve Data account, sent as Authorization: apikey <key>. The free Basic plan works, with its limit of credits a minute and a day.

**Test source** reads your plan's usage.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Twelve Data API key, from the API Keys page of your Twelve Data account. |
| Symbols | required | Symbols to read price history for, separated by commas, such as AAPL, EUR/USD or BTC/USD. |
| Interval | `1day` | The length of one price bar. |
| Start date | none | The first date to read price history from. Empty starts at 2000-01-01. |
| Country for the stock list | `United States` | Lists only the stocks of this country (as Twelve Data names it). Empty lists every stock, which is a very large list. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `time_series` | `symbol`, `interval`, `datetime` | `datetime` | One row per symbol and bar, oldest first |
| `stocks` | `symbol`, `mic_code` |  | One row per stock and exchange, for the country in the settings |
| `forex_pairs` | `symbol` |  | One row per forex pair |
| `cryptocurrencies` | `symbol` |  | One row per crypto pair |
| `exchanges` | `code` |  | One row per stock exchange |

Each sync reads up to 5,000 bars per symbol, from the saved bar on (that bar again, so a bar still forming is brought up to date). A long first history therefore takes a few syncs; each one goes on where the last stopped. Bar times are in the exchange's own time zone and are kept as text. A symbol added later starts from the saved bar too, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
