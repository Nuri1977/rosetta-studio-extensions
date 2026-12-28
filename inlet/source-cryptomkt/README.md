# Inlet source: CryptoMKT

Reads [CryptoMKT](https://api.exchange.cryptomkt.com)'s public API v3 into a warehouse: its currencies, symbols and tickers, and the public trades of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CryptoMKT's API documentation, in the shape it documents. This source has **not been run against a real CryptoMKT account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cryptomkt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CryptoMKT**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the BTCCLP ticker.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTCCLP,ETHCLP` | Symbols, separated by commas, such as BTCCLP, to read trades of. Empty leaves that stream out. |
| Start date | none | The first day of trades to read. Empty starts one day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `currency` |  | One row per currency: name, whether it is a crypto currency, deposit and withdrawal switches, networks as JSON |
| `symbols` | `symbol` |  | One row per symbol: base and quote, status, increments and fee rates |
| `tickers` | `symbol` |  | One row per symbol: bid, ask, last, open, high, low and 24 hour volume |
| `trades` | `symbol`, `id` | `timestamp` | One row per public trade of the chosen symbols: price, quantity, side and time |

trades asks from the saved trade time, oldest first, 1000 at a time. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
