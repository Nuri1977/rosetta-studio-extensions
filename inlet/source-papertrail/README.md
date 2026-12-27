# Inlet source: Papertrail

Reads the log senders (systems), groups, saved searches, log destinations and the list of daily archives of a [Papertrail](https://www.papertrail.com) account into a warehouse, through the Papertrail API (`papertrailapp.com/api/v1`). It reads the account's setup and the archive list, not the log lines themselves.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Papertrail's API documentation, in the shape it documents. This source has **not been run against a real Papertrail account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-papertrail-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Papertrail**, and fill in the form.

## Signing in

**API token**: in Papertrail, **Settings → Profile**, the **API Token** at the bottom of the page. It reads what that user can see.

**Test source** lists the systems. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Papertrail, Settings → Profile: the API Token at the bottom of the page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `systems` | `id` |  | Systems (log senders), with last event time |
| `groups` | `id` |  | Groups, with their systems |
| `saved_searches` | `id` |  | Saved searches and their group |
| `log_destinations` | `id` |  | Log destinations (syslog host and port) |
| `archives` | `filename` |  | Archive files, with time range and size (the file itself is not downloaded) |

The API's lists are not paged and have no changed-since filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
