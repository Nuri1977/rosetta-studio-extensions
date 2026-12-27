# Inlet source: Intruder

Reads the targets, scans, issues and issue occurrences of an [Intruder](https://www.intruder.io) vulnerability scanning account into a warehouse, through Intruder's API v1. It only reads: it never starts a scan or snoozes an issue.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Intruder's API documentation, in the shape it documents. This source has **not been run against a real Intruder account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-intruder-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Intruder**, and fill in the form.

## Signing in

**API token**: an API token from Intruder, **Account → API**. Only admins can make one, and it reads the whole account. It is sent as a bearer token.

**Test source** counts the targets. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. An API token from Intruder, Account → API. Only admins can make one, and it reads the whole account. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `targets` | `id` |  | Every target, with its type, status and tags |
| `scans` | `id` |  | Every scan, with its schedule and times |
| `issues` | `id` |  | Open issues, with severity, CVSS score and remediation |
| `occurrences` | `issue_id`, `occurrence_id` |  | One row per issue and occurrence, keyed by Intruder's stable occurrence ID |

Every stream is read whole on each sync. Occurrences are read one issue at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
