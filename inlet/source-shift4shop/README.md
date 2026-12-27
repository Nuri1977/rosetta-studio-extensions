# Inlet source: Shift4Shop

Reads the orders, products, customers, categories and order statuses of a [Shift4Shop](https://www.shift4shop.com/) (formerly 3dcart) store into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Shift4Shop's API documentation, in the shape it documents. This source has **not been run against a real Shift4Shop account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-shift4shop-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Shift4Shop**, and fill in the form.

## Signing in

**Store address**: your store's secure address (such as https://mystore.3dcartstores.com). **Private key**: the private key of a developer app made in the Shift4Shop Developer Center. **Store token**: the token the store gives that app when the store owner authorizes it. All three are sent as headers (SecureURL, PrivateKey and Token), as Shift4Shop asks.

**Test source** reads one category. The key and token are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store address | required | Your store's secure address, such as https://mystore.3dcartstores.com. |
| Private key | required | Kept in Studio's keystore. The private key of your Shift4Shop developer app (Shift4Shop Developer Center). |
| Store token | required | Kept in Studio's keystore. The token the store gives your app when it is authorized for the store. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `order_id` |  | Every order, with its items and shipments as JSON (card numbers are never in the answer) |
| `products` | `catalog_id` |  | Every product, with its price, stock and categories |
| `customers` | `customer_id` |  | Every customer, with name, email, company and country (no addresses or phone numbers) |
| `categories` | `category_id` |  | The product categories |
| `order_statuses` | `order_status_id` |  | The store's order statuses |

Shift4Shop writes times in the store's own time zone without a zone; they are kept as written. The streams are read whole on each sync, 200 at a time; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
