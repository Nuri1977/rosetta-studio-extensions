# Inlet source: Enchant

Reads the tickets, customers, users, inboxes and labels of an [Enchant](https://www.enchant.com/) help desk into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Enchant's API documentation, in the shape it documents. This source has **not been run against a real Enchant account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-enchant-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Enchant**, and fill in the form.

## Signing in

**Site**: the first part of your Enchant address (acme for acme.enchant.com). **API token**: in Enchant, **Settings → Developers → API tokens**. It is sent as a bearer token.

**Test source** reads one user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site | required | The first part of your Enchant address: acme for acme.enchant.com. |
| API token | required | Kept in Studio's keystore. An Enchant API token: Settings → Developers → API tokens. |
| Start date | none | Read tickets updated on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `id` | `updated_at` | Tickets, oldest change first, with their state, inbox, assignee, customer and labels |
| `customers` | `id` |  | Every customer, with their contact details |
| `users` | `id` |  | The help desk's users |
| `inboxes` | `id` |  | The inboxes |
| `labels` | `id` |  | The labels |

Tickets are read from the last updated_at read (since_updated_at), so pick incremental with dedupe on the id. The other streams are read whole; pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
