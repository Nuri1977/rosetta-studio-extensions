# Inlet source: Maxio Advanced Billing

Reads the customers, subscriptions, products, invoices and events of a [Maxio Advanced Billing](https://www.maxio.com/) site (formerly Chargify) into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Maxio's API documentation, in the shape it documents. This source has **not been run against a real Maxio account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-maxio-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Maxio Advanced Billing**, and fill in the form.

## Signing in

**Site subdomain**: the first part of the site address, `acme` for `acme.chargify.com`. **Region**: `eu` for sites on `eu.chargify.com`.

**API key**: under **Config → Integrations → API keys**, create a key. It is sent as the user name of HTTP Basic sign-in (with `x` as password) and reads everything on the site.

**Test source** lists one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site subdomain | required | The first part of your site address: acme for acme.chargify.com. |
| Region | `us` | Where the site is hosted: us (chargify.com) or eu (eu.chargify.com). |
| API key | required | Kept in Studio's keystore. An API key of the site: Config → Integrations → API keys. It reads everything on the site. |
| Start date | none | Read customers, subscriptions, invoices and events changed from this date on in the first sync, such as 2026-01-01. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` | `updated_at` | Customers |
| `subscriptions` | `id` | `updated_at` | Subscriptions, with the customer and product IDs |
| `products` | `id` |  | Products, archived ones too |
| `invoices` | `uid` | `updated_at` | Invoices (Relationship Invoicing sites), with their line items |
| `events` | `id` | `created_at` | Events such as signups, renewals and payment failures |

Amounts ending in `_in_cents` are whole cents; invoice amounts are decimal text. Changed records are found with Maxio's `date_field` and `start_datetime` filters, 200 a page, oldest first.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
