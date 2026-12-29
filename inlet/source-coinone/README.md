# Inlet source: Coinone

Reads market data from the Korean crypto exchange [Coinone](https://coinone.co.kr/): the currencies with their deposit and withdrawal rules, the markets and tickers of a quote currency and the latest public trades of the coins you pick, into a warehouse, through the public [Coinone API](https://docs.coinone.co.kr/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coinone's API documentation, in the shape it documents. This source has **not been run against a real Coinone account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinone-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coinone**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. Keep **Quote currency** at KRW and list the **Coins for trades**, like BTC,ETH.

**Test source** reads the ticker of the first coin.

## Settings

| Field | Default | Notes |
|---|---|---|
| Quote currency | required | The quote currency of the markets to read; Coinone lists its markets in KRW. |
| Coins for trades | `BTC,ETH` | Coin symbols separated by commas, like BTC or XRP, traded against the quote currency. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `symbol` |  | Every currency: deposit and withdrawal status, confirmations, precision and fees |
| `markets` | `quote_currency`, `target_currency` |  | Every market of the quote currency: price and quantity units, order limits, status and order types |
| `tickers` | `quote_currency`, `target_currency` |  | The ticker of every market: high, low, first, last, volumes and best asks and bids |
| `trades` | `target_currency`, `id` | `timestamp` | The latest 200 public trades of each coin you pick: trade id, time, price, quantity and side |

Currencies, markets and tickers are read whole on each sync. Coinone gives only the latest 200 trades of a coin, so trades keep what is new since the last saved trade; sync often to keep a full history. Coinone can refuse a request in an HTTP 200 answer; the hook turns that into an error with its text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
