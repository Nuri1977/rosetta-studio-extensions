# Inlet source: Uptrends

Reads an [Uptrends](https://www.uptrends.com/) monitoring account into a warehouse: what is monitored, from which checkpoints, who is alerted, and the result of every check.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Uptrends's API documentation, in the shape it documents. This source has **not been run against a real Uptrends account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-uptrends-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Uptrends**, and fill in the form.

## Signing in

**Basic auth** with an Uptrends **API account**: a user name and password made once by calling POST /Register on the API (signed in as an Uptrends operator), not your own login.

**Test source** lists the monitor groups.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | The user name of an Uptrends API account (made once with POST /Register on the API, signed in as an Uptrends operator). |
| API password | required | Kept in Studio's keystore. The password of that API account. |
| Start date | none | Monitor checks before this time are not read. Empty reads the last 7 days on the first sync. |
| Look back (minutes) | `15` | Each sync reads this many minutes again before the newest check it saw. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `monitors` | `monitor_guid` |  | One row per monitor, with its checkpoints and assertions as JSON |
| `monitor_groups` | `monitor_group_guid` |  | One row per monitor group |
| `operators` | `operator_guid` |  | One row per operator (user) of the account |
| `checkpoints` | `id` |  | The checkpoint locations Uptrends checks from |
| `monitor_checks` | `id` | `timestamp` | One row per check of any monitor, with its timings and error, oldest first |

Monitor checks are read 100 at a time from the saved timestamp (less the look back) up to now, following Uptrends' paging cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
