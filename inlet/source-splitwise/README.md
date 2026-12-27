# Inlet source: Splitwise

Reads the shared expenses of a [Splitwise](https://www.splitwise.com/) account into a warehouse: who owes whom in each group and with each friend, and every expense with its split.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Splitwise's API documentation, in the shape it documents. This source has **not been run against a real Splitwise account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-splitwise-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Splitwise**, and fill in the form.

## Signing in

An **API key** sent as a bearer token. Register an app at secure.splitwise.com/apps and create an API key there; it reads as the user who made it.

**Test source** reads the signed-in user.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Splitwise API key: secure.splitwise.com/apps → Register your application → API keys → Create API key. |
| Start date | none | Expenses updated before this day are not read on the first sync. Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `current_user` | `id` |  | The signed-in user |
| `groups` | `id` |  | One row per group, with its members, debts and simplified debts |
| `friends` | `id` |  | One row per friend, with the balance in each currency |
| `expenses` | `id` | `updated_at` | One row per expense or payment, with who paid and who owes in users; deleted ones keep deleted_at |
| `categories` | `id` |  | Expense categories, with their subcategories |

Expenses are read 100 at a time with updated_after set to the saved cursor, so a sync reads only expenses added, edited or deleted since the last one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
