# Inlet source: Coinbase Commerce

Reads the charges, checkouts, invoices and events of a [Coinbase Commerce](https://www.coinbase.com/commerce) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coinbase Commerce's API documentation, in the shape it documents. This source has **not been run against a real Coinbase Commerce account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinbase-commerce-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coinbase Commerce**, and fill in the form.

## Signing in

**API key**: in Coinbase Commerce, open **Settings**, then **Security**, and make an API key. It is sent in the `X-CC-Api-Key` header, with API version 2018-03-22.

**Test source** reads one charge. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Coinbase Commerce (Settings, Security, API keys). Sent in the X-CC-Api-Key header. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `charges` | `id` |  | Charges with their local price, latest status, payments and timeline |
| `checkouts` | `id` |  | Checkouts with their price |
| `invoices` | `id` |  | Invoices with customer, price, status and charge |
| `events` | `id` |  | Events (charge created, confirmed and so on) with the resource they are about |

Every stream is read whole each sync, so status changes are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
