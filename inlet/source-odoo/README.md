# Inlet source: Odoo

Reads the contacts, products, sales orders, customer invoices (with credit notes) and CRM leads of an [Odoo](https://www.odoo.com) database into a warehouse, through the Odoo JSON-2 API (`/json/2`, Odoo 19 or later, which Odoo Online runs). Every stream reads only records changed since the last sync.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Odoo's API documentation, in the shape it documents. This source has **not been run against a real Odoo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-odoo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Odoo**, and fill in the form.

## Signing in

**Odoo address**: the address you open Odoo at (`https://acme.odoo.com`).

**API key**: in Odoo, your avatar → **My Preferences** (or **Profile**) → **Account Security** → **New API Key**. The source reads what your user can see, archived records included.

**Database** (optional): only when the server hosts more than one database. **Changed since** (optional): where the first sync starts; empty reads everything.

**Test source** counts the contacts. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Odoo address | required | The address you open Odoo at, such as https://acme.odoo.com. |
| API key | required | Kept in Studio's keystore. In Odoo, your avatar → My Preferences (or Profile) → Account Security → New API Key. It reads what your user can see. |
| Database | none | Only needed when the server hosts more than one database: its name. |
| Changed since | none | The first sync reads records changed from this date (YYYY-MM-DD); later syncs read only records changed since. Empty means all records. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `partners` | `id` | `write_date` | Contacts and companies, with country, parent company and salesperson |
| `products` | `id` | `write_date` | Product templates with type, sale price and cost |
| `sale_orders` | `id` | `write_date` | Quotations and sales orders with state, customer and totals |
| `invoices` | `id` | `write_date` | Customer invoices and credit notes with state, payment state, totals and what is still due |
| `leads` | `id` | `write_date` | CRM leads and opportunities with stage, expected revenue and probability |

Links to other records (customer, salesperson, stage) are read as an id and a name column. Records deleted in Odoo stay in the warehouse. Older Odoo versions (17, 18) have no JSON-2 API, so this source does not work with them yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
