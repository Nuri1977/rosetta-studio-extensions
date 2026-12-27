# Inlet source: Lunch Money

Reads a [Lunch Money](https://lunchmoney.app/) budget into a warehouse: every transaction with its category and tags, the category tree, manual assets and the balances of linked bank accounts.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lunch Money's API documentation, in the shape it documents. This source has **not been run against a real Lunch Money account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lunch-money-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lunch Money**, and fill in the form.

## Signing in

An **access token** sent as a bearer token, made in Lunch Money under Settings → Developers. A token belongs to one budget, so a connection reads that budget.

**Test source** reads the signed-in user (GET /me).

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A Lunch Money access token: Settings → Developers → Request new access token. It reads the budget it was made in. |
| Start date | `2020-01-01` | Transactions dated before this day are not read. |
| Look back (days) | `30` | Each sync reads this many days again before the newest transaction date it saw, to catch edits and cleared pending ones. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `transactions` | `id` | `date` | One row per transaction, with amount, currency, category, status (cleared, uncleared, pending) and tags |
| `categories` | `id` |  | Categories and category groups, flattened |
| `tags` | `id` |  | Tags |
| `assets` | `id` |  | Manually managed assets and their balances |
| `plaid_accounts` | `id` |  | Linked bank accounts and their latest balances |

Transactions are read by transaction date, 500 a page: the first sync from the start date, then each sync from the newest date it saw less the look-back days, so edits to recent transactions are read again. An edit to a transaction older than the look-back window is read only on a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
