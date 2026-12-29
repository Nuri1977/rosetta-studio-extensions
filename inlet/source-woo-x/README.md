# Inlet source: WOO X

Reads [WOO X](https://docs.woox.io)'s public API v1 into a warehouse: its spot and perpetual instruments, tokens and perpetual futures figures, and the recent public trades of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WOO X's API documentation, in the shape it documents. This source has **not been run against a real WOO X account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-woo-x-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WOO X**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of instruments.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `SPOT_BTC_USDT,PERP_BTC_USDT` | Symbols, separated by commas, such as SPOT_BTC_USDT or PERP_ETH_USDT, to read recent trades of. Empty leaves trades out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instruments` | `symbol` |  | One row per symbol: size and price limits, ticks, minimum order value and price range |
| `tokens` | `token`, `network` |  | One row per token per network: name, decimals, and whether it is delisted or can be used as collateral |
| `futures` | `symbol` |  | One row per perpetual: index and mark price, funding rates, next funding time, open interest and 24 hour figures |
| `trades` | `symbol`, `executed_at`, `price`, `quantity`, `side` | `executed_at` | One row per recent public trade of the chosen symbols: price, quantity, taker side and time |

trades reads the last 500 trades of each symbol and keeps the ones newer than the last sync, so a gap longer than that is not filled. WOO X gives trades no id, so a trade is known by its symbol, time, price, quantity and side. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
