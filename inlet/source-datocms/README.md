# Inlet source: DatoCMS

Reads the models, fields, records, uploads, collaborators and environments of a [DatoCMS](https://www.datocms.com) project into a warehouse, through the Content Management API (`https://site-api.datocms.com`). Each record's field values go into one JSON column, `fields`, since every model has its own fields.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DatoCMS's API documentation, in the shape it documents. This source has **not been run against a real DatoCMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-datocms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DatoCMS**, and fill in the form.

## Signing in

1. **API token**: in DatoCMS, **Project settings → API tokens**, a token whose role may use the Content Management API. It is sent as `Authorization: Bearer <token>`, with `X-Api-Version: 3`.
2. **Environment** (optional): a sandbox environment to read instead of the primary one.

**Test source** reads the project's name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In DatoCMS, Project settings → API tokens. Use a token whose role may use the Content Management API (the read-only token is not enough). |
| Environment | none | The sandbox environment to read. Leave empty for the primary environment. |
| Published versions only | `false` | Read the published version of each record instead of the latest draft. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `models` | `id` |  | Models and block models |
| `fields` | `id` |  | Fields of each model |
| `records` | `id` |  | 500 a page; field values in fields (JSON) |
| `uploads` | `id` |  | Media library, 500 a page |
| `collaborators` | `id` |  | Project collaborators |
| `environments` | `id` |  | Primary and sandbox environments |

Every stream is read whole on each sync; records and uploads in pages of 500 with `page[offset]`. Use `json_extract` on `records.fields` to reach a model's own fields.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
