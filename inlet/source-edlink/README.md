# Inlet source: Edlink

Reads the districts, schools, classes, people and enrollments that an [Edlink](https://ed.link/) integration shares into a warehouse, through its Graph API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Edlink's API documentation, in the shape it documents. This source has **not been run against a real Edlink account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-edlink-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Edlink**, and fill in the form.

## Signing in

**Integration access token**: in the Edlink dashboard, open the integration and copy its access token. It is sent as a bearer token.

**Test source** reads one district. The token is kept in Studio's keystore.

People's demographics and home addresses are not read.

## Settings

| Field | Default | Notes |
|---|---|---|
| Integration access token | required | Kept in Studio's keystore. The integration's access token, from the Edlink dashboard: Integrations → the integration → Access token. |
| Page size | `1000` | Records per page (the $first parameter). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `districts` | `id` |  | The districts the integration reaches |
| `schools` | `id` |  | Their schools |
| `classes` | `id` |  | Their classes, with the school, course and sessions |
| `people` | `id` |  | Students, teachers and staff, with their roles and schools (no demographics or addresses) |
| `enrollments` | `id` |  | Who is in which class, with the role and dates |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
