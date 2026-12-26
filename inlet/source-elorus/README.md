# Inlet source: Elorus

Reads the contacts, invoices, estimates, expenses and products of an [Elorus](https://www.elorus.com) organization into a warehouse, through the Elorus API (`https://api.elorus.com/v1.2`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Elorus's API documentation, in the shape it documents. This source has **not been run against a real Elorus account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-elorus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Elorus**, and fill in the form.

## Signing in

1. **API key**: in Elorus, open your user profile, **API**, and copy the key. It is sent as `Authorization: Token <key>`.
2. **Organization ID**: shown next to the key; it is sent as the `X-Elorus-Organization` header.

**Test source** lists one contact (`GET /v1.2/contacts/`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Elorus, your user profile → API: copy the API key. |
| Organization ID | required | The ID of the organization, shown next to the API key in your profile. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Every client and supplier |
| `invoices` | `id` |  | Every invoice |
| `estimates` | `id` |  | Every estimate |
| `expenses` | `id` |  | Every expense |
| `products` | `id` |  | Every product or service |

Pages come 100 records at a time, following the API's next links. Amounts come from the API as text and are kept as text. Every stream is read whole on each sync. Line items, payments and credit notes are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
