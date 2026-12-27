# Inlet source: Quaderno

Reads the contacts, invoices, credit notes and items of a [Quaderno](https://quaderno.io) account into a warehouse, through Quaderno's REST API. Amounts are kept in cents, as the API gives them. It only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Quaderno's API documentation, in the shape it documents. This source has **not been run against a real Quaderno account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-quaderno-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Quaderno**, and fill in the form.

## Signing in

**Account**: the first part of your API address, such as `mycompany` for https://mycompany.quadernoapp.com/api. **Private API key**: from **Profile → API keys**. It is sent as the user name of HTTP basic sign-in, as the API asks.

**Test source** reads one contact. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account | required | The first part of your Quaderno API address: for https://mycompany.quadernoapp.com/api, enter mycompany. |
| Private API key | required | Kept in Studio's keystore. Your private key from Profile → API keys in Quaderno. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Every contact (customer), person or company |
| `invoices` | `id` |  | Every invoice, with its totals in cents and its contact |
| `credits` | `id` |  | Every credit note, with its totals in cents and its contact |
| `items` | `id` |  | Every item (product) in the catalog |

Lists come newest first, paged with `created_before` and the last id read. Every stream is read whole on each sync, so a changed invoice state shows.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
