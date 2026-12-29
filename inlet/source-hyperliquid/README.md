# Inlet source: Hyperliquid

Reads [Hyperliquid](https://hyperliquid.gitbook.io/hyperliquid-docs)'s public info API into a warehouse: its perpetual markets with mark price, funding and open interest, its spot tokens and pairs, and the funding history and daily candles of the coins you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hyperliquid's API documentation, in the shape it documents. This source has **not been run against a real Hyperliquid account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hyperliquid-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hyperliquid**, and fill in the form.

## Signing in

Nothing: the info API needs no key.

**Test source** asks for the list of perpetual markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coins | `BTC,ETH` | Perpetual coins, separated by commas, such as BTC or kPEPE (as Hyperliquid writes them), to read funding history and daily candles of. Empty leaves those out. |
| Start date | none | The first day (YYYY-MM-DD) to read funding history and candles from. Empty reads the last 14 days of funding and the last 365 days of candles. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `perp_markets` | `name` |  | One row per perpetual market: size decimals, maximum leverage, and the mark, mid and oracle price, funding rate, open interest and day volume at the time of the sync |
| `spot_tokens` | `index` |  | One row per spot token: name, decimals, token id and contract |
| `spot_pairs` | `index` |  | One row per spot pair: name and the index of its base and quote token |
| `funding_history` | `coin`, `time` | `time` | One row per coin per hour: funding rate and premium |
| `candles_daily` | `coin`, `open_time` | `open_time` | One row per coin per day: open, high, low, close, volume and number of trades |

funding_history reads up to 500 hourly entries per coin per sync from where the last one stopped, so a long first read takes a few syncs. candles_daily reads again the last day, which is still open. Account data (positions, fills, orders) is not read, and trades are only given live by Hyperliquid, so they are not read either.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
