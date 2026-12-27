# Inlet source: inFlow Inventory

Reads the products, customers, vendors, locations, sales orders and purchase orders of an [inFlow Inventory](https://www.inflowinventory.com/) company into a warehouse, through the inFlow Cloud API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from inFlow's API documentation, in the shape it documents. This source has **not been run against a real inFlow account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-inflow-inventory-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → inFlow Inventory**, and fill in the form.

## Signing in

**API key**: in inFlow, an administrator opens **Options → Integrations → API keys**, makes a key, and copies the company ID shown there. The key is sent as a bearer token; the company ID goes first in every path, and an `Accept` header names the API version, as inFlow asks.

**Test source** reads one location. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Company ID | required | The company ID shown on inFlow's API keys page (Options → Integrations → API keys). |
| API key | required | Kept in Studio's keystore. An inFlow API key from the same page (an administrator makes it). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `product_id` |  | One row per product, with its SKU, type, category and whether it is active |
| `customers` | `customer_id` |  | One row per customer |
| `vendors` | `vendor_id` |  | One row per vendor |
| `locations` | `location_id` |  | One row per location (warehouse or shop) |
| `sales_orders` | `sales_order_id` |  | One row per sales order, with the customer, location, inventory and payment status and the total |
| `purchase_orders` | `purchase_order_id` |  | One row per purchase order, with the vendor, location, inventory and payment status and the total |

inFlow answers lists as plain arrays and pages after the id of the last record read, 100 at a time; all streams are read whole on every sync. Order lines are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
