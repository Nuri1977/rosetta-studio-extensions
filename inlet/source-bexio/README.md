# Inlet source: Bexio

Reads the contacts, invoices, orders, quotes and articles of a [Bexio](https://www.bexio.com) company into a warehouse, through the Bexio API (`https://api.bexio.com`), with a personal access token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bexio's API documentation, in the shape it documents. This source has **not been run against a real Bexio account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bexio-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bexio**, and fill in the form.

## Signing in

1. **Personal access token**: in the Bexio developer portal (`developer.bexio.com`), **Personal Access Tokens**, create a token for the company. It is sent as `Authorization: Bearer <token>`.

**Test source** lists one contact (`GET /2.0/contact`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Bexio, the developer portal (developer.bexio.com) → Personal Access Tokens: create a token for this company. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Every contact (company or person) |
| `invoices` | `id` |  | Every invoice |
| `orders` | `id` |  | Every order |
| `quotes` | `id` |  | Every quote (offer) |
| `articles` | `id` |  | Every article (product or service) |

Pages come 500 records at a time, ordered by ID. The API gives times in the company's local time with no zone and amounts as text, so `updated_at` and the amount columns are kept as text, as the API sends them. Every stream is read whole on each sync. Document positions (line items) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
