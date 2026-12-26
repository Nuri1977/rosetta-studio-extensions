# Inlet source: Kimai

Reads the timesheets, customers, projects, activities and users of a [Kimai](https://www.kimai.org) time tracker, self-hosted or on Kimai Cloud, into a warehouse, through its REST API (`<your Kimai>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kimai's API documentation, in the shape it documents. This source has **not been run against a real Kimai account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kimai-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kimai**, and fill in the form.

## Signing in

1. **Kimai address**: the address you open Kimai at, such as `https://time.example.com`.
2. **API token**: in Kimai 2.x, your profile → **API access → Create**. It is sent as `Authorization: Bearer <token>`. Your role decides whose timesheets and which users the source sees.

**Test source** reads your own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Kimai address | required | The address you open Kimai at, such as https://acme.kimai.cloud or https://time.example.com. |
| API token | required | Kept in Studio's keystore. In Kimai, your profile → API access → Create (Kimai 2.x). Read timesheets of all users needs a role that may see them. |
| Start date | none | The first sync reads timesheets that begin on or after this day. Leave empty to read them all. |
| Look back (days) | `7` | Each later sync reads again the timesheets that began this many days before the last one read, to catch edits. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `timesheets` | `id` | `begin` | All users' entries, 100 a page, oldest first |
| `customers` | `id` |  | Visible and hidden |
| `projects` | `id` |  | Visible and hidden |
| `activities` | `id` |  | Visible and hidden |
| `users` | `id` |  | Needs a role that may list users |

Timesheets are read with `begin`, so a later sync reads only entries that began since the last one, plus the look-back window to catch recent edits. An edit to an older entry, and deleted entries, are not seen. The other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
