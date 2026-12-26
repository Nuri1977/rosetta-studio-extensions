# Inlet source: Lexoffice

Reads the contacts, vouchers and articles of a [Lexoffice](https://www.lexoffice.de) (now Lexware Office) organization into a warehouse, through the Lexoffice Public API (`https://api.lexoffice.io/v1`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lexoffice's API documentation, in the shape it documents. This source has **not been run against a real Lexoffice account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lexoffice-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lexoffice**, and fill in the form.

## Signing in

1. **API key**: in Lexoffice, open the Public API page (**Settings → Public API**, or `app.lexoffice.de/addons/public-api`) and create a key. It is sent as `Authorization: Bearer <key>`.

**Test source** reads the organization's profile (`GET /v1/profile`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Lexoffice, Settings → Public API (or app.lexoffice.de/addons/public-api): create an API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Every customer and vendor; `customer_number` and `vendor_number` come from its roles |
| `vouchers` | `id` |  | The voucher list: invoices, credit notes, quotations and the rest, of every status |
| `articles` | `id` |  | Every article (product or service) |

Pages come 100 records at a time, from page 0 until the API says it is the last one. The API allows about two requests a second; answers 429 are retried. Every stream is read whole on each sync. The full content of each voucher (line items, files) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
