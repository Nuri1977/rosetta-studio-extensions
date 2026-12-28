# Inlet source: Luno

Reads data from [Luno](https://www.luno.com/en/developers/api)'s exchange API into a warehouse: the markets and their limits, tickers, recent trades of the pairs you choose, and with an API key of your own your account balances and daily candles.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Luno's API documentation, in the shape it documents. This source has **not been run against a real Luno account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-luno-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Luno**, and fill in the form.

## Signing in

Nothing for markets, tickers and trades. For balances and candles, the id and secret of a Luno API key with read permission (Settings, API keys).

**Test source** asks for the tickers, or for your balances when a key is given.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `XBTZAR,ETHZAR` | Market pairs, separated by commas, such as XBTZAR or ETHMYR, to read trades (and candles) of. Empty leaves those streams out. |
| API key id | none | Optional. The id of a Luno API key (Settings, API keys) with read permission. Balances and candles need it; empty leaves them out. |
| API key secret | none | Kept in Studio's keystore. The secret of that API key. |
| Candles start date | none | The first day of daily candles to read. Empty starts 365 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `market_id` |  | One row per market: status, currencies, volume and price limits and scales |
| `tickers` | `pair`, `timestamp` |  | One row per pair and read: bid, ask, last trade, 24-hour volume and status |
| `trades` | `pair`, `sequence` | `timestamp` | One row per trade of a chosen pair: sequence, time, price, volume and side |
| `balances` | `account_id` |  | One row per account of yours: asset, balance, reserved and unconfirmed amounts |
| `candles` | `pair`, `timestamp` | `timestamp` | One row per pair and day: open, high, low, close and volume |

trades asks for trades after the saved time, but the API keeps only the last day, so a sync more than a day after the last one leaves a gap. candles asks for up to 1,000 days after the saved day on each sync. Prices and amounts come as text and are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
