# Inlet source: Weblate

Reads the projects, components, translations (one row a component and language, with its progress numbers) and change history of a [Weblate](https://weblate.org) server into a warehouse, through the Weblate REST API (`<server>/api`). It works with Hosted Weblate and your own Weblate.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Weblate's API documentation, in the shape it documents. This source has **not been run against a real Weblate account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-weblate-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Weblate**, and fill in the form.

## Signing in

1. **API token**: in Weblate, your profile → **Account → API access**; copy your personal key (`wlu_…`). A project token (`wlp_…`) works too and sees only its project. It is sent as `Authorization: Token …`.
2. **Server**: `https://hosted.weblate.org`, or your own Weblate's address.

**Test source** counts the projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Weblate, your profile → Account → API access → your personal API key (wlu_…), or a project token (wlp_…). |
| Server | `https://hosted.weblate.org` | https://hosted.weblate.org for Hosted Weblate, or the address of your own Weblate. |
| Start date | none | The first sync reads changes made on or after this day. Leave empty to read the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `slug` |  | Every project the token can see |
| `components` | `project_slug`, `slug` |  | Translation components, keyed by project and component slug |
| `translations` | `project_slug`, `component_slug`, `language_code` |  | One row for each component and language, with string and word counts and percentages |
| `changes` | `id` | `timestamp` | The change history, read from the last sync on (`timestamp_after`) |

Projects, components and translations are read whole each time, so their numbers are always current. Changes are read incrementally; give a start date to leave out older history on the first sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
