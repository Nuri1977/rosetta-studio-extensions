# Inlet source: DigiFinex

Reads [DigiFinex](https://docs.digifinex.com)'s public API into a warehouse: its markets, spot symbols and tickers, and the recent public trades of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DigiFinex's API documentation, in the shape it documents. This source has **not been run against a real DigiFinex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-digifinex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DigiFinex**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `btc_usdt,eth_usdt` | Symbols, separated by commas, such as btc_usdt, to read the trades of. Empty leaves trades out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `market` |  | One row per market: precisions and minimum order size |
| `spot_symbols` | `symbol` |  | One row per spot symbol: base and quote asset, status, zone, limits and order types |
| `tickers` | `symbol`, `date` |  | One row per symbol each time it is read: last price, best bid and ask, 24 hour high, low, volume and change |
| `trades` | `symbol`, `id` | `date` | One row per recent public trade of the chosen symbols: price, amount, side and time |

trades reads up to the latest 500 public trades of each symbol on each sync (the public API gives no older ones), so run it often to keep every trade. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
