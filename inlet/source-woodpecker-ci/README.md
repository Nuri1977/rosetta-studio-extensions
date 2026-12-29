# Inlet source: Woodpecker CI

Reads the repositories and pipelines of a [Woodpecker CI](https://woodpecker-ci.org/) server into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Woodpecker's API documentation, in the shape it documents. This source has **not been run against a real Woodpecker account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-woodpecker-ci-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Woodpecker CI**, and fill in the form.

## Signing in

**Personal token**: in Woodpecker, open your user menu, then **Personal Access Token**, and copy it. It is sent as a bearer token to the server's `/api`; the repositories and pipelines you can see are read.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of the Woodpecker server, such as https://ci.example.com (version 2 or later). |
| Personal token | required | Kept in Studio's keystore. Your user menu, Personal Access Token: copy the token. Sent as a bearer token; pipelines of the repositories you can see are read. |
| Start date | none | Read pipelines made on or after this day (YYYY-MM-DD). Empty for the last year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repos` | `id` |  | Repositories you can see, active or not |
| `pipelines` | `id` | `created_at` | Pipelines of each active repository, with event, status, commit and times |

Pipelines are read with `after`, from the start date, and a day before the newest pipeline already read is read again, so a pipeline that finished since is updated. A time that has not come yet (Woodpecker sends 0) is left empty, and `duration_seconds` is filled once a pipeline has finished.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
