# Inlet source: Poloniex

Reads the spot markets you pick on the crypto exchange [Poloniex](https://poloniex.com/), with their trading limits, their 24-hour tickers and their daily price candles, into a warehouse, through the public [Poloniex spot API](https://api-docs.poloniex.com/spot/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Poloniex's API documentation, in the shape it documents. This source has **not been run against a real Poloniex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-poloniex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Poloniex**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Markets** to read, like BTC_USDT,ETH_USDT.

**Test source** reads the first market's 24-hour ticker.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | required | Poloniex spot markets separated by commas, like BTC_USDT or TRX_USDT. They pick the markets, tickers and candles to read. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `symbol` |  | Each market you pick: base and quote coins, display name, state, scales, smallest order and margin support |
| `tickers` | `symbol` |  | The 24-hour ticker of each market: open, high, low, close, volumes, trades, change, best bid and ask and mark price |
| `candles_daily` | `symbol`, `start_time` | `start_time` | Daily candles of each market: open, high, low, close, volumes, taker volumes, trades and weighted average |

Markets and tickers are read whole on each sync. Candles are read up to 500 days a request and go on from a day before the last saved candle, so today's candle is read again until the day ends.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
