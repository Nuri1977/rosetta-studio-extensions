# Inlet source: Blockchair

Reads the network stats (blocks, transactions, mempool, fees, hash rate, market price) and the blocks (size, transactions, fees, reward, miner) of the blockchains you pick, into a warehouse, through the [Blockchair API](https://blockchair.com/api/docs), which covers Bitcoin, Ethereum, Litecoin, Dogecoin, Bitcoin Cash, Dash and more.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Blockchair's API documentation, in the shape it documents. This source has **not been run against a real Blockchair account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-blockchair-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Blockchair**, and fill in the form.

## Signing in

Blockchair works without an account for small reads (about 1,440 requests a day). For more, buy an API key from Blockchair and paste it in **API key**. List the **Blockchains** to read, like bitcoin,litecoin, and keep **Start date** recent: blocks are read 100 a request.

**Test source** reads the first chain's stats.

## Settings

| Field | Default | Notes |
|---|---|---|
| Blockchains | required | Blockchair chain names separated by commas, like bitcoin, ethereum, litecoin, dogecoin, bitcoin-cash or dash. |
| Start date | none | The first day of blocks to read. Empty starts yesterday; Ethereum makes about 7,000 blocks a day, so a long history takes many requests. |
| API key | none | Kept in Studio's keystore. Optional. A Blockchair API key for more requests a day. Without one, the free limits apply (about 1,440 requests a day). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stats` | `chain` |  | The current stats of each chain: blocks, transactions, circulation, difficulty, 24-hour volume, mempool, fees, hash rate and market price |
| `blocks` | `chain`, `id` | `time` | Each block of each chain from the start date: height, hash, time, size, transactions, inputs and outputs, fees, reward, the guessed miner (Bitcoin-like chains) or miner and gas (Ethereum) |

Stats are read whole on each sync. Blocks are read oldest first, 100 a request, and go on from an hour before the last saved block. Fields a chain doesn't have stay empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
