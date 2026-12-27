# Inlet source: ERPNext

Reads the customers, suppliers, items, sales orders and sales invoices of an [ERPNext](https://erpnext.com) site, Frappe Cloud or self-hosted, into a warehouse, through the Frappe REST API (`<your site>/api/resource`). Each table has the header fields of its document type; child tables such as invoice lines are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ERPNext's API documentation, in the shape it documents. This source has **not been run against a real ERPNext account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-erpnext-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ERPNext**, and fill in the form.

## Signing in

**Site address**: the address of your ERPNext site.

**API key** and **API secret**: in ERPNext, open the user that Studio should read as (**User** list → the user → **Settings → API Access**) and click **Generate Keys**. The secret is shown once. The source sees what that user's roles allow; give it a user with read access to the five document types.

**Test source** reads the signed-in user. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your ERPNext site, such as https://acme.erpnext.com or your own server. |
| API key | required | In ERPNext, open the user that Studio reads as (User list → the user → Settings → API Access) and click Generate Keys; the API key is shown there. |
| API secret | required | Kept in Studio's keystore. Shown once when you click Generate Keys. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `name` |  | Customers |
| `suppliers` | `name` |  | Suppliers |
| `items` | `name` |  | Items, with group, unit and rates |
| `sales_orders` | `name` |  | Sales orders, with totals and delivery and billing progress |
| `sales_invoices` | `name` |  | Sales invoices, with totals and outstanding amount |

Every table is read whole each time, oldest first. `creation` and `modified` are kept as text exactly as ERPNext gives them, in the site's own time zone (`YYYY-MM-DD HH:MM:SS.ffffff`, without a zone), so they are not shifted by guessing a zone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
