# Inlet source: Formbricks

Reads the surveys, survey responses and actions of a [Formbricks](https://formbricks.com) environment into a warehouse, through Formbricks' management API (`https://app.formbricks.com/api/v1/management`, or your own host).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Formbricks's API documentation, in the shape it documents. This source has **not been run against a real Formbricks account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-formbricks-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Formbricks**, and fill in the form.

## Signing in

1. **API key**: in Formbricks, **Organization settings → API Keys → Add API key**, with read access to the environment to read. It is sent in the `x-api-key` header.
2. **Formbricks address**: leave as is for Formbricks Cloud; for a self-hosted Formbricks, its address.

**Test source** reads the environment the key belongs to. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Formbricks, Organization settings → API Keys → Add API key, with read access to the environment to read. |
| Formbricks address | `https://app.formbricks.com` | For self-hosted Formbricks, its address (such as https://forms.example.com). Leave as is for Formbricks Cloud. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `surveys` | `id` |  | Surveys with their questions and triggers as JSON |
| `responses` | `id` |  | Each response with its answers as JSON, keyed by question id, and whether it was finished |
| `action_classes` | `id` |  | The actions surveys can be triggered by |

The API has no filter for what changed, so every stream is read whole on each sync; responses come 100 a page. The warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
