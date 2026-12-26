# Inlet source: ProdPad

Reads the ideas, contacts and companies of a [ProdPad](https://www.prodpad.com) account into a warehouse, through the ProdPad API (`https://api.prodpad.com/v1`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ProdPad's API documentation, in the shape it documents. This source has **not been run against a real ProdPad account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-prodpad-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ProdPad**, and fill in the form.

## Signing in

1. **API key**: in ProdPad, open your profile and **API Keys**, and create a key. It is sent as `Authorization: Bearer <key>`.

**Test source** lists one idea (`GET /v1/ideas`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In ProdPad, Profile → API Keys: create a key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `ideas` | `id` |  | Every idea, with its state, workflow status, impact and effort, and its products, personas and tags |
| `contacts` | `id` |  | Every contact, with its company |
| `companies` | `id` |  | Every company |

Pages come 100 records at a time, from page 1 until a short page. Every stream is read whole on each sync. Feedback, roadmaps and personas are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
