# Inlet source: Xendit

Reads the invoices, transactions, payment requests, refunds and saved payment methods of a [Xendit](https://www.xendit.co) account (Southeast Asian payments) into a warehouse, through its REST API (`https://api.xendit.co`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Xendit's API documentation, in the shape it documents. This source has **not been run against a real Xendit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-xendit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Xendit**, and fill in the form.

## Signing in

1. **Secret API key**: in the Xendit dashboard, **Settings → API keys → Generate secret key**, with Read permission. It is sent as the user name of basic auth, with an empty password. A test mode key reads test mode.

**Test source** reads the balance. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret API key | required | Kept in Studio's keystore. In the Xendit dashboard, Settings → API keys → Generate secret key, with Read permission for money-in and transactions. A test mode key reads test mode. |
| Start date | none | Read transactions updated on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `invoices` | `id` |  | Payment links (invoices), each page after the last invoice of the one before |
| `transactions` | `id` | `updated` | Every money movement, read by last update (`updated[gte]`) |
| `payment_requests` | `id` |  | Payment requests API payments |
| `refunds` | `id` |  |  |
| `payment_methods` | `id` |  | Saved payment methods; card and account details stay out |

Transactions are read again from an hour before the newest update saved; the other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
