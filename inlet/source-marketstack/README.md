# Inlet source: Marketstack

Reads stock market data from [Marketstack](https://marketstack.com/) into a warehouse: end-of-day prices (raw and adjusted), dividends and splits of the symbols you name, their ticker details, and Marketstack's lists of exchanges, currencies and time zones.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Marketstack's API documentation, in the shape it documents. This source has **not been run against a real Marketstack account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-marketstack-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Marketstack**, and fill in the form.

## Signing in

Your **API access key** from the Marketstack dashboard, sent in the access_key query parameter.

**Test source** reads the first exchange.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access key | required | Kept in Studio's keystore. Your API access key, from the dashboard of your Marketstack account. |
| Symbols | required | Stock ticker symbols separated by commas, such as AAPL or MSFT. |
| Start date | none | The first trading day to read. Empty starts a year ago. |
| Look back (days) | `7` | How far before the last saved day each sync reads again, to pick up corrected or adjusted values. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `eod` | `symbol`, `date` | `date` | One row per symbol and trading day: open, high, low, close, volume and the adjusted values |
| `dividends` | `symbol`, `date` | `date` | One row per symbol and dividend day |
| `splits` | `symbol`, `date` | `date` | One row per symbol and split day |
| `tickers` | `symbol` |  | One row per symbol named in the settings, with its exchange |
| `exchanges` | `mic` |  | One row per stock exchange |
| `currencies` | `code` |  | One row per currency |
| `timezones` | `timezone` |  | One row per time zone |

Prices, dividends and splits are read from the saved day less the look back (7 days by default). A symbol added to the settings later starts from the saved day too, so run a full refresh after adding one. Every read counts toward your plan's monthly requests (100 on the free plan), and each page of 1,000 rows is one request.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
