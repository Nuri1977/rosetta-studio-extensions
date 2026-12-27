# Inlet source: Firefly III

Reads the accounts, transactions, budgets, categories, tags and bills of a [Firefly III](https://www.firefly-iii.org) server into a warehouse, through its REST API (`<your Firefly III>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Firefly III's API documentation, in the shape it documents. This source has **not been run against a real Firefly III account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-firefly-iii-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Firefly III**, and fill in the form.

## Signing in

1. **Firefly III address**: the address you open Firefly III at, such as `https://money.example.com`.
2. **Personal access token**: in Firefly III, **Options → Profile → OAuth → Personal Access Tokens → Create new token**. It is sent as a bearer token and reads the data of the user who made it.

**Test source** shows the user's email. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Firefly III address | required | The address you open Firefly III at, such as https://money.example.com. |
| Personal access token | required | Kept in Studio's keystore. In Firefly III, Options → Profile → OAuth → Personal Access Tokens → Create new token. |
| Start date | none | The first sync reads transactions dated on or after this day. Leave empty to read them all. |
| Look back (days) | `30` | Each sync reads this many days of transactions again before the newest date it read, to pick up late or edited ones. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Every kind of account, with its current balance |
| `transactions` | `transaction_journal_id` | `date` | One row per split; a transaction group's ID, title and times are on each of its splits. Read on `date` |
| `budgets` | `id` |  |  |
| `categories` | `id` |  |  |
| `tags` | `id` |  |  |
| `bills` | `id` |  |  |

Firefly III filters transactions by their date, not by when they were changed, so each sync reads the last **Look back (days)** again (30 by default) to catch edits; an edit to an older transaction is picked up only by a full refresh. Deleted transactions stay in the warehouse. The other streams are read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
