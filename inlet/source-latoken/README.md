# Inlet source: LATOKEN

Reads [LATOKEN](https://api.latoken.com/doc/v2)'s public API into a warehouse: its currencies, pairs and tickers, and the recent public trades of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LATOKEN's API documentation, in the shape it documents. This source has **not been run against a real LATOKEN account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-latoken-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LATOKEN**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `BTC/USDT,ETH/USDT` | Pairs, separated by commas, written base/quote such as BTC/USDT, to read the trades of. Empty leaves trades out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `id` |  | One row per currency: id, tag, name, type, status, decimals and tier |
| `pairs` | `id` |  | One row per pair: base and quote currency ids, ticks, decimals and order limits |
| `tickers` | `symbol`, `update_timestamp` |  | One row per pair each time it changes: last price, best bid and ask, 24 hour and 7 day volume and change |
| `trades` | `pair`, `id` | `timestamp` | One row per recent public trade of the chosen pairs: price, quantity, cost, direction and time |

Pairs and currencies name each other by id: join pairs.base_currency to currencies.id for the tag. trades reads up to the latest 100 public trades of each pair on each sync (the public API gives no older ones), so run it often to keep every trade. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
