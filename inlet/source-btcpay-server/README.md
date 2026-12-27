# Inlet source: BTCPay Server

Reads the stores, invoices, payment requests and pull payments of a [BTCPay Server](https://btcpayserver.org), the open source payment processor, into a warehouse, through its Greenfield API. It only reads: it never creates, marks or archives an invoice, and never moves funds.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BTCPay Server's API documentation, in the shape it documents. This source has **not been run against a real BTCPay Server account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-btcpay-server-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BTCPay Server**, and fill in the form.

## Signing in

**Server address**: your server, such as `https://btcpay.example.com`. **API key**: from **Account → Manage account → API keys**; give it the view permissions for stores, invoices, payment requests and pull payments. It is sent as `Authorization: token …`, as the API asks.

**Test source** lists the stores. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your BTCPay Server, such as https://btcpay.example.com. |
| API key | required | Kept in Studio's keystore. An API key from Account → Manage account → API keys, with the permissions to view your stores, invoices, payment requests and pull payments (read-only ones are enough). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stores` | `id` |  | Every store the key can view |
| `invoices` | `id` |  | Every invoice of each store, with its amount, status and order ID |
| `payment_requests` | `id` |  | Every payment request of each store |
| `pull_payments` | `id` |  | Every pull payment of each store |

Invoices, payment requests and pull payments are read store by store, with the store's ID in `store_id`. Every stream is read whole on each sync, so a settled or expired invoice shows its new status. Amounts come as text from the API and are stored as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
