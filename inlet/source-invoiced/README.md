# Inlet source: Invoiced

Reads the customers, invoices, credit notes, payments and subscriptions of an [Invoiced](https://www.invoiced.com) account into a warehouse, through the Invoiced API (`https://api.invoiced.com`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Invoiced's API documentation, in the shape it documents. This source has **not been run against a real Invoiced account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-invoiced-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Invoiced**, and fill in the form.

## Signing in

1. **API key**: in Invoiced, **Settings → Developers → API Keys**, create a key. It is sent as the user name of HTTP basic auth, with an empty password.
2. **Sandbox**: on to read from the Invoiced sandbox (`api.sandbox.invoiced.com`) with a sandbox key.

**Test source** lists one customer (`GET /customers`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Invoiced, Settings → Developers → API Keys: create a key. |
| Sandbox | `false` | Read from the Invoiced sandbox (api.sandbox.invoiced.com) instead of the live account. |
| Start date | none | Read records updated on or after this day (YYYY-MM-DD). Empty reads everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Every customer |
| `invoices` | `id` |  | Every invoice, with its status and balance |
| `credit_notes` | `id` |  | Every credit note |
| `payments` | `id` |  | Every payment |
| `subscriptions` | `id` |  | Every subscription, with its period and recurring total |

Each stream asks only for records updated after the saved `updated_at` (`updated_after`), so a later sync reads only what changed; the first sync starts from **Start date**, or from the beginning. Pages come 100 records at a time, following the `Link` header. Line items and invoice PDFs are not read, apart from what the lists give.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
