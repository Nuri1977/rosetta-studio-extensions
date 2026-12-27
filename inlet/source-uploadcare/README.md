# Inlet source: Uploadcare

Reads the files, file groups, webhooks and collaborators of an [Uploadcare](https://uploadcare.com) project into a warehouse, through the Uploadcare REST API (`api.uploadcare.com`, version 0.7). It reads the details of each file, not the file itself.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Uploadcare's API documentation, in the shape it documents. This source has **not been run against a real Uploadcare account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-uploadcare-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Uploadcare**, and fill in the form.

## Signing in

**Public key** and **Secret key**: in the Uploadcare dashboard, open the project, then **API keys**. A project can have several secret keys; add one for Studio if you like.

The source signs in with Uploadcare's simple scheme, which sends both keys over HTTPS. **Test source** reads the project. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Public key | required | In the Uploadcare dashboard, your project → API keys → Public key. |
| Secret key | required | Kept in Studio's keystore. On the same page, a secret key of the project (add one if none is shown). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `files` | `uuid` |  | Files that are not removed, oldest first, with size, type and metadata |
| `groups` | `id` |  | File groups |
| `webhooks` | `id` |  | Webhooks of the project |
| `collaborators` | `email` |  | People who share the project |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
