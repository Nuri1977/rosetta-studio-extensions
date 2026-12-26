# Inlet source: Travis CI

Reads the repositories, builds, branches and cron jobs a [Travis CI](https://www.travis-ci.com) user can see into a warehouse, through the Travis CI API v3 (`https://api.travis-ci.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Travis CI's API documentation, in the shape it documents. This source has **not been run against a real Travis CI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-travis-ci-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Travis CI**, and fill in the form.

## Signing in

1. **API token**: on travis-ci.com, open your profile, **Settings → API authentication → Copy token**. It is sent as `Authorization: token …`, with the `Travis-API-Version: 3` header.

**Test source** reads your own Travis CI profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. On travis-ci.com, your profile → Settings → API authentication → Copy token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `id` |  | Repositories the token's user can see |
| `builds` | `id` |  | Builds across those repositories, newest first, 100 a page, with commit and branch |
| `branches` | `repository_id`, `name` |  | Branches of each repository, with their last build |
| `crons` | `id` |  | Cron jobs of each repository |

The API has no filter for what changed, so every stream is read whole on each sync. Jobs of each build are kept as a list of IDs.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
