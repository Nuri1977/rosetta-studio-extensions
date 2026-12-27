# Inlet source: Loyverse

Reads the receipts, items, customers, categories, stores, employees and inventory levels of a [Loyverse](https://loyverse.com/) point-of-sale account into a warehouse, through the Loyverse API v1.0. Each receipt's line items and payments land as JSON columns.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Loyverse's API documentation, in the shape it documents. This source has **not been run against a real Loyverse account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-loyverse-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Loyverse**, and fill in the form.

## Signing in

**Access token**: a personal access token made under **Settings → Access tokens** in the Loyverse Back Office (the account owner makes it). It is sent as `Authorization: Bearer …`.

**Test source** reads the business name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A personal access token from Settings → Access tokens in the Loyverse Back Office. |
| Read from | none | The first sync reads receipts, items and customers changed on or after this day. Leave empty for all. |
| Look back (days) | `1` | Each sync reads this many days before the last change saved again. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `receipts` | `receipt_number` | `updated_at` | Sales and refund receipts with totals, line items and payments, read from the last change saved |
| `items` | `id` | `updated_at` | Items with their variants, including deleted ones |
| `customers` | `id` | `updated_at` | Customers with visits, spend and points |
| `categories` | `id` |  | Item categories, including deleted ones |
| `stores` | `id` |  | Stores of the account |
| `employees` | `id` |  | Employees and their stores, including deleted ones |
| `inventory` | `variant_id`, `store_id` |  | Stock of each variant in each store |

Receipts, items and customers are read again from **Look back** days before the last change saved, so a cancelled receipt is updated. Amounts are in the account's currency. Loyverse allows 300 calls a minute and answers 429 past that; the source waits as `Retry-After` says.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
