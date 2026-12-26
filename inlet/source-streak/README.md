# Inlet source: Streak

Reads the pipelines, boxes (deals, hires or whatever a pipeline tracks), the tasks on each box and the teams of a [Streak](https://www.streak.com) CRM account into a warehouse, through the Streak API (`https://api.streak.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Streak's API documentation, in the shape it documents. This source has **not been run against a real Streak account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-streak-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Streak**, and fill in the form.

## Signing in

1. **API key**: in Gmail with Streak, open the Streak menu, **Integrations → Streak API → Create new key**. It is sent as the user name of Basic sign-in, with an empty password.

**Test source** reads your own Streak profile. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Gmail with Streak, Streak menu → Integrations → Streak API → Create new key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pipelines` | `key` |  | Pipelines, with their stages and fields as JSON |
| `boxes` | `key` |  | Boxes of each pipeline, 100 a page, with their field values as JSON |
| `tasks` | `key` |  | Tasks on each box (one request per box) |
| `teams` | `key` |  | Teams the user belongs to, with their members |

The API has no filter for what changed, so every stream is read whole on each sync. Field values are kept as JSON keyed by field ID; the pipeline's `fields` column names them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
