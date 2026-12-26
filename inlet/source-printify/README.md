# Inlet source: Printify

Reads the shops, products and orders of a [Printify](https://printify.com) account into a warehouse, through the Printify API (`https://api.printify.com/v1`), with a personal access token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Printify's API documentation, in the shape it documents. This source has **not been run against a real Printify account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-printify-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Printify**, and fill in the form.

## Signing in

1. **Personal access token**: in Printify, **My account → Connections → Personal access tokens**, generate a token with the shops, products and orders read scopes. It is sent as `Authorization: Bearer <token>`.
2. **Shop IDs** (optional): only these shops.

**Test source** lists the shops (`GET /v1/shops.json`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Printify, My account → Connections → Personal access tokens: generate a token with the shops, products and orders read scopes. |
| Shop IDs | none | Only these shops, comma-separated by ID. Empty for every shop of the account. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shops` | `id` |  | Every shop of the account, or the shops picked |
| `products` | `id` |  | The products of each shop, with their variants and images as JSON |
| `orders` | `id` |  | The orders of each shop, with the address and line items as JSON; amounts in cents |

Order amounts (`total_price`, `total_shipping`, `total_tax`) are whole cents, as the API gives them. The API has no filter for what changed, so every stream is read whole on each sync: products 50 a page and orders 10 a page, the most the API gives. A personal access token lasts a year; make a new one when Test source is refused.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
