# Inlet source: Pennylane

Reads the customers, suppliers, products, customer invoices and supplier invoices of a [Pennylane](https://www.pennylane.com) company into a warehouse, through Pennylane's company API v2 (`https://app.pennylane.com/api/external/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pennylane's API documentation, in the shape it documents. This source has **not been run against a real Pennylane account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pennylane-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pennylane**, and fill in the form.

## Signing in

1. **API token**: in Pennylane, **Settings → Connectivity → Developers → Generate an API token**, read-only. A token reads one company. It is sent as `Authorization: Bearer <token>`.

**Test source** reads the company the token belongs to. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Pennylane, Settings → Connectivity → Developers → Generate an API token, read-only, for the company to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Companies and people you invoice, with emails and billing address as JSON |
| `suppliers` | `id` |  |  |
| `products` | `id` |  | Prices before tax; the VAT rate as Pennylane's code (such as FR_200) |
| `customer_invoices` | `id` |  | Amounts as decimals in the invoice currency, with the customer's id and whether it is paid |
| `supplier_invoices` | `id` |  | Same columns, with the supplier's id |

Every stream is read whole on each sync, 100 records a page, following the cursor the API gives; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
