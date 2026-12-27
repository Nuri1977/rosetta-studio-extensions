# Inlet source: Grocy

Reads a [Grocy](https://grocy.info) household server into a warehouse: products and their groups, locations and quantity units, what is in stock now, the stock journal, the shopping list and chores, through the Grocy REST API (`<server>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Grocy's API documentation, in the shape it documents. This source has **not been run against a real Grocy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-grocy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Grocy**, and fill in the form.

## Signing in

**API key**: in Grocy, the settings menu (the wrench icon) → **Manage API keys → Add**. It is sent in the `GROCY-API-KEY` header.

**Server** is the address of your Grocy, with or without `/api`.

**Test source** reads the system info. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Grocy, the settings menu (wrench) → Manage API keys → Add. |
| Server | required | The address of your Grocy, such as https://grocy.example.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | Every product |
| `product_groups` | `id` |  | Product groups |
| `locations` | `id` |  | Storage locations |
| `quantity_units` | `id` |  | Quantity units |
| `stock` | `product_id` |  | What is in stock now, one row per product |
| `stock_log` | `id` |  | The stock journal: purchases, uses, moves and corrections |
| `shopping_list` | `id` |  | Shopping list items |
| `chores` | `id` |  | Chores and how often they repeat |

Every stream is read whole on each sync. Grocy writes yes/no fields as 1 and 0; they are written as true and false.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
