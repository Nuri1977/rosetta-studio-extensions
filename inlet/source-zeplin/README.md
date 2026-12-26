# Inlet source: Zeplin

Reads the projects, screens, components, colors and members a [Zeplin](https://zeplin.io) user can see, and their styleguides, into a warehouse, through the Zeplin API (`https://api.zeplin.dev/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zeplin's API documentation, in the shape it documents. This source has **not been run against a real Zeplin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zeplin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zeplin**, and fill in the form.

## Signing in

1. **Personal access token**: in Zeplin, **Profile → Developer → Personal access tokens → Create new token**, with read access. It is sent as a Bearer token.

**Test source** reads your own Zeplin profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Zeplin, Profile → Developer → Personal access tokens → Create new token, with read access. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects the user can see, 100 a page |
| `screens` | `id` |  | Screens of each project, with their image |
| `components` | `id` |  | Components of each project |
| `colors` | `id` |  | Colors of each project, as RGBA |
| `project_members` | `project_id`, `user_id` |  | Members of each project, with their role |
| `styleguides` | `id` |  | Styleguides the user can see |

The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
