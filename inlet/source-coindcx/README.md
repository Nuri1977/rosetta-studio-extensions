# Inlet source: CoinDCX

Reads market data from the crypto exchange [CoinDCX](https://coindcx.com/): every market with its limits and precision, the 24-hour ticker of every market and the latest public trades of the pairs you pick, into a warehouse, through the public [CoinDCX API](https://docs.coindcx.com/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinDCX's API documentation, in the shape it documents. This source has **not been run against a real CoinDCX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coindcx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinDCX**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Pairs for trades** as CoinDCX writes them in a market's pair field, like B-BTC_USDT.

**Test source** reads one trade of the first pair.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for trades | `B-BTC_USDT,I-BTC_INR` | Pairs as CoinDCX writes them in a market's pair field, separated by commas, like B-BTC_USDT or I-BTC_INR. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `coindcx_name` |  | Every market: CoinDCX name, pair, status, currencies, precision, quantity and price limits and order types |
| `tickers` | `market` |  | The 24-hour ticker of every market: change, high, low, volume, last price, bid and ask |
| `trades` | `pair`, `time`, `price`, `quantity`, `buyer_is_maker` | `time` | The latest 500 public trades of each pair you pick: time, price, quantity and whether the buyer was the maker |

Markets and tickers are read whole on each sync. CoinDCX gives only the latest 500 trades of a pair, with no trade id, so a trade is keyed by its pair, time, price, quantity and side, and trades keep what is new since the last saved time; sync often to keep a full history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
