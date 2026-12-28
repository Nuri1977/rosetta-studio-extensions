# Inlet source: Read the Docs

Reads your [Read the Docs](https://about.readthedocs.com/) projects, their versions and their documentation builds (state, success, error, commit and how long each took) into a warehouse, through the [Read the Docs API v3](https://docs.readthedocs.io/en/stable/api/v3.html), on Read the Docs Community or Read the Docs for Business.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Read the Docs's API documentation, in the shape it documents. This source has **not been run against a real Read the Docs account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-readthedocs-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Read the Docs**, and fill in the form.

## Signing in

Make an **API token** in your Read the Docs account settings, under **API Tokens**, and paste it here; it is 40 letters and digits. Pick **readthedocs.com** under **Site** if you use Read the Docs for Business. The API lists the projects you maintain.

**Test source** counts your projects.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. An API token from your Read the Docs account settings (API Tokens); it is 40 letters and digits. |
| Site | `readthedocs.org` | Read the Docs Community (readthedocs.org) or Read the Docs for Business (readthedocs.com). |
| Builds from | none | Read builds from this day on (YYYY-MM-DD). Empty starts on Jan 1 2025. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | One row per project you maintain: name, slug, language, repository, default version and branch, tags, maintainers and the documentation link |
| `versions` | `id` |  | Each version of each project: branch or tag, whether it is built, active or hidden, and its link |
| `builds` | `id` | `created` | Each documentation build of each project: version, state, success, error, commit, start, finish and duration |

Projects and versions are read whole on each sync. Builds come newest first, so a sync stops at the first page that reaches back past where the last sync stopped.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
