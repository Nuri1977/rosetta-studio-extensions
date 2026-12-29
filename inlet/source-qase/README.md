# Inlet source: Qase

Reads the projects, test cases, suites, runs, results, defects and milestones of a [Qase](https://qase.io/) workspace into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Qase's API documentation, in the shape it documents. This source has **not been run against a real Qase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-qase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Qase**, and fill in the form.

## Signing in

**API token**: in Qase, open your profile, then **API tokens**, and make one (or use an app token from **Apps**). It is sent in the `Token` header.

**Test source** reads the first project. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Qase API token: your profile → API tokens (or an app token from Apps). Sent in the Token header. |
| Start date | none | Read test results that ended since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `code` |  | Every project the token can see, with its counts |
| `cases` | `project_code`, `id` |  | Every test case, per project |
| `suites` | `project_code`, `id` |  | Every suite, per project |
| `runs` | `project_code`, `id` |  | Every test run, with its pass and fail counts |
| `results` | `project_code`, `hash` | `end_time` | Test results, per project |
| `defects` | `project_code`, `id` |  | Every defect, per project |
| `milestones` | `project_code`, `id` |  | Every milestone, per project |

Results are read from the start date or the last saved end time (`filters[from_end_time]`). Everything else is read whole each sync, one project at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
