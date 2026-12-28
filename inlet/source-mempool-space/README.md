# Inlet source: Mempool.space

Reads Bitcoin network data from [mempool.space](https://mempool.space/), or from a mempool instance you host, into a warehouse: blocks with their size, weight, transaction count, fees, reward and mining pool; mining pools' share of blocks over a period you pick; the recommended fee rates now; and where the next difficulty adjustment stands. It reads mainnet, testnet4 or signet.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from mempool.space's API documentation, in the shape it documents. This source has **not been run against a real mempool.space account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mempool-space-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mempool.space**, and fill in the form.

## Signing in

Nothing: the mempool.space API is free and needs no key. It limits how often it can be called, and the core waits and tries again when it is told to slow down. For heavy use, point the server address at your own instance.

**Test source** reads the recommended fees.

## Settings

| Field | Default | Notes |
|---|---|---|
| Network | `mainnet` | The Bitcoin network to read. |
| Start date | none | The first day of blocks to read. Empty starts two days ago (a day of blocks is about 144, read 15 at a time). |
| Pool period | `1w` | The time span the mining pool shares are counted over. |
| Server address | `https://mempool.space` | The address of the mempool site, such as https://mempool.space or your own instance. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `blocks` | `id` | `timestamp` | One row per block: hash, height, time, size, weight, transactions, difficulty, total and median fees, reward and mining pool |
| `mining_pools` | `pool_id` |  | One row per mining pool: blocks found, rank, empty blocks and match rate over the pool period |
| `recommended_fees` | `read_at` |  | One row: the fee rates (sat/vB) for the next block, half an hour, an hour, economy and the minimum, with when they were read |
| `difficulty_adjustment` | `next_retarget_height` |  | One row: progress to the next adjustment, the expected change, its estimated date and the blocks and time left |

Blocks are read newest first, 15 at a time, back to the start date (or an hour before the saved block on later syncs), so a long first read makes many calls. Fees are in satoshis and fee rates in sat/vB, as the API gives them. Recommended fees and the difficulty adjustment are snapshots of when the sync ran.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
