# Inlet source: Ghost Inspector

Reads the folders, suites, browser tests, test results and suite results of a [Ghost Inspector](https://ghostinspector.com) organization into a warehouse, through the Ghost Inspector API (`api.ghostinspector.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ghost Inspector's API documentation, in the shape it documents. This source has **not been run against a real Ghost Inspector account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ghost-inspector-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ghost Inspector**, and fill in the form.

## Signing in

**API key**: in Ghost Inspector, your account menu → **Account Settings → API Access**. It reads every suite the account can see.

**Test source** lists the suites. The key is kept in Studio's keystore; it is sent as the `apiKey` query parameter, as the API asks.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Ghost Inspector, your account menu → Account Settings → API Access: the API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `folders` | `id` |  | Folders of suites |
| `suites` | `id` |  | Test suites, with test count and default browser |
| `tests` | `id` |  | Tests of every suite, with their last passing state |
| `test_results` | `id` |  | Results of every test (newest first, 50 a page) |
| `suite_results` | `id` |  | Results of every suite run, with pass and fail counts |

The API has no changed-since filter, so every stream is read whole on each sync; on an account with a long history the result streams take the longest.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
