# Inlet source: Financial Modeling Prep

Reads stock market data from [Financial Modeling Prep](https://site.financialmodelingprep.com/) into a warehouse: the company profile and latest quote of each symbol you name, its daily end-of-day prices, and its yearly or quarterly income statements.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Financial Modeling Prep's API documentation, in the shape it documents. This source has **not been run against a real Financial Modeling Prep account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-financial-modeling-prep-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Financial Modeling Prep**, and fill in the form.

## Signing in

With an **API key**: sign in at financialmodelingprep.com and copy the key from your dashboard. Studio keeps it in its keystore. The free plan covers a limited set of symbols and calls a day; a symbol your plan does not cover is refused.

**Test source** reads the quote of the first symbol in the settings.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Financial Modeling Prep API key, from the dashboard of your account at financialmodelingprep.com. |
| Symbols | required | Stock symbols separated by commas, such as AAPL or MSFT. Free plans cover a limited set of symbols. |
| Start date | none | The first day of prices to read. Empty starts on Jan 1 2024. |
| Statement period | `annual` | Whether income statements are yearly or quarterly. Quarterly statements need a paid plan. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profiles` | `symbol` |  | One row per symbol: company name, exchange, sector, industry, market cap and identifiers |
| `quotes` | `symbol` |  | One row per symbol: latest price, change, day and year range, volume and moving averages |
| `prices_daily` | `symbol`, `date` | `date` | One row per symbol and trading day: open, high, low, close, volume and VWAP |
| `income_statements` | `symbol`, `date`, `period` |  | One row per symbol and statement (the latest 20): revenue, costs, operating and net income, EBITDA and EPS |

Prices are read from a day before the saved day, so a late correction to the last day is picked up. A symbol added to the settings later starts from the saved day, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
