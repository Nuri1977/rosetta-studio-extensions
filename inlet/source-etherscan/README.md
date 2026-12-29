# Inlet source: Etherscan

Reads the transactions, internal transactions, token (ERC-20) transfers and balance of one address into a warehouse, through the [Etherscan](https://etherscan.io/) API V2, on Ethereum or another chain it covers. It only reads public chain data. Add one connection per address.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Etherscan's API documentation, in the shape it documents. This source has **not been run against a real Etherscan account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-etherscan-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Etherscan**, and fill in the form.

## Signing in

**API key**: on etherscan.io, open **My Account**, then **API Keys**, and add a key. It is sent as the `apikey` query parameter. Pick the chain by its ID (1 is Ethereum mainnet).

**Test source** reads the address's balance. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from etherscan.io (My Account, API Keys). Sent as the apikey query parameter. |
| Address | required | The address to read: 0x followed by 40 hex digits. Add one connection per address. |
| Chain ID | `1` | The chain to read, by its ID: 1 is Ethereum mainnet, 8453 Base, 42161 Arbitrum One, 137 Polygon and so on (Etherscan API V2 supported chains). |
| Start block | none | Read from this block on. Empty reads each address from its first transaction. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `transactions` | `address`, `hash` | `block_number` | Normal transactions of the address; values and gas prices in wei, as text |
| `internal_transactions` | `address`, `hash`, `trace_id` | `block_number` | Internal transactions (contract calls that moved ether) of the address |
| `token_transfers` | `address`, `hash`, `contract_address`, `from`, `to`, `value` | `block_number` | ERC-20 token transfers to or from the address, with token name, symbol and decimals |
| `balances` | `account` |  | The address's current balance, in wei, as text |

The first three streams read only from the last block read on, a thousand records at a time, each time from the last block of the page before. Etherscan's free plan allows 5 calls a second, so requests are spaced 220 ms apart; Etherscan answers errors with HTTP 200, so the hooks stop a read on any error answer instead of taking it as an empty page, and the next sync reads that stream again from where it stopped.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
