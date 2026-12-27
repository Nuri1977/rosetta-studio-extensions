# Inlet source: Syncro

Reads the customers, contacts, tickets, invoices and assets of a [Syncro](https://syncromsp.com) account into a warehouse, through Syncro's REST API. It only reads: it never opens, changes or bills a ticket.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Syncro's API documentation, in the shape it documents. This source has **not been run against a real Syncro account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-syncro-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Syncro**, and fill in the form.

## Signing in

**Subdomain**: the first part of your address, such as `mycompany` for mycompany.syncromsp.com. **API token**: from **Admin → API → API Tokens**; give it permission to list customers, contacts, tickets, invoices and assets. It is sent as the `api_key` query parameter, one of the two ways the API takes it.

**Test source** lists customers. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subdomain | required | The first part of your Syncro address: for mycompany.syncromsp.com, enter mycompany. |
| API token | required | Kept in Studio's keystore. An API token from Admin → API → API Tokens, with permission to list customers, contacts, tickets, invoices and assets. |
| Start date | none | Read tickets and invoices changed from this date on in the first sync, such as 2026-01-01. Leave empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Every customer |
| `contacts` | `id` |  | Every contact, with its customer |
| `tickets` | `id` | `updated_at` | Tickets changed from the start date on, with status, customer and assignee |
| `invoices` | `id` | `updated_at` | Invoices changed from the start date on, with their totals |
| `assets` | `id` |  | Every customer asset, with its properties as JSON |

Tickets and invoices are read from the newest change seen, with Syncro's `since_updated_at` filter. Customers, contacts and assets are read whole on each sync. Lists are paged by page number until the last page in `meta.total_pages`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
