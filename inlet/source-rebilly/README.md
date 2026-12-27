# Inlet source: Rebilly

Reads the customers, transactions, invoices, products and plans of a [Rebilly](https://www.rebilly.com/) organization into a warehouse, through its API. It only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rebilly's API documentation, in the shape it documents. This source has **not been run against a real Rebilly account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rebilly-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rebilly**, and fill in the form.

## Signing in

**Secret API key**: in Rebilly, **Settings → API keys**, create a secret key, and copy the organization ID. The key is sent in the `REB-APIKEY` header, as Rebilly asks. Turn on **Sandbox** to read api-sandbox.rebilly.com.

**Test source** reads one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Organization ID | required | The organization ID: in Rebilly, Settings → Organizations (it is also in the address of the dashboard). |
| Secret API key | required | Kept in Studio's keystore. A secret API key: Settings → API keys → Create API key. |
| Sandbox | `false` | Read the sandbox (api-sandbox.rebilly.com) instead of the live account. |
| Start date | none | Read customers, transactions and invoices changed on or after this day (YYYY-MM-DD). Empty for the last year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` | `updated_time` | One row per customer, with the lifetime revenue in US dollars and the primary address |
| `transactions` | `id` | `updated_time` | One row per transaction (sale, refund and so on), with its status, result, amount, currency and gateway |
| `invoices` | `id` | `updated_time` | One row per invoice, with its number, status, amounts and issued, due and paid times |
| `products` | `id` |  | One row per product |
| `plans` | `id` |  | One row per plan, with its pricing, billing interval and trial |

Rebilly pages by offset and stops paging at an offset of 1000, so customers, transactions and invoices are read in 30-day windows of their update time (oldest first, up to 2000 records a window), from the last update read or the start date (or the last year); pick incremental with dedupe on the id. Products and plans are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
