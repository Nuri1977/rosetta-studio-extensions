# Inlet source: Tiingo

Reads end-of-day stock prices and ticker details, and daily crypto and forex prices, from [Tiingo](https://www.tiingo.com/) into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tiingo's API documentation, in the shape it documents. This source has **not been run against a real Tiingo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tiingo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tiingo**, and fill in the form.

## Signing in

**API token**: in Tiingo, open **Account**, then **API**, then **Token**; it is sent as `Authorization: Token …` and kept in Studio's keystore. Fill in the **Stock tickers**; **Crypto tickers** and **Forex tickers** are optional, and their streams are left out when empty. Tiingo's free plan limits requests per hour and per day and the number of different tickers a month.

**Test source** sends Tiingo's test request.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. Your Tiingo API token (tiingo.com, Account, API, Token). Sent as Authorization: Token .... |
| Stock tickers | required | Stock or fund tickers, separated by commas, like AAPL,VTI. |
| Crypto tickers | none | Optional. Crypto pairs, separated by commas, like btcusd,ethusd. Empty leaves crypto_prices out. |
| Forex tickers | none | Optional. Currency pairs, separated by commas, like eurusd,gbpusd. Empty leaves fx_prices out. |
| Start date | none | Read prices from this day on (YYYY-MM-DD). Empty reads the last year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `daily_prices` | `ticker`, `date` | `date` | End-of-day prices per stock ticker, raw and adjusted for splits and dividends, with dividends and splits |
| `tickers` | `ticker` |  | One row per stock ticker: name, exchange, first and last price day, description |
| `crypto_prices` | `ticker`, `date` | `date` | Daily prices per crypto pair |
| `fx_prices` | `ticker`, `date` | `date` | Daily prices per currency pair |

The price streams read from the newest day already read (that day again, as it may have been partial); `tickers` is read whole. Adjusted prices change after a split or dividend; resync `daily_prices` in full to rewrite them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
