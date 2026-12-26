# Inlet source: Buzzsprout

Reads the podcasts of a [Buzzsprout](https://www.buzzsprout.com) account and every episode of each, with its total plays, into a warehouse, through the Buzzsprout API (`https://www.buzzsprout.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Buzzsprout's API documentation, in the shape it documents. This source has **not been run against a real Buzzsprout account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-buzzsprout-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Buzzsprout**, and fill in the form.

## Signing in

1. **API token**: in Buzzsprout, **My Profile → API Access**. It is sent as `Authorization: Token token=…`.

**Test source** lists the account's podcasts. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Buzzsprout, My Profile → API Access. Copy the token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `podcasts` | `id` |  | Podcasts the token can see |
| `episodes` | `id` |  | Every episode of each podcast, with total plays and publish time |

The API answers each list whole and has no filter for what changed, so both streams are read whole on each sync; `total_plays` is the count at that time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
