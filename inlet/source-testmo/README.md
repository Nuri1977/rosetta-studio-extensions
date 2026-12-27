# Inlet source: Testmo

Reads the projects, manual test runs, automation runs and milestones of a [Testmo](https://www.testmo.com/) account into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Testmo's API documentation, in the shape it documents. This source has **not been run against a real Testmo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-testmo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Testmo**, and fill in the form.

## Signing in

**Testmo address**: the address you sign in at, such as `acme.testmo.net`.

**API token**: in Testmo, open your profile, then **API access**, and make a token. It is sent as a bearer token.

**Test source** reads the token's own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Testmo address | required | Your Testmo address, such as acme.testmo.net (or just acme). |
| API token | required | Kept in Studio's keystore. A Testmo API token: your profile → API access. Sent as a bearer token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project, with its run and milestone counts |
| `runs` | `id` |  | Manual test runs, with their result counts |
| `automation_runs` | `id` |  | Automation runs from CI, with their result counts |
| `milestones` | `id` |  | Milestones, with their dates |

Everything is read whole each sync, one project at a time, 100 to a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
