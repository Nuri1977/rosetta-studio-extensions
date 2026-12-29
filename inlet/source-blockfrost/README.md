# Inlet source: Blockfrost (Cardano)

Reads the [Cardano](https://cardano.org/) blockchain through [Blockfrost](https://blockfrost.io/) into a warehouse: the network's supply and stake, every epoch with its blocks, transactions and fees, every stake pool with its stake and metadata, and the balances of the addresses you name.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Blockfrost's API documentation, in the shape it documents. This source has **not been run against a real Blockfrost account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-blockfrost-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Blockfrost (Cardano)**, and fill in the form.

## Signing in

The **project ID** of a Blockfrost project, sent in the project_id header. Each project is for one network, so pick the same network here.

**Test source** reads the network figures.

## Settings

| Field | Default | Notes |
|---|---|---|
| Project ID | required | Kept in Studio's keystore. The project ID (API key) of a Blockfrost project, from the Blockfrost dashboard. It must be for the network chosen below. |
| Network | `mainnet` | The Cardano network of the project. |
| Addresses | none | Cardano addresses to read the balance of, separated by commas. Empty leaves the addresses stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `network` | `network` |  | One row: the network's supply and stake, in lovelace |
| `epochs` | `epoch` |  | One row per epoch since the first, with blocks, transactions, output and fees |
| `pools` | `pool_id` |  | One row per registered stake pool, with stake, pledge, costs and metadata |
| `addresses` | `address` |  | One row per address named in the settings, with its balance |

Amounts are in lovelace (1 ADA = 1,000,000 lovelace) and kept as text, because they are larger than a double holds exactly; cast them to DECIMAL or HUGEINT in SQL. Every stream is a full refresh. On mainnet the pools stream reads a few thousand pools, 100 per request; the free plan allows 50,000 requests a day.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
