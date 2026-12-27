# Inlet source: Dolibarr

Reads the third parties (customers and suppliers), contacts, products, invoices, sales orders and users of a [Dolibarr](https://www.dolibarr.org) ERP & CRM into a warehouse, through its REST API (`/api/index.php`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dolibarr's API documentation, in the shape it documents. This source has **not been run against a real Dolibarr account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dolibarr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dolibarr**, and fill in the form.

## Signing in

**Dolibarr address**: the address you open Dolibarr at, with its path if it has one.

**API key**: an administrator first switches on the **API/Web services** module (Home → Setup → Modules). Then open a user card → **Edit** → **API key** and generate one. Dolibarr lists only what that user may read, so give it read rights on third parties, products, invoices, orders and users.

**Test source** reads the Dolibarr version. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Dolibarr address | required | The address you open Dolibarr at, such as https://erp.example.com or https://example.com/dolibarr. |
| API key | required | Kept in Studio's keystore. In Dolibarr, the API/Web services module must be on; then a user card → Edit → API key (generate one). The user needs read rights on third parties, products, invoices, orders and users. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `thirdparties` | `id` |  | Third parties; `client` is 1 for a customer, 2 for a prospect, 3 for both, and `fournisseur` 1 for a supplier |
| `contacts` | `id` |  | Contacts and addresses |
| `products` | `id` |  | Products (`type` 0) and services (`type` 1) |
| `invoices` | `id` |  | Customer invoices, with their lines |
| `orders` | `id` |  | Sales orders, with their lines |
| `users` | `id` |  | Users |

The lists have no changed-since filter that works on every Dolibarr version, so every stream is read whole on each sync, 100 rows a page. Supplier invoices and orders are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
