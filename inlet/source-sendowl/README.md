# Inlet source: SendOwl

Reads the products, packages, subscriptions, discounts and orders of a [SendOwl](https://www.sendowl.com) store into a warehouse, through the SendOwl API (`www.sendowl.com/api`). Amounts come as SendOwl gives them, as text in the store's currency.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SendOwl's API documentation, in the shape it documents. This source has **not been run against a real SendOwl account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sendowl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SendOwl**, and fill in the form.

## Signing in

**API key** and **API secret**: in SendOwl, **Settings → API** (under advanced settings). SendOwl takes them as the user name and password of HTTP basic sign-in.

**Test source** lists one product. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | In SendOwl, Settings → API (Advanced settings) → the API key. |
| API secret | required | Kept in Studio's keystore. On the same page, the API secret. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | Products, with price and type |
| `packages` | `id` |  | Packages (bundles of products) |
| `subscriptions` | `id` |  | Subscription plans, with price and billing frequency |
| `discounts` | `id` |  | Discount codes and how often they were used |
| `orders` | `id` |  | Orders, with buyer, totals and cart, read whole each time |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
