# Inlet source: Shopware

Reads the products, orders, customers and categories of a [Shopware](https://www.shopware.com/) 6 shop into a warehouse, through its Admin API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Shopware's API documentation, in the shape it documents. This source has **not been run against a real Shopware account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-shopware-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Shopware**, and fill in the form.

## Signing in

**Integration keys**: in the shop's administration, open **Settings**, then **System**, then **Integrations**, and add an integration (read access is enough). Copy the access key ID and the secret access key, which is shown only once. They get a short-lived token from `/api/oauth/token`, renewed when it runs out.

**Test source** reads the shop's version. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Shop address | required | The address of the Shopware 6 shop, such as https://shop.example.com (the Admin API is under /api). |
| Access key ID | required | Settings, System, Integrations, Add integration: the access key ID of an integration (read access is enough). |
| Secret access key | required | Kept in Studio's keystore. The secret access key shown once when the integration is made. |
| Start date | none | Read products, orders and customers made or changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` | `changed_at` | Products and variants with stock and prices (`price` holds one entry per currency); `name` is in the shop's default language |
| `orders` | `id` | `changed_at` | Orders with state, totals and the buyer's customer ID and email |
| `customers` | `id` | `changed_at` | Customers with order count and total |
| `categories` | `id` |  | The category tree |

Products, orders and customers are read by when they were made or last changed (`changed_at`, which is `updated_at` or else `created_at`), and an hour before the newest change already read is read again. Categories are read whole each sync. Shopware IDs are 32-character hex text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
