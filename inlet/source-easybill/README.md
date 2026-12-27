# Inlet source: easybill

Reads the customers, customer groups, documents (invoices, offers, credit notes and the rest), document payments, positions (products and services), projects, tasks and time entries of an [easybill](https://www.easybill.de) invoicing account into a warehouse, through the easybill REST API (`https://api.easybill.de/rest/v1`). Document lines stay as JSON on their document.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from easybill's API documentation, in the shape it documents. This source has **not been run against a real easybill account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-easybill-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → easybill**, and fill in the form.

## Signing in

**API key**: in easybill, **Settings → API**, then make or copy the API key. The API comes with the Business plan or the API add-on. The key is sent as `Authorization: Bearer <key>` and reads the whole account.

**Test source** reads the first customer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In easybill, Settings → API → API key (the API comes with the Business plan or the API add-on). It reads the whole account. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Customers and their addresses |
| `customer_groups` | `id` |  | Customer groups |
| `documents` | `id` |  | Invoices, offers, credit notes, delivery notes and other documents, with their lines as JSON |
| `document_payments` | `id` |  | Payments booked against documents |
| `positions` | `id` |  | Products and services |
| `projects` | `id` |  | Projects, with budget and time used |
| `tasks` | `id` |  | Tasks |
| `time_trackings` | `id` |  | Time entries |

Every stream is read whole on each sync, 1,000 at a time with `page` and `limit`. Amounts are in cents, as the API gives them. The API allows 10 calls a minute on the Plus plan and 60 on Business, and the core waits when it says to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
