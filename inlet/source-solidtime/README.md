# Inlet source: Solidtime

Reads the organizations, members, clients, projects, tasks, tags and time entries of [Solidtime](https://www.solidtime.io), the open source time tracker, into a warehouse, through the Solidtime API (`/api/v1`). It works with Solidtime Cloud and with servers that you run yourself, reads every organization the token's user belongs to, and only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Solidtime's API documentation, in the shape it documents. This source has **not been run against a real Solidtime account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-solidtime-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Solidtime**, and fill in the form.

## Signing in

**Solidtime address**: `https://app.solidtime.io` for Solidtime Cloud, or the address of your own server.

**API token**: in Solidtime, open your **Profile** → **API Tokens** and make a token. It is sent as a Bearer token and kept in Studio's keystore. Reading every member's time entries needs an owner, admin or manager role in the organization; other roles see their own entries only.

**Start date** and **Lookback days**: how far back the first sync reads time entries, and how many days before the last read entry each later sync reads again, to catch entries edited later.

**Test source** reads the signed-in user.

## Settings

| Field | Default | Notes |
|---|---|---|
| Solidtime address | `https://app.solidtime.io` | https://app.solidtime.io for Solidtime Cloud, or the address of your own Solidtime server. |
| API token | required | Kept in Studio's keystore. A personal API token from your Solidtime profile (Profile → API Tokens). |
| Start date | none | How far back to read time entries on the first sync, such as 2026-01-01. Leave empty for every entry. |
| Lookback days | `7` | How many days before the last read time entry to read again, to catch entries edited later. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `organization_id` |  | Organizations the token's user belongs to, with their role |
| `members` | `id` |  | Members of each organization |
| `clients` | `id` |  | Clients |
| `projects` | `id` |  | Projects, with billable rate and time estimates |
| `tasks` | `id` |  | Tasks of projects |
| `tags` | `id` |  | Tags |
| `time_entries` | `id` | `start` | Time entries; each sync reads from a few days before the last start read |

Rates are in cents and durations in seconds, as Solidtime gives them. Time entries deleted in Solidtime stay in the warehouse.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
