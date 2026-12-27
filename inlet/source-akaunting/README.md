# Inlet source: Akaunting

Reads the bank and cash accounts, categories, contacts (customers and vendors), items, invoices, bills, transactions, taxes and currencies of one [Akaunting](https://akaunting.com) company into a warehouse, through its REST API (`/api`). Akaunting runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Akaunting's API documentation, in the shape it documents. This source has **not been run against a real Akaunting account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-akaunting-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Akaunting**, and fill in the form.

## Signing in

**Akaunting address**: the address of your Akaunting server, such as `https://books.example.com`.

**Email** and **Password**: an Akaunting user whose role has the **read-api** permission (in **Settings** → **Roles**). They are sent with basic sign-in; the password is kept in Studio's keystore. A user made only for Studio is best.

**Company ID**: the company to read, `1` for the first one. To read more companies, add a connection for each.

**Test source** pings the API.

## Settings

| Field | Default | Notes |
|---|---|---|
| Akaunting address | required | The address of your Akaunting server, such as https://books.example.com. |
| Email | required | The email of an Akaunting user whose role may read the API. |
| Password | required | Kept in Studio's keystore. That user's password. |
| Company ID | `1` | The ID of the company to read (in the address after you switch to it, or 1 for the first company). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Bank and cash accounts with their balances |
| `categories` | `id` |  | Income, expense and item categories |
| `contacts` | `id` |  | Customers and vendors |
| `items` | `id` |  | Products and services |
| `invoices` | `id` |  | Invoices, with their lines and totals |
| `bills` | `id` |  | Bills, with their lines and totals |
| `transactions` | `id` |  | Income and expense transactions |
| `taxes` | `id` |  | Tax rates |
| `currencies` | `id` |  | Currencies and their rates |

Akaunting's API has no change filter that it documents, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
