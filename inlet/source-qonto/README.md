# Inlet source: Qonto

Reads the bank accounts, transactions, team members and labels of a [Qonto](https://qonto.com/) organization into a warehouse, through the Qonto Business API. It only reads; it cannot move money.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Qonto's API documentation, in the shape it documents. This source has **not been run against a real Qonto account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-qonto-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Qonto**, and fill in the form.

## Signing in

**API key**: in Qonto, **Settings → Integrations & partnerships → API key** shows the organization login and the secret key. They are sent together in the `Authorization` header (`login:secret-key`), as Qonto asks.

**Test source** reads the organization. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Login | required | The organization login: in Qonto, Settings → Integrations & partnerships → API key. |
| Secret key | required | Kept in Studio's keystore. The secret key from the same page. |
| Start date | none | Read transactions updated on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bank_accounts` | `id` |  | One row per bank account of the organization, with its IBAN, currency and balance |
| `transactions` | `id` | `updated_at` | One row per completed transaction of each account, with the amount in euros and in cents, the side (credit or debit), the counterparty and the category |
| `memberships` | `id` |  | One row per team member, with the role |
| `labels` | `id` |  | One row per label, with its parent label |

Transactions are read account by account, oldest update first, from the last update read (or the start date on the first sync); pick incremental with dedupe on the id. Qonto lists only completed transactions unless asked for other statuses, and so does this source. The other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
