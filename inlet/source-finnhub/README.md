# Inlet source: Finnhub

Reads stock market data from [Finnhub](https://finnhub.io/) into a warehouse for the symbols you name: company profiles, the latest quote of each (one row per quote time, so a schedule builds a history), company news, and general market news.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Finnhub's API documentation, in the shape it documents. This source has **not been run against a real Finnhub account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-finnhub-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Finnhub**, and fill in the form.

## Signing in

The **API key** from your Finnhub dashboard, sent in the X-Finnhub-Token header. The free plan covers US symbols and allows 60 calls a minute.

**Test source** reads the quote of the first symbol.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from the dashboard of your Finnhub account (the free plan works). |
| Symbols | required | Stock symbols separated by commas, such as AAPL, MSFT (US listings on the free plan). |
| Start date | none | The first day of company news to read. Empty reads the last 30 days on the first sync (the free plan keeps one year). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `company_profiles` | `ticker` |  | One row per symbol (unknown symbols are left out) |
| `quotes` | `symbol`, `quoted_at` |  | One row per symbol and quote time |
| `company_news` | `id` | `published_at` | One row per article about a symbol |
| `market_news` | `id` |  | One row per general market article |

Company news is read from the saved day, one request per symbol. Quotes are what Finnhub says now; append mode keeps each reading. The free plan keeps one year of company news.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
