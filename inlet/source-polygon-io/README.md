# Inlet source: Polygon.io

Reads the REST API of [Polygon.io](https://polygon.io/docs) (now also sold as Massive) into a warehouse: the tickers of the market you pick, the exchanges, and the daily bars and dividends of the tickers you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Polygon.io's API documentation, in the shape it documents. This source has **not been run against a real Polygon.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-polygon-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Polygon.io**, and fill in the form.

## Signing in

Paste an **API key** from your Polygon.io dashboard; the free plan works. It is sent as a bearer token.

**Test source** asks for the list of stock exchanges; a 401 or 403 answer is shown as a refused key.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from the dashboard of your Polygon.io account (the free plan works, with 5 requests a minute). Sent as Authorization: Bearer .... |
| Market | `stocks` | The market whose tickers to list. |
| Tickers | `AAPL,MSFT` | Tickers, separated by commas, such as AAPL or X:BTCUSD, to read daily bars and dividends of. Empty leaves those out. |
| Start date | none | The first day (YYYY-MM-DD) to read daily bars and dividends from. Empty reads the last 2 years (what the free plan gives). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickers` | `ticker`, `market` |  | One row per active ticker of the chosen market: name, type, primary exchange, currency, CIK, FIGI codes and last update |
| `exchanges` | `id` |  | One row per exchange: type, asset class, name, acronym, MIC codes and site |
| `daily_bars` | `ticker`, `day` | `day` | One row per chosen ticker per day: open, high, low, close, volume, volume weighted price and number of transactions (adjusted for splits) |
| `dividends` | `id` |  | One row per dividend of the chosen tickers: cash amount, currency, type, frequency, and declaration, ex-dividend, record and pay dates |

daily_bars reads again the last day each sync. The free plan allows 5 requests a minute and two years of history; a 429 answer is waited out and tried again. dividends is read whole from the start date each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
