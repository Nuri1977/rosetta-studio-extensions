# Inlet source: Crypto.com Exchange

Reads every instrument on [Crypto.com Exchange](https://crypto.com/exchange) (spot pairs, perpetuals and futures) with its sizes and limits, the current tickers of the instruments you pick and their candles, into a warehouse, through the public [Exchange API](https://exchange-docs.crypto.com/exchange/v1/rest-ws/index.html).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Crypto.com Exchange's API documentation, in the shape it documents. This source has **not been run against a real Crypto.com Exchange account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-crypto-com-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Crypto.com Exchange**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Instruments** to read, like BTC_USD,ETH_USD, and pick a **Candle size**.

**Test source** reads the ticker of the first instrument.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instruments | required | Crypto.com Exchange instrument names separated by commas, like BTC_USD, ETH_USDT or BTCUSD-PERP. They pick the tickers and candles to read; the instrument list always has every instrument. |
| Candle size | `1D` | How much time one candle covers. |
| Start date | none | The first day of candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instruments` | `symbol` |  | Every instrument: name, kind, base and quote currency, decimals, tick sizes, leverage and expiry |
| `tickers` | `instrument_name` |  | The current ticker of each instrument you pick: last price, 24-hour high, low, change and volume, best bid and ask and open interest |
| `candles` | `instrument_name`, `timeframe`, `open_time` | `open_time` | Candles of each instrument: open time, open, high, low, close and volume |

Instruments and tickers are read whole on each sync. Candles are read from the start date, 300 a request, and later syncs start at the last saved candle.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
