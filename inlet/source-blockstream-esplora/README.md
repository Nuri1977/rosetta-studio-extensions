# Inlet source: Blockstream Esplora

Reads Bitcoin data from [Blockstream's Esplora API](https://github.com/Blockstream/esplora/blob/master/API.md) into a warehouse: blocks, and the balances and confirmed transactions of the addresses you choose. Any other Esplora server, or Blockstream's testnet API, works through the API address setting.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Blockstream's API documentation, in the shape it documents. This source has **not been run against a real Blockstream account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-blockstream-esplora-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Blockstream Esplora**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the latest blocks.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | `https://blockstream.info/api` | The Esplora API to read. https://blockstream.info/testnet/api reads testnet; any other Esplora server works too. |
| Addresses | none | Bitcoin addresses, separated by commas, to read the balances and transactions of. Empty leaves those out. |
| Start date | none | The first day of blocks to read. Empty starts 1 day ago (about 144 blocks). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `blocks` | `id` | `timestamp` | One row per block: hash, height, time, transaction count, size, weight and difficulty |
| `addresses` | `address`, `read_at` |  | One row per chosen address each time it is read: confirmed funded and spent outputs and sums, balance, and what is waiting in the mempool |
| `address_transactions` | `address`, `txid` | `block_time` | One row per confirmed transaction of each chosen address: fee, size, weight, block, inputs and outputs (as JSON) |

blocks reads from the newest block back to the saved block time, 10 blocks a page, so a start date far back reads many pages (about 15 a day). address_transactions leaves out transactions not yet in a block; they come on a later sync once confirmed. Amounts are in satoshis.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
