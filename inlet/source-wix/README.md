# Inlet source: Wix

Reads the contacts, store products, product collections and orders of one [Wix](https://www.wix.com) site into a warehouse, through the Wix REST APIs (Contacts v4, Wix Stores catalog v1 and eCommerce orders v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Wix's API documentation, in the shape it documents. This source has **not been run against a real Wix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Wix**, and fill in the form.

## Signing in

**API key**: in your Wix account (not inside a site), open **API Keys Manager** → **Generate API Key**, pick the site and give it read permissions for **Contacts**, **Wix Stores** and **eCommerce**.

**Site ID**: the id in the address of the site's dashboard (`manage.wix.com/dashboard/<site id>/...`); pasting the whole address works too.

**Orders since** (optional): where the first sync starts reading orders.

**Test source** reads the site's properties. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In your Wix account (not the site), API Keys Manager → Generate API Key, with read permissions for Contacts, Wix Stores and eCommerce on the site. |
| Site ID | required | The id in the address of the site's dashboard (manage.wix.com/dashboard/<site id>/...). |
| Orders since | none | The first sync reads orders changed from this date (YYYY-MM-DD); later syncs read only orders made or changed since. Empty means the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with name, email, phone, labels and last activity |
| `products` | `id` |  | Store products with price, stock and the collections they are in |
| `collections` | `id` |  | Store product collections with how many products they hold |
| `orders` | `id` | `updated_date` | Orders with status, payment and fulfillment status and totals; later syncs read only orders made or changed since |

Contacts, products and collections are read whole on each sync. Products are read from the Wix Stores catalog v1; sites moved to catalog v3 may not answer it yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
