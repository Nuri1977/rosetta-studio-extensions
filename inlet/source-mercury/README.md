# Inlet source: Mercury

Reads the accounts (with balances), transactions, cards and recipients of a [Mercury](https://mercury.com) business banking account into a warehouse, through the Mercury API (v1). It only reads, with a read-only token, and leaves account and routing numbers out.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mercury's API documentation, in the shape it documents. This source has **not been run against a real Mercury account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mercury-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mercury**, and fill in the form.

## Signing in

**API token**: in Mercury, **Settings** → **API Tokens** → **Generate API Token**, with **Read Only** access. Mercury may ask you to list the IP addresses that can use the token.

**Transactions since** (optional): where the first sync starts. **Days read again**: transactions that were pending can post or fail later, so each sync reads this many days before the last transaction again.

**Test source** reads the list of accounts. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Mercury, Settings → API Tokens → Generate API Token, with Read Only access. Mercury may ask you to list the IP addresses allowed to use it. |
| Transactions since | none | The first sync reads transactions created from this date (YYYY-MM-DD). Empty means the last 365 days. |
| Days read again | `30` | Each sync reads this many days before the last transaction again, to pick up ones that were pending and have since posted or failed. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Accounts with their available and current balance (no account or routing numbers) |
| `transactions` | `id` | `created_at` | Transactions of each account, with status, counterparty and category; later syncs read only new ones and the days read again |
| `cards` | `card_id` |  | Debit and credit cards of each account, with their last four digits |
| `recipients` | `id` |  | Payment recipients and when they were last paid (no bank details) |

Accounts, cards and recipients are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
