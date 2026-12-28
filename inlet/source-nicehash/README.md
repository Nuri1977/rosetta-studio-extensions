# Inlet source: NiceHash

Reads [NiceHash](https://docs.nicehash.com)'s public API v2 into a warehouse: its mining algorithms and what each one pays now, its exchange markets, and the recent public trades of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NiceHash's API documentation, in the shape it documents. This source has **not been run against a real NiceHash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nicehash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NiceHash**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of mining algorithms.

## Settings

| Field | Default | Notes |
|---|---|---|
| Exchange markets | `LTCBTC,ETHBTC` | Exchange markets, separated by commas, such as LTCBTC, to read recent trades of. Empty leaves trades out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `algorithms` | `algorithm` |  | One row per mining algorithm: name, units, order limits, speed limits and port |
| `paying` | `algorithm` |  | One row per mining algorithm: the hash rate being bought and what it pays (replaced on each sync) |
| `markets` | `symbol` |  | One row per exchange market: base and quote, status, precision and amount limits |
| `trades` | `market`, `id` | `traded_at` | One row per recent public trade of the chosen markets: side, price, quantities and time |

trades reads the last 100 trades of each market and keeps the ones newer than the last sync, so a gap longer than that is not filled. Account data (wallets, hash power orders, rigs) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
