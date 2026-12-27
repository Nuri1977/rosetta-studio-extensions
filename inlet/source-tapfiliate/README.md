# Inlet source: Tapfiliate

Reads the programs, affiliates, affiliate groups, customers, conversions, commissions and payments of a [Tapfiliate](https://tapfiliate.com) affiliate marketing account into a warehouse, through the Tapfiliate REST API (`https://api.tapfiliate.com/1.6`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tapfiliate's API documentation, in the shape it documents. This source has **not been run against a real Tapfiliate account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tapfiliate-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tapfiliate**, and fill in the form.

## Signing in

**API key**: in Tapfiliate, your profile menu → **Settings → API key**. It is sent in the `X-Api-Key` header and reads the whole account.

**Test source** lists the programs. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Tapfiliate, your profile menu → Settings → API key. It reads the whole account. |
| Start date | none | Read conversions made on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `programs` | `id` |  | Affiliate programs, with currency, cookie time and recurring settings |
| `affiliates` | `id` |  | Affiliates, with their company, country and custom fields |
| `affiliate_groups` | `id` |  | Affiliate groups |
| `customers` | `id` |  | Customers referred by affiliates |
| `conversions` | `id` | `created_at` | Conversions, with the click and commissions as JSON |
| `commissions` | `id` |  | Commissions and whether they are approved |
| `payments` | `id` |  | Payouts made to affiliates |

Every stream follows the `Link` header from page to page. Conversions are read from **Start date** the first time, then from the day of the last one seen, with `date_from`; the other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
