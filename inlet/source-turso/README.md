# Inlet source: Turso

Reads the databases, groups, members, invites and audit logs of a [Turso](https://turso.tech) organization into a warehouse, through the Turso Platform API (`api.turso.tech/v1`). It reads the platform's metadata about your databases, not the data inside them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Turso's API documentation, in the shape it documents. This source has **not been run against a real Turso account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-turso-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Turso**, and fill in the form.

## Signing in

**Platform API token**: run `turso auth api-tokens mint <name>` in the Turso CLI, or create one in the dashboard under **Settings → API tokens**.

**Organization slug**: the organization to read, as in the dashboard address; for a personal account it is your username.

**Test source** reads the organization. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Platform API token | required | Kept in Studio's keystore. From the Turso CLI (turso auth api-tokens mint <name>) or the Turso dashboard, Settings → API tokens. |
| Organization slug | required | The organization to read, as in the dashboard address (your username for a personal account). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `databases` | `db_id` |  | Databases, with group, regions and read or write blocks |
| `groups` | `uuid` |  | Database groups and their locations |
| `members` | `username` |  | Members of the organization and their roles |
| `invites` | `id` |  | Invites sent, and whether they were accepted (the invite token is not kept) |
| `audit_logs` | `created_at`, `code`, `author` |  | The organization's audit log, read whole each time (no changed-since filter) |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
