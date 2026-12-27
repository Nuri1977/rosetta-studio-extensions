# Inlet source: YNAB

Reads a [YNAB](https://www.ynab.com/) budget into a warehouse: accounts and balances, the category plan with what was assigned and spent each month, payees and every transaction with its splits.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from YNAB's API documentation, in the shape it documents. This source has **not been run against a real YNAB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ynab-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → YNAB**, and fill in the form.

## Signing in

A **personal access token** sent as a bearer token, made in YNAB under Account settings → Developer settings. It reads every budget of the account; **Budget ID** picks the one to read (last-used by default).

**Test source** reads the budget's settings.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A YNAB personal access token: Account settings → Developer settings → New token. |
| Budget ID | `last-used` | The budget to read: its ID from the budget's web address, or last-used for the budget opened last. |
| Start date | none | Transactions dated before this day are not read. Empty reads them all. |
| Look back (days) | `30` | Each sync reads this many days again before the newest transaction date it saw, to catch edits and cleared ones. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `budgets` | `id` |  | Every budget of the account, with its date and currency formats |
| `accounts` | `id` |  | Accounts of the budget; balances in milliunits (1000 = 1 unit of the budget's currency) |
| `category_groups` | `id` |  | Category groups |
| `categories` | `id` |  | Categories with this month's assigned (budgeted), activity and balance, and goals, in milliunits |
| `payees` | `id` |  | Payees, including transfer payees |
| `months` | `month` |  | One row per budget month: income, assigned, activity, ready to assign and age of money |
| `transactions` | `id` | `date` | One row per transaction, with splits in subtransactions; amounts in milliunits, outflows negative |

YNAB keeps money as milliunits, so every amount column is an integer: 12340 is 12.34. Transactions are read with since_date: the first sync from the start date, then each sync from the newest transaction date it saw less the look-back days. Deleted records come with deleted true.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
