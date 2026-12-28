# Inlet source: Upbit

Reads every market on the crypto exchange [Upbit](https://upbit.com/) with its names and warnings, the current tickers of the markets you pick and their daily candles, into a warehouse, through the public [Upbit Open API](https://global-docs.upbit.com/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Upbit's API documentation, in the shape it documents. This source has **not been run against a real Upbit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-upbit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Upbit**, and fill in the form.

## Signing in

The quotation data is public, so this source needs no account or key. List the **Markets** to read, quote first, like KRW-BTC,KRW-ETH. For Upbit Singapore, Indonesia or Thailand, set **API address** to its regional API.

**Test source** reads the tickers of the markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | required | Upbit market codes separated by commas, quote first, like KRW-BTC, BTC-ETH or USDT-BTC. They pick the tickers and candles to read; the market list always has every market. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |
| API address | `https://api.upbit.com` | The Upbit API to use: https://api.upbit.com (Korea), or the regional one, like https://sg-api.upbit.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `market` |  | Every market on Upbit: code, Korean and English names and its warnings |
| `tickers` | `market` |  | The current ticker of each market you pick: last trade, open, high, low, change, 24-hour and 52-week figures |
| `candles_daily` | `market`, `candle_time` | `candle_time` | Daily candles of each market: the UTC day, the Korean day, open, high, low, close, change and traded value and volume |

Markets and tickers are read whole on each sync. Candles come newest first, 200 a request, and the read stops at the start date or a day before the last saved candle.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
