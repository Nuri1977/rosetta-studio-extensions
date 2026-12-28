# Inlet source: Congress.gov

Reads legislative data from [Congress.gov](https://www.congress.gov/) (the Library of Congress) into a warehouse: bills and amendments with their latest action, members of Congress, committees and subcommittees, and the list of congresses with their sessions.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Congress.gov's API documentation, in the shape it documents. This source has **not been run against a real Congress.gov account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-congress-gov-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Congress.gov**, and fill in the form.

## Signing in

An **api.data.gov key** (sign up at api.congress.gov), sent as the api_key query parameter. The key allows about 5,000 calls an hour.

**Test source** reads the current congress.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your api.data.gov key, which Congress.gov takes (sign up at api.congress.gov). |
| Start date | none | Bills, amendments and members updated on or after this day are read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bills` | `congress`, `type`, `number` | `update_date` | One row per bill (congress, type and number), with its latest action |
| `amendments` | `congress`, `type`, `number` | `update_date` | One row per amendment, with its latest action |
| `members` | `bioguide_id` | `update_date` | One row per member of Congress, with party, state and terms |
| `committees` | `system_code` |  | One row per committee or subcommittee |
| `congresses` | `name` |  | One row per congress, with its sessions |

Bills, amendments and members are asked for from the saved update time on, so changes since the last sync come again. The list rows hold the main fields; the details of a bill (actions, cosponsors, text) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
