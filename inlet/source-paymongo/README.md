# Inlet source: PayMongo

Reads the payments, refunds and webhooks of a [PayMongo](https://www.paymongo.com/) account into a warehouse, through its API. It only reads; it never makes a payment or a refund.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PayMongo's API documentation, in the shape it documents. This source has **not been run against a real PayMongo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-paymongo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PayMongo**, and fill in the form.

## Signing in

**Secret key**: in the PayMongo dashboard, open **Developers**, then **API keys**, and copy a secret key (`sk_live_…`, or `sk_test_…` for test data). It is sent as the username of basic sign-in.

**Test source** reads the newest payment. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. A secret API key from the PayMongo dashboard (Developers, API keys), sk_live_ or sk_test_. Sent with basic sign-in; only read calls are made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `payments` | `id` |  | Every payment, with fees, net amount, billing and card details (no full card numbers) |
| `refunds` | `id` |  | Every refund |
| `webhooks` | `id` |  | Every webhook endpoint (its signing secret is left out) |

Every stream is read whole each sync, newest first, 100 a page with `after` set to the last id read. Amounts are in centavos, as PayMongo sends them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
