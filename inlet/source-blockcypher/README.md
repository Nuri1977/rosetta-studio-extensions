# Inlet source: BlockCypher

Reads public blockchain data from [BlockCypher](https://www.blockcypher.com/dev/) into a warehouse: every confirmed transaction of the addresses you choose (on Bitcoin, Litecoin, Dogecoin, Dash or Ethereum), each address's balance and transaction counts, and the chain's latest block with its fee estimates.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BlockCypher's API documentation, in the shape it documents. This source has **not been run against a real BlockCypher account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-blockcypher-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BlockCypher**, and fill in the form.

## Signing in

Nothing to start: without a token BlockCypher allows 3 requests a second and 100 an hour. A free **token** from accounts.blockcypher.com raises that to 2,000 an hour.

**Test source** reads the chain, so a wrong token shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Network | `btc/main` | The coin and chain. |
| Addresses | required | Public addresses to read, separated by commas. |
| Token | none | Kept in Studio's keystore. Optional. A free token from accounts.blockcypher.com raises the limit from 100 to 2,000 requests an hour. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `address_transactions` | `address`, `tx_hash`, `tx_input_n`, `tx_output_n` | `block_height` | One row per address and transaction input or output: hash, block height, which input or output, amount, the address's balance after it, spent, confirmations and confirmed time |
| `addresses` | `address` |  | One row per address: total received and sent, balance, unconfirmed and final balance, and transaction counts |
| `chain` | `name`, `height` |  | One row per chain height read: block hash and time, previous hash, peers, unconfirmed transactions, fork height and fee estimates per kilobyte |

Transactions are read newest first, 2,000 at a time, paging back with the block height; an incremental sync asks only for blocks after the saved one, so unconfirmed transactions are left out until they are in a block. Amounts are in the coin's smallest unit (satoshis, or wei on Ethereum, where large amounts lose precision as numbers).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
