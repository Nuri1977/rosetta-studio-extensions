# Inlet source: Litmos

Reads the users, courses, teams and learning paths of a [Litmos](https://www.litmos.com/) account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Litmos's API documentation, in the shape it documents. This source has **not been run against a real Litmos account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-litmos-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Litmos**, and fill in the form.

## Signing in

**API key**: an administrator's key, in Litmos under **My Profile & Settings → API key**. It is sent in the `apikey` header, with a `source` name on every call and `format=json`.

**API host** is `api.litmos.com` unless Litmos gave the account another region's host.

**Test source** reads one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Litmos API key: My Profile & Settings → API key (an administrator). |
| API host | `api.litmos.com` | The account's API host: api.litmos.com, or the host of another region that Litmos gave you. |
| Source name | `rosetta-inlet` | The name Litmos logs for the calls (its source parameter). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user, active or not, with their access level |
| `courses` | `id` |  | Every course, with its code and price |
| `teams` | `id` |  | Teams, with their parent team |
| `learning_paths` | `id` |  | Learning paths |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
