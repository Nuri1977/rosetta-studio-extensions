# Inlet source: Swell

Reads the products, categories, customer accounts, orders, subscriptions and payments of a [Swell](https://www.swell.is) store into a warehouse, through its Backend API (`https://api.swell.store`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Swell's API documentation, in the shape it documents. This source has **not been run against a real Swell account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-swell-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Swell**, and fill in the form.

## Signing in

**Store ID** and **Secret key**: Swell dashboard → **Developer → API keys**. They are sent with HTTP Basic sign-in; the key is only used to read.

**Test source** reads one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store ID | required | Swell dashboard → Developer → API keys → Store ID. |
| Secret key | required | Kept in Studio's keystore. Swell dashboard → Developer → API keys → a secret key. Keep it private; it is only used to read. |
| Start date | none | Only read records changed on or after this day. Leave empty to read everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` | `date_updated` | Products, with price, stock and categories |
| `categories` | `id` | `date_updated` | Categories |
| `accounts` | `id` | `date_updated` | Customer accounts, with order count and value |
| `orders` | `id` | `date_updated` | Orders, with totals, status flags and line items as JSON |
| `subscriptions` | `id` | `date_updated` | Subscriptions, with plan interval and current period |
| `payments` | `id` | `date_updated` | Payments and refunds |

Every stream is read 1,000 at a time with `page` and `limit`, sorted by `date_updated`, and after the first sync only what changed since the last one (`where[date_updated][$gte]`). Deleted records are not seen; a full refresh picks them up. Card details are never read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
