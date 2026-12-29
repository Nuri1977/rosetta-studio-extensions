# Inlet source: Homerun

Reads the vacancies and job applications of a [Homerun](https://www.homerun.co/) hiring account into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Homerun's API documentation, in the shape it documents. This source has **not been run against a real Homerun account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-homerun-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Homerun**, and fill in the form.

## Signing in

**API key**: in Homerun, **Settings → Integrations → API**, then create a key with the `vacancies:read` and `job-applications:read` scopes. It is sent as a bearer token.

**Test source** counts the vacancies. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Homerun API key with the vacancies:read and job-applications:read scopes: Settings → Integrations → API in Homerun. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `vacancies` | `id` |  | Vacancies, with status, location, department and candidate count |
| `job_applications` | `id` |  | Job applications, with the candidate's name and email, stage, rating and sources |

Both streams are read whole on each sync (the API has no filter on the time a record changed); pick full refresh with overwrite. Job applications hold candidates' personal details, so keep the warehouse table behind the same access as Homerun.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
