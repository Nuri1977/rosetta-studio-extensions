# Inlet source: e-conomic

Reads the customers, suppliers, products, booked invoices and accounts of an [e-conomic](https://www.e-conomic.com) agreement into a warehouse, through the e-conomic REST API (`https://restapi.e-conomic.com`), with an app secret token and an agreement grant token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from e-conomic's API documentation, in the shape it documents. This source has **not been run against a real e-conomic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-e-conomic-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → e-conomic**, and fill in the form.

## Signing in

1. **App secret token**: register an app in the e-conomic developer portal (`secure.e-conomic.com/developer`) and copy its secret token. It is sent as the `X-AppSecretToken` header.
2. **Agreement grant token**: open the app's installation link while signed in to the agreement and approve it; the token you get back gives access to that agreement. It is sent as the `X-AgreementGrantToken` header.

**Test source** reads the agreement (`GET /self`). Both tokens are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| App secret token | required | Kept in Studio's keystore. The secret token of your e-conomic app, from the e-conomic developer portal (secure.e-conomic.com/developer). |
| Agreement grant token | required | Kept in Studio's keystore. The token you get when the agreement installs your app (the grant link of the app). It gives access to that one agreement. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `customer_number` |  | Every customer, with its group, payment terms and VAT zone numbers |
| `suppliers` | `supplier_number` |  | Every supplier |
| `products` | `product_number` |  | Every product |
| `booked_invoices` | `booked_invoice_number` |  | Every booked invoice, with its amounts in the invoice's and the base currency |
| `accounts` | `account_number` |  | The chart of accounts, with balances |

Pages come 100 records at a time, following the API's next page links. Every stream is read whole on each sync. Invoice lines, journals and entries are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
