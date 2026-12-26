# Inlet source: Holded

Reads the contacts, products, sales invoices, estimates, purchases, CRM leads and projects of a [Holded](https://www.holded.com) account into a warehouse, through Holded's REST API (`https://api.holded.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Holded's API documentation, in the shape it documents. This source has **not been run against a real Holded account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-holded-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Holded**, and fill in the form.

## Signing in

1. **API key**: in Holded, **Settings → Developers → New API key**. It is sent in the `key` header.

**Test source** reads the first page of contacts. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Holded, Settings → Developers → New API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Customers, suppliers and other contacts, with the billing address as JSON |
| `products` | `id` |  |  |
| `invoices` | `id` |  | Sales invoices; dates come as Unix times and are written as timestamps, line items as JSON |
| `estimates` | `id` |  | Same columns as invoices |
| `purchases` | `id` |  | Purchase invoices, same columns as invoices |
| `leads` | `id` |  | CRM leads with funnel, stage and value |
| `projects` | `id` |  |  |

The API has no filter for what changed, so every stream is read whole on each sync, page by page until a short page; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
