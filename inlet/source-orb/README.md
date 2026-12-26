# Inlet source: Orb

Reads the customers, plans, subscriptions, invoices and credit notes of an [Orb](https://www.withorb.com) billing account into a warehouse, through Orb's REST API (`https://api.withorb.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Orb's API documentation, in the shape it documents. This source has **not been run against a real Orb account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-orb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Orb**, and fill in the form.

## Signing in

1. **API key**: in Orb, **Developers → API keys → Create API key**. A test mode key reads test mode. It is sent as `Authorization: Bearer <key>`.

**Test source** reads one customer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Orb, Developers → API keys → Create API key. Use a test mode key to read test mode. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Customers with their credit balance, currency and payment provider |
| `plans` | `id` |  | Plans with their prices as JSON |
| `subscriptions` | `id` |  | Status, plan and the current billing period |
| `invoices` | `id` |  | Amounts as decimals in the invoice currency; line items as JSON |
| `credit_notes` | `id` |  |  |

Every stream is read whole on each sync, 100 records a page, following the cursor the API gives; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
