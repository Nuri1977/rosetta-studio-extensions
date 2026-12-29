# Inlet source: GeckoTerminal

Reads [GeckoTerminal](https://apiguide.geckoterminal.com)'s public API v2 into a warehouse: the networks it covers, the trending pools across them, the top pools of the networks you choose, and the daily candles of the pools you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GeckoTerminal's API documentation, in the shape it documents. This source has **not been run against a real GeckoTerminal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-geckoterminal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GeckoTerminal**, and fill in the form.

## Signing in

Nothing: the public API needs no key. It allows about 30 requests a minute.

**Test source** asks for the first page of networks.

## Settings

| Field | Default | Notes |
|---|---|---|
| Networks | `eth,solana` | Network ids, separated by commas, such as eth, solana or base (the networks stream lists them), to read the top pools of. Empty leaves top pools out. |
| Pools | none | Pools, separated by commas, written network:address, such as eth:0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640, to read daily candles of. Empty leaves candles out. |
| Start date | none | The first day (YYYY-MM-DD) to keep daily candles from. Empty keeps the last 180 days (the API gives at most that much on its free plan). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `networks` | `id` |  | One row per network: id, name and CoinGecko platform id |
| `trending_pools` | `id` |  | One row per trending pool: network, address, name, DEX, tokens, prices, fully diluted value, market cap, liquidity, 24 hour price change, buys, sells and volume, and creation time |
| `top_pools` | `id` |  | The same columns, for the first page of top pools of each chosen network |
| `pool_ohlcv_daily` | `network`, `pool_address`, `time` | `time` | One row per chosen pool per day: open, high, low, close and volume in USD |

trending_pools and top_pools read the first page (20 pools) each sync. pool_ohlcv_daily reads the latest days each sync and keeps the ones from the start date or the last sync, reading the last day again, which is still open.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
