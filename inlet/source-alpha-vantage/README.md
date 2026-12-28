# Inlet source: Alpha Vantage

Reads daily stock prices, company overviews, earnings and dividends for chosen symbols from [Alpha Vantage](https://www.alphavantage.co/) into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Alpha Vantage's API documentation, in the shape it documents. This source has **not been run against a real Alpha Vantage account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-alpha-vantage-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Alpha Vantage**, and fill in the form.

## Signing in

**API key**: get a free key at alphavantage.co/support/#api-key; it is sent as the `apikey` parameter and kept in Studio's keystore. The free key allows 25 requests a day, and each sync makes five requests per symbol, so keep the list short or use a premium key.

**Test source** reads the first symbol's latest quote.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An Alpha Vantage API key (alphavantage.co/support/#api-key). Sent as the apikey parameter. |
| Symbols | required | Stock symbols, separated by commas, like IBM,MSFT. |
| Price history | `compact` | compact reads the last 100 trading days; full reads the whole history (a premium feature for daily prices). |
| Start date | none | Keep daily prices from this day on (YYYY-MM-DD). Empty keeps all that are read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `daily_prices` | `symbol`, `date` | `date` | Daily open, high, low, close and volume per symbol (unadjusted) |
| `company_overview` | `symbol` |  | One row per symbol: company profile and key ratios |
| `quarterly_earnings` | `symbol`, `fiscal_date_ending` |  | Reported and estimated earnings per share by quarter |
| `annual_earnings` | `symbol`, `fiscal_date_ending` |  | Reported earnings per share by fiscal year |
| `dividends` | `symbol`, `ex_dividend_date` |  | Dividends with their dates and amount |

`daily_prices` keeps only days after the newest one already read (Alpha Vantage sends the last 100 days each time, or the whole history with full); the other streams are read whole. When Alpha Vantage refuses a call (a bad symbol or the daily limit), the sync stops with its message.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
