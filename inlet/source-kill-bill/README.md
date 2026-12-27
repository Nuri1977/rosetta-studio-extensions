# Inlet source: Kill Bill

Reads the accounts, subscription bundles and their subscriptions, invoices (with their items), payments and their transactions, and payment methods of one tenant of a [Kill Bill](https://killbill.io) billing server into a warehouse, through its REST API (`/1.0/kb`). Kill Bill runs on your own server, so the address is yours to give. It only reads; no card details are read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kill Bill's API documentation, in the shape it documents. This source has **not been run against a real Kill Bill account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kill-bill-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kill Bill**, and fill in the form.

## Signing in

**Kill Bill address**: the address of your Kill Bill server, such as `http://127.0.0.1:8080`.

**Username** and **Password**: a Kill Bill user whose role may read (a user made only for Studio is best). They are sent with basic sign-in; the password is kept in Studio's keystore.

**Tenant API key** and **Tenant API secret**: the key and secret of the tenant to read, sent in the `X-Killbill-ApiKey` and `X-Killbill-ApiSecret` headers; the secret is kept in Studio's keystore. To read more tenants, add a connection for each.

**Test source** reads the first account.

## Settings

| Field | Default | Notes |
|---|---|---|
| Kill Bill address | required | The address of your Kill Bill server, such as https://killbill.example.com or http://127.0.0.1:8080. |
| Username | required | A Kill Bill user, such as admin, whose role may read accounts, invoices and payments. |
| Password | required | Kept in Studio's keystore. That user's password. |
| Tenant API key | required | The API key of the tenant to read (set when the tenant was made). |
| Tenant API secret | required | Kept in Studio's keystore. The API secret of that tenant. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `account_id` |  | Customer accounts, with their balance and credit |
| `bundles` | `bundle_id` |  | Subscription bundles |
| `subscriptions` | `subscription_id` |  | The subscriptions in each bundle, with plan, state and dates |
| `invoices` | `invoice_id` |  | Invoices, with their items |
| `payments` | `payment_id` |  | Payments and their amounts by state |
| `payment_transactions` | `transaction_id` |  | Each authorization, capture, purchase, refund and credit of a payment |
| `payment_methods` | `payment_method_id` |  | Payment methods and the plugin each uses (no card details) |

Kill Bill's search lists have no change filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
