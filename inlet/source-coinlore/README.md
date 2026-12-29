# Inlet source: Coinlore

Reads [Coinlore](https://www.coinlore.com/cryptocurrency-data-api)'s free public API into a warehouse: coin tickers by rank, global crypto market figures, exchanges, and the markets of the coins you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coinlore's API documentation, in the shape it documents. This source has **not been run against a real Coinlore account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinlore-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coinlore**, and fill in the form.

## Signing in

Nothing: the API is free and needs no key.

**Test source** asks for the global market figures.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coin ids | `90,80` | Coinlore coin ids, separated by commas (90 is Bitcoin, 80 is Ethereum; the tickers stream lists them), to read the markets of. Empty leaves coin markets out. |
| Most coins | `500` | How many coins, by rank, the tickers stream reads (100 a page). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickers` | `id`, `read_at` |  | One row per coin each time it is read: rank, price in USD and BTC, changes, market cap, volume and supply |
| `global` | `read_at` |  | One row each time it is read: coin and market counts, total market cap and volume, Bitcoin and Ether dominance |
| `exchanges` | `id` |  | One row per exchange: name, 24 hour volume in USD, active pairs, website and country |
| `coin_markets` | `coin_id`, `name`, `base`, `quote`, `time` |  | One row per market of each chosen coin: exchange, base and quote, price, volume and when it last reported |

tickers keeps every read, keyed by coin id and read time, so prices can be compared over time. Coinlore asks that its API be called at most about once a second, so keep Most coins low for frequent syncs.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
