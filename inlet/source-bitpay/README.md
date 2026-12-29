# Inlet source: BitPay

Reads [BitPay](https://developer.bitpay.com)'s public API into a warehouse: the crypto and fiat currencies it supports, and its exchange rates for the crypto currencies you choose against every currency it prices.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BitPay's API documentation, in the shape it documents. This source has **not been run against a real BitPay account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitpay-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BitPay**, and fill in the form.

## Signing in

Nothing: the currency and rate endpoints need no key.

**Test source** asks for the list of currencies.

## Settings

| Field | Default | Notes |
|---|---|---|
| Base currencies | `BTC,ETH` | Crypto currencies, separated by commas, such as BTC, ETH or USDC, to read exchange rates of (one row per other currency). Empty leaves rates out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `code` |  | One row per currency: name, symbol, plural, precision, smallest unit, chain, smallest invoice, and whether payouts are on |
| `rates` | `base`, `code` |  | One row per chosen crypto currency per other currency: the rate at the time of the sync |

Both streams are read whole each sync, so rates holds the latest rate only; keep history in your warehouse by snapshotting it. Merchant data (invoices, settlements, payouts) needs a BitPay merchant token and is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
