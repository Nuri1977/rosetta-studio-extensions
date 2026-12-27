# Inlet source: Katana MRP

Reads the products, materials, variants, customers, suppliers, locations, sales orders, manufacturing orders and purchase orders of a [Katana](https://katanamrp.com) manufacturing and inventory account into a warehouse, through the Katana API (`https://api.katanamrp.com/v1`). Order rows stay as JSON on their order.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Katana's API documentation, in the shape it documents. This source has **not been run against a real Katana account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-katana-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Katana MRP**, and fill in the form.

## Signing in

**API key**: in Katana, **Settings → API → Add new API key**. It is sent as `Authorization: Bearer <key>` and reads the whole account.

**Test source** reads the first product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Katana, Settings → API → Add new API key. It reads the whole account. |
| Start date | none | Only read records changed on or after this day. Leave empty to read everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | Products, with their variants as JSON |
| `materials` | `id` |  | Materials (raw goods), with their variants as JSON |
| `variants` | `id` |  | Every product and material variant: SKU, prices and barcodes |
| `customers` | `id` |  | Customers |
| `suppliers` | `id` |  | Suppliers |
| `locations` | `id` |  | Locations and what each allows |
| `sales_orders` | `id` |  | Sales orders, with their rows as JSON |
| `manufacturing_orders` | `id` |  | Manufacturing orders, with planned and actual quantities, time and cost |
| `purchase_orders` | `id` |  | Purchase orders, with their rows as JSON |

Every stream is read 250 at a time with `page` and `limit`, and after the first sync only what changed since the last one, with `updated_at_min`. Deleted records are not seen; a full refresh picks them up. Stock levels are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
